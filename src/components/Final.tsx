import { useRef, useState } from "react";
import { IMG } from "../assets";
import { useInView } from "../lib/hooks";
import WriteText from "./WriteText";
import { Burst, LaceLine, SideDecor } from "./ornaments";

const TEXT =
  "я не буду затягивать, я хочу сказать, что мне очень грустно без тебя, грустно, когда ты не рядом, обожаю, когда ты рядом. пройдут дни, очередные недели для очередных выходных, и этот быт мне никогда не надоест.\nеще раз хочу сказать тебе спасибо за эти дни, ты сделала мою жизнь теплой и яркой.";

export default function Final() {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, 0.25);
  const [titleDone, setTitleDone] = useState(false);
  const [textDone, setTextDone] = useState(false);
  const [fire, setFire] = useState(0);

  return (
    <section
      id="scene-final"
      ref={ref}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 pb-32 pt-28"
    >
      <SideDecor flip />
      <LaceLine className="absolute inset-x-0 top-0 z-10" />

      <div className="relative z-10 w-full max-w-xl text-center">
        <div className="mb-5 font-display text-xs tracking-[0.6em] text-white/55">17</div>

        <button
          type="button"
          aria-label="роза"
          onClick={() => setFire((f) => f + 1)}
          className="relative mx-auto mb-8 block h-[200px] w-[200px] cursor-pointer sm:h-[250px] sm:w-[250px]"
        >
          <img
            src={IMG.roseHero}
            alt=""
            className={`h-full w-full object-contain drop-shadow-[0_0_50px_rgba(255,255,255,0.3)] ${seen ? "animate-[bloom_2s_cubic-bezier(.2,.7,.2,1)_both]" : "opacity-0"}`}
          />
          <Burst fire={fire} count={26} />
        </button>

        <h2 className="font-display text-[2rem] font-medium italic leading-[1.12] sm:text-5xl">
          <WriteText text="вот я и подарил тебе этот сайт" go={seen} base={44} maxMs={3600} onDone={() => setTitleDone(true)} />
        </h2>

        <div className="mt-10">
          <LaceLine className="mx-auto mb-7 max-w-xs" />
          <WriteText
            text={TEXT}
            go={titleDone}
            base={34}
            maxMs={19000}
            className="font-hand text-[1.32rem] leading-[1.8] sm:text-[1.6rem]"
            onDone={() => {
              setTextDone(true);
              setFire((f) => f + 1);
            }}
          />
        </div>

        {textDone && (
          <div className="mt-14 animate-[fade-up_1.4s_ease_both]">
            <div className="font-display text-4xl font-medium italic leading-tight sm:text-6xl">с годовщиной, любимая</div>
            <div className="mt-4 font-hand text-3xl sm:text-4xl">я безумно люблю тебя</div>
            <div className="mt-8 font-display text-xs uppercase tracking-[0.6em] text-white/55">1 год вместе</div>
          </div>
        )}
      </div>
    </section>
  );
}
