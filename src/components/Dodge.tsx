import { useEffect, useState } from "react";

type Rock = { id: number; x: number; y: number };

export default function Dodge({ onDone }: { onDone: () => void }) {
  const [y, setY] = useState(50);
  const [rocks, setRocks] = useState<Rock[]>([]);
  const [hits, setHits] = useState(0);

  useEffect(() => {
    let ship = 50;
    let h = 0;
    let t = 0;
    let list: Rock[] = [];

    const move = (e: KeyboardEvent) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      ship = Math.min(90, Math.max(10, ship + (e.key === "ArrowUp" ? -8 : 8)));
      setY(ship);
    };

    const touch = (e: PointerEvent) => {
      const box = document.querySelector(".field")!.getBoundingClientRect();
      ship = Math.min(
        90,
        Math.max(10, ((e.clientY - box.top) / box.height) * 100),
      );
      setY(ship);
    };
    window.addEventListener("keydown", move);
    window.addEventListener("pointermove", touch);
    const timer = setInterval(() => {
      t++;
      list = list.map((r) => ({ ...r, x: r.x - 2 }));
      if (t % 20 === 0 && t < 170)
        list.push({ id: t, x: 100, y: 10 + Math.random() * 80 });

      list = list.filter((r) => {
        const hit = Math.abs(r.x - 12) < 6 && Math.abs(r.y - ship) < 18;
        if (hit) h++;
        return !hit && r.x > -10;
      });

      setRocks(list);
      setHits(h);
      if (t === 220) onDone();
    }, 40);

    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", move);
      window.removeEventListener("pointermove", touch);
    };
  }, []);

  return (
    <div className="field">
      <p>Dodge! Hits: {hits}</p>
      <div className="pilot" style={{ top: `${y}%` }} />
      {rocks.map((r) => (
        <img
          key={r.id}
          className="rock"
          src="/assets/Asteroid.png"
          alt=""
          style={{ left: `${r.x}%`, top: `${r.y}%` }}
        ></img>
      ))}
    </div>
  );
}
