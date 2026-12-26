import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  Navigation,
  Radio,
  Activity,
} from "lucide-react";

const courses = [
  {
    name: "Aurelia",
    page: "Blog",
    distance: "4.28",
    image: "world",
    color: "#87aeff",
  },
  {
    name: "Vulcan",
    page: "Videos",
    distance: "7.62",
    image: "ember",
    color: "#ff9953",
  },
  {
    name: "Borealis",
    page: "Contact",
    distance: "2.14",
    image: "ice",
    color: "#51f4ff",
  },
];

function Stars({ flight, paused }) {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d");
    const stars = Array.from({ length: 1350 }, () => ({
      x: Math.random() - 0.5,
      y: Math.random() - 0.5,
      z: Math.random(),
      size: Math.random() ** 3 * 2.8 + 0.9,
    }));
    let frame,
      last = performance.now();
    function draw(now) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (canvas.width !== w * 2 || canvas.height !== h * 2) {
        canvas.width = w * 2;
        canvas.height = h * 2;
      }
      const elapsed = paused ? 0 : Math.min(50, now - last);
      last = now;
      ctx.clearRect(0, 0, w * 2, h * 2);
      for (const star of stars) {
        star.z -= elapsed * (flight ? 0.001 : 0.000009);
        if (star.z < 0.01) star.z += 1;
        const x = (star.x * w * 2) / star.z,
          y = (star.y * h * 2) / star.z;
        ctx.strokeStyle = star.size > 1 ? "#fff" : "#93bcff";
        ctx.lineWidth = star.size;
        ctx.lineCap = "round";
        ctx.globalAlpha = 1.1 - star.z * 0.65;
        ctx.beginPath();
        ctx.moveTo(w + x, h + y);
        ctx.lineTo(
          w + x * (flight ? 1.32 : 1.002) + 1,
          h + y * (flight ? 1.32 : 1.002) + 1,
        );
        ctx.stroke();
      }
      if (!paused) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(() => {
      if (paused) draw(last);
    });
    resize.observe(canvas);
    draw(last);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [flight, paused]);
  return <canvas ref={ref} aria-hidden="true" />;
}

function Canopy() {
  return (
    <svg
      className="canopy"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="half">
          <rect width="720" height="900" />
        </clipPath>
        <linearGradient id="alloy" x2="0" y2="1">
          {[
            "#020812",
            "#253851",
            "#0b1322",
            "#040a15",
            "#354665",
            "#09101f",
          ].map((c, i) => (
            <stop key={c} offset={i / 5} stopColor={c} />
          ))}
        </linearGradient>
        <g id="rib" clipPath="url(#half)">
          <path
            fill="url(#alloy)"
            stroke="#425975"
            strokeWidth="2"
            d="M0 0H730V118H450L355 88H258L78 471L154 635H0V580L35 454L196 79H0Z"
          />
          <path
            stroke="#030813"
            strokeWidth="23"
            fill="none"
            d="M245 77L60 466 142 640"
          />
          <path
            stroke="#5684ab"
            strokeWidth="3"
            fill="none"
            d="M0 69H224L48 455 116 616M272 79H355L454 110H730"
          />
          <path
            stroke="#79eaff"
            strokeWidth="4"
            fill="none"
            d="M280 80H351L449 111H545M180 217L82 423M79 504L111 571"
          />
          <path
            fill="#050b17"
            stroke="#516584"
            d="M0 528L253 594H447L522 561H730V900H0Z"
          />
          <path
            fill="url(#alloy)"
            stroke="#394c64"
            strokeWidth="3"
            d="M0 540L250 606H453L528 573H730V900H0Z"
          />
          <path
            fill="none"
            stroke="#79eaff"
            strokeWidth="4"
            d="M0 550L248 615H362M474 608L533 582H644"
          />
          <path fill="#020914" d="M0 818L380 790 475 842H730V900H0Z" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x={30 + i * 19}
              y={827 - i * 1.35}
              width="12"
              height="6"
              fill={i < 4 ? "#ffad52" : "#4397cd"}
            />
          ))}
        </g>
      </defs>
      <use href="#rib" />
      <use href="#rib" transform="translate(1440) scale(-1 1)" />
    </svg>
  );
}

