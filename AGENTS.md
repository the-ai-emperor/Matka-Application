<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

there are common rules inside .ai folder make sure to use respectively according to task. Start with `.ai/index.md` for routing:

- `.ai/index.md` : workspace map and task router
- `.ai/structure.md` : monorepo boundaries, `apps/` vs `packages/`, strict `server/` isolation
- `.ai/packages.md` : creating & exporting workspace packages (`packages/*`)
- `.ai/general.md` : coding standards, minimalist UI copy, verification commands
- `.ai/db/` : database schema, views, SQL, and migrations (`packages/database`)
- `.ai/backend/` : package `server/` core logic & app actions/routes/webhooks
- `.ai/frontend/` : global UI (`packages/ui`), domain UI (`packages/<service>`), and app UI (`apps/*`)
