"use client";
import { useEffect, useRef, useState } from "react";
import {
  Orbit,
  Sun,
  Moon,
  ArrowUpRight,
  Play,
  Pause,
  AudioLines,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import StarMap from "./star-map";
import { starMap, Navigation, Portal } from "./combined";

const destinations = ["blog", "videos", "connect"];
function Sky({ active, select, base, section }) {
  const canvas = useRef();
  useEffect(() => {
    function draw() {
      const el = canvas.current,
        w = (el.width = innerWidth * 2),
        h = (el.height = innerHeight * 2),
        c = el.getContext("2d");
      for (let i = 0; i < (w * h) / 2400; i++) {
        const x = Math.random() * w,
          y = Math.random() * h,
          r = Math.random() ** 6 * 2.6 + 0.5;
        c.fillStyle = i % 3 ? "white" : "#8fcaff";
        c.globalAlpha = 0.22 + Math.random() * 0.78;
        c.shadowBlur = r > 2 ? 9 : 0;
        c.shadowColor = "#649dff";
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
        if (i % 140 === 0) {
          c.fillRect(x - 9, y, 18, 1);
          c.fillRect(x, y - 10, 1, 20);
        }
      }
    }
    draw();
    addEventListener("resize", draw);
    return () => removeEventListener("resize", draw);
  }, []);
  return (
    <>
      <canvas ref={canvas} />
      <div className="meteor" />
      <div className="scene" role="group" aria-label="Planet navigation">
        {destinations.map((name, i) => {
          const slot = (i - active + 3) % 3;
          return (
            <Link
              key={name}
              href={base + "/" + name}
              className={"world " + name + " slot" + slot}
              aria-label={"Open " + name}
              aria-current={section === name ? "page" : undefined}
            >
              <div className="float" aria-hidden="true">
                {i === 0 && <div className="rings" />}
                <div className="planet" />
                {i === 0 && <div className="rings front" />}
              </div>
              <span>
                {name}
                <ArrowUpRight />
              </span>
            </Link>
          );
        })}
        <div
          className="pointer-events-auto absolute top-[114%] flex w-full items-center justify-center gap-4 font-mono text-[13px] whitespace-nowrap phone:top-[132%] phone:gap-2.5 short:top-[113%] short:gap-2 phone:short:top-[132%]"
          hidden={!!section}
        >
          <button
            className="control size-9.5 flex-none hover:bg-action hover:text-white"
            aria-label="Previous planet"
            onClick={() => select((active + 2) % 3)}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">0{active + 1} / 03</span>
          <button
            className="control size-9.5 flex-none hover:bg-action hover:text-white"
            aria-label="Next planet"
            onClick={() => select((active + 1) % 3)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </>
  );
}
function Sound() {
  const audio = useRef();
  const [on, set] = useState(false);
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  function toggle() {
    if (on) {
      audio.current.close();
      audio.current = null;
    } else {
      const a = (audio.current = new AudioContext());
      for (const f of [110, 164.81, 220.3, 277.18, 329.63]) {
        const o = a.createOscillator(),
          g = a.createGain();
        o.frequency.value = f;
        g.gain.value = 0;
        g.gain.linearRampToValueAtTime(2 / f, a.currentTime + 1);
        o.connect(g).connect(a.destination);
        o.start();
      }
    }
    set(!on);
  }
  return (
    <button onClick={toggle} aria-pressed={on}>
      <AudioLines /> Sound {on ? "on" : "off"}
    </button>
  );
}

export default function Portfolio({ children }) {
  const router = useRouter();
  const path = usePathname();
  const map = path === starMap;
  const base = map || path.startsWith(starMap + "/") ? starMap : "";
  const [section, slug] = path.slice(base.length + 1).split("/");
  const [light, setLight] = useState(false);
  const [paused, pause] = useState(false);
  const [active, select] = useState(0);

  useEffect(() => {
    setLight(localStorage.theme === "light");
    pause(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (path === "/") return;
    function escape(event) {
      if (event.key === "Escape") {
        router.push(slug ? base + "/" + section : map ? "/" : base || "/");
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [router, path, map, base, section, slug]);

  function theme() {
    localStorage.theme = light ? "dark" : "light";
    setLight(!light);
  }

  return (
    <main
      className={[
        "Combined relative isolate flex flex-col overflow-hidden bg-surface px-[5vw] text-ink",
        map
          ? "StarMap h-[max(100dvh,570px)] short:h-[max(100dvh,390px)] phone:short:h-[max(100dvh,475px)]"
          : "Universe",
        section ? "reading h-dvh" : "min-h-svh",
        light && "light",
        paused && "paused",
      ]
        .filter(Boolean)
        .join(" ")}
      onPointerMove={(e) => {
        if (!paused && path === "/") {
          e.currentTarget.style.setProperty(
            "--dx",
            (e.clientX / innerWidth - 0.5) * 24 + "px",
          );
          e.currentTarget.style.setProperty(
            "--dy",
            (e.clientY / innerHeight - 0.5) * 24 + "px",
          );
        }
      }}
    >
      {!map && (
        <>
          <Sky active={active} base={base} section={section} select={select} />
          <Portal light={light} />
        </>
      )}
      <header className="relative z-3 flex h-(--header) flex-none items-center justify-between gap-2.5 phone:flex-wrap phone:content-evenly phone:pt-2">
        <Link
          className={
            map
              ? "brand gap-0 font-pixel text-[36px] max-[851px]:text-[30px] narrow:text-[26px] short:text-[25px]"
              : "brand gap-0 text-[23px] font-bold tracking-[-1px] phone:text-[21px]"
          }
          href="/"
        >
          <Orbit
            className={
              map
                ? "mr-2.5 size-8 text-accent narrow:mr-1.5 narrow:w-6"
                : "mr-2.5 size-8 text-accent"
            }
          />
          excribe<span className="text-accent">.dev</span>
        </Link>
        <Navigation map={map} section={section} base={base} />
        <button
          className={`control size-10.5 phone:size-[37px] ${map ? "rounded-md short:size-8.5" : ""}`}
          onClick={theme}
          aria-label={"Switch to " + (light ? "dark" : "light") + " mode"}
        >
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      <div
        className={
          map
            ? "stage relative -mx-[5vw] flex-1"
            : section
              ? "stage absolute inset-y-0 right-0 left-(--rail) flex border-l border-line bg-surface/84 pt-(--header) backdrop-blur-[26px]"
              : "stage grid flex-1 items-center"
        }
        key={map ? "map" : "universe"}
      >
        {map && (
          <StarMap
            paused={paused}
            open={(target) =>
              router.push(target === "universe" ? "/" : starMap + "/" + target)
            }
          >
            <Portal exit light={light} />
          </StarMap>
        )}
        {children}
      </div>
      <footer
        className={`flex min-h-(--footer) items-center text-muted ${
          section
            ? "absolute bottom-0 left-0 w-(--rail) justify-evenly gap-2.5 phone:flex-col phone:justify-center phone:gap-0 phone:short:flex-row"
            : "relative justify-between gap-2.5"
        }`}
      >
        <Sound />
        <button onClick={() => pause(!paused)}>
          {paused ? <Play /> : <Pause />}
          {paused ? "Resume" : "Pause"} motion
        </button>
      </footer>
    </main>
  );
}
