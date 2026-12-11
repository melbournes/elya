import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../utils/cn";

type Props = {
  text: string;
  go?: boolean;
  onDone?: () => void;
  className?: string;
  /** ms per character */
  base?: number;
  /** total writing time cap, ms */
  maxMs?: number;
  skippable?: boolean;
};

const pauseFor = (ch: string, base: number) => {
  if (ch === "." || ch === "!" || ch === "?" || ch === "…") return base * 9;
  if (ch === ",") return base * 3.5;
  if (ch === "-" || ch === "—" || ch === ":" || ch === ";") return base * 2.5;
  return 0;
};

/**
 * "Ink" writing animation: every letter blooms out of a blur with a soft glow,
 * the pace follows punctuation like a real pen. Tap the text to finish instantly.
 */
export default function WriteText({ text, go = true, onDone, className, base = 30, maxMs = 15000, skippable = true }: Props) {
  const [skipped, setSkipped] = useState(false);
  const [finished, setFinished] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const { paras, scale, total } = useMemo(() => {
    const lines = text
      .normalize("NFC")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    let t = 0;
    const paras: { ch: string; d: number }[][][] = [];
    for (const line of lines) {
      const words: { ch: string; d: number }[][] = [];
      for (const w of line.split(/\s+/)) {
        const chars: { ch: string; d: number }[] = [];
        for (const ch of [...w]) {
          chars.push({ ch, d: t });
          t += base + pauseFor(ch, base);
        }
        words.push(chars);
        t += base * 0.8;
      }
      paras.push(words);
      t += 380;
    }
    const scale = t > maxMs ? maxMs / t : 1;
    return { paras, scale, total: t * scale };
  }, [text, base, maxMs]);

  useEffect(() => {
    if (!go || finished) return;
    const id = window.setTimeout(() => {
      setFinished(true);
      doneRef.current?.();
    }, total + 1000);
    return () => window.clearTimeout(id);
  }, [go, finished, total]);

  const skip = () => {
    if (!skippable || !go || skipped) return;
    setSkipped(true);
    if (!finished) {
      setFinished(true);
      window.setTimeout(() => doneRef.current?.(), 250);
    }
  };

  return (
    <div
      aria-label={text.replace(/\n/g, " ")}
      onClick={skip}
      className={cn(go && !skipped && "ink-run", skipped && "ink-skip", className)}
    >
      {paras.map((words, pi) => (
        <p key={pi} aria-hidden className="mb-[0.85em] last:mb-0">
          {words.map((chars, wi) => (
            <Fragment key={wi}>
              <span className="inline-block whitespace-nowrap">
                {chars.map(({ ch, d }, ci) => (
                  <span key={ci} className="ink" style={{ animationDelay: `${Math.round(d * scale)}ms` }}>
                    {ch}
                  </span>
                ))}
              </span>
              {wi < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}
