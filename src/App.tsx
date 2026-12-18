import { stops } from "./data/stops";
import { useState } from "react";
import {
  speeds,
  travelTime,
  type Speed,
  units,
  distance,
  type Unit,
} from "./data/travel";
import Dodge from "./components/Dodge";
import { useSaved } from "./hooks";

export default function App() {
  const [i, setI] = useState(0);
  const stop = stops[i];
  const [phase, setPhase] = useState<"parked" | "out" | "game" | "in">(
    "parked",
  );
  const [step, setStep] = useState(1);
  const [speed, setSpeed] = useState<Speed>("Light");
  const [unit, setUnit] = useState<Unit>("km");
  const [target, setTarget] = useState<number | null>(null);
  const [warp, setWarp] = useState(false);
  const [visited, setVisited] = useSaved<string[]>("hfif-visited", ["Earth"]);
  const [note, setNote] = useState("");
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
    if (phase === "out") setPhase("game");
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

  return (
    <main>
      <header className="hud">
        <div className="bar">
          <div
            className="fill"
            style={{ width: `${(i / (stops.length - 1)) * 100}%` }}
          />
        </div>
        <div className="hud-row">
          <span>
            Stop {i + 1} of {stops.length}, {visited.length} visited
          </span>
          <button
            className="warp-btn"
            disabled={flying}
            onClick={() => setWarp(!warp)}
          >
            {warp ? "Close" : "Warp"}
          </button>
        </div>
        {warp && (
          <div className="warp-grid">
            {stops.map((s, n) => (
              <button
                key={s.name}
                className={n === i ? "here" : ""}
                onClick={() => {
                  setWarp(false);
                  jump(n);
                }}
              >
                <img
                  src={`/assets/${s.image}`}
                  alt=""
                  style={{ filter: `hue-rotate(${s.hue ?? 0}deg)` }}
                />
                {s.name}
              </button>
            ))}
          </div>
        )}
      </header>
      <h1>{stop.name}</h1>
      <img
        className="planet"
        src={`/assets/${stop.image}`}
        alt={stop.name}
        style={{ filter: `hue-rotate(${stop.hue ?? 0}deg)` }}
      ></img>
      {phase === "game" ? (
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
      <p role="status">{note}</p>
      <div>
        {(Object.keys(speeds) as Speed[]).map((s) => (
          <button key={s} onClick={() => setSpeed(s)} disabled={s === speed}>
            {s}
          </button>
        ))}
      </div>
      <p>
        {speed} takes:{" "}
        {speed === "Light" || stop.km === 0
          ? stop.light
          : travelTime(stop.km, speeds[speed])}
      </p>
      <div>
        {(Object.keys(units) as Unit[]).map((u) => (
          <button key={u} onClick={() => setUnit(u)} disabled={u === unit}>
            {u}
          </button>
        ))}
      </div>
      <p>Distance: {distance(stop.km, unit)}</p>
      <p>
        <small>
          1 Smoot = Oliver Smoot, 5 ft 7 in, once used to measure a bridge.
        </small>
      </p>
      <p>{stop.fact}</p>
      <button disabled={flying || i === 0} onClick={() => go(-1)}>
        Prev
      </button>
      <button disabled={flying || i === stops.length - 1} onClick={() => go(1)}>
        Next
      </button>{" "}
    </main>
  );
}
