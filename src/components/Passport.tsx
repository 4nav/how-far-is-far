import { stops } from "../data/stops";
import type { Stat } from "../App";

type Props = {
  visited: string[];
  stats: Record<string, Stat>;
  onClose: () => void;
};

export default function Passport({ visited, stats, onClose }: Props) {
  return (
    <div className="msg passport" role="dialog" aria-label="Passport">
      <button className="mapbtn" onClick={onClose}>
        Close
      </button>

      <h2>Passport</h2>
      <p className="dim">
        {visited.length}/{stops.length} stamped
      </p>

      <ul className="cards">
        {stops.map((s) => {
          const seen = visited.includes(s.name);
          const st = stats[s.name];
          return (
            <li key={s.name} className={seen ? "card" : "card locked"}>
              <img
                src={`/assets/${s.image}`}
                alt=""
                style={{
                  filter: seen
                    ? `hue-rotate(${s.hue ?? 0}deg)`
                    : "brightness(0)",
                }}
              />
              <h3>{seen ? s.name : "???"}</h3>
              {seen && st && (
                <dl>
                  <dt>Visits</dt>
                  <dd>{st.visits}</dd>
                  <dt>Best run</dt>
                  <dd>
                    {st.best === -1
                      ? "none yet"
                      : st.best === 0
                        ? "clean"
                        : `${st.best} hits taken`}
                  </dd>
                  <dt>Crashes</dt>
                  <dd>{st.crashes}</dd>
                  <dt>Autopilot</dt>
                  <dd>{st.skips ?? 0}</dd>
                  <dt>First stamp</dt>
                  <dd>{new Date(st.first).toLocaleDateString()}</dd>
                </dl>
              )}
              {seen && !st && <p className="dim">Where it all started</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
