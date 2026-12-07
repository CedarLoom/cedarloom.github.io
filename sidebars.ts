import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import {plugins} from './scripts/sources.mts';

// The sidebar of the plugin pages: the hub at /orca/, which lists the plugins with their descriptions, then one page
// per plugin README.
export default {
  orca: [
    {
      type: 'category',
      label: 'Orca plugins',
      collapsible: false,
      link: {
        type: 'generated-index',
        slug: '/orca/',
        title: 'Orca plugins',
        description: "Plugins for Orca, an app for running coding agents. Each page shows the plugin's README at its newest release.",
      },
      items: plugins,
    },
  ],
} satisfies SidebarsConfig;
