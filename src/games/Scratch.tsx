import { useEffect, useRef, useState, type PointerEvent } from "react";
import { IMG } from "../assets";
import { Panel } from "../components/ornaments";
import { laceFillUri } from "../lib/lace";
import type { GameProps } from "../lib/types";
import { cn } from "../utils/cn";

export default function ScratchGame({ onWin }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const st = useRef({ drawing: false, x: 0, y: 0, last: 0, dpr: 1 });

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    st.current.dpr = dpr;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#1d1d1d");
    g.addColorStop(1, "#0c0c0c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      ctx.save();
      ctx.globalAlpha = 0.95;
      const pat = ctx.createPattern(img, "repeat");
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = 1;
      ctx.strokeRect(7.5, 7.5, w - 15, h - 15);
    };
    img.src = laceFillUri;
    return () => {
      alive = false;
    };
  }, []);

  const point = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const stroke = (x1: number, y1: number, x2: number, y2: number) => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#000"; // fully opaque brush, otherwise the lace only fades
    ctx.lineWidth = 46;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };

  const check = () => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || done) return;
    const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
    const step = Math.max(8, Math.round(14 * st.current.dpr));
    let clear = 0;
    let total = 0;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        total++;
        if (data[(y * width + x) * 4 + 3] < 40) clear++;
      }
    }
    if (clear / total > 0.42) {
      setDone(true);
      onWin();
    }
  };

  const down = (e: PointerEvent) => {
    if (done) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    st.current.drawing = true;
    st.current.x = p.x;
    st.current.y = p.y;
    stroke(p.x, p.y, p.x + 0.01, p.y);
  };
  const move = (e: PointerEvent) => {
    const s = st.current;
    if (!s.drawing || done) return;
    const p = point(e);
    stroke(s.x, s.y, p.x, p.y);
    s.x = p.x;
    s.y = p.y;
    const now = performance.now();
    if (now - s.last > 220) {
      s.last = now;
      check();
    }
  };
  const up = () => {
    if (!st.current.drawing) return;
    st.current.drawing = false;
    check();
  };

  return (
    <Panel>
      <div className="relative h-[290px] overflow-hidden rounded-2xl border border-white/15 bg-black">
        <div className="absolute inset-0 flex items-center justify-evenly gap-2 px-2">
          <figure className="flex flex-col items-center gap-2">
            <img src={IMG.keychain} alt="" className="h-40 w-auto drop-shadow-[0_0_22px_rgba(255,255,255,0.25)]" />
            <figcaption className="font-hand text-lg leading-tight text-white sm:text-xl">брелочек с Бличом</figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <img src={IMG.candy} alt="" className="h-28 w-auto drop-shadow-[0_0_22px_rgba(255,255,255,0.25)]" />
            <figcaption className="font-hand text-lg leading-tight text-white sm:text-xl">Фрутелла</figcaption>
          </figure>
        </div>
        <canvas
          ref={canvas}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className={cn(
            "absolute inset-0 h-full w-full cursor-grab touch-none transition-opacity duration-[1400ms]",
            done ? "pointer-events-none opacity-0" : "opacity-100"
          )}
        />
      </div>
      <div className="mt-3 h-5 font-display text-base italic text-white/55">{done ? "" : "води пальцем по кружеву"}</div>
    </Panel>
  );
}
