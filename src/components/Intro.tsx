import { useEffect, useState } from "react";
import { IMG } from "../assets";
import WriteText from "./WriteText";
import { LaceLine, SideDecor } from "./ornaments";

export default function Intro({ onOpen }: { onOpen: () => void }) {
  const [ready, setReady] = useState(false);
  const [titleDone, setTitleDone] = useState(false);
  const [subDone, setSubDone] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 1100);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16">
      <SideDecor flip={false} />
      <LaceLine className="absolute inset-x-0 top-0 z-10" />
      <LaceLine className="absolute inset-x-0 bottom-0 z-10" flip />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative mb-6 h-[250px] w-[250px] animate-[bloom_2.4s_cubic-bezier(.2,.7,.2,1)_both] sm:h-[320px] sm:w-[320px]">
          <div className="absolute -inset-5 rounded-full border border-white/15" />
          <div className="absolute -inset-10 rounded-full border border-dashed border-white/10" />
          <img
            src={IMG.roseHero}
            alt=""
            className="h-full w-full animate-[breathe_10s_ease-in-out_infinite] object-contain drop-shadow-[0_0_60px_rgba(255,255,255,0.28)]"
          />
        </div>

        <h1 className="font-display text-[3.2rem] font-medium italic leading-none sm:text-7xl">
          <WriteText text="Душенька," go={ready} base={85} maxMs={1500} onDone={() => setTitleDone(true)} />
        </h1>
        <div className="mt-5 max-w-2xl font-hand text-[1.6rem] leading-snug sm:text-4xl">
          <WriteText text="этот сайт я сделал для тебя" go={titleDone} base={48} maxMs={2800} onDone={() => setSubDone(true)} />
        </div>

        <div className="mt-10 flex min-h-[110px] flex-col items-center gap-6">
          {subDone && (
            <>
              <div className="animate-[fade-up_1s_ease_both] font-display text-xs uppercase tracking-[0.6em] text-white/60">1 год вместе</div>
              <button
                type="button"
                onClick={onOpen}
                className="btn-lace animate-[fade-up_1s_ease_0.25s_both,glow-pulse_3s_ease-in-out_1.3s_infinite]"
              >
                открыть
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
