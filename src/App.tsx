import { stops } from "./data/stops";
import { useState, useEffect, type CSSProperties } from "react";
import {
  speeds,
  travelTime,
  type Speed,
  units,
  distance,
  type Unit,
  unitNote,
} from "./data/travel";
import Dodge from "./components/Dodge";
import { useSaved } from "./hooks";
import PaleDot from "./components/PaleDot";
import Map from "./components/Map.tsx";

export default function App() {
  const [i, setI] = useState(0);
  const stop = stops[i];
  const [phase, setPhase] = useState<"parked" | "out" | "pale" | "game" | "in">(
    "parked",
  );
  const [step, setStep] = useState(1);
  const [speed, setSpeed] = useState<Speed>("Light");
  const [unit, setUnit] = useState<Unit>("km");
  const [target, setTarget] = useState<number | null>(null);
  const [visited, setVisited] = useSaved<string[]>("hfif-visited", ["Earth"]);
  const [note, setNote] = useState("");
  const [pale, setPale] = useSaved("hfif-pale", false);
  const [map, setMap] = useState(false);
  const dest = target ?? (i + step + stops.length) % stops.length;

  const flying = phase !== "parked";

  function go(s: number) {
    setNote("");
    setStep(s);
    setPhase("out");
  }

  function jump(n: number) {
    if (n === i) return;
    setNote("");
    setStep(n > i ? 1 : -1);
    setTarget(n);
    setPhase("out");
  }

  function landed() {
    if (phase === "out") setPhase(i === 0 && !pale ? "pale" : "game");
    else setPhase("parked");
  }

  function arrive(ok: boolean) {
    if (ok) {
      const name = stops[dest].name;
      setI(dest);
      if (!visited.includes(name)) setVisited([...visited, name]);
    } else {
      setNote(`Hull breached. Towed back to ${stop.name}`);
    }
    setTarget(null);
    setPhase("in");
  }

  useEffect(() => {
    document.querySelector(".node.here")?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [i]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (flying) return;
      if (e.key === "ArrowRight" && i < stops.length - 1) {
        go(1);
      }
      if (e.key === "ArrowLeft" && i > 0) go(-1);
    };

    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const time =
    speed === "Light" || stop.km === 0
      ? stop.light
      : travelTime(stop.km, speeds[speed]);

  return (
    <main>
      <header className="top">
        <h1>{stop.name}</h1>
        <p className="count">
          {i + 1}/{stops.length} · {visited.length} visited
        </p>
        <button
          className="mapbtn"
          disabled={flying}
          onClick={() => setMap(true)}
        >
          Scale
        </button>
      </header>

      {map && (
        <Map
          unit={unit}
          speed={speed}
          current={i}
          visited={visited}
          onClose={() => setMap(false)}
        />
      )}

      <section className="stage">
        <div className="read left">
          <small>{speed} takes</small>
          <strong>{time}</strong>
        </div>

        <div className="center">
          <img
            className="planet"
            src={`/assets/${stop.image}`}
            alt={stop.name}
            style={{ filter: `hue-rotate(${stop.hue ?? 0}deg)` }}
          />

          {phase === "pale" ? (
            <PaleDot
              image={stop.image}
              hue={stop.hue}
              onDone={() => {
                setPale(true);
                setPhase("game");
              }}
            />
          ) : phase === "game" ? (
            <Dodge
              km={Math.abs(stops[dest].km - stop.km)}
              canSkip={visited.includes(stops[dest].name)}
              image={stops[dest].image}
              hue={stops[dest].hue}
              density={stops[dest].density}
              speed={speed}
              onDone={arrive}
            />
          ) : (
            <div className={step < 0 ? "lane back" : "lane"}>
              <div className={`rocket ${phase}`} onAnimationEnd={landed}>
                <div className={`ship ${flying ? "flying" : "parked"}`} />
              </div>
            </div>
          )}
        </div>

        <div className="read right">
          <small>From Earth</small>
          <strong>{distance(stop.km, unit)}</strong>
        </div>
      </section>

      <section className="info">
        <p className={note ? "line warn" : "line"} role="status">
          {note || stop.fact}
        </p>
        {unitNote[unit] && <p className="note">{unitNote[unit]}</p>}

        <div className="controls">
          <div className="tabs" role="group" aria-label="Speed">
            {(Object.keys(speeds) as Speed[]).map((s) => (
              <button
                key={s}
                aria-pressed={s === speed}
                onClick={() => setSpeed(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="tabs" role="group" aria-label="Unit">
            {(Object.keys(units) as Unit[]).map((u) => (
              <button
                key={u}
                aria-pressed={u === unit}
                onClick={() => setUnit(u)}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </section>

      <nav
        className="route"
        aria-label="Destinations"
        style={{ "--p": i / (stops.length - 1) } as CSSProperties}
      >
        <div className="track" />
        {stops.map((s, n) => (
          <button
            key={s.name}
            className={`node${n === i ? " here" : ""}${
              visited.includes(s.name) ? " seen" : ""
            }`}
            style={{ "--h": s.hue ?? 0 } as CSSProperties}
            disabled={flying}
            aria-label={s.name}
            aria-current={n === i ? "true" : undefined}
            title={`${s.name}, ${distance(s.km, unit)}`}
            onClick={() => jump(n)}
          >
            <img src={`/assets/${s.image}`} alt="" />
          </button>
        ))}
      </nav>
    </main>
  );
}
