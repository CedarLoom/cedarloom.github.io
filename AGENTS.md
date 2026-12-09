# AGENTS.md

## Commands

- `pnpm install --frozen-lockfile --ignore-scripts`: install. Use the pnpm version that `packageManager` in `package.json` pins; pnpm does not switch to it by itself. The site needs no install scripts.
- `pnpm run typecheck`, `pnpm test` and `pnpm run build`: the changed-files check. CI runs all three on each pull request in `.github/workflows/checks.yml`, on Node.js 22.
- `pnpm start`: the site at `http://localhost:3000/` with live reload.
- Before every push, after your last edit: run the changed-files check. Never use `--no-verify`.
- Don't poll CI: wait with `gh pr checks --watch --interval 30`.

## Repo rules

- The build fetches what it shows (`scripts/sources.mts`): the brand tokens, fonts, logos and `brand/sites.json` from CedarLoom/cedarloom at the commit in `brandCommit`, and each Orca plugin's README at its newest release. Nothing fetched is committed; it lands in `generated/`.
- A brand change reaches this site when `brandCommit` moves to a commit that has it.
- The Pages workflow deploys from `main` on each push, daily and on `workflow_dispatch`, so a new plugin release appears without a commit here.
- Every action is pinned to a full commit SHA with its version comment; each job gets the least `permissions` it needs; checkouts use `persist-credentials: false`.
- No em dashes or emojis in tracked text.

## Tests

- Add a test only when it fails with the change reverted, hardcodes its expected values and runs at the layer that owns the behavior.

## Every change considers

- Light and dark color schemes, and a 390 px wide screen without sideways scroll.
- Clean slate: a change that replaces something removes the old form with every reference to it. No shims, fallbacks to old paths or formats, or commented-out code.

## Pointers

- Commit subjects and pull request titles: [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).
