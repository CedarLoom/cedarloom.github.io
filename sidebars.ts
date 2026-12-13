import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import {plugins} from './scripts/sources.mts';

// The sidebar of the plugin pages: a link back to the hub at /integrations/ (src/pages/integrations.tsx), then one page
// per plugin README.
export default {
  plugins: [
    {
      type: 'category',
      label: 'Integrations',
      collapsible: false,
      items: [{type: 'link', label: 'All integrations', href: '/integrations/'}, ...plugins.map(({name}) => name)],
    },
  ],
} satisfies SidebarsConfig;
