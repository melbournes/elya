import { useState } from "react";
import Backdrop from "./components/Backdrop";
import Intro from "./components/Intro";
import Scene from "./components/Scene";
import Final from "./components/Final";
import { SCENES } from "./scenes";

export default function App() {
  const [started, setStarted] = useState(false);
  // how many scenes are currently visible
  const [unlocked, setUnlocked] = useState(1);

  const open = () => {
    setStarted(true);
    window.setTimeout(() => document.getElementById("scene-1")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  };

  return (
    <div className="relative min-h-screen bg-black text-white">
      <Backdrop />
      <main className="relative z-10">
        <Intro onOpen={open} />
        {started &&
          SCENES.slice(0, unlocked).map((s, i) => (
            <Scene
              key={i}
              n={i + 1}
              title={s.title}
              before={s.before}
              after={s.after}
              Game={s.Game}
              nextId={i === SCENES.length - 1 ? "scene-final" : `scene-${i + 2}`}
              onWritten={() => setUnlocked((u) => Math.max(u, i + 2))}
            />
          ))}
        {started && unlocked > SCENES.length && <Final />}
      </main>
    </div>
  );
}
