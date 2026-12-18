import { useEffect, useRef, useState } from "react";

type Rock = { id: number; x: number; y: number };
type Props = {
  km: number;
  canSkip: boolean;
  onDone: (ok: boolean) => void;
};

const clamp = (n: number) => Math.min(90, Math.max(10, n));

export default function Dodge({ km, canSkip, onDone }: Props) {
  const field = useRef<HTMLDivElement>(null);
  const ship = useRef(50);
  const [view, setView] = useState({
    y: 50,
    rocks: [] as Rock[],
    hull: 3,
    done: 0,
  });

  const far = Math.log10(Math.max(km, 10));
  const len = Math.round(150 + 15 * far);

  const gap = Math.max(8, Math.round(24 - far * 1.2));

  useEffect(() => {
    let t = 0;
    let hull = 3;
    let rocks: Rock[] = [];

    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDone") return;

      e.preventDefault();
      ship.current = clamp(ship.current + (e.key === "ArrowUp" ? -8 : 8));
    };

    window.addEventListener("keydown", key);

    const timer = setInterval(() => {
      t++;
      rocks = rocks.filter((r) => ({ ...r, x: r.x - 2 }));

      if (t % gap === 0 && t < length - 50) {
        rocks.push({ id: t, x: 100, y: 10 + Math.random() * 80 });
      }

      rocks = rocks.filter((r) => {
        const hit = Math.abs(r.x - 12) < 6 && Math.abs(r.y - ship.current) < 18;

        if (hit) hull--;
        return !hit && r.x > -10;
      });

      setView({ y: ship.current, rocks, hull, done: t / length });

      if (hull <= 0 || t >= length) {
        clearInterval(timer);
        onDone(hull > 0);
      }
    }, 40);

    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", key);
    };
  }, []);

  function point(e: React.PointerEvent) {
    const box = field.current!.getBoundingClientRect();
    ship.current = clamp(((e.clientY - box.top) / box?.height) * 100);
  }

  return (
    <div>
      <p>
        Hull {"■".repeat(Math.max(view.hull, 0))}
        {"□".repeat(3 - Math.max(view.hull, 0))} · {Math.round(view.done * 100)}
        % there
      </p>

      <div
        className="field"
        ref={field}
        onPointerDown={point}
        onPointerMove={point}
      >
        <div className="pilot" style={{ top: `${view.y}%` }} />
        {view.rocks.map((r) => (
          <img
            key={r.id}
            className="rock"
            src="/assets/Asteroid.png"
            alt=""
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
          />
        ))}
      </div>

      {canSkip && (
        <button onClick={() => onDone(true)}>Autopilot (been here)</button>
      )}
    </div>
  );
}
