"use client";
import { useEffect, useRef, useState } from "react";
import {
  Orbit,
  Sun,
  Moon,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Terminal,
  Rocket,
  X,
  Play,
  Pause,
  AudioLines,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Bridge from "./bridge";
import Markdown from "react-markdown";

const modes = ["Universe", "Terminal", "Bridge"];
const icons = [Orbit, Terminal, Rocket];
const links = {
  GitHub: "github.com/rweritz",
  LinkedIn: "linkedin.com/in/rweritz",
  YouTube: "youtube.com/@rweritz",
  X: "x.com/rweritz",
};
const videos = [
  [
    "backstage-dotnet-template",
    "Run Backstage locally and create a service template",
    "VIzrTpOHh9w",
  ],
  [
    "secure-dotnet-docker",
    "Create a small and secure .NET 6 Web API Docker image",
    "jHGv6joW2wQ",
  ],
  [
    "distributed-lock",
    "Use a distributed lock in a .NET application",
    "5YtAUk7k9bY",
  ],
];
const destinations = ["blog", "videos", "contact"];
function Sky({ active, select }) {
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
            <a
              key={name}
              href={"#universe/" + name}
              className={"world " + name + " slot" + slot}
              aria-label={"Open " + name}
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
            </a>
          );
        })}
        <div className="orbit-controls">
          <button
            aria-label="Previous planet"
            onClick={() => select((active + 2) % 3)}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">0{active + 1} / 03</span>
          <button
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
function Globe() {
  const output = useRef();
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let angle = 0;
    function draw() {
      if (getComputedStyle(output.current).display === "none") return;
      let buffer = "";
      for (let j = -15; j <= 15; j++) {
        for (let i = -25; i <= 25; i++) {
          const x = i / 25,
            y = j / 15;
          const depth = 1 - x * x - y * y;
          if (depth < 0) {
            buffer += " ";
            continue;
          }
          const z = Math.sqrt(depth);
          const u = Math.atan2(x, z) + angle,
            v = Math.asin(y);
          const surface =
            Math.sin(4 * u + Math.cos(6 * v)) +
            Math.sin(7 * v + Math.sin(3 * u)) +
            Math.sin(11 * u + 9 * v) * 0.55;
          const grid =
            Math.abs(Math.sin(u * 6)) < 0.12 ||
            Math.abs(Math.sin(v * 6)) < 0.12;
          buffer +=
            z < 0.25
              ? "*"
              : surface > 0.35
                ? surface > 1
                  ? "#"
                  : "+"
                : grid
                  ? ":"
                  : ".";
        }
        buffer += "\n";
      }
      output.current.textContent = buffer;
      angle += 0.036;
    }
    draw();
    const timer = setInterval(() => {
      if (!motion.matches && !document.hidden) draw();
    }, 110);
    return () => clearInterval(timer);
  }, []);
  return <pre ref={output} className="globe" aria-hidden="true" />;
}
function PixelName() {
  // Five columns per glyph, encoded as row masks.
  const R = [30, 17, 17, 30, 20, 18, 17];
  const letters = [
    R,
    [10, 0, 17, 17, 17, 17, 14],
    [30, 17, 17, 17, 17, 17, 30],
    [31, 4, 4, 4, 4, 4, 31],
    [15, 16, 16, 23, 17, 17, 15],
    [31, 16, 16, 30, 16, 16, 31],
    R,
  ];
  return (
    <svg viewBox="0 0 42 8" aria-hidden="true">
      {letters.map((rows, i) =>
        rows.map((bits, y) =>
          Array.from({ length: 5 }, (_, x) =>
            bits & (16 >> x) ? (
              <rect
                key={i + "-" + y + "-" + x}
                x={6 * i + x}
                y={y}
                width=".96"
                height=".96"
              />
            ) : null,
          ),
        ),
      )}
    </svg>
  );
}
function Console({ open, theme }) {
  const [lines, write] = useState([]);
  const [value, type] = useState("");
  const log = useRef();
  const [banner, showBanner] = useState(true);
  const [cursor, seek] = useState(0);
  const field = useRef();

  const commands = ["whoami", "blog", "videos", "contact", "theme", "clear"];
  function run(input) {
    const cmd = input.trim().toLowerCase();
    type("");
    if (!cmd) return;
    seek(0);
    field.current.focus();
    if (cmd === "clear") {
      showBanner(false);
      return write([]);
    }
    let result = "Unknown command. Type help.";
    if (cmd === "help") result = commands.join(" / ");
    if (cmd === "whoami")
      result =
        "Rüdiger • @rweritz • Tech enthusiast writing about .NET, Docker and developer tools.";
    if (cmd === "theme") {
      theme();
      result = "Color mode switched.";
    }
    if (["blog", "videos", "contact"].includes(cmd)) {
      open(cmd);
      result = "Opened " + cmd;
    }
    write([...lines, [cmd, result]]);
  }
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);
  return (
    <section className="console">
      <div className="bar">
        <span>◈ EXCRIBE OS v1.0</span>
        <span>TTY01 &nbsp; ● ONLINE</span>
      </div>
      <div ref={log} className="log">
        {banner && (
          <>
            {!lines.length && <Globe />}
            <div className="boot">[ OK ] Session initialized · 9600 baud</div>
            <div>guest@excribe:~$ whoami</div>
            <h1 aria-label="Rüdiger">
              <PixelName />
            </h1>
            <p>Tech enthusiast. Building with .NET, Docker &amp; AI.</p>
            <p>
              Type <strong>help</strong> for commands or use the keys below.
            </p>
          </>
        )}
        {lines.map(([cmd, result], i) => (
          <div key={i}>
            $ {cmd}
            <p>{result}</p>
          </div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(value);
          }}
        >
          guest@excribe:~$ {!value && <span className="cursor" />}
          <input
            autoFocus
            aria-label="Command"
            ref={field}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            value={value}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                const n = Math.max(
                  0,
                  Math.min(
                    lines.length,
                    cursor + (e.key === "ArrowUp" ? 1 : -1),
                  ),
                );
                seek(n);
                type(n ? lines.at(-n)[0] : "");
              }
            }}
          />
          <button aria-label="Run command">
            <ArrowRight />
          </button>
        </form>
      </div>
      <div className="commands">
        {commands.map((c, i) => (
          <button key={c} onClick={() => run(c)}>
            <b>0{i + 1}</b>
            {c}
          </button>
        ))}
      </div>
    </section>
  );
}
export default function Portfolio({ posts }) {
  const [mode, setMode] = useState(0),
    [light, setLight] = useState(false),
    [paused, pause] = useState(false),
    [page, setPage] = useState(null);
  const dialog = useRef();
  const [active, select] = useState(0);
  const [target, travel] = useState(null);
  function open(next) {
    if (mode === 0 && !page && destinations.includes(next)) {
      location.hash = "universe/" + next;
      return;
    }
    if (!next && location.hash.startsWith("#universe/"))
      history.replaceState(null, "", "#universe");
    travel(null);
    setPage(next);
  }
  useEffect(() => {
    const sync = () => {
      const [view, section] = location.hash.slice(1).split("/");
      const index = Math.max(
        0,
        modes.findIndex((m) => m.toLowerCase() === view),
      );
      setMode(index);
      setPage(null);
      travel(
        view === "universe" && destinations.includes(section) ? section : null,
      );
    };
    sync();
    setLight(localStorage.theme === "light");
    pause(matchMedia("(prefers-reduced-motion: reduce)").matches);
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (!target) return;
    const index = destinations.indexOf(target);
    select(index);
    const timer = setTimeout(
      () => {
        setPage(target);
        travel(null);
      },
      paused ? 0 : 650,
    );
    return () => clearTimeout(timer);
  }, [target, paused]);
  useEffect(() => {
    if (page) dialog.current.showModal();
    else dialog.current.close();
    dialog.current.scrollTop = 0;
  }, [page]);
  function theme() {
    localStorage.theme = light ? "dark" : "light";
    setLight(!light);
  }
  return (
    <main
      className={
        modes[mode] + " " + (light ? "light " : "") + (paused ? "paused" : "")
      }
      onPointerMove={(e) => {
        if (!paused && !mode) {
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
      {!mode && (
        <Sky
          active={active}
          select={(index) => {
            travel(null);
            history.replaceState(null, "", "#universe");
            select(index);
          }}
        />
      )}
      <header>
        <button className="brand" onClick={() => open(null)}>
          <Orbit />
          excribe<span>.dev</span>
        </button>
        {mode === 2 ? (
          <h1 className="ship-title">Command bridge</h1>
        ) : (
          <nav>
            {["Home", "Blog", "Videos", "Contact"].map((name, i) => (
              <button
                key={name}
                onClick={() => open(i ? name.toLowerCase() : null)}
              >
                {name}
              </button>
            ))}
          </nav>
        )}
        <button
          className="theme"
          onClick={theme}
          aria-label={"Switch to " + (light ? "dark" : "light") + " mode"}
        >
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      <div className="stage" key={mode}>
        {mode === 0 ? (
          <section className="hero">
            <div className="handle">
              <img src="/about.jpg" alt="Rüdiger" />
              @rweritz
            </div>
            <h1>
              Hey, I’m
              <br />
              <span>Rüdiger.</span>
            </h1>
            <p>
              A tech enthusiast exploring .NET, cloud, and AI.
              <br />I build things and share what I learn.
            </p>
            <div className="actions">
              <button onClick={() => open("blog")}>
                <BookOpen />
                Read blog
              </button>
              <button onClick={() => open("contact")}>
                Get in touch
                <ArrowUpRight />
              </button>
            </div>
          </section>
        ) : mode === 1 ? (
          <Console open={open} theme={theme} />
        ) : (
          <Bridge open={open} paused={paused} />
        )}
      </div>
      <footer>
        {mode !== 1 && <Sound />}
        <div className="switch">
          {modes.map((m, i) => {
            const Icon = icons[i];
            return (
              <a
                key={m}
                aria-current={mode === i ? "page" : undefined}
                href={"#" + m.toLowerCase()}
              >
                <Icon />
                {m}
              </a>
            );
          })}
        </div>
        {mode !== 1 && (
          <button onClick={() => pause(!paused)}>
            {paused ? <Play /> : <Pause />}
            {paused ? "Resume" : "Pause"} motion
          </button>
        )}
      </footer>
      <dialog
        ref={dialog}
        onCancel={() => open(null)}
        onClick={(e) => {
          if (e.target === dialog.current) open(null);
        }}
      >
        <article>
          <div className="row">
            {page?.content ? (
              <button onClick={() => open("blog")}>
                <ChevronLeft /> Blog
              </button>
            ) : (
              <h2>{page}</h2>
            )}
            <button aria-label="Close" onClick={() => open(null)}>
              <X />
            </button>
          </div>
          {page === "contact" &&
            Object.entries(links).map(([name, url]) => (
              <a key={name} href={"https://" + url}>
                {name}
                <ArrowUpRight />
              </a>
            ))}
          {page === "videos" &&
            videos.map(([image, title, id]) => (
              <a key={id} href={"https://youtu.be/" + id}>
                <img width="110" src={"/" + image + ".webp"} alt="" />
                {title}
                <ArrowUpRight />
              </a>
            ))}
          {page === "blog" &&
            posts.map((post) => (
              <button key={post.slug} onClick={() => open(post)}>
                <div>
                  <small>{post.date}</small>
                  <h3>{post.title}</h3>
                  {post.excerpt}
                </div>
                <ArrowRight />
              </button>
            ))}
          {page?.content && <Markdown>{page.content}</Markdown>}
        </article>
      </dialog>
    </main>
  );
}
