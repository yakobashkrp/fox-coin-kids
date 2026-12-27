import { useDeferSleep } from "../../core/store/session";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/ui/Icon";
import { Mascot } from "../../components/mascot/Mascot";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { expenses, type ExpenseId } from "../../core/data/catalog";
import { repairSource } from "../../core/economy";
import { useGame } from "../../core/store";

function Mishap({ id }: { id: ExpenseId }) {
  return (
    <svg
      viewBox="0 0 160 150"
      aria-hidden
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="80" cy="135" rx="74" ry="9" fill="#c8905a44" />
      {id === "event_tire" ? (
        <>
          <path
            d="M27 120C-9 76 37 28 81 54Q117 78 91 120L101 131H12Z"
            fill="#374459"
          />
          <circle cx="57" cy="90" r="33" fill="#70d6df" />
          <circle cx="57" cy="90" r="23" fill="#2885a0" />
          <path d="M57 90L38 19" stroke="#ff7953" strokeWidth="14" />
          <circle cx="57" cy="90" r="9" fill="#fff0ae" />
          <path
            d="M126 115Q157 143 82 116"
            stroke="#394b71"
            strokeWidth="6"
            fill="none"
          />
          <path d="M126 32V72" stroke="#469ba5" strokeWidth="9" />
          <path d="M103 34H149M110 130H143" stroke="#294764" strokeWidth="12" />
          <rect x="112" y="58" width="28" height="68" rx="8" fill="#f55049" />
          <path d="M119 68V110" stroke="#ffa367" strokeWidth="7" />
        </>
      ) : (
        <>
          <circle
            cx="72"
            cy="25"
            r="16"
            fill="none"
            stroke="#215a82"
            strokeWidth="9"
          />
          <rect x="18" y="24" width="106" height="110" rx="34" fill="#238ba9" />
          <rect x="29" y="28" width="87" height="98" rx="27" fill="#59cdd2" />
          <rect x="34" y="81" width="77" height="46" rx="14" fill="#ff834b" />
          <path
            d="M33 70Q50 14 93 56L65 69Z"
            fill="#25496e"
            stroke="#fff8b9"
            strokeWidth="5"
            strokeDasharray="2 8"
          />
          <path d="M91 56L101 72" stroke="#ffde44" strokeWidth="10" />
          <path
            d="M141 100Q91 114 140 44Q164 17 138 16Q117 11 117 30"
            stroke="#e45360"
            strokeWidth="6"
            fill="none"
          />
          <path d="M126 78L143 25" stroke="#4c7098" strokeWidth="6" />
        </>
      )}
    </svg>
  );
}

function Purse() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <rect x="6" y="22" width="84" height="67" rx="12" fill="#974627" />
      <rect x="11" y="27" width="74" height="10" rx="5" fill="#ffe0a5" />
      <circle
        cx="49"
        cy="25"
        r="21"
        fill="#ffcf37"
        stroke="#eb8c18"
        strokeWidth="5"
      />
      <rect x="6" y="34" width="84" height="53" rx="10" fill="#e67540" />
      <rect x="56" y="47" width="40" height="27" rx="9" fill="#a4452b" />
      <circle cx="70" cy="60" r="6" fill="#ffdd46" />
    </svg>
  );
}

export function Emergency({
  id,
  idle,
  earn,
  close,
}: {
  id: ExpenseId;
  idle: boolean;
  earn: () => void;
  close: () => void;
}) {
  const child = useGame((s) => s.profiles[s.active]);
  const price = expenses[id];
  const source = repairSource(child.wallet, child.piggyBank, price);
  const timer = useRef(0);
  const [done, finish] = useState(false);
  useDeferSleep(done);
  const labels = {
    wallet: "Оплатить из кошелька",
    bank: "Оплатить из копилки",
    both: "Оплатить из кошелька и копилки",
    chores: "Заработать монеты",
  };
  useEffect(() => {
    if (done) return;
    audio.speak(id);
    audio.enqueue({
      key: source === "chores" ? "piggy_earn" : `event_${source}`,
    });
  }, [id, source, done]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function act() {
    if (timer.current) return;
    if (source === "chores") return earn();
    if (!useGame.getState().solveEmergency()) return;
    finish(true);
    playSfx("success");
    audio.speak("event_done");
    timer.current = window.setTimeout(close, 600);
  }
  return (
    <main className="relative h-dvh overflow-hidden select-none touch-none">
      <div
        className="repair-scene"
        role="dialog"
        aria-label="Подушка безопасности"
      >
        <section className="repair-card">
          <button
            className="home"
            aria-label="Отложить"
            onClick={() => {
              audio.stop();
              close();
            }}
            disabled={done}
          >
            <svg viewBox="0 0 80 80" aria-hidden>
              <path
                d="M22 22L58 58M22 58L58 22"
                stroke="white"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <div className="repair-art">
            {done ? (
              <Mascot avatarId={child.avatarId} mood="happy" />
            ) : (
              <Mishap id={id} />
            )}
          </div>
          <div className="pill" aria-label={`Цена ${price}`}>
            {price}
            {Array.from({ length: price }, (_, i) => (
              <div key={i}>
                <Icon id="coin" />
              </div>
            ))}
          </div>
          <button
            className="repair-action"
            aria-label={done ? "Починили" : labels[source]}
            disabled={done}
            onClick={act}
          >
            <span className={idle ? "pulse" : ""}>
              {done ? (
                <svg viewBox="0 0 80 80" aria-hidden>
                  <path
                    d="M14 40L33 58L66 22"
                    fill="none"
                    stroke="white"
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <>
                  {(source === "both" || source === "wallet") && <Purse />}
                  {(source === "both" || source === "bank") && (
                    <Icon id="Копилка" />
                  )}
                  {source === "chores" && <Icon id="Дела" />}
                </>
              )}
            </span>
          </button>
        </section>
      </div>
    </main>
  );
}
