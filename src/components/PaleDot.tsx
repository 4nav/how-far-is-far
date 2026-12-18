import { useEffect, useState } from "react";

type Props = { image: string; hue?: number; onDone: () => void };

const SIZES = [512, 384, 256, 192, 128, 96, 64, 48, 32, 24, 16, 12, 8, 6, 4];

export default function PaleDot({ image, hue = 0, onDone }: Props) {
  const [n, setN] = useState(0);
  const last = n >= SIZES.length;

  useEffect(() => {
    const wait = last ? 3200 : n < 4 ? 260 : 190;
    const timer = setTimeout(last ? onDone : () => setN(n + 1), wait);

    return () => clearTimeout(timer);
  }, [n, last]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (["Escape", "Enter", ""].includes(e.key)) onDone();
    };

    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  return (
    <div
      className="pale"
      onClick={onDone}
      role="dialog"
      aria-label="Earth shrinking into the distance"
    >
      {last ? (
        <i className="dot"></i>
      ) : (
        <img
          src={`/assets/${image}`}
          alt=""
          style={{
            width: SIZES[n],
            height: SIZES[n],
            filter: `hue-rotate(${hue}deg)`,
          }}
        />
      )}
      <p className={last ? "show" : ""}>
        Everyone you've ever met is on that dot.
      </p>
      <small>press space, or tap to skip</small>
    </div>
  );
}
