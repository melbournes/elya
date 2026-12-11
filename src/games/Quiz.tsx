import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const BW = 178;
const BH = 54;
const TAUNTS = ["", "эй", "не поймаешь", "даже не пытайся", "ну ты же знаешь ответ", "какая упрямая", "лучше нажми на правильную"];

export default function QuizGame({ onWin }: GameProps) {
  const arena = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dodges, setDodges] = useState(0);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    const el = arena.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ x: r.width / 2 - BW / 2, y: r.height / 2 - BH / 2 });
  }, []);

  const jump = (px?: number, py?: number) => {
    const el = arena.current;
    if (!el || done) return;
    const now = performance.now();
    if (now - last.current < 240) return;
    last.current = now;
    const r = el.getBoundingClientRect();
    let best = { x: 0, y: 0, d: -1 };
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * Math.max(1, r.width - BW);
      const y = Math.random() * Math.max(1, r.height - BH);
      const d = px === undefined || py === undefined ? 999 : Math.hypot(x + BW / 2 - px, y + BH / 2 - py);
      if (d > best.d) best = { x, y, d };
      if (d > 170) break;
    }
    setPos({ x: best.x, y: best.y });
    setDodges((n) => n + 1);
  };

  const move = (e: PointerEvent) => {
    const el = arena.current;
    if (!el || done) return;
    const r = el.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    if (Math.hypot(mx - (pos.x + BW / 2), my - (pos.y + BH / 2)) < 100) jump(mx, my);
  };

  return (
    <Panel>
      <div
        ref={arena}
        onPointerMove={move}
        onPointerDown={move}
        className="relative h-48 w-full touch-none overflow-hidden rounded-2xl border border-white/10 bg-black/40"
      >
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(e) => {
            e.preventDefault();
            jump(e.clientX - (arena.current?.getBoundingClientRect().left ?? 0), e.clientY - (arena.current?.getBoundingClientRect().top ?? 0));
          }}
          onClick={(e) => e.preventDefault()}
          className={cn(
            "absolute cursor-pointer whitespace-nowrap rounded-full border border-white/60 bg-black px-3 font-display text-base uppercase tracking-[0.16em] text-white transition-[left,top,opacity] duration-300 ease-[cubic-bezier(.3,1.5,.5,1)]",
            done && "pointer-events-none opacity-0"
          )}
          style={{ left: pos.x, top: pos.y, width: BW, height: BH }}
        >
          не обо мне
        </button>
        {done && (
          <div className="absolute inset-0 flex items-center justify-center font-hand text-3xl text-white animate-[fade-up_0.8s_ease_both]">
            конечно, о тебе
          </div>
        )}
      </div>

      <div className="mt-2 h-6 font-display text-base italic text-white/55">{done ? "" : TAUNTS[Math.min(dodges, TAUNTS.length - 1)]}</div>

      <button
        type="button"
        disabled={done}
        onClick={() => {
          setDone(true);
          onWin();
        }}
        className={cn("btn-lace mt-3", !done && "animate-[glow-pulse_2.6s_ease-in-out_infinite]")}
      >
        обо мне
      </button>
    </Panel>
  );
}
