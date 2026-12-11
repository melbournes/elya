import { useState } from "react";
import { Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const NOTES = [
  "приехал. связь ловит только у окна, зато я у окна.",
  "работа с самого утра, но в обед успел позвонить тебе.",
  "увидел в магазине то, что тебе бы понравилось. купил глазами.",
  "связь пропала на час. это был самый длинный час.",
  "рассказывал про тебя коллегам. сказали, что я улыбаюсь как дурак.",
  "позвонил в перерыве, ты смеялась, и мне сразу стало легче.",
  "половина пути. скучаю уже вдвое сильнее.",
  "шел по улице и ловил себя на том, что ищу тебя в толпе.",
  "писал спокойной ночи уже без сил, но писал.",
  "смотрел на нашу фотку, пока никто не видит.",
  "осталось совсем чуть-чуть. считаю уже не дни, а часы.",
  "хочу домой. то есть к тебе.",
  "собираю вещи и мысленно уже обнимаю тебя.",
  "еду домой. к тебе. у нас получилось.",
];

export default function PiterGame({ onWin }: GameProps) {
  const [crossed, setCrossed] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);

  const tap = (i: number) => {
    if (crossed.includes(i)) {
      setLast(i);
      return;
    }
    const next = [...crossed, i];
    setCrossed(next);
    setLast(i);
    if (next.length === NOTES.length) window.setTimeout(onWin, 1100);
  };

  return (
    <Panel>
      <div className="mb-4 flex items-baseline justify-between font-display">
        <span className="text-xs uppercase tracking-[0.4em] text-white/55">осталось дней</span>
        <span className="text-3xl tabular-nums">{NOTES.length - crossed.length}</span>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
        {NOTES.map((_, i) => {
          const c = crossed.includes(i);
          return (
            <button
              key={i}
              type="button"
              aria-label={`день ${i + 1}`}
              onClick={() => tap(i)}
              className={cn(
                "relative aspect-square cursor-pointer rounded-md border font-display text-lg transition-colors sm:text-2xl",
                c ? "border-white/25 bg-white/[0.05] text-white/40" : "border-white/55 bg-white/[0.05] hover:bg-white hover:text-black",
                last === i && "ring-1 ring-white/80"
              )}
            >
              {i + 1}
              {c && (
                <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 7L34 33" strokeDasharray="42" strokeDashoffset="42" style={{ animation: "draw 0.35s ease-out forwards" }} />
                  <path d="M34 6L7 34" strokeDasharray="42" strokeDashoffset="42" style={{ animation: "draw 0.35s ease-out 0.25s forwards" }} />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex min-h-[132px] items-center justify-center">
        {last === null ? (
          <div className="font-display text-base italic text-white/55">вычеркивай дни — у каждого своя записка</div>
        ) : (
          <div
            key={last}
            className="relative w-full max-w-sm rotate-[-1.5deg] rounded-sm bg-[#f4f2ec] px-6 pb-5 pt-6 text-left text-black shadow-[0_14px_40px_rgba(0,0,0,0.7)] animate-[fade-up_0.5s_ease_both]"
          >
            <span className="absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2 bg-white/50 backdrop-blur" />
            <div className="font-display text-xs uppercase tracking-[0.4em] text-black/50">день {last + 1}</div>
            <div className="mt-1.5 font-hand text-[1.3rem] leading-snug">{NOTES[last]}</div>
          </div>
        )}
      </div>
    </Panel>
  );
}
