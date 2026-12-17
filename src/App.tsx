import { stops } from "./data/stops";
import { useState } from "react";

export default function App() {
  const [i, setI] = useState(0);
  const stop = stops[i];

  return (
    <main>
      <h1>{stop.name}</h1>
      <img
        className="planet"
        src={`/assets/${stop.image}`}
        alt={stop.name}
        style={{ filter: `hue-rotate(${stop.hue ?? 0}deg)` }}
      ></img>
      <p>Light takes: {stop.light}</p>
      <p>{stop.fact}</p>
      <button onClick={() => setI((i - 1 + stops.length) % stops.length)}>
        Prev
      </button>
      <button onClick={() => setI((i + 1) % stops.length)}>Next</button>{" "}
    </main>
  );
}
