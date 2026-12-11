import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"];
const GROUPS = [2, 2, 4];
const OFFSETS = [0, 2, 4];
const VALID = ["1412", "14122025", "14122026"];

export default function CodeGame({ onWin }: GameProps) {
  const [digits, setDigits] = useState("");
  const [wrong, setWrong] = useState(0);
  const [shake, setShake] = useState(false);
  const [done, setDone] = useState(false);
  const ref = useRef("");
  ref.current = digits;

  const submit = useCallback(() => {
    if (done) return;
    if (VALID.includes(ref.current)) {
      setDone(true);
      onWin();
    } else {
      setWrong((w) => w + 1);
      setShake(true);
      window.setTimeout(() => {
        setShake(false);
        setDigits("");
      }, 520);
    }
  }, [done, onWin]);

  const press = useCallback(
    (k: string) => {
      if (done || shake) return;
      if (k === "del") setDigits((d) => d.slice(0, -1));
      else if (k === "ok") submit();
      else
        setDigits((d) => {
          if (d.length >= 8) return d;
          const nd = d + k;
          if (nd.length === 8) window.setTimeout(submit, 250);
          return nd;
        });
    },
    [done, shake, submit]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Enter") press("ok");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  return (
    <Panel>
      <div className="flex justify-center">
        <svg viewBox="0 0 64 72" className="h-20 w-20 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <g
            style={{
              transformOrigin: "46px 28px",
              transform: done ? "translateY(-8px) rotate(-38deg)" : "none",
              transition: "transform 0.8s cubic-bezier(.3,1.4,.5,1)",
            }}
          >
            <path d="M20 30V20a12 12 0 0 1 24 0v10" />
          </g>
          <rect x="11" y="30" width="42" height="33" rx="6" fill="rgba(255,255,255,.08)" />
          <circle cx="32" cy="44" r="4" fill="currentColor" />
          <path d="M32 48v7" />
        </svg>
      </div>

      <div className={cn("mt-4 flex items-end justify-center font-display text-4xl tabular-nums sm:text-5xl", shake && "animate-[shake_0.45s_ease]")}>
        {GROUPS.map((len, gi) => (
          <Fragment key={gi}>
            <span className="flex">
              {Array.from({ length: len }, (_, i) => {
                const ch = digits[OFFSETS[gi] + i];
                return (
                  <span key={i} className="mx-[1px] inline-block w-[0.72em] border-b border-white/55 text-center leading-[1.2]">
                    {ch ?? "\u00A0"}
                  </span>
                );
              })}
            </span>
            {gi < 2 && <span className="mx-1.5 pb-1 text-white/70">.</span>}
          </Fragment>
        ))}
      </div>

      <div className="mt-2 h-5 font-display text-base italic text-white/55">
        {done ? "" : wrong >= 2 ? "подсказка: она начинается с 14" : "день, месяц и год"}
      </div>

      <div className="mx-auto mt-4 grid max-w-[270px] grid-cols-3 gap-3">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            disabled={done}
            onClick={() => press(k)}
            aria-label={k === "del" ? "стереть" : k === "ok" ? "готово" : k}
            className={cn(
              "flex h-14 cursor-pointer items-center justify-center rounded-full border font-display text-2xl transition-all duration-150 active:scale-90",
              k === "ok" ? "border-white bg-white text-black" : "border-white/40 bg-white/[0.04] hover:bg-white/90 hover:text-black",
              done && "opacity-40"
            )}
          >
            {k === "del" ? (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 5H9l-6 7 6 7h12z" />
                <path d="M13 9l4 6M17 9l-4 6" />
              </svg>
            ) : k === "ok" ? (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7" />
              </svg>
            ) : (
              k
            )}
          </button>
        ))}
      </div>
    </Panel>
  );
}
