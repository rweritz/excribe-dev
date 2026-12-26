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
