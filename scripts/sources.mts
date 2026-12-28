// Gathers what the site is built from into generated/: the files the site serves at its root (the logos, copied from the
// @cedarloom/brand package, releases.json, the release tag of each README it shows, and a redirect from the hub's address
// of a product that moved into another product's repository) and, for each product of the
// package's products.json without a docs site of its own, its README, fetched at its newest release. It also asks each
// docs site of its own for a Pagefind index, which the hub's search merges. The build reads only generated/ and what
// fetchSources returns, so a build is as fresh as its fetch.
import {execFileSync} from 'node:child_process';
import {copyFile, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {basename, dirname, join} from 'node:path';
import {setTimeout} from 'node:timers/promises';

const brand = (file: string) => createRequire(import.meta.url).resolve(`@cedarloom/brand/${file}`);

// The package files the site serves at its root: the favicon, the logos and the social card.
const brandFiles = ['cedarloom-icon.svg', 'cedarloom-icon-dark.svg', 'cedarloom-light.svg', 'cedarloom-dark.svg', 'cedarloom-light-1280x640.png'];

// The hub's address. A product whose repository serves no GitHub Pages site has its docs here, at /<repository name>/.
export const hub = 'https://cedarloom.github.io/';

// products.json of @cedarloom/brand: every CedarLoom product and the programs some plug into, each program's URL. A main
// product has a line that says what it is and maybe a name for the menu alone; any other has a label, its name in its
// group. `moved` is where the docs are of a product that now ships inside another repository.
type Entry = {name: string; repo: string; docs: string; status?: 'experimental'};
type MainProduct = Entry & {main: true; line: string; menu?: string; program?: undefined};
type OtherProduct = Entry & {main?: undefined; label: string; program?: string; moved?: string; line?: string};
export type Product = MainProduct | OtherProduct;
export type Products = {programs: Record<string, string>; products: Product[]};
// A product as the site shows it: with its repository's description and, when it has no docs site of its own, the page
// the hub publishes for it, at /<page>/, from its README at the release tag. `indexed` says whether a docs site of its
// own publishes a Pagefind index.
export type Card = Product & {description: string; page?: string; tag?: string; indexed?: boolean};
// The docs sites the hub's search adds to its own index, and those it cannot because they publish none.
export type SearchSites = {indexes: string[]; uncovered: {name: string; docs: string}[]};

export async function readProducts(): Promise<Products> {
  const list: Products = JSON.parse(await readFile(brand('products.json'), 'utf8'));
  for (const {name, program} of list.products) {
    if (program && !Object.hasOwn(list.programs, program)) throw new Error(`${name}: program ${program} is not in programs`);
  }
  return list;
}

// Relative to the repository root, where npm runs the build: Docusaurus puts its config, these paths too, in the
// client bundle.
export const generated = 'generated';

// A network error or a 5xx answer is tried three times in all; any other answer that is not ok fails at once.
export async function get(url: string, init?: RequestInit): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, {...init, signal: AbortSignal.timeout(30_000)}).catch((error: unknown) => {
      if (attempt === 3) throw error;
    });
    if (response?.ok) return response;
    if (response && (response.status < 500 || attempt === 3)) throw new Error(`${url}: HTTP ${response.status}`);
    await setTimeout(1000 * attempt);
  }
}

