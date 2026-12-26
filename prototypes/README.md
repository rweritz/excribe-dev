# EXCRIBE.DEV prototypes

From this directory run `npm ci` and `npm run dev` with Node 22 or 24.
Open port 3000. Use the switcher or link directly to `/#universe`, `/#terminal`, or `/#bridge`.
The theme is stored locally. Universe sound starts only on request.
Terminal accepts simulated portfolio commands only. Type `help` to see them.

Run `npm run build` then `npm start` for production.
Keep this directory inside the checkout. The server reads posts from
`../src/content/blog` at build time. The portrait and video thumbnails are local
copies. The video and social links are in `app/portfolio.jsx`.

Universe uses hash links `/#universe/blog`, `/#universe/videos` and
`/#universe/contact`. Select a planet to visit or use the arrows to browse.
Terminal supports command history with Up and Down. Use `clear` to clear the screen.

Bridge uses a cockpit view. Select a world or cycle with the course arrows, then engage the jump drive to open the corresponding section. Pause motion skips the flight.

## Styling

The Next.js app compiles Tailwind CSS v4 through PostCSS. Use utilities in JSX for
layout, spacing, typography and responsive behavior. Shared controls and generated
Markdown use Tailwind's component layer in `app/globals.css`.

Define theme values in `app/tokens.css`. The `@theme inline` mappings let utilities
such as `text-accent` and `bg-panel` follow the active mode and light theme.
Keep planet geometry, star fields, cockpit effects and animation in
`app/style.css` and `app/bridge.css`. Check both themes and reduced motion
when changing these effects.
