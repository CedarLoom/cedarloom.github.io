# AGENTS.md

## Commands

- `npm ci --ignore-scripts`: install. The site needs no install scripts.
- `npm run typecheck`, `npm test` and `npm run build`: the changed-files check. CI runs all three (plus `actionlint` and `zizmor`) on each pull request in `.github/workflows/checks.yml`, on Node.js 22. `npm run typecheck` first runs `scripts/tsconfig-standard.mjs`, which fails when a tracked tsconfig, or a config a project reference names, is not strict, turns off a strict flag, or lacks `noUncheckedIndexedAccess`, `noImplicitOverride` or `noFallthroughCasesInSwitch`.
- `npm run serve`: serves the built site from `build/` with Pagefind search enabled.
- `npm start`: the site at `http://localhost:3000/` with live reload (without the Pagefind search index).
- Before every push, after your last edit: run the changed-files check. Never use `--no-verify`.
- Don't poll CI: wait with `gh pr checks --watch --interval 30`.

## Repo rules

- The build fetches what it shows (`scripts/sources.mts`): the brand tokens, fonts, logos and `brand/sites.json` from CedarLoom/cedarloom at the commit in `brandCommit`, and each Orca plugin's README at its newest release. Nothing fetched is committed; it lands in `generated/`.
- A brand change reaches this site when `brandCommit` moves to a commit that has it.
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
