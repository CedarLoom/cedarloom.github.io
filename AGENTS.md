# AGENTS.md

## Commands

- `npm ci --ignore-scripts`: install.
- `npm run typecheck`, `npm test` and `npm run build`: run all three after your last edit, before every push. Never use `--no-verify`.
- `npm run serve`: the built site, with search. `npm start` has live reload but no search.
- `gh pr checks --watch --interval 30`: wait for CI with this, don't poll.

## Code

- Brand tokens, fonts, logos and the product list come from `@cedarloom/brand`. Change them there, then move the exact version in `package.json` to the release that has the change.
- Remove what your change replaces, with every reference to it. No shims, no fallbacks to old paths or formats, no commented-out code.
- Keep the redirects of moved public URLs, such as `static/plugins/` and `static/orca/`.
- Each workflow job gets the least `permissions` it needs.
- No em dashes or emojis in tracked text. No check catches them here.

## Every change considers

- Light and dark color schemes.
- A 390 px wide screen without sideways scroll.

## Tests

- Do not add tests by default. Add one only when a silent failure would be costly, nothing else catches it, it fails with the change reverted, its expected values are hardcoded, and it runs at the layer that owns the behavior ([Testing](https://github.com/LandinHaus/handbook/blob/main/docs/testing.md#when-to-add-a-test)).