export default function Bridge({ open, paused }) {
  const [index, set] = useState(0);
  const [flight, fly] = useState(false);
  const course = courses[index];
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function jump() {
    if (flight) return;
    const arrive = () => {
      fly(false);
      open(course.page.toLowerCase());
    };
    if (paused) return arrive();
    fly(true);
    timer.current = setTimeout(arrive, 1450);
  }
  return (
    <section
      className={
        "cockpit isolate h-full font-mono text-[13px] tracking-[2px] text-instrument uppercase" +
        (flight ? " jumping" : "")
      }
      aria-label="Flight controls"
    >
      <div className="viewport">
        <Stars flight={flight && !paused} paused={paused} />
        {courses.map((world, i) => {
          const slot = (i - index + 3) % 3;
          return (
            <button
              key={world.name}
              style={{ "--glow": world.color }}
              disabled={flight}
              aria-pressed={!slot}
              aria-label={"Select " + world.name + " · " + world.page}
              className={"body slot-" + slot}
              onClick={() => set(i)}
            >
              <span className="sphere">
                {i === 0 && <span className="rings" />}
                <span
                  className="planet"
                  style={{ backgroundImage: "url(/" + world.image + ".webp)" }}
                />
                {i === 0 && <span className="rings front" />}
              </span>
              <span className="tag">{world.page}</span>
            </button>
          );
        })}
      </div>
      <Canopy />
      <div className="hud absolute top-[14.5%] left-1/2 flex w-[min(33%,410px)] -translate-x-1/2 items-center justify-between text-[11px] text-[#c6efff] tablet:top-[15%] tablet:w-[63%] tablet:text-[9px]">
        <span>− 30</span>
        <span>− 15</span>
        <Navigation />
        <span>+ 15</span>
        <span>+ 30</span>
      </div>
      <div className="instruments absolute inset-x-[3%] top-[65%] bottom-[11%] grid grid-cols-[1fr_1.14fr_1fr] items-center gap-[4%] text-instrument tablet:inset-x-[4%] tablet:bottom-[15%] tablet:flex tablet:justify-center">
        <div className="instrument scanner gap-[8%] compact:flex-col compact:gap-[5px] compact:[&>div>small]:hidden">
          <div className="radar">
            <i />
          </div>
          <div>
            <small>
              <Radio /> Long range
            </small>
            <strong className="my-2.5 block compact:my-0">03 targets</strong>
            <small>Sector 07</small>
          </div>
        </div>
        <div className="helm relative flex h-[97%] flex-col items-center justify-evenly rounded-[10px] border-2 border-edge tablet:w-[min(94%,400px)]">
          <small className="compact:tracking-[1px]" aria-live="polite">
            {flight ? "Jump in progress" : "Set course"} &nbsp; / &nbsp;{" "}
            {course.distance} LY
          </small>
          <div className="flex w-[86%] items-center justify-between">
            <button
              className="size-10.5 rounded-[5px] border border-edge text-aqua hover:bg-[#438eb955]"
              disabled={flight}
              aria-label="Previous course"
              onClick={() => set((index + 2) % 3)}
            >
              <ChevronLeft />
            </button>
            <h2 className="font-sans text-[clamp(25px,2.4vw,48px)] font-[650] tracking-[-0.03em] compact:text-[22px]">
              {course.name}
            </h2>
            <button
              className="size-10.5 rounded-[5px] border border-edge text-aqua hover:bg-[#438eb955]"
              disabled={flight}
              aria-label="Next course"
              onClick={() => set((index + 1) % 3)}
            >
              <ChevronRight />
            </button>
          </div>
          <button
            className="engage h-1/4 min-h-[42px] w-[86%] font-bold tracking-[2px] text-[#001524] uppercase hover:text-[#041323]"
            disabled={flight}
            onClick={jump}
          >
            <ChevronsUp />
            {flight ? "In transit" : "Jump to " + course.page}
          </button>
        </div>
        <div className="instrument drive flex-col gap-3">
          <small>
            <Activity /> Drive status
          </small>
          <div className="power" />
          <strong>{flight ? "Warp active" : "Systems online"}</strong>
        </div>
      </div>
    </section>
  );
}
