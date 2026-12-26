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
        <div className="pointer-events-auto absolute top-[111%] flex w-full items-center justify-center gap-4 font-mono text-[13px] phone:top-[105%]">
          <button
            className="control size-9.5 hover:bg-action hover:text-white"
            aria-label="Previous planet"
            onClick={() => select((active + 2) % 3)}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">0{active + 1} / 03</span>
          <button
            className="control size-9.5 hover:bg-action hover:text-white"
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
  return (
    <pre
      ref={output}
      className="mt-3.5 hidden float-right rotate-12 font-mono text-[8px] leading-none opacity-85 select-none min-[930px]:block"
      aria-hidden="true"
    />
  );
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
    <section className="console relative m-auto w-[min(910px,88vw)] overflow-hidden rounded-[5px] border border-accent text-accent phone:mt-7">
      <div className="flex items-center justify-between gap-2.5 bg-accent px-4.5 py-2 text-[14px] font-bold tracking-[1px] text-panel tablet:px-2 tablet:text-[12px] tablet:tracking-normal">
        <span>◈ EXCRIBE OS v1.0</span>
        <span>TTY01 &nbsp; ● ONLINE</span>
      </div>
      <div
        ref={log}
        className="log h-[clamp(355px,46vh,540px)] overflow-auto p-[clamp(20px,3vw,40px)] wrap-anywhere tablet:h-[380px] tablet:text-[14px]"
      >
        {banner && (
          <>
            {!lines.length && <Globe />}
            <div className="mb-4.5 text-[13px] text-muted">
              [ OK ] Session initialized · 9600 baud
            </div>
            <div>guest@excribe:~$ whoami</div>
            <h1 className="text-[2em] font-bold" aria-label="Rüdiger">
              <PixelName />
            </h1>
            <p>Tech enthusiast. Building with .NET, Docker &amp; AI.</p>
            <p>
              Type <strong className="text-accent">help</strong> for commands or
              use the keys below.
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
          className="relative mt-5.5 flex items-center gap-2.5 text-[16px]"
          onSubmit={(e) => {
            e.preventDefault();
            run(value);
          }}
        >
          guest@excribe:~$ {!value && <span className="cursor" />}
          <input
            className="min-w-0 flex-1 outline-none"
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
      <div className="grid grid-cols-6 items-center gap-2.5 border-t border-dashed border-line px-[4%] py-4.5 tablet:grid-cols-3">
        {commands.map((c, i) => (
          <button
            className="control gap-2 px-0.5 py-2 text-[14px] hover:bg-selection hover:text-ink tablet:gap-1 tablet:text-[12px]"
            key={c}
            onClick={() => run(c)}
          >
            <b className="bg-accent px-[3px] py-px text-[12px] text-panel">
              0{i + 1}
            </b>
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
  const bridge = mode === 2;
  const terminal = mode === 1;
  return (
    <main
      className={[
        "relative isolate flex min-h-svh flex-col overflow-hidden text-ink",
        modes[mode],
        bridge
          ? "h-[max(100svh,740px)] bg-[#020713] tablet:h-[max(100svh,720px)]"
          : "bg-surface px-[6vw] tablet:px-[5vw]",
        terminal && "font-mono",
        light && "light",
        paused && "paused",
      ]
        .filter(Boolean)
        .join(" ")}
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
      <header
        className={
          bridge
            ? "absolute inset-x-[4%] top-0 z-3 flex h-[9%] items-center justify-between gap-2.5 text-[#effaff] tablet:h-[7%]"
            : "flex h-26 items-center justify-between gap-2.5 tablet:h-20 phone:h-[105px] phone:flex-wrap phone:pt-3"
        }
      >
        <button
          className={`gap-0 font-bold tracking-[-1px] text-[23px] ${bridge ? "tablet:text-[16px]" : "phone:text-[21px]"}`}
          onClick={() => open(null)}
        >
          <Orbit
            className={
              bridge
                ? "mr-2.5 size-8 text-aqua tablet:mr-[5px] tablet:w-[22px]"
                : "mr-2.5 size-8 text-accent"
            }
          />
          excribe
          <span className={bridge ? "text-aqua" : "text-accent"}>.dev</span>
        </button>
        {bridge ? (
          <h1 className="absolute left-1/2 -translate-x-1/2 font-mono text-[13px] tracking-[4px] whitespace-nowrap text-aqua uppercase tablet:right-[52px] tablet:left-auto tablet:translate-x-0 tablet:text-[10px] tablet:tracking-[1px]">
            Command bridge
          </h1>
        ) : (
          <nav className="mr-8.5 ml-auto flex items-center gap-9 text-[15px] font-medium text-muted tablet:mr-2.5 tablet:gap-4 phone:order-3 phone:mx-0 phone:w-full phone:justify-around phone:text-[14px]">
            {["Home", "Blog", "Videos", "Contact"].map((name, i) => (
              <button
                key={name}
                className="first:relative first:text-ink first:after:absolute first:after:-bottom-2.5 first:after:size-[5px] first:after:rounded-full first:after:bg-accent"
                onClick={() => open(i ? name.toLowerCase() : null)}
              >
                {name}
              </button>
            ))}
          </nav>
        )}
        <button
          className={`control size-10.5 phone:size-[37px] ${bridge ? "border-[#4c6984] bg-[#051325]" : ""}`}
          onClick={theme}
          aria-label={"Switch to " + (light ? "dark" : "light") + " mode"}
        >
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      <div
        className={
          bridge ? "stage absolute inset-0" : "stage grid flex-1 items-center"
        }
        key={mode}
      >
        {mode === 0 ? (
          <section className="pt-10.5 pb-12.5 pl-[3.5vw] tablet:pl-0 phone:pt-[calc(116px+min(57vw,260px))] phone:pb-0 phone:text-center">
            <div className="flex items-center gap-3.5 font-mono text-[15px] text-accent phone:justify-center phone:text-[13px]">
              <img
                className="size-10.5 rounded-full border-2 border-[#93bcff] phone:size-8"
                src="/about.jpg"
                alt="Rüdiger"
              />
              @rweritz
            </div>
            <h1 className="my-6 text-[clamp(72px,min(8.4vw,14vh),142px)] leading-[0.98] font-bold tracking-[-0.075em] phone:my-3.5 phone:text-[clamp(54px,14vw,76px)]">
              Hey, I’m
              <br />
              <span className="hero-name">Rüdiger.</span>
            </h1>
            <p className="text-[clamp(17px,1.35vw,22px)] leading-[1.6] text-muted tablet:max-w-[44vw] phone:max-w-none phone:text-[15px]">
              A tech enthusiast exploring .NET, cloud, and AI.
              <br />I build things and share what I learn.
            </p>
            <div className="mt-8.5 flex items-center gap-[15px] phone:mt-5 phone:justify-center phone:gap-2">
              <button
                className="control action action-primary"
                onClick={() => open("blog")}
              >
                <BookOpen />
                Read blog
              </button>
              <button
                className="control action"
                onClick={() => open("contact")}
              >
                Get in touch
                <ArrowUpRight />
              </button>
            </div>
          </section>
        ) : terminal ? (
          <Console open={open} theme={theme} />
        ) : (
          <Bridge open={open} paused={paused} />
        )}
      </div>
      <footer
        className={`flex justify-between gap-2.5 [&>button]:font-mono [&>button]:text-[12px] ${
          bridge
            ? "absolute inset-x-[4%] bottom-0 z-3 h-[10%] items-center text-[#c3dfef] tablet:h-[13%] tablet:items-end tablet:pb-[15px]"
            : "relative min-h-[120px] items-center pt-7 pb-[35px] text-muted tablet:min-h-[155px] tablet:items-end tablet:pb-6"
        } ${terminal ? "phone:min-h-[100px]" : ""}`}
      >
        {!terminal && <Sound />}
        <div className="control mode-switch">
          {modes.map((name, i) => {
            const Icon = icons[i];
            return (
              <a
                key={name}
                className="mode-link"
                aria-current={mode === i ? "page" : undefined}
                href={"#" + name.toLowerCase()}
              >
                <Icon />
                {name}
              </a>
            );
          })}
        </div>
        {!terminal && (
          <button onClick={() => pause(!paused)}>
            {paused ? <Play /> : <Pause />}
            {paused ? "Resume" : "Pause"} motion
          </button>
        )}
      </footer>
      <dialog
        className="m-auto max-h-[80svh] w-[min(750px,94vw)] rounded-dialog border border-line bg-panel text-ink"
        ref={dialog}
        onCancel={() => open(null)}
        onClick={(e) => {
          if (e.target === dialog.current) open(null);
        }}
      >
        <article className="reader p-8 wrap-anywhere phone:p-5">
          <div className="mb-5 flex items-center justify-between gap-2.5 capitalize">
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
              <a className="entry" key={name} href={"https://" + url}>
                {name}
                <ArrowUpRight />
              </a>
            ))}
          {page === "videos" &&
            videos.map(([image, title, id]) => (
              <a className="entry" key={id} href={"https://youtu.be/" + id}>
                <img
                  className="phone:w-[75px]"
                  width="110"
                  src={"/" + image + ".webp"}
                  alt=""
                />
                {title}
                <ArrowUpRight />
              </a>
            ))}
          {page === "blog" &&
            posts.map((post) => (
              <button
                className="entry"
                key={post.slug}
                onClick={() => open(post)}
              >
                <div>
                  <small className="font-mono text-accent">{post.date}</small>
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
