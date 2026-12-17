import { stops } from "./data/stops";
import { useState } from "react";

export default function App() {
  const [i, setI] = useState(0);
  const stop = stops[i];
  const [phase, setPhase] = useState<"parked" | "out" | "in">("parked");
  const [step, setStep] = useState(1);
  const flying = phase !== "parked";

  function go(s: number) {
    setStep(s);
    setPhase("out");
  }

  function landed() {
    if (phase === "out") {
      setI((i + step + stops.length) % stops.length);
      setPhase("in");
    } else setPhase("parked");
  }

  return (
    <main>
      <h1>{stop.name}</h1>
      <img
        className="planet"
        src={`/assets/${stop.image}`}
        alt={stop.name}
        style={{ filter: `hue-rotate(${stop.hue ?? 0}deg)` }}
      ></img>
      <div className={step < 0 ? "lane back" : "lane"}>
        <div className={`rocket ${phase}`} onAnimationEnd={landed}>
          <div className={`ship ${flying ? "flying" : "parked"}`} />
        </div>
      </div>
      <p>Light takes: {stop.light}</p>
      <p>{stop.fact}</p>
      <button disabled={flying} onClick={() => go(-1)}>
        Prev
      </button>
      <button disabled={flying} onClick={() => go(1)}>
        Next
      </button>{" "}
    </main>
  );
}
