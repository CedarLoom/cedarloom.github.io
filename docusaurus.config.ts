import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {fetchSources, generated, readmeLinks} from './scripts/sources.mts';

const site = 'https://cedarloom.github.io/';
const repo = 'https://github.com/CedarLoom/cedarloom.github.io';

// An async config creator, so the build fetches the brand files and the plugin READMEs first.
export default async (): Promise<Config> => {
  const {sites, plugins} = await fetchSources();
  // The other CedarLoom sites from brand/sites.json, in their navbar order, without this one.
  const otherSites = sites
    .filter(({url}) => url !== site)
    .sort((a, b) => a.order - b.order)
    .map(({label, url}) => ({label, href: url}));
  const pluginLinks = plugins.map(({name}) => ({label: name, to: `/${name}/`}));

  return {
    title: 'CedarLoom',
    tagline: 'The CedarLoom sites and the Orca plugins.',
    favicon: 'cedarloom-icon.svg',
    future: {v4: true},
    url: 'https://cedarloom.github.io',
    baseUrl: '/',
    organizationName: 'CedarLoom',
    projectName: 'cedarloom.github.io',
    // Every page is a folder with an index.html, served at /<name>/.
    trailingSlash: true,
    onBrokenLinks: 'throw',
    // The anchors in a plugin README are the plugin's: one it breaks warns instead of failing every build here.
    onBrokenAnchors: 'warn',
    markdown: {
      // The READMEs are CommonMark, as GitHub renders them, not MDX.
      format: 'detect',
      hooks: {onBrokenMarkdownLinks: 'throw'},
    },
    // The logos stay under their own terms in CedarLoom/cedarloom; the site serves the fetched copies.
    staticDirectories: [`${generated}/brand`],
    i18n: {defaultLocale: 'en', locales: ['en']},
    presets: [
      [
        'classic',
        {
          docs: false,
          blog: false,
          theme: {customCss: './src/css/custom.css'},
        } satisfies Preset.Options,
      ],
    ],
    // The plugin READMEs, one page each at /<name>/.
    plugins: [
      [
        '@docusaurus/plugin-content-pages',
        {
          id: 'readmes',
          path: `${generated}/readmes`,
          beforeDefaultRemarkPlugins: [
            [readmeLinks, {bases: Object.fromEntries(plugins.map(({name, repo, tag}) => [`${name}.md`, {repo, tag}]))}],
          ],
        },
      ],
    ],
    // The root page lists both.
    customFields: {sites: otherSites, plugins},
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
          {type: 'dropdown', label: 'Orca plugins', position: 'left', items: pluginLinks},
          ...otherSites.map((link) => ({...link, position: 'left' as const})),
        ],
      },
      footer: {
        links: [
          {title: 'Orca plugins', items: pluginLinks},
          {title: 'More from CedarLoom', items: otherSites},
          {
            title: 'Project',
            items: [
              {label: 'GitHub', href: repo},
              {label: 'License', href: `${repo}/blob/main/LICENSE`},
            ],
          },
        ],
        copyright: 'Code and docs under the MIT license. The CedarLoom name and logos are not.',
      },
    } satisfies Preset.ThemeConfig,
  };
};
