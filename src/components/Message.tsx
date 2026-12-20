import { useEffect, useRef, useState } from "react";
import { stops } from "../data/stops";
import { distance, type Unit } from "../data/travel";

type Props = { current: number; unit: Unit; onClose: () => void };

const C = 299_792.458;

const WARPS = [
  { label: "real time", x: 1 },
  { label: "1s = 1 min", x: 60 },
  { label: "1s = 1 hour", x: 3600 },
  { label: "1s = 1 day", x: 86_400 },
  { label: "1s = 1 year", x: 31_557_600 },
];

function span(s: number) {
  if (s < 90) return `${s.toFixed(s < 10 ? 1 : 0)}s`;
  if (s < 5400) return `${(s / 60).toFixed(1)} min`;
  if (s < 172_000) return `${(s / 3600).toFixed(1)} hours`;
  if (s < 63_115_200) return `${(s / 86_400).toFixed(1)} days`;
  return `${(s / 31_557_600).toFixed(1)} years`;
}

const REPLY: Record<string, string> = {
  Moon: "You-you really wrote to me? It's not like I was waiting, baka.",
  Sun: "Don't stare! I'm not that bright... okay, I am.",
  Mars: "Hmph. Don't expect fast replies every time, senpai.",
  "Asteroid Belt": "I'm not hiding anything behind these rocks, baka!",
  Jupiter: "I'm not big to get your attention, baka!",
  Saturn: "These rings aren't for you! They're just... accessories.",
  Neptune: "Why are you texting me now? ...N-not that I'm complaining.",
  "Voyager 1": "Traveling since 1977 and you text NOW? Baka. ...Hi.",
  "Proxima Centauri":
    "4 light-years late! N-not that I was counting the years.",
};

export default function Message({ current, unit, onClose }: Props) {
  const to = stops[current];
  const d = to.km / C;

  const auto = WARPS.findIndex((w) => (2 * d) / w.x <= 30);
  const [text, setText] = useState("");
  const [sent, setSent] = useState("");
  const [wi, setWi] = useState(auto === -1 ? WARPS.length - 1 : auto);
  const [t, setT] = useState(0);

  const tRef = useRef(0);
  const warp = useRef(WARPS[wi].x);

  useEffect(() => {
    if (!sent) return;

    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      tRef.current = Math.min(2 * d, tRef.current + dt * warp.current);
      setT(tRef.current);

      if (tRef.current < 2 * d) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sent]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const back = t > d;
  const p = back ? 2 - t / d : t / d;
  const done = Boolean(sent) && t >= 2 * d;

  const pick = (n: number) => {
    setWi(n);
    warp.current = WARPS[n].x;
  };

  const send = () => {
    tRef.current = 0;
    setT(0);
    setSent(text.trim() || "Hello from Earth");
  };

  return (
    <div
      className="msg"
      role="dialog"
      aria-label="Send a message at the speed of light"
    >
      <button className="mapbtn" onClick={onClose}>
        Close
      </button>

      <h2>Message to {to.name}</h2>
      <p className="dim">
        {distance(to.km, unit)} away, so light needs {span(d)} one way.
      </p>

      <div className="beam">
        <img src="/assets/Earth.png" alt="Earth" />
        <div className="line">
          {sent && (
            <>
              <i
                className={back ? "back" : ""}
                style={{ left: `${p * 100}%` }}
              />
              {!done && (
                <span className="packet" style={{ left: `${p * 100}%` }}>
                  {back ? "reply" : sent}
                </span>
              )}
            </>
          )}
        </div>
        <img
          src={`/assets/${to.image}`}
          alt={to.name}
          style={{ filter: `hue-rotate(${to.hue ?? 0}deg)` }}
        />
      </div>
      <div className="msg-info">
        {!sent ? (
          <form
            className="compose"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              autoFocus
              maxLength={60}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Hello from Earth"
              aria-label="Your message"
            />
          </form>
        ) : (
          <>
            <div className="clock">{span(t)}</div>
            <p className="dim">since you pressed send</p>
            {t >= d && <p>Delivered after {span(d)}</p>}
            {done && (
              <p className="reply">
                {to.name} replies:{" "}
                {REPLY[to.name] ??
                  `Got it. That took ${span(d)} to reach us, and the answer took the same amount of time to reach you back.`}
                <br />
                <small>You waited {span(2 * d)} for that answer</small>
              </p>
            )}
            {done && (
              <button className="mapbtn" onClick={() => setSent("")}>
                Send another
              </button>
            )}
          </>
        )}

        <div className="tabs" role="group" aria-label="Clock speed">
          {WARPS.map((w, n) => (
            <button
              key={w.label}
              aria-pressed={n === wi}
              onClick={() => pick(n)}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
