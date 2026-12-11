import { useMemo, type CSSProperties } from "react";
import { IMG, LEAVES, PETALS } from "../assets";
import { mulberry32 } from "../lib/hooks";

type Faller = {
  src: string;
  left: number;
  size: number;
  dur: number;
  delay: number;
  drift: number;
  sway: number;
  swayDur: number;
  tumbleDur: number;
  blur: number;
  opacity: number;
};

function makeFallers(count: number): Faller[] {
  return Array.from({ length: count }, (_, i) => {
    const r = mulberry32(i * 97 + 13);
    const isLeaf = i % 4 === 3;
    const src = isLeaf ? LEAVES[Math.floor(r() * LEAVES.length)] : PETALS[Math.floor(r() * PETALS.length)];
    const depth = r();
    return {
      src,
      left: r() * 100,
      size: (isLeaf ? 30 : 24) + depth * (isLeaf ? 44 : 42),
      dur: 17 + (1 - depth) * 20 + r() * 8,
      delay: -r() * 48,
      drift: (r() - 0.5) * 260,
      sway: 18 + r() * 50,
      swayDur: 3.5 + r() * 4.5,
      tumbleDur: 5 + r() * 8,
      blur: depth > 0.84 ? 2.4 : depth < 0.18 ? 1.3 : 0,
      opacity: 0.32 + depth * 0.5,
    };
  });
}

/** Fixed layer: giant soft roses + realistic petals and leaves slowly falling. */
export default function Backdrop() {
  const fallers = useMemo(() => makeFallers(22), []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black">
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 20%, rgba(255,255,255,0.07), transparent 62%)" }}
      />
      <img
        src={IMG.roseHero}
        alt=""
        className="absolute -bottom-[16vmin] -left-[20vmin] w-[68vmin] opacity-[0.17] blur-[1.5px] animate-[breathe_16s_ease-in-out_infinite]"
      />
      <img
        src={IMG.roseHero}
        alt=""
        className="absolute -right-[24vmin] top-[6vh] w-[58vmin] opacity-[0.12] blur-[2px] animate-[breathe_19s_ease-in-out_infinite]"
      />
      <img
        src={IMG.roseBouquet}
        alt=""
        className="absolute -right-[6vmin] -bottom-[10vmin] w-[44vmin] -rotate-6 opacity-[0.16] blur-[1px] animate-[breathe_21s_ease-in-out_infinite]"
      />
      {fallers.map((f, i) => (
        <div
          key={i}
          className="faller"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              opacity: f.opacity,
              filter: f.blur ? `blur(${f.blur}px)` : undefined,
              "--drift": `${f.drift}px`,
            } as CSSProperties
          }
        >
          <div
            className="sway"
            style={{ animationDuration: `${f.swayDur}s`, "--sway": `${f.sway}px` } as CSSProperties}
          >
            <img
              src={f.src}
              alt=""
              draggable={false}
              className="block w-full"
              style={{ animation: `tumble ${f.tumbleDur}s linear infinite` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
