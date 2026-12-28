# cedarloom.github.io

[![Sponsor](https://img.shields.io/badge/Sponsor-eikelandin-db61a2?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/eikelandin)

The CedarLoom organization site at https://cedarloom.github.io/, the hub that links the docs of every CedarLoom product. Each product keeps its docs in its own repository, versioned with its releases. The `products.json` of `@cedarloom/brand` lists them and marks the main ones: the home page shows a card for each main product, and the top bar's Products menu, the product switcher every CedarLoom site shares, links their docs. A product whose repository serves no GitHub Pages site gets its page here at `/<repository name>/`, built from its README at its newest release. A product that ships inside another product's repository links its page of that one's docs, and `/<its name>/` redirects there. `/integrations/` lists the products that plug into another program, by program, and the footer links the rest. The home page also renders an Acknowledgements section from `src/data/acknowledgements.json`. The owner curates that list, and each entry also appears in the README of the repositories it concerns. `/sponsor/` lists the ways to give money, from `src/data/sponsor.json`; the top bar and footer link it. `/plugins/` and `/orca/`, the hub's old addresses, redirect to `/integrations/`. `/app/` and `/second-brain/`, the addresses of two former docs sites, redirect to where those docs are now.

The search in the top bar is [Pagefind](https://pagefind.app/). `npm run build` indexes the built site into `build/pagefind/`, so search works under `npm run serve`. Under `npm start` the button stays empty and the browser logs the two missing Pagefind files. It indexes the home page, `/integrations/`, `/sponsor/` and the product pages the hub publishes. The search also merges the live index of each CedarLoom docs site that publishes one at `pagefind/`, asked at build time, and its dialog names the sites without one.

## Development

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm run build
npm run serve
```

Use `npm start` for live reload at `http://localhost:3000/` without Pagefind search. The build fetches the metadata of every product from the GitHub API, with `GITHUB_TOKEN`, else the token of a signed-in `gh`, else anonymously. [AGENTS.md](https://github.com/CedarLoom/cedarloom.github.io/blob/main/AGENTS.md) lists the repository rules and checks.
