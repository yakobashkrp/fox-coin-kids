import { useEffect, useRef, useState } from "react";
import { audio } from "../../core/audio";
import type { ChildProfile, CoinDenomination } from "../../core/data/types";
import { total } from "../../core/economy";
import { useGame } from "../../core/store";
import { avatars } from "../mascot/Mascot";
import { Icon } from "../ui/Icon";
import "./parent.css";

function Reward({ child }: { child: ChildProfile }) {
  const [message, setMessage] = useState("");
  const [locked, setLocked] = useState(false);
  const lock = useRef(0);
  const notice = useRef(0);
  useEffect(
    () => () => {
      clearTimeout(lock.current);
      clearTimeout(notice.current);
    },
    [],
  );

  function award(value: CoinDenomination) {
    if (lock.current) return;
    useGame.getState().addBonus(value);
    setLocked(true);
    setMessage(
      `+${value} ${value === 1 ? "монета" : value === 2 ? "монеты" : "монет"} в подарочном сундучке`,
    );
    lock.current = window.setTimeout(() => {
      lock.current = 0;
      setLocked(false);
    }, 500);
    clearTimeout(notice.current);
    notice.current = window.setTimeout(() => setMessage(""), 2600);
  }

  return (
    <section className="parent-reward">
      <h3>Награда за помощь дома</h3>
      <p>
        {child.avatarId} <b>{child.name}</b> · В сундучке{" "}
        {child.pendingBonus ? total(child.pendingBonus) : 0}
      </p>
      <div className="flex gap-4 my-3">
        {([1, 2, 5] as const).map((value) => (
          <button key={value} disabled={locked} onClick={() => award(value)}>
            +{value}{" "}
            <span className="size-7">
              <Icon id="coin" />
            </span>
          </button>
        ))}
      </div>
      <p role="status">{message || "Ребёнок откроет сундучок в комнате."}</p>
    </section>
  );
}

export function ParentPanel({ close }: { close: () => void }) {
  const game = useGame();
  const child = game.profiles[game.active];
  const [removing, confirmRemoval] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="parent-panel"
      aria-labelledby="parent-title"
      onCancel={(event) => event.preventDefault()}
    >
      <div className="parent-heading">
        <h2 id="parent-title">Родительский уголок</h2>
        <button onClick={close}>Закрыть</button>
      </div>
      <div className="parent-content">
        <div className="grid gap-4 content-start">
          <Reward key={child.id} child={child} />
          <section>
            <h3>Настройки профиля</h3>
            <label>
              Режим
              <select
                aria-label="Режим"
                value={child.ageMode}
                onChange={(e) =>
                  game.setAgeMode(
                    e.target.value === "junior" ? "junior" : "senior",
                  )
                }
              >
                <option value="junior">4–5 лет · junior</option>
                <option value="senior">5–6 лет · senior</option>
              </select>
            </label>
            <div className="flex flex-wrap gap-4 my-2">
              <label>
                <input
                  type="checkbox"
                  checked={game.settings.voiceEnabled}
                  onChange={(e) => {
                    if (!e.target.checked) audio.stop();
                    game.configure({ voiceEnabled: e.target.checked });
                  }}
                />{" "}
                Озвучка
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={game.settings.sfxEnabled}
                  onChange={(e) =>
                    game.configure({ sfxEnabled: e.target.checked })
                  }
                />{" "}
                Звуки
              </label>
            </div>
            <button onClick={game.nextDay}>
              Начать следующий день (сейчас день {child.dayCount})
            </button>
          </section>
        </div>
        <div className="grid gap-4 content-start">
          <section className="grid gap-2">
            <h3>Профили детей</h3>
            {game.profiles.map((p, i) => (
              <button
                key={p.id}
                aria-pressed={i === game.active}
                onClick={() => {
                  confirmRemoval(false);
                  game.select(i);
                }}
              >
                {p.avatarId} {p.name} · {p.ageMode} {i === game.active && "✓"}
              </button>
            ))}
            {game.profiles.length > 1 &&
              (removing ? (
                <div>
                  <p>Удалить профиль «{child.name}» и все его достижения?</p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => confirmRemoval(false)}>
                      Отмена
                    </button>
                    <button
                      className="remove"
                      onClick={() => {
                        game.removeProfile(child.id);
                        confirmRemoval(false);
                      }}
                    >
                      Да, удалить
                    </button>
                  </div>
                </div>
              ) : (
                <button className="remove" onClick={() => confirmRemoval(true)}>
                  Удалить профиль
                </button>
              ))}
          </section>
          {game.profiles.length < 4 && (
            <form
              className="grid gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                game.addProfile(
                  String(data.get("name")),
                  data.get("mode") === "junior" ? "junior" : "senior",
                  String(data.get("avatar")),
                );
                e.currentTarget.reset();
                confirmRemoval(false);
                dialog.current?.scrollTo(0, 0);
              }}
            >
              <h3>Новый профиль</h3>
              <input
                name="name"
                required
                pattern=".*\S.*"
                maxLength={20}
                placeholder="Имя ребёнка"
                aria-label="Имя ребёнка"
              />
              <div className="flex gap-2">
                <select name="mode" aria-label="Возраст">
                  <option value="junior">4–5 лет</option>
                  <option value="senior">5–6 лет</option>
                </select>
                <select name="avatar" aria-label="Зверёк">
                  {Object.entries(avatars).map(([id, name]) => (
                    <option key={id} value={id}>
                      {id} {name}
                    </option>
                  ))}
                </select>
              </div>
              <button>Создать профиль</button>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}
