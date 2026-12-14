# cedarloom.github.io

The CedarLoom organization site at https://cedarloom.github.io/. Its home page presents CedarLoom, and its top bar and footer link the CedarLoom sites from `brand/sites.json`. The Integrations section has a hub at `/integrations/`, which lists the plugins with their program, and a page per plugin at `/orca-cedarloom/`, `/orca-ponytail/` and `/orca-cswap/`, each built from the plugin's README at its newest release. The programs and plugins are data in `scripts/sources.mts`. `/plugins/` and `/orca/`, the hub's old addresses, redirect to `/integrations/`.

The search in the top bar is [Pagefind](https://pagefind.app/). `npm run build` indexes the built site into `build/pagefind/`, so search works under `npm run serve`. Under `npm start` the button stays empty and the browser logs the two missing Pagefind files. It indexes the home page, the hub and the plugin pages.
