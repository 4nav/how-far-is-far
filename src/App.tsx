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
import Message from "./components/Message";
import { missions } from "./data/missions";
import Missions from "./components/Missions";
import Outro from "./components/Outro";
import Intro from "./components/Intro";

export type Stat = {
  visits: number;
  hits: number;
  best: number;
  crashes: number;
  first: number;
  skips?: number;
};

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
  const [msg, setMsg] = useState(false);
  const dest = target ?? (i + step + stops.length) % stops.length;
  const [stats, setStats] = useSaved<Record<string, Stat>>("hfif-stats", {});
  const [routes, setRoutes] = useSaved<Record<string, number>>(
    "hfif-routes",
    {},
  );
  const [done, setDone] = useState("");
  const [board, setBoard] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [completed, setCompleted] = useSaved<string[]>("hfif-missions", []);
  const [outro, setOutro] = useState(false);
  const [intro, setIntro] = useState(true);

  const flying = phase !== "parked";

  function go(s: number) {
    setNote("");
    setStep(s);
    setDone("");
    setPhase("out");
  }

  function jump(n: number) {
    if (n === i) return;
    setNote("");
    setDone("");
    setStep(n > i ? 1 : -1);
    setTarget(n);
    setPhase("out");
  }

  function landed() {
    if (phase === "out") setPhase(i === 0 && !pale ? "pale" : "game");
    else setPhase("parked");
  }

  function record(name: string, change: (s: Stat) => Stat) {
    const none = {
      visits: 0,
      hits: 0,
      best: -1,
      crashes: 0,
      first: Date.now(),
    };

    setStats({ ...stats, [name]: change(stats[name] ?? none) });
  }

  function arrive(ok: boolean, hits?: number) {
    const key = [stop.name, stops[dest].name].sort().join("|");

    if (ok) {
      const name = stops[dest].name;
      const m = missions.find((x) => x.to === name);
      if (active === name && m) {
        setDone(m.done);
        setCompleted([...completed, name]);
        setActive(null);
        if (completed.length + 1 >= missions.length)
          setTimeout(() => setOutro(true), 2500);
      }

      if (hits !== undefined) {
        setRoutes({ ...routes, [key]: hits });
      }

      record(name, (s) => ({
        ...s,
        visits: s.visits + 1,
        skips: (s.skips ?? 0) + (hits === undefined ? 1 : 0),
        hits: s.hits + (hits ?? 0),
        best:
          hits === undefined
            ? s.best
            : s.best < 0
              ? hits
              : Math.min(s.best, hits),
      }));

      setI(dest);
      if (!visited.includes(name)) {
        setVisited([...visited, name]);
      }
    } else {
      setRoutes({ ...routes, [key]: -1 });

      record(stops[dest].name, (s) => ({
        ...s,
        crashes: s.crashes + 1,
      }));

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
      if (flying || msg || map || board || outro || intro) return;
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
        <div className="topbtns">
          <button
            className="mapbtn"
            disabled={flying || stop.km === 0}
            title={stop.km === 0 ? "You are already on Earth" : undefined}
            onClick={() => setMsg(true)}
          >
            Message
          </button>
          <button
            className="mapbtn"
            disabled={flying}
            onClick={() => setMap(true)}
          >
            Scale
          </button>

          <button
            className="mapbtn"
            disabled={flying}
            onClick={() => setBoard(true)}
          >
            Missions
          </button>
        </div>
      </header>

      {msg && <Message current={i} unit={unit} onClose={() => setMsg(false)} />}

      {board && (
        <Missions
          visited={visited}
          completed={completed}
          active={active}
          current={i}
          onAccept={(to) => {
            setActive(to);
            setBoard(false);
          }}
          onClose={() => setBoard(false)}
        />
      )}
      {map && (
        <Map
          unit={unit}
          speed={speed}
          current={i}
          visited={visited}
          onClose={() => setMap(false)}
        />
      )}

      {outro && <Outro stats={stats} onClose={() => setOutro(false)} />}
      {intro && (
        <Intro returning={visited.length > 1} onStart={() => setIntro(false)} />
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
              canSkip={
                routes[[stop.name, stops[dest].name].sort().join("|")] === 0
              }
              image={stops[dest].image}
              hue={stops[dest].hue}
              density={stops[dest].density}
              speed={speed}
              onDone={arrive}
              hazard={stops[dest].hazard ?? stop.hazard}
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
        {active && (
          <p className="line missions">
            Mission: {missions.find((m) => m.to === active)?.brief}
          </p>
        )}
        {done && <p className="line mission">{done}</p>}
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
