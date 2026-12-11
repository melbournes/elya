import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import type { GameProps } from "../lib/types";
import { useInView } from "../lib/hooks";
import WriteText from "./WriteText";
import { Burst, LaceLine, Medallion, SideDecor } from "./ornaments";

export function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="дальше"
      className="group mx-auto mt-14 flex cursor-pointer flex-col items-center gap-3 animate-[fade-up_1s_ease_both]"
    >
      <span className="font-display text-[0.7rem] uppercase tracking-[0.55em] text-white/70">дальше</span>
      <span className="relative flex h-14 w-14 animate-[bob_2.4s_ease-in-out_infinite] items-center justify-center rounded-full border border-white/55 transition-colors group-hover:bg-white group-hover:text-black">
        <span className="absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full border border-white/40" />
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v15M6 13l6 6 6-6" />
        </svg>
      </span>
    </button>
  );
}

type Props = {
  n: number;
  title: string;
  before?: string;
  after: string;
  Game: ComponentType<GameProps>;
  /** called once the closing text is fully written */
  onWritten: () => void;
  nextId: string;
};

export default function Scene({ n, title, before, after, Game, onWritten, nextId }: Props) {
  const ref = useRef<HTMLElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, 0.25);

  const [titleDone, setTitleDone] = useState(false);
  const [beforeDone, setBeforeDone] = useState(!before);
  const [won, setWon] = useState(false);
  const [showAfter, setShowAfter] = useState(false);
  const [written, setWritten] = useState(false);
  const [fire, setFire] = useState(0);

  const win = useCallback(() => {
    setWon(true);
    setFire((f) => f + 1);
  }, []);

  useEffect(() => {
    if (!won) return;
    const id = window.setTimeout(() => setShowAfter(true), 1300);
    return () => window.clearTimeout(id);
  }, [won]);

  useEffect(() => {
    if (!showAfter) return;
    const id = window.setTimeout(() => afterRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 450);
    return () => window.clearTimeout(id);
  }, [showAfter]);

  const gameReady = titleDone && beforeDone;

  return (
    <section
      id={`scene-${n}`}
      ref={ref}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-28"
    >
      <SideDecor flip={n % 2 === 0} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center">
        <LaceLine className="absolute inset-x-0 top-0" />
        <Medallion className="relative mt-2" size={56} />
      </div>

      <div className="relative z-10 w-full max-w-xl text-center">
        <div className="mb-5 font-display text-xs tracking-[0.6em] text-white/55">{String(n).padStart(2, "0")}</div>

        <h2 className="font-display text-[2rem] font-medium italic leading-[1.12] sm:text-5xl">
          <WriteText text={title} go={seen} base={38} maxMs={3600} onDone={() => setTitleDone(true)} />
        </h2>

        {before && (
          <div className="mx-auto mt-6 max-w-md font-hand text-[1.15rem] leading-relaxed text-white/80 sm:text-xl">
            <WriteText text={before} go={titleDone} base={24} maxMs={7000} onDone={() => setBeforeDone(true)} />
          </div>
        )}

        {gameReady && (
          <div className="relative mt-9 animate-[fade-up_0.9s_ease_both]">
            <Game onWin={win} />
            <Burst fire={fire} />
          </div>
        )}

        {showAfter && (
          <div ref={afterRef} className="mt-12 animate-[fade-up_1s_ease_both]">
            <LaceLine className="mx-auto mb-7 max-w-xs" />
            <WriteText
              text={after}
              go
              base={34}
              maxMs={19000}
              className="font-hand text-[1.32rem] leading-[1.8] text-white sm:text-[1.6rem]"
              onDone={() => {
                setWritten(true);
                onWritten();
              }}
            />
          </div>
        )}

        {written && (
          <NextButton
            onClick={() => document.getElementById(nextId)?.scrollIntoView({ behavior: "smooth", block: "start" })}
          />
        )}
      </div>
    </section>
  );
}
