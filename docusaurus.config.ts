import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {type Card, fetchSources, generated, hub, readmeLinks, searchSites} from './scripts/sources.mts';

const repo = 'https://github.com/CedarLoom/cedarloom.github.io';

// An async config creator, so the build gathers the brand files and the READMEs first.
export default async (): Promise<Config> => {
  const {programs, products} = await fetchSources();
  // In the same tab; a page the hub publishes is a route of this site.
  const link = ({docs, page}: Card) => (page ? {to: `/${page}/`} : {href: docs, target: '_self'});
  // The product switcher every CedarLoom site shares: each main product of products.json with its line, in its order.
  const switcher = products.flatMap((product) => {
    if (!product.main) return [];
    const {name, menu = name, line, status} = product;
    return [{html: `<span>${menu}${status === 'experimental' ? ' (Experimental)' : ''} <span class="product-line">${line}</span></span>`, ...link(product)}];
  });
  // Integrations is active on its hub page and on the page of each product with a program.
  const integrationPages = `^/(${['integrations', ...products.flatMap(({page, program}) => (page && program ? [page] : []))].join('|')})/`;

  return {
    title: 'CedarLoom',
    tagline: 'Coding agents that check their own work.',
    favicon: 'cedarloom-icon.svg',
    future: {v4: true},
    url: 'https://cedarloom.github.io',
    baseUrl: '/',
    organizationName: 'CedarLoom',
    projectName: 'cedarloom.github.io',
    // Every page is a folder with an index.html, served at /<name>/.
    trailingSlash: true,
    onBrokenLinks: 'throw',
    // The anchors in a README are its project's: one it breaks warns instead of failing every build here.
    onBrokenAnchors: 'warn',
    markdown: {
      // The READMEs are CommonMark, as GitHub renders them, not MDX.
      format: 'detect',
      hooks: {onBrokenMarkdownLinks: 'throw'},
    },
    // The logos stay under their own terms in CedarLoom/cedarloom; the site serves the fetched copies, and the
    // releases.json the build writes. static/ holds the redirects from /plugins/ and /orca/, the hub's old addresses, to
    // /integrations/.
    staticDirectories: ['static', `${generated}/static`],
    // The search UI of src/theme/SearchBar.tsx, from the index `npm run build` writes to build/pagefind/ after the site.
    stylesheets: ['/pagefind/pagefind-component-ui.css'],
    scripts: [{src: '/pagefind/pagefind-component-ui.js', type: 'module'}],
    clientModules: ['./src/closeMenuOnEscape.ts'],
    // The home page shows a card for each main product; /integrations/ those with a program. The search takes its sites.
    customFields: {products, programs, search: searchSites(products)},
    i18n: {defaultLocale: 'en', locales: ['en']},
    presets: [
      [
        'classic',
        {
          // The READMEs the hub publishes, one page each at /<repository name>/, with the sidebar of sidebars.ts.
          // shortcut: the folder exists only while some product serves no Pages site; drop this plugin if none is left.
          docs: {
            path: `${generated}/readmes`,
            routeBasePath: '/',
            sidebarPath: './sidebars.ts',
            breadcrumbs: false,
            beforeDefaultRemarkPlugins: [
              [
                readmeLinks,
                {bases: Object.fromEntries(products.flatMap(({page, repo, tag}) => (page && tag ? [[`${page}.md`, {repo, tag}]] : [])))},
              ],
            ],
          },
          blog: false,
          theme: {customCss: './src/css/custom.css'},
        } satisfies Preset.Options,
      ],
    ],
    themeConfig: {
      image: 'cedarloom-light-1280x640.png',
      colorMode: {respectPrefersColorScheme: true},
      // the browser bar takes the page surface, light and dark
      metadata: [
        {name: 'theme-color', content: '#f6f5f3', media: '(prefers-color-scheme: light)'},
        {name: 'theme-color', content: '#121416', media: '(prefers-color-scheme: dark)'},
      ],
      navbar: {
        title: 'CedarLoom',
        logo: {alt: '', src: 'cedarloom-icon.svg'},
        items: [
          {type: 'dropdown', label: 'Products', position: 'left', items: switcher},
          {label: 'Integrations', to: '/integrations/', position: 'left', activeBaseRegex: integrationPages},
          {label: 'Sponsor', to: '/sponsor/', position: 'right', className: 'sponsor-link'},
        ],
      },
      footer: {
        links: [
          {label: 'Products', to: '/#products'},
          {label: 'Integrations', to: '/integrations/'},
          // The programs on a CedarLoom site, such as the CedarLoom app.
          ...Object.entries(programs).flatMap(([label, href]) => (href.startsWith(hub) ? [{label, href, target: '_self'}] : [])),
          // A product that is neither a main one nor an integration, such as brand.
          ...products.flatMap((product) => (product.main || product.program ? [] : [{label: product.label, ...link(product)}])),
          {label: 'Acknowledgements', to: '/#acknowledgements'},
          {label: 'Sponsor', to: '/sponsor/', className: 'sponsor-link'},
          {label: 'GitHub', href: repo, target: '_self'},
          {label: 'License', href: `${repo}/blob/main/LICENSE`, target: '_self'},
        ],
        copyright: 'Code and docs under the MIT license. The CedarLoom name and logos are not.',
      },
    } satisfies Preset.ThemeConfig,
  };
};
