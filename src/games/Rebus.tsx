import { useEffect, useMemo, useRef, useState } from "react";
import { IMG } from "../assets";
import { Panel } from "../components/ornaments";
import { shuffle } from "../lib/hooks";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const PUZZLES = [
  { img: IMG.hare, formula: ["ЗАЯЦ", "− ЯЦ", "+ ЙКА"], answer: "ЗАЙКА", cls: "h-44" },
  { img: IMG.cat, formula: ["КОТ", "+ Ь"], answer: "КОТЬ", cls: "h-44" },
  { img: IMG.sun, formula: ["СОЛНЦЕ", "− ЦЕ", "+ ЫШКО"], answer: "СОЛНЫШКО", cls: "h-44" },
];

function Puzzle({ puzzle, onSolved }: { puzzle: (typeof PUZZLES)[number]; onSolved: () => void }) {
  const tiles = useMemo(() => shuffle([...puzzle.answer].map((ch, id) => ({ ch, id }))), [puzzle]);
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const complete = used.length === puzzle.answer.length;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tap = (t: { ch: string; id: number }) => {
    if (complete || used.includes(t.id)) return;
    if (t.ch === puzzle.answer[used.length]) {
      const next = [...used, t.id];
      setUsed(next);
      if (next.length === puzzle.answer.length) timer.current = window.setTimeout(onSolved, 1100);
    } else {
      setWrong(t.id);
      timer.current = window.setTimeout(() => setWrong(null), 450);
    }
  };

  return (
    <div className="animate-[fade-up_0.7s_ease_both]">
      <div className="flex h-48 items-center justify-center">
        <img
          src={puzzle.img}
          alt=""
          className={cn("w-auto max-w-[70%] object-contain", puzzle.cls)}
          style={
            puzzle.img === IMG.sun
              ? { WebkitMaskImage: "radial-gradient(circle, #000 52%, transparent 71%)", maskImage: "radial-gradient(circle, #000 52%, transparent 71%)" }
              : undefined
          }
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-display text-2xl tracking-[0.18em] text-white/90 sm:text-3xl">
        {puzzle.formula.map((f, i) => (
          <span key={i}>{f}</span>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {[...puzzle.answer].map((ch, i) => (
          <div
            key={i}
            className={cn(
              "flex h-12 w-10 items-center justify-center border-b border-white/60 font-display text-3xl transition-all duration-300 sm:h-14 sm:w-11",
              complete && "border-white shadow-[0_8px_20px_-10px_#fff]"
            )}
          >
            {i < used.length ? <span className="animate-[bloom_0.5s_ease_both]">{ch}</span> : null}
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-2.5">
        {tiles.map((t) => {
          const isUsed = used.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              disabled={isUsed || complete}
              onClick={() => tap(t)}
              className={cn(
                "h-12 w-12 cursor-pointer rounded-full border border-white/50 bg-white/[0.04] font-display text-2xl text-white transition-all duration-200 hover:bg-white hover:text-black active:scale-90",
                isUsed && "scale-75 opacity-0",
                wrong === t.id && "animate-[shake_0.4s_ease] border-white/90 bg-white/20"
              )}
            >
              {t.ch}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function RebusGame({ onWin }: GameProps) {
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(false);

  const solved = () => {
    if (idx === PUZZLES.length - 1) {
      setDone(true);
      onWin();
    } else setIdx((i) => i + 1);
  };

  return (
    <Panel>
      <div className="mb-3 flex justify-center gap-2.5">
        {PUZZLES.map((_, i) => (
          <span key={i} className={cn("h-1.5 w-8 rounded-full transition-all duration-500", i < idx || done ? "bg-white" : i === idx ? "bg-white/60" : "bg-white/15")} />
        ))}
      </div>
      {done ? (
        <div className="flex h-72 flex-col items-center justify-center gap-3 animate-[bloom_0.9s_ease_both]">
          <div className="font-hand text-3xl">зайка</div>
          <div className="font-hand text-3xl">коть</div>
          <div className="font-hand text-3xl">солнышко</div>
        </div>
      ) : (
        <Puzzle key={idx} puzzle={PUZZLES[idx]} onSolved={solved} />
      )}
    </Panel>
  );
}