// The token of a signed-in gh, or '' without one.
function ghToken(): string {
  try {
    return execFileSync('gh', ['auth', 'token', '--hostname', 'github.com'], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim();
  } catch {
    return '';
  }
}

let fromGh: string | undefined;

// The API allows 60 anonymous requests an hour per address; GITHUB_TOKEN, set in CI, or else gh's token lifts that.
function api(path: string): Promise<Response> {
  const token = process.env.GITHUB_TOKEN || (fromGh ??= ghToken());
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

// Whether a product has a docs site of its own, or its page on the hub: such an address ends with a slash. A product that
// ships inside another product's repository has a page of that one's docs site, without one.
const hasOwnSite = ({docs}: Product): boolean => docs.endsWith('/');

// The address of each CedarLoom docs site, the hub's first. links.yml checks their pages daily.
export async function docsSites(): Promise<string[]> {
  return [...new Set([hub, ...(await readProducts()).products.filter(hasOwnSite).map(({docs}) => docs)])];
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

// Whether a repository serves its own Pages site: Pages is on and one of its five newest github-pages deployments has
// succeeded. Such a deployment reads success, or inactive once a newer one succeeded, so a redeploy in flight, a failed
// one or one that succeeds during the scan does not count as a site gone. Until the first success the hub keeps its
// README page at the same address.
// shortcut: a site whose Pages went off and on again counts from its old deployment; check the newest only if that bites.
async function servesPages(repo: string, hasPages: boolean): Promise<boolean> {
  if (!hasPages) return false;
  const deployments: {id: number}[] = await (await api(`repos/${repo}/deployments?environment=github-pages&per_page=5`)).json();
  for (const {id} of deployments) {
    const [status]: {state: string}[] = await (await api(`repos/${repo}/deployments/${id}/statuses?per_page=1`)).json();
    if (status?.state === 'success' || status?.state === 'inactive') return true;
  }
  return false;
}

// Why the site is out of date for a repository whose README page it shows at `tag`, or nothing when it is current: the
// repository now serves its own Pages site, or has a newer release.
export async function stale(repo: string, tag: string): Promise<string | undefined> {
  const {has_pages}: {has_pages: boolean} = await (await api(`repos/${repo}`)).json();
  if (await servesPages(repo, has_pages)) return `${repo} now serves its own Pages site`;
  const newest = await newestTag(repo);
  return newest === tag ? undefined : `${repo} ${tag} -> ${newest}`;
}

// Whether a docs site publishes a Pagefind index. Only a 404 says it has none; any other failure stops the build.
export async function hasSearchIndex(docs: string): Promise<boolean> {
  const url = `${docs}pagefind/pagefind-entry.json`;
  const response = await fetch(url, {signal: AbortSignal.timeout(30_000)});
  if (response.status === 404) return false;
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return true;
}

// Whether a search result of the site at `docs` links it: under the site's address, with its path there once.
export function linksSite(docs: string, url: string): boolean {
  return url.startsWith(docs) && !url.slice(docs.length).startsWith(new URL(docs).pathname.slice(1));
}

export function searchSites(cards: Card[]): SearchSites {
  return {
    indexes: cards.filter(({indexed}) => indexed === true).map(({docs}) => `${docs}pagefind/`),
    uncovered: cards.filter(({indexed}) => indexed === false).map(({name, docs}) => ({name, docs})),
  };
}

// The repository's description, and for a repository that serves no Pages site its README at its newest release, saved
// as the page /<repository name>/. A product inside another product's repository has that one's description and docs
// site, so its card says its own line, and /<name>/ redirects to its docs. One that moved there says
// its own line too, and /<name>/ redirects to where its docs are now.
export async function fetchCard(product: Product, programs: Products['programs']): Promise<Card> {
  const {name, repo, program} = product;
  const moved = product.main ? undefined : product.moved;
  if (moved || !hasOwnSite(product)) {
    const to = (moved ?? product.docs).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
    await save(join(generated, 'static', name.toLowerCase(), 'index.html'), `<!DOCTYPE html>\n<meta charset="utf-8">\n<title>${name}</title>\n<link rel="canonical" href="${to}">\n<meta http-equiv="refresh" content="0; url=${to}">\n<p>The docs are at <a href="${to}">${to}</a>.</p>\n`);
  }
  if (!hasOwnSite(product)) return {...product, description: product.main ? product.line : product.label};
  const meta: {description: string | null; has_pages: boolean; archived: boolean} = await (await api(`repos/${repo}`)).json();
  const card: Card = {...product, description: meta.description ?? ''};
  if (moved) return {...card, description: product.line ?? card.description};
  if (meta.archived) throw new Error(`${name}: ${repo} is archived, so products.json of @cedarloom/brand must drop it or say where it moved`);
  // Only an index on the hub's own origin is merged: its excerpts render as HTML here.
  if (await servesPages(repo, meta.has_pages)) return {...card, indexed: product.docs.startsWith(hub) && (await hasSearchIndex(product.docs))};
  const page = basename(repo);
  if (product.docs !== `${hub}${page}/`) throw new Error(`${name}: ${repo} serves no Pages site, so its docs are ${hub}${page}/, not ${product.docs}`);
  const tag = await newestTag(repo);
  const readme = await (await get(`https://raw.githubusercontent.com/${repo}/${tag}/README.md`)).text();
  // The name Integrations and the footer use, with its program: Ponytail for Orca.
  const title = product.main ? name : program ? `${product.label} for ${program}` : product.label;
  // The note under the title names the source; JSON quoting is valid YAML.
  const plugin = program ? `A plugin for [${program}](${programs[program]}). ` : '';
  const note = `${plugin}Built from the README of [${repo}](https://github.com/${repo}) at release [${tag}](https://github.com/${repo}/releases/tag/${tag}).`;
  await save(join(generated, 'readmes', `${page}.md`), `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(card.description)}\n---\n\n${withNote(readme, note)}`);
  return {...card, page, tag};
}

export async function fetchSources(): Promise<{programs: Products['programs']; products: Card[]}> {
  await rm(generated, {recursive: true, force: true});
  await mkdir(join(generated, 'static'), {recursive: true});
  await Promise.all(brandFiles.map((file) => copyFile(brand(file), join(generated, 'static', file))));
  const {programs, products} = await readProducts();
  const cards = await Promise.all(products.map((product) => fetchCard(product, programs)));
  // scripts/released.mts reads it from the live site to rebuild after a new release.
  const releases = Object.fromEntries(cards.flatMap(({repo, tag}) => (tag ? [[repo, tag]] : [])));
  await save(join(generated, 'static', 'releases.json'), JSON.stringify(releases));
  return {programs, products: cards};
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
