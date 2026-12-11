import { useMemo, useState } from "react";
import { Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const LABELS = ["11", "12", "13", "14", "15", "16", "17"];
type Hint = "холодно" | "тепло" | "горячо";

function Figure() {
  return (
    <svg viewBox="0 0 64 124" className="h-[86%] animate-[fade-up_0.6s_ease_both] drop-shadow-[0_0_14px_rgba(255,255,255,0.7)]">
      <circle cx="30" cy="24" r="12" fill="#fff" />
      <path d="M11 122V66Q11 46 30 46Q49 46 49 66V122Z" fill="#fff" />
      <g style={{ transformOrigin: "46px 58px", animation: "wave 0.9s ease-in-out infinite" }}>
        <path d="M46 58L58 30" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function SchoolGame({ onWin }: GameProps) {
  const target = useMemo(() => 1 + Math.floor(Math.random() * (LABELS.length - 2)), []);
  const [opened, setOpened] = useState<Record<number, Hint | "found">>({});
  const [last, setLast] = useState<Hint | null>(null);
  const [found, setFound] = useState(false);
  const [tries, setTries] = useState(0);

  const openDoor = (i: number) => {
    if (found || opened[i]) return;
    setTries((t) => t + 1);
    if (i === target) {
      setOpened((o) => ({ ...o, [i]: "found" }));
      setFound(true);
      setLast(null);
      onWin();
      return;
    }
    const d = Math.abs(i - target);
    const h: Hint = d === 1 ? "горячо" : d === 2 ? "тепло" : "холодно";
    setOpened((o) => ({ ...o, [i]: h }));
    setLast(h);
  };

  return (
    <Panel>
      <div className="relative">
        <div className="flex gap-1.5 rounded-t-2xl border border-b-0 border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent px-2 pt-7 [perspective:900px] sm:gap-2.5 sm:px-3">
          {LABELS.map((label, i) => {
            const state = opened[i];
            return (
              <button
                key={label}
                type="button"
                aria-label={`дверь ${label}`}
                onClick={() => openDoor(i)}
                className="relative h-44 min-w-0 flex-1 cursor-pointer"
              >
                <div className="absolute inset-0 flex items-end justify-center overflow-hidden rounded-t-md bg-gradient-to-b from-black to-white/[0.16] shadow-[inset_0_0_20px_rgba(0,0,0,0.9)]">
                  {state === "found" ? (
                    <Figure />
                  ) : state ? (
                    <span
                      className={cn(
                        "mb-24 -rotate-90 whitespace-nowrap font-display text-sm tracking-[0.2em] sm:text-base",
                        state === "горячо" ? "text-white" : state === "тепло" ? "text-white/70" : "text-white/35"
                      )}
                    >
                      {state}
                    </span>
                  ) : null}
                </div>
                <div
                  className="absolute inset-0 origin-left rounded-t-md border border-white/55 bg-gradient-to-b from-[#2a2a2a] to-[#111] transition-transform duration-700 ease-[cubic-bezier(.4,.1,.2,1)]"
                  style={{ transform: state ? "rotateY(-80deg)" : "none", boxShadow: state ? "none" : "inset 0 0 0 4px rgba(255,255,255,0.05)" }}
                >
                  <div className="mx-auto mt-3 w-7 rounded-sm border border-white/50 py-0.5 font-display text-[11px] tracking-wider text-white/90 sm:w-9 sm:text-xs">{label}</div>
                  <div className="mx-auto mt-5 h-14 w-[62%] rounded-sm border border-white/25 bg-white/[0.03]" />
                  <div className="absolute right-1.5 top-[58%] h-2.5 w-2.5 rounded-full bg-gradient-to-br from-white to-zinc-500 shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                </div>
              </button>
            );
          })}
        </div>
        <div className="h-5 rounded-b-md border-t border-white/40 bg-gradient-to-b from-white/[0.14] to-transparent" />
      </div>

      <div className="mt-5 flex h-16 flex-col items-center justify-center">
        {found ? (
          <div className="font-hand text-3xl animate-[bloom_0.7s_ease_both]">нашла</div>
        ) : last ? (
          <div
            key={tries}
            className={cn(
              "font-display text-4xl italic animate-[fade-up_0.4s_ease_both]",
              last === "горячо" ? "text-white [text-shadow:0_0_24px_#fff]" : last === "тепло" ? "text-white/75" : "text-white/40"
            )}
          >
            {last}
          </div>
        ) : (
          <div className="font-display text-base italic text-white/55">открой дверь</div>
        )}
        {!found && tries > 0 && <div className="mt-1 font-display text-xs tracking-[0.3em] text-white/40">попыток: {tries}</div>}
      </div>
    </Panel>
  );
}
