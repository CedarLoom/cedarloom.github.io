// Fetches what the site is built from into generated/: the brand files of CedarLoom/cedarloom at one pinned commit, and
// the README of each Orca plugin and of track-record at its newest release. The build reads only generated/, so a build
// is as fresh as its fetch.
import {mkdir, rm, writeFile} from 'node:fs/promises';
import {basename, dirname, join} from 'node:path';

// The commit of CedarLoom/cedarloom the brand tokens, fonts, logos and brand/sites.json come from. Move it to take a
// brand change.
export const brandCommit = '9d4e9dae277a15b3f928767467def250eb75d489';

const brandFiles = [
  'tokens.css',
  'cedarloom-icon.svg',
  'cedarloom-light.svg',
  'cedarloom-dark.svg',
  'cedarloom-light-1280x640.png',
  'fonts/albert-sans-latin-wght-normal.woff2',
  'fonts/albert-sans-latin-wght-italic.woff2',
  'fonts/albert-sans-latin-ext-wght-normal.woff2',
  'fonts/albert-sans-latin-ext-wght-italic.woff2',
];

// Each is served at /<name>/ and listed in the hub at /orca/.
export const plugins = ['orca-cedarloom', 'orca-ponytail', 'orca-cswap'];

// Each is served at /<name>/ outside the hub, with the line the site adds under its title.
const standalone: Record<string, string> = {
  'track-record': 'You decide what goes into your record and what you share from it.',
};

export type Site = {label: string; url: string; order: number};
export type Readme = {name: string; repo: string; tag: string};

// Relative to the repository root, where npm runs the build: Docusaurus puts its config, these paths too, in the
// client bundle.
export const generated = 'generated';

async function get(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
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

async function save(path: string, body: string | Uint8Array): Promise<void> {
  await mkdir(dirname(path), {recursive: true});
  await writeFile(path, body);
}

// Puts the note under the README's title, ATX or Setext, or first when it has none: Docusaurus then shows the front
// matter title above it.
export function withNote(readme: string, note: string): string {
  const [title] = readme.match(/^\s*(?:# .*|.+\n=+[ \t]*)(?:\n|$)/) ?? [''];
  return `${title}\n${note}\n\n${readme.slice(title.length)}`;
}

async function fetchReadme(name: string): Promise<Readme> {
  const repo = `CedarLoom/${name}`;
  const [release, meta] = await Promise.all([
    api(`repos/${repo}/releases/latest`).then((r) => r.json()),
    api(`repos/${repo}`).then((r) => r.json()),
  ]);
  const tag: string = release.tag_name;
  const readme = await (await get(`https://raw.githubusercontent.com/${repo}/${tag}/README.md`)).text();
  const description: string = meta.description ?? '';
  // The note under the title names the source; JSON quoting is valid YAML.
  const note = [
    `Built from the README of [${repo}](https://github.com/${repo}) at release [${tag}](https://github.com/${repo}/releases/tag/${tag}).`,
    standalone[name],
  ].join(' ').trim();
  await save(join(generated, 'readmes', `${name}.md`), `---\ntitle: ${JSON.stringify(name)}\ndescription: ${JSON.stringify(description)}\n---\n\n${withNote(readme, note)}`);
  return {name, repo, tag};
}

export async function fetchSources(): Promise<{sites: Site[]; readmes: Readme[]}> {
  await rm(generated, {recursive: true, force: true});
  const brand = `https://raw.githubusercontent.com/CedarLoom/cedarloom/${brandCommit}/brand`;
  await Promise.all(
    brandFiles.map(async (path) => {
      const bytes = new Uint8Array(await (await get(`${brand}/${path}`)).arrayBuffer());
      await save(join(generated, 'brand', path), bytes);
    }),
  );
  const sites: Site[] = JSON.parse(await (await get(`${brand}/sites.json`)).text());
  return {sites, readmes: await Promise.all([...plugins, ...Object.keys(standalone)].map(fetchReadme))};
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
