import { useState } from "react";

type Props = {
  returning: boolean;
  onStart: () => void;
};

export default function Intro({ returning, onStart }: Props) {
  const [leaving, setLeaving] = useState(false);

  return (
    <div
      className={leaving ? "msg intro leaving" : "msg intro"}
      role="dialog"
      aria-label="Title screen"
      onAnimationEnd={(e) => e.animationName === "intro-out" && onStart()}
    >
      <img className="intro-earth" src="/assets/Earth.png" alt="" />
      <div className={leaving ? "ship flying" : "ship parked"} />
      <img
        className="intro-star"
        src="/assets/Sun1.png"
        alt=""
        style={{ filter: "hue-rotate(-50deg)" }}
      />
      <small className="intro-label">
        Proxima Centauri <br /> 4.24 light years
      </small>

      <h2>How far is far?</h2>
      <p className="dim">Light takes 4.24 years. Walking takes 916 million.</p>
      <button className="mapbtn" autoFocus onClick={() => setLeaving(true)}>
        {returning ? "Continue" : "Start"}
      </button>
    </div>
  );
}
