import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import {plugins} from './scripts/sources.mts';

// The sidebar of the plugin pages: a link back to the hub at /plugins/ (src/pages/plugins.tsx), then one page per
// plugin README.
export default {
  plugins: [
    {
      type: 'category',
      label: 'Plugins',
      collapsible: false,
      items: [{type: 'link', label: 'All plugins', href: '/plugins/'}, ...plugins.map(({name}) => name)],
    },
  ],
} satisfies SidebarsConfig;
