import { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/ui/Icon";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { dilemmas } from "../../core/data/dilemmas";
import { phrase } from "../../core/data/script";
import { useGame } from "../../core/store";
import { useDeferSleep } from "../../core/store/session";

function StoryIcon({ icon }: { icon: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <text x="50" y="78" fontSize="76" textAnchor="middle">{icon}</text>
    </svg>
  );
}

export function DilemmaModal({ index, idle, close }: {
  index: number;
  idle: boolean;
  close: () => void;
}) {
  const { question, choices } = dilemmas[index];
  const [picked, pick] = useState<number | null>(null);
  const timer = useRef(0);
  useDeferSleep(picked !== null);
  useEffect(() => {
    audio.speak(question);
    return () => clearTimeout(timer.current);
  }, [question]);

  function choose(i: number) {
    if (timer.current || !useGame.getState().resolveStory(index, i)) return;
    pick(i);
    playSfx("success");
    audio.speak(choices[i].reply);
    timer.current = window.setTimeout(close, 550);
  }

  return (
    <main className="relative h-dvh overflow-hidden select-none touch-none">
      <div className="repair-scene" role="dialog" aria-modal="true" aria-label={phrase({ key: question })}>
        <section className="repair-card dilemma">
          <button className="story-repeat" aria-label="Повторить вопрос"
            disabled={picked !== null} onClick={() => audio.speak(question)}>
            <StoryIcon icon={dilemmas[index].icon} />
          </button>
          <div className="flex gap-6 justify-center">
            {choices.map(({ icon, price }, i) => (
              <button key={i} className={`tile ${idle ? "pulse" : ""}`}
                disabled={picked !== null} aria-pressed={picked === i}
                aria-label={`${icon} · ${price}`} onClick={() => choose(i)}>
                <StoryIcon icon={icon} />
                <span className="pill"><div><Icon id="coin" /></div>{price}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
