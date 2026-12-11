import { useMemo, type CSSProperties, type ReactNode } from "react";
import { IMG, PETALS } from "../assets";
import { cssUrl, laceEdgeUri } from "../lib/lace";
import { mulberry32 } from "../lib/hooks";
import { cn } from "../utils/cn";

const FADE = "linear-gradient(90deg, transparent, #000 16%, #000 84%, transparent)";

export function LaceLine({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn("h-[34px] w-full opacity-80", className)}
      style={{
        backgroundImage: cssUrl(laceEdgeUri),
        backgroundRepeat: "repeat-x",
        backgroundPosition: "center top",
        maskImage: FADE,
        WebkitMaskImage: FADE,
        transform: flip ? "scaleY(-1)" : undefined,
      }}
    />
  );
}

/** Round rose medallion that sits on lace dividers. */
export function Medallion({ className, size = 58 }: { className?: string; size?: number }) {
  return (
    <div
      aria-hidden
      className={cn("overflow-hidden rounded-full border border-white/45 bg-black shadow-[0_0_30px_rgba(255,255,255,0.18)]", className)}
      style={{ width: size, height: size }}
    >
      <img src={IMG.roseHero} alt="" className="h-full w-full scale-[1.25] object-cover" />
    </div>
  );
}

export function Divider() {
  return (
    <div className="relative mx-auto my-6 flex w-full max-w-sm items-center justify-center">
      <LaceLine className="absolute inset-x-0 top-1/2 -translate-y-1/2" />
      <Medallion size={46} className="relative" />
    </div>
  );
}

function Corner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 40"
      className={cn("pointer-events-none absolute h-9 w-9 text-white/70", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
    >
      <path d="M2 38V15Q2 2 15 2H38" />
      <path d="M8 38V17Q8 8 17 8H38" opacity=".55" strokeDasharray="1.5 3" />
      <circle cx="15" cy="15" r="3.4" />
      <circle cx="15" cy="15" r="1.1" fill="currentColor" />
      <circle cx="2" cy="38" r="1.5" fill="currentColor" />
      <circle cx="38" cy="2" r="1.5" fill="currentColor" />
      <path d="M15 8.5V6M8.5 15H6M20 10.5l1.6-1.6M10.5 20l-1.6 1.6" opacity=".7" />
    </svg>
  );
}

/** Lace-cornered frame used for every game. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("panel p-4 sm:p-6", className)}>
      <Corner className="left-2 top-2" />
      <Corner className="right-2 top-2 rotate-90" />
      <Corner className="bottom-2 right-2 rotate-180" />
      <Corner className="bottom-2 left-2 -rotate-90" />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Realistic rose petals flying out from the centre of the parent. */
export function Burst({ fire, count = 24 }: { fire: number; count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = mulberry32(fire * 131 + i * 7 + 1);
        const a = r() * Math.PI * 2;
        const dist = 90 + r() * 200;
        return {
          src: PETALS[Math.floor(r() * PETALS.length)],
          dx: Math.cos(a) * dist,
          dy: Math.sin(a) * dist * 0.65 - 70,
          rot: (r() - 0.5) * 760,
          size: 24 + r() * 38,
          delay: r() * 0.18,
          dur: 2.3 + r() * 1.3,
        };
      }),
    [fire, count]
  );
  if (!fire) return null;
  return (
    <div key={fire} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-30">
      {pieces.map((p, i) => (
        <img
          key={i}
          src={p.src}
          alt=""
          draggable={false}
          className="absolute max-w-none"
          style={
            {
              width: p.size,
              left: -p.size / 2,
              top: -p.size / 2,
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
              "--rot": `${p.rot}deg`,
              animation: `burst ${p.dur}s cubic-bezier(.2,.7,.3,1) ${p.delay}s both`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Rose branch on one side + bouquet in the opposite bottom corner. */
export function SideDecor({ flip }: { flip: boolean }) {
  const fade = "linear-gradient(to bottom, transparent, #000 14%, #000 84%, transparent)";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div
        className={cn(
          "absolute top-[6%] h-[88%] w-[150px] sm:w-[220px]",
          flip ? "-right-[78px] -scale-x-100 sm:-right-[40px]" : "-left-[78px] sm:-left-[40px]"
        )}
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        <img
          src={IMG.roseBranch}
          alt=""
          className="h-full w-full origin-bottom animate-[sway-slow_11s_ease-in-out_infinite] object-contain object-bottom opacity-35 sm:opacity-75"
        />
      </div>
      <div
        className={cn(
          "absolute -bottom-[34px] w-[210px] sm:w-[300px]",
          flip ? "-left-[70px] -scale-x-100 sm:-left-[26px]" : "-right-[70px] sm:-right-[26px]"
        )}
      >
        <img
          src={IMG.roseBouquet}
          alt=""
          className="w-full animate-[breathe_13s_ease-in-out_infinite] opacity-30 sm:opacity-80"
        />
      </div>
    </div>
  );
}
