import { useEffect, useRef } from "react";
import { ArrowUpRight, Map, Orbit } from "lucide-react";
import Link from "next/link";
export const starMap = "/star-map";

export function Navigation({ map, section, base }) {
  return (
    <nav
      className="mr-8.5 ml-auto flex items-center gap-9 text-[15px] font-medium text-muted compact:mr-[1.5vw] compact:gap-[2.5vw] tablet:gap-[1.8vw] tablet:text-[14px] phone:order-3 phone:mx-0 phone:w-full phone:justify-between phone:gap-1 phone:text-[clamp(12px,3.4vw,15px)]"
      aria-label="Portfolio"
    >
      <Link
        className="nav-link"
        href="/"
        aria-current={!section && !map ? "page" : undefined}
      >
        Home
      </Link>
      {["Blog", "Videos", "Connect"].map((name) => (
        <Link
          key={name}
          className="nav-link"
          href={base + "/" + name.toLowerCase()}
          aria-current={section === name.toLowerCase() ? "page" : undefined}
        >
          {name}
        </Link>
      ))}
      <Link
        href={map ? "/" : starMap}
        className="nav-link gap-2 whitespace-nowrap text-accent phone:gap-1"
      >
        <Map className="phone:hidden" />{" "}
        {map ? "Exit Star Map" : "Enter Star Map"}
      </Link>
    </nav>
  );
}

function Galaxy({ light }) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    ctx.clearRect(0, 0, 640, 640);
    // Let deep blue and violet dust stand out against the daylight sky.
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    const [core, stars, inner, outer] = light
      ? ["#ff953c", "#e348a7", "#682adb", "#1354cc"]
      : ["#ffbd86", "#ff89dc", "#9764ff", "#62bcff"];
    // Keep the same star clusters when switching between views.
    let seed = 42;
    const random = () =>
      (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const noise = () => random() + random() + random() - 1.5;
    for (let i = 0; i < 26000; i++) {
      const r = random();
      const angle =
        ((i % 3) * Math.PI * 2) / 3 +
        5.1 * Math.log(1 + r * 2) +
        noise() * 0.44;
      const radius = r * 282 + noise() * 16;
      const x = 320 + Math.cos(angle) * radius;
      const y = 320 + Math.sin(angle) * radius + noise() * 18;
      const mist = i < 5000;
      const size = mist ? 6 + random() * 18 : 0.6 + random() ** 5 * 3;
      ctx.globalAlpha = (mist ? 0.019 : 0.85) * (1 - r ** 2);
      ctx.fillStyle =
        r < 0.18 ? core : i % 4 === 0 ? stars : r < 0.55 ? inner : outer;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [light]);
  return (
    <span className="galaxy" aria-hidden="true">
      <canvas ref={canvas} width="640" height="640" />
    </span>
  );
}

// On the chart the galaxy is a flight destination, just like a planet.
export function Portal({ exit = false, light }) {
  return exit ? (
    <button className="destination portal" data-page="universe">
      <Galaxy light={light} />
      <span className="map-label">
        <Orbit /> Exit Star Map
      </span>
    </button>
  ) : (
    <Link className="portal" href={starMap}>
      <Galaxy light={light} />
      <span className="portal-label">
        Enter Star Map <ArrowUpRight />
      </span>
    </Link>
  );
}
