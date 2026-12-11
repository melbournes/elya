import { useState } from "react";
import { IMG } from "../assets";
import { Burst, Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const MOODS = ["с макияжем", "без макияжа", "в пижаме", "в шортах", "сонную", "радостную", "злюку", "расстроенную"];

export default function MoodsGame({ onWin }: GameProps) {
  const [lit, setLit] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [fire, setFire] = useState(0);

  const tap = (i: number) => {
    setLast(i);
    if (lit.includes(i)) return;
    const next = [...lit, i];
    setLit(next);
    setFire((f) => f + 1);
    if (next.length === MOODS.length) window.setTimeout(onWin, 1000);
  };

  const k = lit.length / MOODS.length;

  return (
    <Panel>
      <div className="relative flex h-56 items-center justify-center">
        <img
          src={IMG.roseHero}
          alt=""
          className="w-[190px] transition-all duration-1000 ease-out"
          style={{
            transform: `scale(${0.4 + 0.6 * k}) rotate(${(1 - k) * -25}deg)`,
            opacity: 0.3 + 0.7 * k,
            filter: `blur(${(1 - k) * 5}px) drop-shadow(0 0 ${k * 36}px rgba(255,255,255,${k * 0.5}))`,
          }}
        />
        <Burst fire={fire} count={10} />
      </div>

      <div className="mt-1 flex h-12 items-center justify-center font-hand text-2xl">
        {last !== null ? (
          <span key={`${last}-${lit.length}`} className="animate-[fade-up_0.5s_ease_both]">
            я люблю тебя {MOODS[last]}
          </span>
        ) : (
          <span className="font-display text-base italic text-white/55">нажми на каждую</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-2.5">
        {MOODS.map((m, i) => (
          <button
            key={m}
            type="button"
            onClick={() => tap(i)}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-2 font-display text-lg transition-all duration-300 active:scale-95",
              lit.includes(i)
                ? "border-white bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.45)]"
                : "border-white/45 bg-white/[0.04] hover:border-white"
            )}
          >
            {m}
          </button>
        ))}
      </div>
    </Panel>
  );
}
