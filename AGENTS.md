# AGENTS.md

## Commands

- `npm ci --ignore-scripts`: install. The site needs no install scripts.
- `npm run typecheck`, `npm test` and `npm run build`: the changed-files check. CI runs all three (its `gates` job adds actionlint, zizmor and dependency review) on each pull request in `.github/workflows/ci.yml`, on Node.js 22. `npm run typecheck` first runs `tsconfig-standard` from `@landinhaus/workflows`, which fails when a tracked tsconfig, or a config a project reference names, is not strict, turns off a strict flag, or lacks `noUncheckedIndexedAccess`, `noImplicitOverride` or `noFallthroughCasesInSwitch`.
- `npm run serve`: serves the built site from `build/` with Pagefind search enabled.
- `npm start`: the site at `http://localhost:3000/` with live reload (without the Pagefind search index).
- Before every push, after your last edit: run the changed-files check. Never use `--no-verify`.
- Don't poll CI: wait with `gh pr checks --watch --interval 30`.

## Repo rules

- The brand tokens, fonts, logos and `products.json` come from `@cedarloom/brand`, pinned to an exact version in `package.json`. `src/css/custom.css` imports its `tokens.css`, which loads the fonts.
- The build gathers what it shows (`scripts/sources.mts`): it copies the logos from the package, fetches the README of each product whose repository serves no Pages site (Pages off, or none of its five newest `github-pages` deployments succeeded) at its newest release and writes `releases.json`, the tag of each. Nothing gathered is committed; it lands in `generated/`.
- A brand change reaches this site when `package.json` moves to the tarball of a release that has it.
- The Pages workflow deploys from `main` on each push, daily and on `workflow_dispatch`. `released.yml` starts it every six hours when a fetched README's repository now serves its own Pages site, or has a newest release other than the one the live `releases.json` names.
- The search merges the Pagefind index of each docs site that publishes one into the hub's, and names the others in its footer; the build asks each site, and fails when a merged result would not link its site (`scripts/search-check.mts`).
- Lychee checks the links, run from its release image (`.github/actions/lychee`, bumped by Dependabot): CI those within the built site, offline; `links.yml` daily every link of every page of every live docs site (`scripts/live-pages.mts`).
- Every action is pinned to a full commit SHA with its version comment; each job gets the least `permissions` it needs; checkouts use `persist-credentials: false`.
- No em dashes or emojis in tracked text.

## Tests

- Add a test only when it fails with the change reverted, hardcodes its expected values and runs at the layer that owns the behavior.

## Every change considers

- Light and dark color schemes, and a 390 px wide screen without sideways scroll.
- Clean slate: a change that replaces something removes the old form with every reference to it. No shims, fallbacks to old paths or formats, or commented-out code. Keep deliberate redirects of moved public URLs, such as `static/plugins/` and `static/orca/`.

## Pointers

- Commit subjects and pull request titles: [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).
