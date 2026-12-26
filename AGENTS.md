# Development instructions

- Work from the repository root. See README.md for the npm commands and content format.
- Keep Markdown loading and route generation in the App Router server page at `app/[[...path]]/page.jsx`. Use the shared client layout for navigation and browser-only state.
- Keep the two navigation modes consistent. Check direct page loads and transitions between Universe, Star Map and the reader.
- Keep sound opt-in and honor reduced motion. Verify desktop and mobile layouts in both themes for visual changes.
- Run `npm run build` and `npm test` before submitting changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
