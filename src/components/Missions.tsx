import { stops } from "../data/stops";
import { missions } from "../data/missions";

type Props = {
  visited: string[];
  completed: string[];
  active: string | null;
  current: number;
  onAccept: (to: string) => void;
  onClose: () => void;
};

export default function Missions({
  visited,
  completed,
  active,
  current,
  onAccept,
  onClose,
}: Props) {
  const unlocked = visited.length >= stops.length;

  return (
    <div className="msg board" role="dialog" aria-label="Missions board">
      <button className="mapbtn" onClick={onClose}>
        Close
      </button>
      <h2>Missions</h2>

      {!unlocked ? (
        <p className="dim">
          Locked. Visit every stop first ({visited.length}/{stops.length}).
        </p>
      ) : (
        <>
          <p className="dim">
            {completed.length}/{missions.length} delivered
          </p>

          <ul className="board-list">
            {missions.map((m) => {
              const s = stops.find((x) => x.name === m.to)!;
              return (
                <li key={m.to}>
                  <img
                    src={`/assets/${s.image}`}
                    alt=""
                    style={{ filter: `hue-rotate(${s.hue ?? 0}deg)` }}
                  />

                  <div>
                    <strong>{m.to}</strong>
                    <p>{m.brief}</p>
                  </div>
                  {completed.includes(m.to) ? (
                    <span>Done</span>
                  ) : active === m.to ? (
                    <span>Active</span>
                  ) : (
                    <button
                      className="mapbtn"
                      disabled={stops[current].name === m.to}
                      onClick={() => onAccept(m.to)}
                    >
                      Accept
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
