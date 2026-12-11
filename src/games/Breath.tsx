import { useRef, useState, type PointerEvent } from "react";
import { Panel } from "../components/ornaments";
import { useRaf } from "../lib/hooks";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const T = 8; // full breath, seconds
const NEED = 12; // seconds of good sync
const ease = (x: number) => x * x * (3 - 2 * x);
const R = 134;
const CIRC = 2 * Math.PI * R;

export default function BreathGame({ onWin }: GameProps) {
  const s = useRef({ t: 0, u: 0, x: 0, hold: false, started: false, prog: 0 });
  const [view, setView] = useState({ g: 0, u: 0, prog: 0, inhale: true, ok: false });
  const [holding, setHolding] = useState(false);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);

  useRaf((dt) => {
    const st = s.current;
    if (!st.started) return;
    st.t += dt;
    // guide: smooth in-and-out; you: your own ring grows while held, shrinks while released (same pace)
    const ph = (st.t % T) / T;
    const g = ease(ph < 0.5 ? ph * 2 : (1 - ph) * 2);
    st.x = Math.max(0, Math.min(1, st.x + ((st.hold ? 1 : -1) * dt) / (T / 2)));
    const u = ease(st.x);
    st.u = u;
    const ok = Math.abs(u - g) < 0.22;
    st.prog = Math.max(0, Math.min(1, st.prog + (ok ? dt / NEED : -(dt / NEED) * 0.5)));
    const inhale = ph < 0.5;
    setView({ g, u, prog: st.prog, inhale, ok });
    if (st.prog >= 1) {
      setDone(true);
      setHolding(false);
      st.hold = false;
      onWin();
    }
  }, !done);

  const set = (on: boolean) => {
    if (done) return;
    s.current.hold = on;
    if (on && !s.current.started) {
      s.current.started = true;
      setStarted(true);
    }
    setHolding(on);
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    set(true);
  };

  const scale = (x: number) => 0.36 + 0.64 * x;
  const { g, u, prog, inhale, ok } = view;

  return (
    <Panel>
      <div className="relative mx-auto h-[290px] w-[290px] max-w-full">
        <svg viewBox="0 0 290 290" className="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="145" cy="145" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" />
          <circle
            cx="145"
            cy="145"
            r={R}
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - prog)}
            style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,.8))" }}
          />
        </svg>

        {/* guide */}
        <div
          className="absolute inset-[25px] rounded-full border border-dashed border-white/60"
          style={{ transform: `scale(${scale(g)})`, boxShadow: "0 0 40px rgba(255,255,255,.12)" }}
        />
        {/* you */}
        <div
          className={cn("absolute inset-[25px] rounded-full border-2 transition-colors duration-300", ok ? "border-white" : "border-white/40")}
          style={{
            transform: `scale(${scale(u)})`,
            background: `radial-gradient(circle, rgba(255,255,255,${0.1 + u * 0.28}) 0%, rgba(255,255,255,0.03) 70%)`,
            boxShadow: ok ? "0 0 50px rgba(255,255,255,.45)" : "none",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center font-display text-3xl italic tracking-wide">
          {done ? "спокойно" : !started ? "готова?" : inhale ? "вдох" : "выдох"}
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center gap-3">
        <button
          type="button"
          disabled={done}
          onPointerDown={down}
          onPointerUp={() => set(false)}
          onPointerCancel={() => set(false)}
          onLostPointerCapture={() => set(false)}
          onContextMenu={(e) => e.preventDefault()}
          className={cn(
            "no-select flex h-20 w-56 cursor-pointer items-center justify-center rounded-full border font-display text-base uppercase tracking-[0.3em] transition-all duration-200",
            holding ? "scale-95 border-white bg-white text-black shadow-[0_0_46px_rgba(255,255,255,.55)]" : "border-white/55 bg-white/5",
            done && "opacity-40"
          )}
        >
          {done ? "готово" : holding ? "вдох" : "выдох"}
        </button>
        <div className="max-w-xs font-display text-base italic text-white/55">
          {done ? "" : "держи кнопку на вдохе, отпускай на выдохе — пока кольца совпадают"}
        </div>
      </div>
    </Panel>
  );
}
