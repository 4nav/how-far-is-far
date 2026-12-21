import { stops } from "../data/stops";
import type { Stat } from "../App";
import { useEffect, useState } from "react";

type Props = {
  stats: Record<string, Stat>;
  onClose: () => void;
};

const TINT: Record<string, string> = {
  Earth: "#2f7fd1",
  Moon: "#7f8fa6",
  Sun: "#ffa81f",
  Mars: "#c1440e",
  "Asteroid Belt": "#8a7560",
  Jupiter: "#d98a3d",
  Saturn: "#d63ea8",
  Neptune: "#2cc0d8",
  "Voyager 1": "#9aa7b8",
  "Proxima Centauri": "#e5502d",
};

export default function Outro({ stats, onClose }: Props) {
  const [at, setAt] = useState(1);
  const [zone, setZone] = useState<-1 | 0 | 1>(0);

  useEffect(() => {
    if (!zone) return;

    const turn = () =>
      setAt((a) => Math.min(stops.length - 1, Math.max(0, a + zone)));
    turn();

    const t = setInterval(turn, 650);
    return () => clearInterval(t);
  }, [zone]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight")
        setAt((a) => Math.min(stops.length - 1, a + 1));
      if (e.key === "ArrowLeft") setAt((a) => Math.max(0, a - 1));
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  function aim(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    setZone(x > 0.75 ? 1 : x < 0.25 ? -1 : 0);
  }

  return (
    <div className="msg outro" role="dialog" aria-label="Journey complete">
      {" "}
      <button className="mapbtn" onClick={onClose}>
        Close
      </button>
      <h2>Every package delivered</h2>
      <div
        className="fan"
        onPointerMove={aim}
        onPointerLeave={() => setZone(0)}
      >
        {stops.map((s, n) => {
          const d = n - at;
          const st = stats[s.name];
          return (
            <div
              key={s.name}
              className="card"
              style={
                {
                  transform: `translateX(${d * 120}px) rotate(${10 * d}deg)`,
                  zIndex: 10 - Math.abs(d),
                  opacity: Math.abs(d) > 1 ? 0 : 1,
                  "--c": TINT[s.name] ?? "#5ce1ff",
                } as React.CSSProperties
              }
            >
              <h3>{s.name}</h3>
              <div className="art">
                <img
                  src={`/assets/${s.image}`}
                  alt=""
                  style={{ filter: `hue-rotate(${s.hue ?? 0}deg)` }}
                />
              </div>
              {st ? (
                <dl>
                  <dt>Visits</dt>
                  <dd>{st.visits}</dd>
                  <dt>Best run</dt>
                  <dd>
                    {st.best < 0 || st.best >= 99
                      ? "none yet"
                      : st.best === 0
                        ? "clean"
                        : `${st.best} hits`}
                  </dd>
                  <dt>Crashes</dt>
                  <dd>{st.crashes}</dd>
                  <dt>Autopilot</dt>
                  <dd>{st.skips ?? 0}</dd>
                  <dt>First stamp</dt>
                  <dd>{new Date(st.first).toLocaleDateString()}</dd>
                </dl>
              ) : (
                <p className="dim">Where it all started.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
