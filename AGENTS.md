# AGENTS.md

## Commands

- `npm ci --ignore-scripts`: install. The site needs no install scripts.
- `npm run typecheck`, `npm test` and `npm run build`: the changed-files check. CI runs all three (plus `actionlint` and `zizmor`) on each pull request in `.github/workflows/checks.yml`, on Node.js 22. `npm run typecheck` first runs `tsconfig-standard` from `@landinhaus/workflows`, which fails when a tracked tsconfig, or a config a project reference names, is not strict, turns off a strict flag, or lacks `noUncheckedIndexedAccess`, `noImplicitOverride` or `noFallthroughCasesInSwitch`.
- `npm run serve`: serves the built site from `build/` with Pagefind search enabled.
- `npm start`: the site at `http://localhost:3000/` with live reload (without the Pagefind search index).
- Before every push, after your last edit: run the changed-files check. Never use `--no-verify`.
- Don't poll CI: wait with `gh pr checks --watch --interval 30`.

## Repo rules

- The brand tokens, fonts, logos and `sites.json` come from `@cedarloom/design-tokens`, a release tarball of CedarLoom/cedarloom pinned in `package.json`. `src/css/custom.css` imports its `tokens.css`, which loads the fonts.
- The build gathers what it shows (`scripts/sources.mts`): it copies the logos from the package and fetches each Orca plugin's README at its newest release. Nothing gathered is committed; it lands in `generated/`.
- A brand change reaches this site when `package.json` moves to the tarball of a release that has it.
- The Pages workflow deploys from `main` on each push, daily and on `workflow_dispatch`, so a new release of a fetched README appears without a commit here.
- Every action is pinned to a full commit SHA with its version comment; each job gets the least `permissions` it needs; checkouts use `persist-credentials: false`.
- No em dashes or emojis in tracked text.

## Tests

- Add a test only when it fails with the change reverted, hardcodes its expected values and runs at the layer that owns the behavior.

## Every change considers

- Light and dark color schemes, and a 390 px wide screen without sideways scroll.
- Clean slate: a change that replaces something removes the old form with every reference to it. No shims, fallbacks to old paths or formats, or commented-out code. Keep deliberate redirects of moved public URLs, such as `static/plugins/` and `static/orca/`.

## Pointers

- Commit subjects and pull request titles: [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).

## CI deviations

- CI runs its own pull request checks (`checks.yml`) instead of calling the shared `gates.yml` of LandinHaus/workflows, as the CI checklist in LandinHaus/workflows [`docs/ci-conventions.md`](https://github.com/LandinHaus/workflows/blob/main/docs/ci-conventions.md) asks. [CedarLoom/.github#49](https://github.com/CedarLoom/.github/issues/49) moves them to `gates.yml` after the docs pass.
