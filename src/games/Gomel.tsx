import { useState } from "react";
import { IMG } from "../assets";
import { Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const ROUTES = [
  { id: "minsk", label: "через Минск" },
  { id: "mogilev", label: "через Могилёв" },
  { id: "zhlobin", label: "через Жлобин" },
  { id: "brest", label: "через Брест" },
];

export default function GomelGame({ onWin }: GameProps) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const pick = (id: string) => {
    if (solved || wrong.includes(id)) return;
    if (id === "zhlobin") {
      setSolved(true);
      onWin();
    } else {
      setWrong((w) => [...w, id]);
      setShake(id);
      window.setTimeout(() => setShake(null), 450);
    }
  };

  return (
    <Panel>
      <div className="mx-auto flex max-w-sm items-center justify-center gap-5 rounded-2xl border border-white/15 bg-black/40 px-4 py-5">
        <img src={IMG.ticket} alt="" className="w-24 -rotate-12 drop-shadow-[0_0_18px_rgba(255,255,255,0.22)]" />
        <div className="text-left">
          <div className="font-display text-[0.7rem] uppercase tracking-[0.4em] text-white/55">касса</div>
          <div className="font-display text-2xl leading-tight">Бобруйск — Гомель</div>
          {!solved && (
            <div className="mt-2 inline-block -rotate-3 border-2 border-white/85 px-3 py-0.5 font-display text-base uppercase tracking-[0.28em] animate-[bloom_0.6s_ease_both]">
              билетов нет
            </div>
          )}
        </div>
      </div>

      {solved ? (
        <div className="relative mx-auto mt-6 max-w-sm animate-[fade-up_0.8s_ease_both] rounded-xl bg-white px-6 py-5 text-left text-black">
          <span className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#050505]" />
          <span className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#050505]" />
          <div className="font-display text-[0.7rem] uppercase tracking-[0.4em] text-black/55">билет с пересадкой</div>
          <div className="mt-1 font-display text-2xl font-medium leading-tight">Бобруйск — Жлобин — Гомель</div>
          <div className="my-3 border-t border-dashed border-black/40" />
          <div className="flex justify-between font-hand text-lg">
            <span>ты и я</span>
            <span>подъем в 5 утра</span>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 font-display text-base italic text-white/60">прямых нет — выбери пересадку</div>
          <div className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-3">
            {ROUTES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => pick(r.id)}
                disabled={wrong.includes(r.id)}
                className={cn(
                  "cursor-pointer rounded-xl border border-white/40 bg-white/[0.04] px-3 py-3 font-display text-lg transition-all hover:bg-white hover:text-black",
                  wrong.includes(r.id) && "line-through opacity-35 hover:bg-transparent hover:text-white",
                  shake === r.id && "animate-[shake_0.4s_ease]"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="mt-3 h-5 font-display text-sm italic text-white/50">{wrong.length ? "мест нет, ищем другой путь" : ""}</div>
        </>
      )}
    </Panel>
  );
}
