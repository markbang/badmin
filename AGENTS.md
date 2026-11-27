# AGENTS.md

- Use Bun. Before committing, run `bun run lint`, `bun run check`, `bun run test` and `bun run build` from the root.
- Shared components live in `packages/ui` and are built on ui-sdk. Before using ui-sdk, follow `.agents/skills/ui-sdk/SKILL.md` and read `packages/ui/node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `docs/core.md` there by heading, and read `docs/rendering.md` next to it.
- Brand assets live in `assets/brand`; see its README.
