import { useEffect, useRef, useState } from "react";
import { IMG } from "../assets";
import { Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const HERS = [
  "привет",
  "как ты?",
  "я скучаю",
  "ты уже поел?",
  "что делаешь?",
  "напиши, как освободишься",
  "я думаю о тебе",
  "как прошел день?",
  "хочу к тебе",
  "ты у меня самый лучший",
  "обними меня",
  "не пропадай надолго",
  "смотрю на нашу фотку",
  "позвони мне",
  "ты не забыл про чай?",
  "жду выходных",
  "ты мой самый родной",
  "мы справимся",
  "я люблю тебя",
  "спокойной ночи",
];
const MINE = [
  "привет, коть",
  "хорошо, а ты?",
  "я по тебе тоже",
  "ем, не переживай",
  "пишу тебе, что еще",
  "обязательно напишу",
  "а я о тебе всегда",
  "теперь лучше, ты же написала",
  "и я к тебе",
  "это ты самая лучшая",
  "обнимаю изо всех сил",
  "не пропаду, обещаю",
  "я тоже на нее смотрю",
  "сейчас наберу",
  "уже пью, горячий",
  "я тоже очень жду",
  "а ты моя самая родная",
  "конечно, справимся",
  "а я тебя еще сильнее",
  "сладких снов, зайка",
];

type Msg = { id: number; mine: boolean; text: string };
const GOAL = 1000;

export default function MessagesGame({ onWin }: GameProps) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [meters, setMeters] = useState(0);
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const count = useRef(0);
  const m = useRef(0);
  const id = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const send = () => {
    if (done) return;
    const i = count.current++;
    const mine = text.trim() || HERS[i % HERS.length];
    setText("");
    m.current += 50;
    const total = m.current;
    setMeters(Math.min(GOAL, total));
    setMsgs((a) => [...a, { id: id.current++, mine: false, text: mine }]);
    const reply = MINE[i % MINE.length];
    timers.current.push(window.setTimeout(() => setMsgs((a) => [...a, { id: id.current++, mine: true, text: reply }]), 520));
    if (total >= GOAL) {
      setDone(true);
      timers.current.push(window.setTimeout(onWin, 1300));
    }
  };

  const pct = (meters / GOAL) * 100;

  return (
    <Panel>
      <div className="mb-4">
        <div className="mb-2 flex items-baseline justify-between font-display">
          <span className="text-xs uppercase tracking-[0.4em] text-white/55">километр</span>
          <span className="text-2xl tabular-nums">
            {meters} <span className="text-base italic text-white/60">/ 1000 м</span>
          </span>
        </div>
        <div className="relative h-8">
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/25" />
          <div className="absolute left-0 top-1/2 h-px bg-white shadow-[0_0_10px_#fff] transition-[width] duration-500" style={{ width: `${pct}%` }} />
          {[0, 25, 50, 75, 100].map((t) => (
            <span key={t} className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/50" style={{ left: `${t}%` }} />
          ))}
          <img
            src={IMG.envelope}
            alt=""
            className="absolute top-1/2 h-8 w-auto -translate-x-1/2 -translate-y-1/2 transition-[left] duration-500"
            style={{ left: `${Math.min(96, Math.max(4, pct))}%` }}
          />
        </div>
      </div>

      <div ref={box} className="h-64 space-y-2.5 overflow-y-auto rounded-2xl border border-white/10 bg-black/50 p-3 text-left">
        {msgs.length === 0 && <div className="pt-24 text-center font-display text-base italic text-white/40">напиши мне первое сообщение</div>}
        {msgs.map((x) => (
          <div key={x.id} className={cn("flex animate-[fade-up_0.35s_ease_both]", x.mine ? "justify-start" : "justify-end")}>
            <div
              className={cn(
                "max-w-[78%] rounded-2xl px-4 py-2 font-hand text-lg leading-snug",
                x.mine ? "rounded-bl-sm border border-white/40 text-white" : "rounded-br-sm bg-white text-black"
              )}
            >
              {x.text}
            </div>
          </div>
        ))}
      </div>

      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="свое сообщение или просто жми"
          disabled={done}
          maxLength={80}
          className="min-w-0 flex-1 rounded-full border border-white/30 bg-black/50 px-5 py-3 font-display text-base text-white placeholder:text-white/35 focus:border-white/80 focus:outline-none"
        />
        <button
          type="submit"
          disabled={done}
          aria-label="отправить"
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-black transition-transform active:scale-90 disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12l16-8-6 16-3-7z" />
          </svg>
        </button>
      </form>
    </Panel>
  );
}
