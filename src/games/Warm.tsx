import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Panel } from "../components/ornaments";
import { mulberry32, useRaf } from "../lib/hooks";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const MIN = -18;
const WIN = 20;

export default function WarmGame({ onWin }: GameProps) {
  const t = useRef(MIN);
  const [temp, setTemp] = useState(MIN);
  const [taps, setTaps] = useState(0);
  const [done, setDone] = useState(false);

  const flakes = useMemo(() => {
    const r = mulberry32(5);
    return Array.from({ length: 26 }, () => ({ x: r() * 100, s: 2 + r() * 4, d: 3 + r() * 4, de: -r() * 7, sx: (r() - 0.5) * 50 }));
  }, []);

  useRaf((dt) => {
    if (t.current > MIN) {
      t.current = Math.max(MIN, t.current - dt * 2.6);
      setTemp(t.current);
    }
  }, !done);

  const tap = (e: PointerEvent) => {
    e.preventDefault();
    if (done) return;
    t.current = Math.min(WIN + 2, t.current + 1.5);
    setTemp(t.current);
    setTaps((n) => n + 1);
    if (t.current >= WIN) {
      setDone(true);
      onWin();
    }
  };

  const cold = Math.min(1, Math.max(0, (WIN - temp) / (WIN - MIN)));
  const frac = 1 - cold;
  const shown = Math.round(temp);

  return (
    <Panel>
      <div className="relative h-[300px] overflow-hidden rounded-2xl border border-white/10 bg-black/50">
        <div
          className="absolute inset-0 transition-opacity"
          style={{ background: "radial-gradient(circle at 50% 55%, rgba(255,255,255,.35), transparent 62%)", opacity: frac * 0.9 }}
        />
        {flakes.map((f, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={
              {
                left: `${f.x}%`,
                width: f.s,
                height: f.s,
                opacity: cold * 0.85,
                animation: `snowfall ${f.d}s linear ${f.de}s infinite`,
                "--sx": `${f.sx}px`,
              } as CSSProperties
            }
          />
        ))}

        {/* bench */}
        <svg viewBox="0 0 300 70" className="absolute inset-x-0 bottom-0 mx-auto w-[88%] text-white/60" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="40" y="8" width="220" height="7" rx="2" />
          <rect x="40" y="20" width="220" height="7" rx="2" />
          <rect x="30" y="38" width="240" height="9" rx="3" fill="rgba(255,255,255,.06)" />
          <path d="M52 47V66M248 47V66M52 8V38M248 8V38" />
          <path d="M20 66H280" opacity=".5" />
        </svg>

        {/* thermometer */}
        <svg viewBox="0 0 40 200" className="absolute left-4 top-5 h-[210px] text-white sm:left-8">
          <rect x="13.5" y="6" width="13" height="152" rx="6.5" fill="none" stroke="currentColor" strokeOpacity=".7" />
          <circle cx="20" cy="172" r="16" fill="none" stroke="currentColor" strokeOpacity=".7" />
          <circle cx="20" cy="172" r="11.5" fill="#fff" />
          <rect x="17" y={158 - frac * 146} width="6" height={frac * 146 + 14} rx="3" fill="#fff" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1="30" x2="36" y1={14 + i * 36} y2={14 + i * 36} stroke="currentColor" strokeOpacity=".5" />
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <div className="font-display text-6xl font-medium tabular-nums sm:text-7xl" style={{ textShadow: `0 0 ${frac * 30}px rgba(255,255,255,${frac})` }}>
            {shown > 0 ? "+" : shown < 0 ? "−" : ""}
            {Math.abs(shown)}°
          </div>
          <button
            type="button"
            onPointerDown={tap}
            disabled={done}
            aria-label="греть"
            className={cn(
              "no-select relative mt-4 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white/[0.06] font-display text-sm uppercase tracking-[0.25em] transition-transform duration-100 active:scale-90",
              done && "opacity-40"
            )}
          >
            {taps > 0 && <span key={taps} className="absolute inset-0 animate-[pulse-ring_0.7s_ease-out_both] rounded-full border border-white" />}
            {done ? "тепло" : "греть"}
          </button>
        </div>

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(ellipse at center, transparent 35%, rgba(255,255,255,.45) 100%)",
            opacity: cold * 0.9,
            backdropFilter: `blur(${cold * 3}px)`,
          }}
        />
      </div>
      <div className="mt-3 h-5 font-display text-base italic text-white/55">{done ? "" : "жми чаще — холод возвращается"}</div>
    </Panel>
  );
}
