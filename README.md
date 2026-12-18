# cedarloom.github.io

[![Sponsor](https://img.shields.io/badge/Sponsor-eikelandin-db61a2?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/eikelandin)

The CedarLoom organization site at https://cedarloom.github.io/. Its home page presents CedarLoom, and its top bar and footer link the CedarLoom sites from the `sites.json` of `@cedarloom/design-tokens`. The home page also renders an Acknowledgements section from `src/data/acknowledgements.json`. The owner curates that list, and each entry also appears in the README of the repositories it concerns. The Integrations section has a hub at `/integrations/`, which lists the plugins with their program, and a page per plugin at `/orca-cedarloom/`, `/orca-ponytail/` and `/orca-cswap/`, each built from the plugin's README at its newest release. The programs and plugins are data in `scripts/sources.mts`. `/plugins/` and `/orca/`, the hub's old addresses, redirect to `/integrations/`.

The search in the top bar is [Pagefind](https://pagefind.app/). `npm run build` indexes the built site into `build/pagefind/`, so search works under `npm run serve`. Under `npm start` the button stays empty and the browser logs the two missing Pagefind files. It indexes the home page, the hub and the plugin pages.

## Development

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm run build
npm run serve
```

Use `npm start` for live reload at `http://localhost:3000/` without Pagefind search. The build fetches plugin metadata from the GitHub API; set `GITHUB_TOKEN` if you hit the anonymous rate limit. [AGENTS.md](https://github.com/CedarLoom/cedarloom.github.io/blob/main/AGENTS.md) lists the repository rules and checks.
