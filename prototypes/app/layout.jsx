import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
export const metadata = { title: "Rüdiger • EXCRIBE.DEV" };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
import "./bridge.css";
