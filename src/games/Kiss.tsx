import { useEffect, useRef, useState } from "react";
import { IMG } from "../assets";
import { Panel } from "../components/ornaments";
import { useRaf } from "../lib/hooks";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

export default function KissGame({ onWin }: GameProps) {
  const [v, setV] = useState(0);
  const [done, setDone] = useState(false);
  const vRef = useRef(0);
  const drag = useRef(false);

  useEffect(() => {
    const up = () => (drag.current = false);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  // shyness: when you let go, courage slowly fades
  useRaf((dt) => {
    if (drag.current || vRef.current <= 0) return;
    vRef.current = Math.max(0, vRef.current - dt * 20);
    setV(vRef.current);
  }, !done);

  const change = (val: number) => {
    if (done) return;
    if (val >= 97) {
      vRef.current = 100;
      setV(100);
      setDone(true);
      onWin();
      return;
    }
    vRef.current = val;
    setV(val);
  };

  const k = v / 100;
  const amp = done ? 0 : (1 - k) * 2.6;
  const leftX = 13 + v * 0.3;
  const size = 128;

  return (
    <Panel>
      <div className="relative h-56 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        <div
          className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-300"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,.55), transparent 68%)", opacity: k * k * (done ? 1.2 : 0.8) }}
        />
        {(["l", "r"] as const).map((side) => {
          const left = side === "l" ? leftX : 100 - leftX;
          return (
            <div
              key={side}
              className="absolute top-1/2 -translate-y-1/2"
              style={{ left: `calc(${left}% - ${size / 2}px)`, width: size, animation: amp > 0.05 ? `tremble 0.16s linear infinite` : undefined, ["--amp" as string]: amp }}
            >
              <img
                src={IMG.roseHero}
                alt=""
                className="w-full"
                style={{
                  transform: `${side === "r" ? "scaleX(-1) " : ""}rotate(${side === "l" ? 8 + k * 16 : -8 - k * 16}deg)`,
                  filter: `drop-shadow(0 0 ${6 + k * 26}px rgba(255,255,255,${0.1 + k * 0.5}))`,
                }}
              />
            </div>
          );
        })}
        {done && <div className="absolute inset-x-0 bottom-3 text-center font-hand text-2xl animate-[fade-up_0.8s_ease_both]">смелые</div>}
      </div>

      <div className="mt-7 px-2">
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={v}
          disabled={done}
          aria-label="от стеснения к смелости"
          onPointerDown={() => (drag.current = true)}
          onChange={(e) => change(Number(e.target.value))}
          className="kiss-range"
          style={{ ["--v" as string]: `${v}%` }}
        />
        <div className="mt-4 flex justify-between font-display text-sm uppercase tracking-[0.3em]">
          <span className={cn("transition-opacity", k < 0.5 ? "opacity-100" : "opacity-40")}>стеснение</span>
          <span className={cn("transition-opacity", k >= 0.5 ? "opacity-100" : "opacity-40")}>смелость</span>
        </div>
      </div>
      <div className="mt-3 h-5 font-display text-base italic text-white/55">{done ? "" : "тяни, пока не передумала — стеснение возвращается"}</div>
    </Panel>
  );
}
