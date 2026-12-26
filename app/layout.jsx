import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/jersey-10/latin-400.css";
import "./style.css";
import "./star-map.css";
import "./combined.css";
import Portfolio from "./portfolio";

export const metadata = {
  title: { default: "EXCRIBE.DEV", template: "EXCRIBE.DEV | %s | @rweritz" },
  description:
    "Rüdiger’s notes and videos on .NET, cloud, and developer tools.",
  icons: { icon: "/favicon.ico" },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Portfolio>{children}</Portfolio>
      </body>
    </html>
  );
}
