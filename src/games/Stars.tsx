import { useMemo, useRef, useState } from "react";
import { Panel } from "../components/ornaments";
import { mulberry32 } from "../lib/hooks";
import type { GameProps } from "../lib/types";

const N = 12;
const S = 6.7;
const POINTS = Array.from({ length: N }, (_, i) => {
  const t = (i / N) * Math.PI * 2;
  const x = 16 * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: 160 + x * S, y: 120 - y * S };
});

const STAR = "M0 -10L2.6 -2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6 -2.6Z";

export default function StarsGame({ onWin }: GameProps) {
  const [k, setK] = useState(0);
  const [done, setDone] = useState(false);
  const [miss, setMiss] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const dust = useMemo(() => {
    const r = mulberry32(77);
    return Array.from({ length: 46 }, () => ({ x: r() * 320, y: r() * 260, s: 0.4 + r() * 1, d: r() * 4, t: 2 + r() * 3 }));
  }, []);

  const tap = (j: number) => {
    if (done) return;
    if (j !== k) {
      setMiss(j);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMiss(null), 350);
      return;
    }
    const nk = k + 1;
    setK(nk);
    if (nk === N) {
      setDone(true);
      window.setTimeout(onWin, 700);
    }
  };

  const segs = POINTS.slice(0, Math.max(0, k - 1)).map((p, i) => [p, POINTS[i + 1]] as const);
  if (done) segs.push([POINTS[N - 1], POINTS[0]]);

  return (
    <Panel>
      <svg viewBox="0 0 320 260" className="w-full select-none overflow-visible rounded-2xl bg-gradient-to-b from-white/[0.05] to-transparent">
        <defs>
          <radialGradient id="starGlow">
            <stop offset="0" stopColor="#fff" stopOpacity=".95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {dust.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.s} fill="#fff" style={{ animation: `twinkle ${d.t}s ease-in-out ${d.d}s infinite` }} />
        ))}

        {done && (
          <polygon
            points={POINTS.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="rgba(255,255,255,.07)"
            style={{ animation: "fade-up 1.2s ease both" }}
          />
        )}

        {segs.map(([a, b], i) => (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            pathLength={1}
            stroke="#fff"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeDasharray="1"
            strokeDashoffset="1"
            style={{ animation: "draw 0.5s ease-out forwards", filter: "drop-shadow(0 0 4px #fff)" }}
          />
        ))}

        {POINTS.map((p, j) => {
          const lit = j < k;
          const isNext = j === k && !done;
          const first = j === 0;
          return (
            <g
              key={j}
              transform={`translate(${p.x} ${p.y})`}
              onClick={() => tap(j)}
              style={{ cursor: done ? "default" : "pointer", animation: miss === j ? "shake 0.35s ease" : undefined }}
            >
              <circle r="20" fill="transparent" />
              <circle r={lit ? 17 : isNext ? 15 : 9} fill="url(#starGlow)" opacity={lit ? 0.9 : isNext ? 0.7 : 0.25} />
              {isNext && (
                <circle
                  r="11"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                  style={{ transformBox: "fill-box", transformOrigin: "center", animation: "pulse-ring 1.5s ease-out infinite" }}
                />
              )}
              <path d={STAR} fill="#fff" opacity={lit || isNext ? 1 : 0.5} transform={`scale(${first ? 0.95 : 0.7})`} />
            </g>
          );
        })}
      </svg>
      <div className="mt-3 h-5 font-display text-base italic text-white/55">{done ? "" : k === 0 ? "начни с самой яркой звезды" : "следующая мерцает"}</div>
    </Panel>
  );
}
