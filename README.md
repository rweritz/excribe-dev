# EXCRIBE.DEV

The portfolio runs on the Next.js App Router. The Universe and Star Map share a persistent layout, so changing sections keeps the theme, sound and motion controls in place.

## Development

Use Node.js 22 or 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open [the portfolio](http://localhost:3000). Select a planet or use the header. The galaxy opens the Star Map. Fly with WASD, arrow keys or a pointer. Escape returns to the list or to the originating view.

## Build and test

```sh
npm run build
npm start
```

The build prerenders the routes into `.next/`. Deploy from the repository root using the Next.js preset.

Install Chromium once with `npx playwright install chromium`. Run `npm test` to launch a separate server on port 3100 and run the Playwright suite.

## Styling

Tailwind CSS v4 runs through PostCSS for development and production. Use utilities
in JSX for layout, spacing, typography and responsive UI. Shared controls and
Markdown typography live in the component layer of `app/globals.css`.

Define shared values and theme overrides in `app/tokens.css`. The `@theme inline`
mappings let utilities such as `text-accent` and `bg-panel` follow the active theme.
Keep planet artwork in `app/style.css`, flight effects in `app/star-map.css` and
the galaxy and orbital transitions in `app/combined.css`. Check the Universe,
Star Map and reader in both themes and with reduced motion.

## Content

- Markdown posts in `src/content/blog/` use frontmatter fields `title`, `slug`, `date` (quoted ISO date), `excerpt` and `tags`. A post's slug determines its public URL under `/blog/`.
- The video list and social profiles live in `app/[[...path]]/page.jsx`. Images and planet textures live in `public/`.
- `/blog`, `/videos` and `/connect` are accessible from the home page. Their `/star-map` counterparts return to the flight view. The previous `/contact` URL redirects to `/connect`.
