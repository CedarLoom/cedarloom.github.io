import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {fetchSources, generated, readmeLinks} from './scripts/sources.mts';

const site = 'https://cedarloom.github.io/';
const repo = 'https://github.com/CedarLoom/cedarloom.github.io';

// An async config creator, so the build fetches the brand files and the plugin READMEs first.
export default async (): Promise<Config> => {
  const {sites, plugins} = await fetchSources();
  // The CedarLoom sites from brand/sites.json, in their order, each in the same tab. Home and the Orca plugins (the hub
  // and plugin pages) are this site's own pages.
  const siteLinks = sites
    .sort((a, b) => a.order - b.order)
    .map(({label, url}) =>
      url === site || url === `${site}orca/` ? {label, to: url.slice(site.length - 1)} : {label, href: url, target: '_self'},
    );
  const orcaPages = `^/(orca|${plugins.map(({name}) => name).join('|')})/`;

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
          // The plugin READMEs, one page each at /<name>/, and their hub at /orca/ (sidebars.ts).
          docs: {
            path: `${generated}/readmes`,
            routeBasePath: '/',
            sidebarPath: './sidebars.ts',
            breadcrumbs: false,
            beforeDefaultRemarkPlugins: [
              [readmeLinks, {bases: Object.fromEntries(plugins.map(({name, repo, tag}) => [`${name}.md`, {repo, tag}]))}],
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
        items: siteLinks.map((link) => ({
          ...link,
          position: 'left' as const,
          // Home is active on the home page alone, not under every path that starts with /.
          ...('to' in link && {activeBaseRegex: link.to === '/' ? '^/$' : orcaPages}),
        })),
      },
      footer: {
        links: [
          ...siteLinks,
          {label: 'GitHub', href: repo, target: '_self'},
          {label: 'License', href: `${repo}/blob/main/LICENSE`, target: '_self'},
        ],
        copyright: 'Code and docs under the MIT license. The CedarLoom name and logos are not.',
      },
    } satisfies Preset.ThemeConfig,
  };
};
