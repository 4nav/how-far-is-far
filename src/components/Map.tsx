import { useEffect, useRef } from "react";
import { stops } from "../data/stops";
import { distance, speeds, type Speed, type Unit } from "../data/travel";

type Props = {
  unit: Unit;
  speed: Speed;
  current: number;
  visited: string[];
  onClose: () => void;
};

const LIGHT_KPH = 1_079_252_849;
const MAX_KM = 4.3e13;
const MIN_K = 1;
const MAX_K = 12.5;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export default function Map({ unit, speed, current, visited, onClose }: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const fly = useRef(false);
  const zoom = useRef<(d: number) => void>(() => {});

  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext("2d")!;
    const S = innerWidth < 700 ? 2 : 3;

    let W = 0;
    let H = 0;
    const resize = () => {
      W = Math.ceil(innerWidth / S);
      H = Math.ceil(innerHeight / S);

      c.width = W * S;
      c.height = H * S;
      ctx.setTransform(S, 0, 0, S, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    resize();

    const art = stops.map((s) =>
      Object.assign(new Image(), { src: `/assets/${s.image}` }),
    );
    const bg = Object.assign(new Image(), { src: "/assets/Back2.png" });
    const kph = speed === "Light" ? LIGHT_KPH : speeds[speed];

    let cx = stops[current].km;
    let k = 4;
    let kTarget = 4;
    let flown = 0;
    let vp = 0;
    let dragging = false;
    let lastX = 0;
    let dragAcc = 0;
    let push = 0;
    let ptr = W / 2;
    let goLeft = false;
    let goRight = false;
    let bgx = 0;
    let edgeLeft: (typeof stops)[number] | undefined;
    let edgeRight: (typeof stops)[number] | undefined;

    zoom.current = (d) => {
      kTarget = clamp(kTarget + d, MIN_K, MAX_K);
    };

    const text = (
      s: string,
      x: number,
      y: number,
      align: CanvasTextAlign = "left",
      size = 8,
      color = "#fff",
    ) => {
      ctx.font = `${size}px "Pixelify Sans", monospace`;
      ctx.textAlign = align;
      ctx.fillStyle = color;
      ctx.fillText(s, Math.round(x), Math.round(y));
    };

    const down = (e: PointerEvent) => {
      c.setPointerCapture(e.pointerId);
      dragging = true;
      lastX = e.clientX;
      dragAcc = 0;
      vp = 0;
      c.style.cursor = "grabbing";
    };

    const move = (e: PointerEvent) => {
      const rect = c.getBoundingClientRect();
      const x = (e.clientX - rect.left) / S;
      const y = (e.clientY - rect.top) / S;
      ptr = x;

      if (!dragging) {
        const labelY = Math.round(H * 0.62) - 80;
        const overLabel =
          Math.abs(y - labelY) <= 12 &&
          ((x < W / 3 && edgeLeft) || (x > (W * 2) / 3 && edgeRight));

        c.style.cursor = overLabel ? "pointer" : "grab";
        return;
      }

      dragAcc += e.clientX - lastX;
      lastX = e.clientX;
    };

    const edgeClick = (e: MouseEvent) => {
      const rect = c.getBoundingClientRect();
      const x = (e.clientX - rect.left) / S;
      const y = (e.clientY - rect.top) / S;
      const labelY = Math.round(H * 0.62) - 80;

      if (Math.abs(y - labelY) > 12) return;

      const target =
        x < W / 3 ? edgeLeft : x > (W * 2) / 3 ? edgeRight : undefined;

      if (!target) return;

      cx = target.km;
      vp = 0;
      push = 0;
      goLeft = false;
      goRight = false;
    };

    const up = () => {
      dragging = false;
      c.style.cursor = "grab";
    };

    const wheel = (e: WheelEvent) => {
      e.preventDefault();

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        push += e.deltaX / S;
      } else {
        const d = clamp(e.deltaY * (e.ctrlKey ? 0.02 : 0.004), -0.5, 0.5);
        kTarget = clamp(kTarget + d, MIN_K, MAX_K);
      }
    };

    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();

      if (e.key === " ") {
        e.preventDefault();
        fly.current = true;
      }
      if (e.key === "-" || e.key === "_") zoom.current(1);
      if (e.key === "=" || e.key === "+") zoom.current(-1);

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goLeft = true;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goRight = true;
      }
    };

    const keyUp = (e: KeyboardEvent) => {
      if (e.key === " ") fly.current = false;
      if (e.key === "ArrowLeft") goLeft = false;
      if (e.key === "ArrowRight") goRight = false;
    };

    c.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);

    c.addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", key);
    addEventListener("keyup", keyUp);
    addEventListener("resize", resize);

    c.addEventListener("click", edgeClick);

    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const before = 10 ** k;
      k += (kTarget - k) * Math.min(1, 10 * dt);

      const scale = 10 ** k;
      cx += (ptr - W / 2) * (before - scale);

      const x0 = cx;

      if (dragging) {
        const dx = dragAcc / S;

        dragAcc = 0;
        cx -= dx * scale;
        vp = vp * 0.6 + (-dx / Math.max(dt, 0.001)) * 0.4;
      } else {
        const want = (goRight ? 1 : 0) - (goLeft ? 1 : 0);

        if (want) vp += (want * 240 - vp) * Math.min(1, 8 * dt);

        cx += vp * scale * dt;

        vp *= Math.exp(-4.5 * dt);
        if (Math.abs(vp) < 1) vp = 0;
      }

      cx += push * scale;
      push = 0;

      if (fly.current) {
        cx += (kph / 3600) * dt;
        flown += dt;
      }

      if (cx < 0 || cx > MAX_KM) {
        cx = clamp(cx, 0, MAX_KM);
        vp = 0;
      }

      bgx -= ((cx - x0) / scale) * 0.1;

      const ry = Math.round(H * 0.62);
      const px = (km: number) => W / 2 + (km - cx) / scale;

      ctx.fillStyle = "#0e0b1a";
      ctx.fillRect(0, 0, W, H);

      const ox = ((bgx % 180) + 180) % 180;
      for (let x = ox - 180; x < W; x += 180) {
        for (let y = 0; y < H; y += 120) ctx.drawImage(bg, x, y);
      }

      const step = 10 ** Math.ceil(Math.log10(60 * scale));
      ctx.fillStyle = "#3a1f6e";
      ctx.fillRect(0, ry, W, 1);

      for (
        let km = Math.floor((cx - (W / 2) * scale) / step) * step;
        px(km) < W + 40;
        km += step
      ) {
        if (km < 0) continue;
        ctx.fillStyle = "#5ce1ff";
        ctx.fillRect(Math.round(px(km)), ry - 3, 1, 7);
        text(distance(km, unit), px(km), ry + 16, "center", 7, "#9fd8e8");
      }

      const groups: number[][] = [];

      stops.forEach((s, n) => {
        const x = px(s.km);
        if (x < -40 || x > W + 40) return;

        const group = groups[groups.length - 1];
        if (group && x - px(stops[group[0]].km) < 30) group.push(n);
        else groups.push([n]);
      });

      groups.forEach((group, gi) => {
        const n = group[0];
        const s = stops[n];
        const x = px(s.km);
        const up = 40 + (gi % 2) * 34;

        const seen = group.some(
          (m) => visited.includes(stops[m].name) || m === current,
        );

        ctx.fillStyle = "#5ce1ff";
        ctx.fillRect(Math.round(x), ry - up + 24, 1, up - 24);

        group.slice(1).forEach((m) => {
          ctx.fillRect(Math.round(px(stops[m].km)), ry - 8, 1, 8);
        });

        ctx.globalAlpha = seen ? 1 : 0.5;
        ctx.filter = s.hue ? `hue-rotate(${s.hue}deg)` : "none";

        if (art[n].complete && art[n].naturalWidth > 0) {
          ctx.drawImage(art[n], Math.round(x) - 12, ry - up, 24, 24);
        }

        ctx.filter = "none";
        ctx.globalAlpha = 1;

        const more = group.length > 1 ? `+${group.length - 1}` : "";
        text(
          s.name + more,
          x,
          ry - up - 3,
          "center",
          8,
          seen ? "#ffd84d" : "#ffffff",
        );
      });

      const here = px(stops[current].km);
      if (here > -10 && here < W + 10) {
        text("▲", here, ry + 8, "center", 8, "#ff8c42");
      }

      const left = stops.filter((s) => px(s.km) < -40).pop();
      const right = stops.find((s) => px(s.km) > W + 40);
      edgeLeft = left;
      edgeRight = right;

      if (left) {
        text(
          `◀ ${left.name} ${distance(left.km, unit)}`,
          4,
          ry - 80,
          "left",
          8,
          "#ff8c42",
        );
      }

      if (right) {
        text(
          `${right.name} ${distance(right.km, unit)} ▶`,
          W - 4,
          ry - 80,
          "right",
          8,
          "#ff8c42",
        );
      }

      text(`${distance(cx, unit)} from Earth`, 6, 14, "left", 12, "#ffd84d");

      if (flown > 0) {
        text(
          `flown ${flown.toFixed(1)}s at the speed of ${speed}`,
          6,
          26,
          "left",
          8,
          "#9fd8ed",
        );
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(6, H - 16, 33, 2);
      text(`= ${distance(33 * scale, unit)}`, 44, H - 13, "left", 8);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      c.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      c.removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
      removeEventListener("keyup", keyUp);
      removeEventListener("resize", resize);
      c.removeEventListener("click", edgeClick);
    };
  }, []);

  return (
    <div
      className="scale"
      role="dialog"
      aria-label="True-scale map of the trip"
    >
      <canvas ref={cv} />

      <div className="scale-ui">
        <button onClick={onClose}>Close</button>

        <div>
          <button onClick={() => zoom.current(-1)} aria-label="Zoom in">
            +
          </button>

          <button onClick={() => zoom.current(1)} aria-label="Zoom out">
            -
          </button>
        </div>
        <button
          className="fly"
          onPointerDown={() => {
            fly.current = true;
          }}
          onPointerUp={() => {
            fly.current = false;
          }}
        >
          Hold to fly({speed})
        </button>
      </div>
      <p className="scale-tip">
        drag to pan · scroll or + - to zoom · hold space to fly in real time
      </p>
    </div>
  );
}
