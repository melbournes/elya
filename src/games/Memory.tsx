import { useEffect, useRef, useState } from "react";
import { IMG } from "../assets";
import { Panel } from "../components/ornaments";
import { shuffle } from "../lib/hooks";
import { cssUrl, laceFillUri } from "../lib/lace";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const ITEMS = [
  { k: "key", src: IMG.keychain },
  { k: "candy", src: IMG.candy },
  { k: "socks", src: IMG.socks },
  { k: "perfume", src: IMG.perfume },
  { k: "tea", src: IMG.tea },
  { k: "ticket", src: IMG.ticket },
  { k: "letter", src: IMG.envelope },
  { k: "lip", src: IMG.lipstick },
];

const makeDeck = () => shuffle(ITEMS.flatMap((it) => [{ uid: `${it.k}-a`, ...it }, { uid: `${it.k}-b`, ...it }]));

export default function MemoryGame({ onWin }: GameProps) {
  const [deck] = useState(makeDeck);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const flip = (uid: string, key: string) => {
    if (lock.current || open.includes(uid) || matched.includes(key)) return;
    const next = [...open, uid];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    lock.current = true;
    const other = deck.find((c) => c.uid === next[0])!;
    if (other.k === key) {
      timers.current.push(
        window.setTimeout(() => {
          setMatched((m) => {
            const nm = [...m, key];
            if (nm.length === ITEMS.length) window.setTimeout(onWin, 500);
            return nm;
          });
          setOpen([]);
          lock.current = false;
        }, 650)
      );
    } else {
      timers.current.push(
        window.setTimeout(() => {
          setOpen([]);
          lock.current = false;
        }, 1000)
      );
    }
  };

  return (
    <Panel>
      <div className="mb-4 flex items-baseline justify-between font-display">
        <span className="text-xs uppercase tracking-[0.4em] text-white/55">найдено {matched.length} из {ITEMS.length}</span>
        <span className="text-sm italic text-white/55">ходов: {moves}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {deck.map((c) => {
          const isOpen = open.includes(c.uid) || matched.includes(c.k);
          const isMatched = matched.includes(c.k);
          return (
            <button
              key={c.uid}
              type="button"
              aria-label="карточка"
              onClick={() => flip(c.uid, c.k)}
              className="aspect-[4/5] cursor-pointer [perspective:700px]"
            >
              <div
                className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]"
                style={{ transform: isOpen ? "rotateY(180deg)" : "none" }}
              >
                <div
                  className="absolute inset-0 overflow-hidden rounded-xl border border-white/40 bg-[#0c0c0c] [backface-visibility:hidden]"
                  style={{ backgroundImage: cssUrl(laceFillUri), backgroundSize: "34px 34px", backgroundBlendMode: "screen" }}
                >
                  <div className="absolute inset-0 flex items-center justify-center bg-black/55">
                    <div className="h-9 w-9 overflow-hidden rounded-full border border-white/60 sm:h-11 sm:w-11">
                      <img src={IMG.roseHero} alt="" className="h-full w-full scale-125 object-cover" />
                    </div>
                  </div>
                </div>
                <div
                  className={cn(
                    "absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl border bg-gradient-to-b from-white/[0.1] to-white/[0.02] p-1.5 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-2",
                    isMatched ? "border-white shadow-[0_0_22px_rgba(255,255,255,0.45)]" : "border-white/35"
                  )}
                >
                  <img src={c.src} alt="" className="max-h-full max-w-full object-contain" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}
