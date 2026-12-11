import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Panel } from "../components/ornaments";
import { useRaf } from "../lib/hooks";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const TARGET = 0.7;
const TOL = 0.045;
const TOP = 62;
const BOTTOM = 214;
const yOf = (l: number) => BOTTOM - l * (BOTTOM - TOP);

export default function TeaGame({ onWin }: GameProps) {
  const s = useRef({ level: 0, pour: false, busy: false });
  const [level, setLevel] = useState(0);
  const [pour, setPour] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const reset = (text: string) => {
    s.current.busy = true;
    setMsg(text);
    timer.current = window.setTimeout(() => {
      s.current.level = 0;
      s.current.busy = false;
      setLevel(0);
      setMsg("");
    }, 1100);
  };

  const stop = () => {
    const st = s.current;
    if (!st.pour) return;
    st.pour = false;
    setPour(false);
    const l = st.level;
    if (Math.abs(l - TARGET) <= TOL) {
      setDone(true);
      setMsg("");
      onWin();
    } else if (l > TARGET) reset("чуть выше линии — выливаем");
    else if (l > 0.03) setMsg("маловато, подлей еще");
  };

  useRaf((dt) => {
    const st = s.current;
    if (!st.pour) return;
    st.level += dt * 0.2;
    setLevel(st.level);
    if (st.level > TARGET + 0.14) {
      st.pour = false;
      setPour(false);
      reset("перелила! выливаем");
    }
  }, !done);

  const start = (e: PointerEvent<HTMLButtonElement>) => {
    if (done || s.current.busy) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.current.pour = true;
    setPour(true);
    setMsg("");
  };

  const surface = yOf(Math.min(level, 1));
  const lineY = yOf(TARGET);

  return (
    <Panel>
      <div className="mx-auto w-[250px] max-w-full">
        <svg viewBox="0 0 240 250" className="w-full overflow-visible">
          <defs>
            <clipPath id="cupClip">
              <path d="M48 62H172L162 196Q160 214 142 214H78Q60 214 58 196Z" />
            </clipPath>
            <linearGradient id="tea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f0f0f0" />
              <stop offset="1" stopColor="#7d7d7d" />
            </linearGradient>
            <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="rgba(255,255,255,.22)" />
              <stop offset=".35" stopColor="rgba(255,255,255,.02)" />
              <stop offset="1" stopColor="rgba(255,255,255,.12)" />
            </linearGradient>
            <radialGradient id="saucer" cx=".5" cy=".5" r=".5">
              <stop offset="0" stopColor="rgba(255,255,255,.35)" />
              <stop offset="1" stopColor="rgba(255,255,255,.05)" />
            </radialGradient>
          </defs>

          {/* saucer */}
          <ellipse cx="110" cy="222" rx="98" ry="12" fill="url(#saucer)" stroke="rgba(255,255,255,.7)" />
          <ellipse cx="110" cy="219" rx="62" ry="6" fill="none" stroke="rgba(255,255,255,.35)" />

          {/* handle */}
          <path d="M170 86Q216 86 211 130Q206 170 162 170" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="5" strokeLinecap="round" />
          <path d="M170 86Q216 86 211 130Q206 170 162 170" fill="none" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />

          {/* tea */}
          <g clipPath="url(#cupClip)">
            <rect x="40" y={surface} width="140" height={BOTTOM - surface + 4} fill="url(#tea)" opacity=".92" />
            {level > 0.02 && <ellipse cx="110" cy={surface} rx="66" ry="6" fill="rgba(255,255,255,.75)" />}
          </g>

          {/* glass */}
          <path d="M48 62H172L162 196Q160 214 142 214H78Q60 214 58 196Z" fill="url(#glass)" stroke="rgba(255,255,255,.85)" strokeWidth="1.6" />
          <path d="M57 76L64 190" stroke="rgba(255,255,255,.45)" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="110" cy="62" rx="62" ry="7" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1.4" />

          {/* target line */}
          <line x1="40" x2="180" y1={lineY} y2={lineY} stroke="#fff" strokeWidth="1.6" strokeDasharray="5 4" />
          <path d={`M26 ${lineY - 6}L38 ${lineY}L26 ${lineY + 6}Z`} fill="#fff" />
          <path d={`M194 ${lineY - 6}L182 ${lineY}L194 ${lineY + 6}Z`} fill="#fff" />

          {/* stream */}
          {pour && (
            <g>
              <line x1="110" x2="110" y1="0" y2={surface} stroke="rgba(255,255,255,.28)" strokeWidth="9" strokeLinecap="round" />
              <line
                x1="110"
                x2="110"
                y1="0"
                y2={surface}
                stroke="#fff"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="12 6"
                style={{ animation: "drip 0.3s linear infinite" }}
              />
            </g>
          )}

          {/* steam */}
          {level > 0.15 &&
            [88, 110, 132].map((x, i) => (
              <path
                key={x}
                d={`M${x} 52q7 -9 0 -18t0 -18`}
                fill="none"
                stroke="rgba(255,255,255,.6)"
                strokeWidth="2"
                strokeLinecap="round"
                style={{ animation: `steam 2.8s ease-in-out ${i * 0.7}s infinite`, transformOrigin: `${x}px 50px` }}
              />
            ))}
        </svg>
      </div>

      <div className="mt-2 h-6 font-display text-lg italic text-white/75">{done ? "ровно по линии" : msg}</div>

      <button
        type="button"
        disabled={done}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onContextMenu={(e) => e.preventDefault()}
        className={cn(
          "no-select mt-3 inline-flex h-16 w-52 cursor-pointer items-center justify-center rounded-full border font-display text-base uppercase tracking-[0.3em] transition-all duration-200",
          pour ? "scale-95 border-white bg-white text-black shadow-[0_0_40px_rgba(255,255,255,.5)]" : "border-white/55 bg-white/5",
          done && "opacity-40"
        )}
      >
        {done ? "готово" : pour ? "льется" : "лить чай"}
      </button>
    </Panel>
  );
}
