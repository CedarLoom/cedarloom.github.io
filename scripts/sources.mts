// Gathers what the site is built from into generated/: the files the site serves at its root (the logos, copied from the
// @cedarloom/brand package, and releases.json, the release tag of each README it shows) and each Orca plugin's README,
// fetched at its newest release. The build reads only generated/, so a build is as fresh as its fetch.
import {copyFile, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {basename, dirname, join} from 'node:path';

const brand = (file: string) => createRequire(import.meta.url).resolve(`@cedarloom/brand/${file}`);

// The package files the site serves at its root: the favicon, the logos and the social card.
const brandFiles = ['cedarloom-icon.svg', 'cedarloom-light.svg', 'cedarloom-dark.svg', 'cedarloom-light-1280x640.png'];

// The programs the plugins are for. A new program needs an entry here and its plugins below, no code.
export const programs: Record<string, {url: string}> = {
  Orca: {url: 'https://github.com/stablyai/orca'},
};

// Each is served at /<name>/ and listed in the hub at /integrations/ with its program.
export const plugins: {name: string; program: string}[] = [
  {name: 'orca-cedarloom', program: 'Orca'},
  {name: 'orca-ponytail', program: 'Orca'},
  {name: 'orca-cswap', program: 'Orca'},
];

export type Site = {label: string; url: string; order: number};
export type Readme = {name: string; repo: string; tag: string; description: string; program: string};

// Relative to the repository root, where npm runs the build: Docusaurus puts its config, these paths too, in the
// client bundle.
export const generated = 'generated';

export async function get(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, {...init, signal: AbortSignal.timeout(30_000)});
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

// The API allows 60 anonymous requests an hour per address; GITHUB_TOKEN, set in CI, lifts that.
function api(path: string): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  return get(`https://api.github.com/${path}`, {
    headers: {accept: 'application/vnd.github+json', ...(token ? {authorization: `Bearer ${token}`} : {})},
  });
}

// The newest release tag of a repository.
export async function newestTag(repo: string): Promise<string> {
  const {tag_name}: {tag_name?: unknown} = await (await api(`repos/${repo}/releases/latest`)).json();
  if (typeof tag_name !== 'string') throw new Error(`${repo}: the newest release has no tag`);
  return tag_name;
}

// The repositories whose newest release is not the one the site shows, each as `<repo> <shown> -> <newest>`.
export function newReleases(shown: Record<string, string>, newest: Record<string, string>): string[] {
  return Object.entries(shown)
    .filter(([repo, tag]) => newest[repo] !== tag)
    .map(([repo, tag]) => `${repo} ${tag} -> ${newest[repo]}`);
}

// The address of each CedarLoom docs site, the hub's first: the sites of sites.json that are folders. links.yml checks
// their pages daily.
export async function docsSites(): Promise<string[]> {
  const sites: Site[] = JSON.parse(await readFile(brand('sites.json'), 'utf8'));
  return [...new Set(['https://cedarloom.github.io/', ...sites.map(({url}) => url).filter((url) => url.endsWith('/'))])];
}

// The https pages a site lists in its sitemap.xml, or the site's address alone when it has none. A sitemap that lists
// none fails: the check would skip the site's pages.
export async function sitePages(site: string): Promise<string[]> {
  const response = await fetch(`${site}sitemap.xml`, {signal: AbortSignal.timeout(30_000)});
  if (response.status === 404) return [site];
  if (!response.ok) throw new Error(`${site}sitemap.xml: HTTP ${response.status}`);
  const pages = [...(await response.text()).matchAll(/<loc>(https:\/\/[^<\s]+)<\/loc>/g)].map(([, page]) => page!.replaceAll('&amp;', '&'));
  if (!pages.length) throw new Error(`${site}sitemap.xml lists no https page`);
  return pages;
}

async function save(path: string, body: string): Promise<void> {
  await mkdir(dirname(path), {recursive: true});
  await writeFile(path, body);
}

// Puts the note under the README's title, ATX or Setext, or first when it has none: Docusaurus then shows the front
// matter title above it.
export function withNote(readme: string, note: string): string {
  const [title] = readme.match(/^\s*(?:# .*|.+\n=+[ \t]*)(?:\n|$)/) ?? [''];
  return `${title}\n${note}\n\n${readme.slice(title.length)}`;
}

async function fetchReadme({name, program}: (typeof plugins)[number]): Promise<Readme> {
  const {url} = programs[program] ?? {};
  if (!url) throw new Error(`${name}: program ${program} is not in programs`);
  const repo = `CedarLoom/${name}`;
  const [tag, meta] = await Promise.all([newestTag(repo), api(`repos/${repo}`).then((r) => r.json())]);
  const readme = await (await get(`https://raw.githubusercontent.com/${repo}/${tag}/README.md`)).text();
  const description: string = meta.description ?? '';
  // The note under the title names the source; JSON quoting is valid YAML.
  const note = `A plugin for [${program}](${url}). Built from the README of [${repo}](https://github.com/${repo}) at release [${tag}](https://github.com/${repo}/releases/tag/${tag}).`;
  await save(join(generated, 'readmes', `${name}.md`), `---\ntitle: ${JSON.stringify(name)}\ndescription: ${JSON.stringify(description)}\n---\n\n${withNote(readme, note)}`);
  return {name, repo, tag, description, program};
}

export async function fetchSources(): Promise<{sites: Site[]; readmes: Readme[]}> {
  await rm(generated, {recursive: true, force: true});
  await mkdir(join(generated, 'static'), {recursive: true});
  await Promise.all(brandFiles.map((file) => copyFile(brand(file), join(generated, 'static', file))));
  const sites: Site[] = JSON.parse(await readFile(brand('sites.json'), 'utf8'));
  const readmes = await Promise.all(plugins.map(fetchReadme));
  // scripts/released.mts reads it from the live site to rebuild after a new release.
  await save(join(generated, 'static', 'releases.json'), JSON.stringify(Object.fromEntries(readmes.map(({repo, tag}) => [repo, tag]))));
  return {sites, readmes};
}

type Node = {type: string; url?: string; identifier?: string; value?: string; children?: Node[]};

// A remark plugin: in a README fetched from GitHub, points each relative link at the repository at the release tag, so
// it opens what the README linked on GitHub. Images, inline or by reference, go to raw.githubusercontent.com, which
// serves the file itself. Raw HTML stops the build: GitHub sanitizes it, this site would serve it as is.
// `bases` maps a README's file name to its repository and tag.
export function readmeLinks({bases}: {bases: Record<string, {repo: string; tag: string}>}) {
  return (tree: Node, file: {path: string}) => {
    const base = bases[basename(file.path)];
    if (!base) return;
    const nodes: Node[] = [];
    const collect = (node: Node) => {
      nodes.push(node);
      node.children?.forEach(collect);
    };
    collect(tree);
    const images = new Set(nodes.filter((node) => node.type === 'imageReference').map((node) => node.identifier));
    for (const node of nodes) {
      if (node.type === 'html') {
        throw new Error(`${basename(file.path, '.md')} README at ${base.tag} has raw HTML, which this site does not publish: ${node.value}`);
      }
      if (node.url !== undefined && !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(node.url)) {
        const path = node.url.replace(/^\.?\//, '');
        node.url =
          node.type === 'image' || (node.type === 'definition' && images.has(node.identifier))
            ? `https://raw.githubusercontent.com/${base.repo}/${base.tag}/${path}`
            : `https://github.com/${base.repo}/blob/${base.tag}/${path}`;
      }
    }
  };
}
