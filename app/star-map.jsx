import { BookOpen, Share2, MousePointer2, Video } from "lucide-react";
import { useEffect, useEffectEvent, useRef } from "react";
import { drawChart } from "./star-chart";

const worlds = [
  { page: "Blog", icon: BookOpen },
  { page: "Videos", icon: Video },
  { page: "Connect", icon: Share2 },
];

const controls = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
};

function useFlight(map, ship, paused, open) {
  const arrive = useEffectEvent((planet) => open(planet.dataset.page));
  const position = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const chart = map.current;
    const craft = ship.current;
    const keys = new Set();
    const planets = Array.from(
      chart.querySelectorAll(".destination"),
      (element) => ({
        element,
        color: getComputedStyle(element).getPropertyValue("--color"),
      }),
    );
    let width, height, size, flight, frame, lastTime;

    function bound(value, extent) {
      return Math.max(size / 2, Math.min(extent - size / 2, value));
    }

    // Keep free flight relative to the chart, even through a screen rotation.
    function place(x, y) {
      position.current = { x: x / width, y: y / height };
      craft.style.left = x + "px";
      craft.style.top = y + "px";
    }

    function dock(planet) {
      const side = planet.x < width / 2 ? 1 : -1;
      place(planet.x + side * planet.dockRadius, planet.y);
      craft.style.setProperty("--heading", side === 1 ? "225deg" : "45deg");
      position.current.docked = planet.element;
    }

    function layout() {
      width = chart.clientWidth;
      height = chart.clientHeight;
      size = craft.offsetWidth;
      for (const planet of planets) {
        planet.x = planet.element.offsetLeft;
        planet.y = planet.element.offsetTop;
        planet.radius = planet.element.offsetWidth / 2;
        planet.dockRadius = planet.radius + size * 0.4;
      }
      drawChart(chart.querySelector("canvas"), width, height, planets);
      const { x, y, docked } = position.current;
      if (docked) dock(planets.find((p) => p.element === docked));
      else place(bound(x * width, width), bound(y * height, height));
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = null;
      keys.clear();
      flight?.planet?.element.removeAttribute("data-target");
      flight = null;
      craft.classList.remove("flying");
    }

    function land(planet) {
      stop();
      position.current.docked = planet.element;
      arrive(planet.element);
    }

    function move(dt) {
      const x = position.current.x * width;
      const y = position.current.y * height;
      let dx = 0;
      let dy = 0;
      let distance = Math.min(width * 0.48, height * 0.9, 560) * dt;
      if (flight) {
        const target = flight.planet;
        dx = (target?.x ?? bound(flight.x * width, width)) - x;
        dy = (target?.y ?? bound(flight.y * height, height)) - y;
        const remaining = Math.hypot(dx, dy) - (target?.dockRadius ?? 0);
        if (remaining <= 1) {
          if (target) land(target);
          else stop();
          return;
        }
        // Ease off the engines near a waypoint.
        distance = Math.min(remaining, distance, (remaining * 7 + 45) * dt);
      } else {
        for (const code of keys) {
          dx += controls[code][0];
          dy += controls[code][1];
        }
      }

      const length = Math.hypot(dx, dy);
      if (!length) return;
      const nx = bound(x + (dx / length) * distance, width);
      const ny = bound(y + (dy / length) * distance, height);
      const heading = Math.atan2(dy, dx) + Math.PI / 4;
      craft.style.setProperty("--heading", heading + "rad");
      place(nx, ny);

      // Only trigger on entry so the pilot can leave a dock after reading.
      if (flight?.planet) return;
      for (const planet of planets) {
        const boundary = planet.dockRadius + 1;
        const wasOutside = Math.hypot(x - planet.x, y - planet.y) > boundary;
        const distanceToPlanet = Math.hypot(nx - planet.x, ny - planet.y);
        if (wasOutside && distanceToPlanet <= boundary) return land(planet);
      }
    }

    function fly(now) {
      move(Math.max(0, Math.min(now - lastTime, 50)) / 1000);
      lastTime = now;
      if (flight || keys.size) frame = requestAnimationFrame(fly);
    }

    function start() {
      if (frame != null) return;
      lastTime = performance.now();
      craft.classList.add("launched", "flying");
      frame = requestAnimationFrame(fly);
    }

    function navigate(event) {
      stop();
      const planet = planets.find((p) => p.element.contains(event.target));
      const bounds = chart.getBoundingClientRect();
      const x = bound(event.clientX - bounds.left, width);
      const y = bound(event.clientY - bounds.top, height);
      if (paused) {
        craft.classList.add("launched");
        return planet ? land(planet) : place(x, y);
      }
      flight = { planet, x: x / width, y: y / height };
      planet?.element.setAttribute("data-target", "");
      start();
    }

    function steer(event) {
      if (
        !controls[event.code] ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      if (event.repeat) return;
      if (flight) stop();
      keys.add(event.code);
      // Even a key tap shorter than one animation frame should steer.
      move(1 / 60);
      if (!keys.size) return;
      start();
    }
    function release(event) {
      if (keys.delete(event.code) && !keys.size) stop();
    }

    layout();
    const resize = new ResizeObserver(layout);
    resize.observe(chart);
    chart.addEventListener("click", navigate);
    window.addEventListener("keydown", steer);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      resize.disconnect();
      chart.removeEventListener("click", navigate);
      window.removeEventListener("keydown", steer);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", stop);
    };
  }, [paused, map, ship]);
}

export default function StarMap({ open, paused, children }) {
  const map = useRef(null);
  const ship = useRef(null);
  useFlight(map, ship, paused, open);

  return (
    <>
      <section ref={map} className="star-chart" aria-label="Fly to a planet">
        <canvas aria-hidden="true" />
        <div className="asteroids" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        {worlds.map(({ page, icon: Icon }) => (
          <button
            key={page}
            className={"destination " + page.toLowerCase()}
            aria-label={"Fly to " + page}
            data-page={page.toLowerCase()}
          >
            <span className="map-planet" />
            <span className="map-label">
              <Icon /> {page}
            </span>
          </button>
        ))}
        {children}
        <div className="starship" ref={ship} aria-hidden="true">
          <span className="pilot-marker">You</span>
          <div className="fighter" />
        </div>
      </section>
      <div className="absolute inset-x-0 -bottom-3 flex items-center justify-center font-mono text-[13px] text-muted phone:bottom-0 short:bottom-0 short:text-[11px]">
        <span className="mr-[21px] flex items-center border-r border-line pr-[21px] narrow:hidden">
          {"WASD".split("").map((key) => (
            <kbd
              className="mr-[3px] rounded-sm border border-b-[3px] border-line bg-glass px-1.5 py-0.5 text-ink last:mr-2.5"
              key={key}
            >
              {key}
            </kbd>
          ))}
          Fly ship
        </span>
        <span className="flex items-center">
          <MousePointer2 className="mr-2.5 text-accent" /> Select a planet to
          travel
        </span>
      </div>
    </>
  );
}
