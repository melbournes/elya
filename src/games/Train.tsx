import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { IMG } from "../assets";
import { cssUrl, firsUri } from "../lib/lace";
import { useRaf } from "../lib/hooks";
import { Panel } from "../components/ornaments";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

const KM = 156;
const WORLD = 6500;

export default function TrainGame({ onWin }: GameProps) {
  const [view, setView] = useState({ p: 0, v: 0 });
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const s = useRef({ p: 0, v: 0, hold: false });

  useRaf((dt) => {
    const st = s.current;
    st.v += ((st.hold ? 1 : 0) - st.v) * Math.min(1, dt * (st.hold ? 1.8 : 1.2));
    if (st.v < 0.003) st.v = 0;
    st.p = Math.min(1, st.p + st.v * dt * 0.09);
    if (st.p >= 1) {
      st.hold = false;
      setHolding(false);
      setView({ p: 1, v: 0 });
      setDone(true);
      onWin();
      return;
    }
    setView((o) => (o.p === st.p && o.v === st.v ? o : { p: st.p, v: st.v }));
  }, !done);

  const press = (on: boolean) => {
    if (done) return;
    s.current.hold = on;
    setHolding(on);
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    press(true);
  };
  const keyDown = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      press(true);
    }
  };
  const keyUp = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") press(false);
  };

  const { p, v } = view;
  const km = Math.max(0, Math.ceil(KM * (1 - p)));
  const dist = p * WORLD;
  const jolt = Math.sin(p * 2600) * v * 1.1;
  const roseOffset = Math.pow(1 - p, 0.8) * 440;

  return (
    <Panel>
      <div className="mb-4 text-center">
        <div className="font-display text-xs uppercase tracking-[0.45em] text-white/60">до тебя еще</div>
        <div className="font-display text-[4.6rem] font-medium leading-none tabular-nums sm:text-8xl">
          {km}
          <span className="ml-2 text-3xl italic text-white/70 sm:text-4xl">км</span>
        </div>
        <div className="mt-1 h-4 font-display text-xs tracking-[0.3em] text-white/45">
          {done ? "я приехал" : `${Math.round(v * 120)} км/ч`}
        </div>
      </div>

      <div className="relative h-52 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] via-transparent to-transparent">
        <div
          className="absolute -top-10 right-10 h-28 w-28 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,.22), transparent 70%)" }}
        />
        <div
          className="absolute inset-x-0 bottom-[46px] h-[70px]"
          style={{
            backgroundImage: cssUrl(firsUri),
            backgroundRepeat: "repeat-x",
            backgroundSize: "140px 70px",
            backgroundPositionX: `${-dist * 0.25}px`,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-[42px] h-[120px]"
          style={{
            backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,.28) 0 2px, transparent 2px 190px)",
            backgroundPositionX: `${-dist * 0.55}px`,
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-[42px] border-t border-white/30 bg-gradient-to-b from-white/[0.07] to-transparent" />
        <div
          className="absolute inset-x-0 bottom-[10px] h-[7px]"
          style={{
            backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,.4) 0 5px, transparent 5px 30px)",
            backgroundPositionX: `${-dist}px`,
          }}
        />
        <div className="absolute inset-x-0 bottom-[22px] h-px bg-white/55" />
        <div className="absolute inset-x-0 bottom-[17px] h-px bg-white/30" />

        <img
          src={IMG.roseBranch}
          alt=""
          className="absolute bottom-[20px] h-[158px] w-auto max-w-none transition-[filter] duration-700"
          style={{
            left: `calc(100% - 66px + ${roseOffset}px)`,
            filter: p > 0.96 ? "drop-shadow(0 0 22px rgba(255,255,255,.7))" : "none",
          }}
        />
        <img
          src={IMG.train}
          alt=""
          className="absolute bottom-[18px] w-[62%] max-w-none"
          style={{ left: `${3 + p * 10}%`, transform: `translateY(${jolt}px)` }}
        />
      </div>

      <div className="mt-6 flex flex-col items-center gap-3">
        <button
          type="button"
          disabled={done}
          onPointerDown={down}
          onPointerUp={() => press(false)}
          onPointerCancel={() => press(false)}
          onLostPointerCapture={() => press(false)}
          onKeyDown={keyDown}
          onKeyUp={keyUp}
          onContextMenu={(e) => e.preventDefault()}
          className={cn(
            "no-select relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border font-display text-sm uppercase tracking-[0.28em] transition-all duration-200",
            holding
              ? "scale-95 border-white bg-white text-black shadow-[0_0_60px_rgba(255,255,255,0.65)]"
              : "border-white/60 bg-white/5 text-white shadow-[0_0_26px_rgba(255,255,255,0.12)]",
            done && "opacity-40"
          )}
        >
          {!holding && !done && <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full border border-white/40" />}
          {done ? "готово" : holding ? "едем" : "держи"}
        </button>
        <div className="font-display text-sm italic text-white/55">{done ? "" : "зажми и не отпускай"}</div>
      </div>
    </Panel>
  );
}
