import { useEffect, useRef } from "react";
import { pace, type Speed } from "../data/travel";
import type { Hazard } from "../data/stops";

type Rock = { x: number; y: number; big: boolean; ph: number };
type Props = {
  km: number;
  canSkip: boolean;
  image: string;
  hue?: number;
  density?: number;
  speed: Speed;
  onDone: (ok: boolean, hits?: number) => void;
  hazard?: Hazard;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  mx: number;
  sz: number;
};

const FIRE = ["#fff3a0", "#ffd84d", "#ff8c42", "#d9372a", "#4a1f3a"];
const load = (src: string) => Object.assign(new Image(), { src });
const ok = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const BANNER = {
  flares: "SOLAR FLARES AHEAD",
  belt: "ASTEROID BELT: HOLD ON",
  void: "THE VOID: SIGNAL WEAK",
};

export default function Dodge({
  km,
  canSkip,
  image,
  hue = 0,
  density = 1,
  hazard,
  speed,
  onDone,
}: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext("2d")!;
    const rock = load("/assets/Asteroid.png");
    const planet = load(`/assets/${image}`);
    const pc = pace[speed];
    const ship = load("/assets/ship-roll.png");
    const bg = load("/assets/Back.png");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const S = innerWidth < 700 ? 2 : 3;
    let W = 0;
    let H = 0;

    const resize = () => {
      W = Math.ceil(innerWidth / S);
      H = Math.ceil(innerHeight / S);
      c.width = W;
      c.height = H;
      ctx.imageSmoothingEnabled = false;
    };

    resize();

    const far = Math.log10(Math.max(km, 10));
    const duration = (150 + 15 * far) * 0.04 * pc.time;
    const rate = hazard === "flares" ? 0.5 : hazard === "void" ? 0.2 : density;
    const gap =
      (Math.max(8, Math.round(24 - far * 1.2)) * 0.04) /
      Math.sqrt(pc.rocks) /
      rate;
    const stars = Array.from({ length: 90 }, (_, n) => ({
      x: rand(0, W),
      y: rand(0, H),
      d: n % 3,
    }));
    const sx = () => Math.round(W * 0.14);

    let t = 0;
    let spawn = 0.8;
    let hull = 3;
    let py = H / 2;
    let aim = 0.5;
    let bgx = 0;
    let shake = 0;
    let flash = 0;
    let inv = 0;
    let dead = 0;
    let over = false;
    let rocks: Rock[] = [];
    let sparks: Spark[] = [];
    let flareIn = 2;
    let flares: { y: number; age: number }[] = [];

    const burst = (x: number, y: number, n: number) => {
      for (let k = 0; k < n; k++) {
        const a = rand(0, 6.28);
        const v = rand(40, 160);
        const life = rand(0.4, 0.9);
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life,
          mx: life,
          sz: rand(2, 4),
        });
      }
    };

    const hurt = (x: number, y: number) => {
      hull--;
      burst(x, y, 26);
      shake = 0.35;
      flash = 0.5;
      inv = 1.2;

      if (hull <= 0) {
        dead = 0.9;
        burst(sx(), py, 70);
      }
    };

    const finish = (win: boolean) => {
      if (over) return;
      over = true;
      onDone(win, 3 - Math.max(hull, 0));
    };

    const key = (e: KeyboardEvent) => {
      const up = e.key === "ArrowUp" || e.key === "w";
      const down = e.key === "ArrowDown" || e.key === "s";

      if (!up && !down) return;

      e.preventDefault();
      aim = Math.min(0.92, Math.max(0.08, aim + (up ? -0.1 : 0.1)));
    };

    const point = (e: PointerEvent) => {
      aim = Math.min(0.92, Math.max(0.08, e.clientY / innerHeight));
    };

    addEventListener("keydown", key);
    addEventListener("pointermove", point);
    addEventListener("pointerdown", point);
    addEventListener("resize", resize);

    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!dead) t += dt;

      shake = Math.max(0, shake - dt);
      flash = Math.max(0, flash - dt);
      inv = Math.max(0, inv - dt);
      bgx = (bgx + 14 * dt) % 180;
      py += (aim * H - py) * Math.min(1, dt * 12);

      if (!dead) {
        spawn -= dt;

        if (spawn <= 0 && t < duration - 1.2) {
          rocks.push({
            x: W + 30,
            y: rand(14, H - 14),
            big: Math.random() < 0.5,
            ph: rand(0, 6),
          });
          spawn += gap;
        }

        if (hazard === "flares") {
          flareIn -= dt;

          if (flareIn <= 0 && t < duration - 1.5) {
            flares.push({ y: rand(16, H - 16), age: 0 });
            flareIn += rand(1.8, 2.8);
          }
        }

        for (let k = 0; k < 2; k++) {
          sparks.push({
            x: sx() - 11,
            y: py + rand(-2, 2),
            vx: -rand(70, 150),
            vy: rand(-10, 10),
            life: 0.3,
            mx: 0.3,
            sz: 2,
          });
        }
      }

      rocks = rocks.filter((r) => {
        r.x -= W * 0.5 * dt * pc.rocks;
        const rr = r.big ? 17 : 9;

        if (!dead && inv <= 0 && Math.hypot(r.x - sx(), r.y - py) < rr + 7) {
          hurt(r.x, r.y);
          return false;
        }

        return r.x > -30;
      });

      flares = flares.filter((f) => {
        f.age += dt;
        const live = f.age > 0.9 && f.age < 1.3;

        if (live && !dead && inv <= 0 && Math.abs(f.y - py) < 16) {
          hurt(sx(), py);
        }

        return f.age < 1.3;
      });

      sparks = sparks.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });

      if (dead) {
        dead -= dt;
        if (dead <= 0) finish(false);
        dead = Math.max(dead, 0.001);
      } else if (t >= duration) {
        finish(true);
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0e0b1a";
      ctx.fillRect(0, 0, W, H);
      ctx.save();

      if (shake > 0 && !calm) {
        ctx.translate(
          Math.round(rand(-1, 1) * shake * 12),
          Math.round(rand(-1, 1) * shake * 12),
        );
      }

      if (ok(bg) && hazard !== "void") {
        for (let x = -Math.round(bgx); x < W; x += 180) {
          for (let y = 0; y < H; y += 120) {
            ctx.drawImage(bg, x, y);
          }
        }
      }

      for (const s of stars) {
        const streak = Math.max(1, pc.rocks ** 2);
        s.x -= (40 + s.d * 90) * streak * dt;
        if (s.x < -16) s.x += W + 32;

        ctx.fillStyle = s.d === 2 ? "#ffffff" : "#5ce1ff";
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 1 + s.d * 2, 1);
      }

      const k = Math.min(1, (t - (duration - 3)) / 3);
      if (k > 0 && ok(planet)) {
        const w = planet.naturalWidth * 3;
        const h = planet.naturalHeight * 3;
        const x = Math.round(W - w * 0.6 * (1 - (1 - k) ** 2));
        ctx.filter = hue ? `hue-rotate(${hue}deg)` : "none";
        ctx.drawImage(planet, x, Math.round(H / 2 - h / 2), w, h);
        ctx.filter = "none";
      }

      for (const f of flares) {
        const y = Math.round(f.y);

        if (f.age < 0.9) {
          if (Math.floor(f.age * (8 + f.age * 10)) % 2 === 0) {
            ctx.fillStyle = "rgba(255, 140, 66, 0.6)";
            for (let x = 0; x < W; x += 10) ctx.fillRect(x, y, 6, 1);
          }
          ctx.fillStyle = "#ff8c42";
          ctx.fillRect(4, y - 3, 2, 5);
          ctx.fillRect(4, y + 4, 2, 2);
        } else {
          ctx.fillStyle = "#ff8c42";
          ctx.fillRect(0, y - 9, W, 18);
          ctx.fillStyle = "#ffd84d";
          ctx.fillRect(0, y - 6, W, 12);
          ctx.fillStyle = "#fff3a0";
          ctx.fillRect(0, y - 3, W, 6);
        }
      }

      if (ok(rock)) {
        for (const r of rocks) {
          const w = r.big ? 48 : 24;
          const h = r.big ? 40 : 20;
          const bob = Math.round(Math.sin(t * 2 + r.ph) * 2);

          ctx.drawImage(
            rock,
            9,
            15,
            48,
            40,
            Math.round(r.x - w / 2),
            Math.round(r.y - h / 2) + bob,
            w,
            h,
          );
        }
      }

      if (ok(ship) && !dead && (inv <= 0 || Math.floor(t * 14) % 2 === 0)) {
        ctx.drawImage(
          ship,
          (Math.floor(t * 10) % 8) * 24,
          0,
          24,
          16,
          sx() - 12,
          Math.round(py) - 8,
          24,
          16,
        );
      }

      ctx.globalCompositeOperation = "lighter";

      for (const p of sparks) {
        const age = 1 - p.life / p.mx;
        ctx.fillStyle = FIRE[Math.min(4, Math.floor(age * 5))];
        const z = Math.max(1, Math.round(p.sz * (1 - age)));
        ctx.fillRect(Math.round(p.x), Math.round(p.y), z, z);
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.restore();

      if (flash > 0) {
        ctx.fillStyle = `rgba(217,55,42,${flash * 0.6})`;
        ctx.fillRect(0, 0, W, H);
      }

      const p = Math.min(1, t / duration);
      ctx.fillStyle = "#1a0636";
      ctx.fillRect(8, 6, W - 16, 6);
      ctx.fillStyle = "#ff8c42";
      ctx.fillRect(9, 7, Math.round((W - 18) * p), 4);
      ctx.strokeStyle = "#5ce1ff";
      ctx.strokeRect(8.5, 6.5, W - 17, 5);

      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = k < hull ? "#ff8c42" : "#3a1f6e";
        ctx.fillRect(8 + k * 12, 18, 10, 5);
      }

      const banner = hazard && BANNER[hazard];
      if (banner && t < 2.5) {
        ctx.globalAlpha = Math.min(1, (2.5 - t) / 0.8);
        ctx.font = '8px "Pixelify Sans", monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffd84d";
        ctx.fillText(banner, W / 2, 34);
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", key);
      removeEventListener("pointermove", point);
      removeEventListener("pointerdown", point);
      removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="game">
      <canvas
        ref={cv}
        aria-label="Asteroid field: move the ship up and down with the arrow keys or by dragging"
      />
      {canSkip && (
        <button className="skip" onClick={() => onDone(true)}>
          Autopilot (been here)
        </button>
      )}
    </div>
  );
}
