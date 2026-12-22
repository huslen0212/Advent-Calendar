const COLORS = ["#ff4d4d", "#ffd34d", "#4dff88", "#4db8ff"];
const SEGMENTS = 5;
const W = 1000 / SEGMENTS;
const END_Y = 12;
const CTRL_Y = 80;

const bulbs = Array.from({ length: SEGMENTS }, (_, s) =>
  [0.2, 0.4, 0.6, 0.8].map((t, k) => {
    const x = s * W + W * t;
    const y = END_Y * (1 - t) ** 2 + 2 * (1 - t) * t * CTRL_Y + END_Y * t ** 2;
    return { x, y, i: s * 4 + k };
  }),
).flat();

const wire = `M0,${END_Y} ${Array.from(
  { length: SEGMENTS },
  (_, s) => `Q${s * W + W / 2},${CTRL_Y} ${(s + 1) * W},${END_Y}`,
).join(" ")}`;

export default function Lights() {
  return (
    <svg
      viewBox="0 0 1000 90"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none relative z-10 block h-16 w-full sm:h-20"
      aria-hidden="true"
    >
      <path d={wire} fill="none" stroke="#1a1a1a" strokeWidth="2" />
      {bulbs.map((b) => {
        const c = COLORS[b.i % COLORS.length];
        return (
          <g
            key={b.i}
            className="bulb"
            style={{ animationDelay: `${(b.i % 7) * 0.3}s` }}
          >
            <rect x={b.x - 2} y={b.y} width="4" height="5" fill="#222" />
            <ellipse
              cx={b.x}
              cy={b.y + 11}
              rx="5"
              ry="7"
              fill={c}
              style={{ filter: `drop-shadow(0 0 7px ${c})` }}
            />
            <ellipse
              cx={b.x - 1.5}
              cy={b.y + 8.5}
              rx="1.4"
              ry="2.4"
              fill="rgba(255,255,255,0.7)"
            />
          </g>
        );
      })}
    </svg>
  );
}
