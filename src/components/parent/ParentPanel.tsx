import { seasons, lighting, type SeasonMode, type TimeOfDayMode } from "../../core/data/room";
import { formatTime } from "../../core/store/session";
import { useEffect, useRef, useState } from "react";
import { audio } from "../../core/audio";
import { ageLabels, readAgeMode, type ChildProfile, type CoinDenomination } from "../../core/data/types";
import { total } from "../../core/economy";
import { useGame } from "../../core/store";
import { avatars } from "../mascot/Mascot";
import { Icon } from "../ui/Icon";
import "./parent.css";
import { UpdateRow } from "./UpdateRow";
import { ProfileLock } from "./ProfileLock";

function AgeOptions() {
  return Object.entries(ageLabels).map(([id, label]) => (
    <option key={id} value={id}>{label}</option>
  ));
}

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

function Minutes({
  title,
  value,
  presets,
  max,
  change,
}: {
  title: string;
  value: number;
  presets: number[];
  max: number;
  change: (minutes: number) => void;
}) {
  return (
    <fieldset className="minutes">
      <legend>{title}</legend>
      <div>
        <button
          aria-label={"Уменьшить " + title}
          disabled={value <= 1}
          onClick={() => change(value - 1)}
        >
          −
        </button>
        <b>{value ? value + " мин" : "Выкл"}</b>
        <button
          aria-label={"Увеличить " + title}
          disabled={value >= max}
          onClick={() => change(value + 1)}
        >
          +
        </button>
      </div>
      <div>
        {presets.map((n) => (
          <button key={n} aria-pressed={value === n} onClick={() => change(n)}>
            {n || "Выкл"}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ParentPanel({
  close,
  countdown,
}: {
  close: () => void;
  countdown: string | null;
}) {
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
        {/* После удержания замка справа браузер может отправить клик в ту же точку. */}
        <button onClick={close}>Закрыть</button>
        <h2 id="parent-title">Родительский уголок</h2>
      </div>
      <div className="parent-content">
        <section className="sleep-settings">
          <h3>Режим сна зверька</h3>
          <Minutes
            title="Время игры до сна"
            value={game.settings.sessionLimitMinutes}
            presets={[0, 5, 10, 15, 20, 30]}
            max={60}
            change={(sessionLimitMinutes) =>
              game.configure({ sessionLimitMinutes })
            }
          />
          <Minutes
            title="Время сна (перерыв)"
            value={game.settings.sleepDurationMinutes}
            presets={[5, 10, 15, 30, 60]}
            max={120}
            change={(sleepDurationMinutes) =>
              game.configure({ sleepDurationMinutes })
            }
          />
          <p>
            {countdown !== null
              ? "Зверёк спит, проснётся через " + countdown
              : game.settings.sessionLimitMinutes
                ? "До сна осталось: " +
                  formatTime(
                    game.settings.sessionLimitMinutes * 60 -
                      game.sessionElapsedSec,
                  )
                : "Автоматический сон выключен"}
          </p>
          <button
            onClick={() => {
              if (countdown !== null) game.wake();
              else game.sleepNow();
              close();
            }}
          >
            {countdown !== null ? "Разбудить досрочно" : "Усыпить сейчас"}
          </button>
        </section>
        <div className="grid gap-4 content-start">
          <Reward key={child.id} child={child} />
          <section>
            <h3>Настройки профиля</h3>
            <div className="flex gap-2 my-2" role="group" aria-label="Питомец">
              {Object.entries(avatars).map(([id, name]) => (
                <button key={id} aria-label={name} aria-pressed={child.avatarId === id}
                  className="focus:outline-none focus-visible:outline-2 flex-1"
                  onClick={() => game.setAvatar(id)}>{id}</button>
              ))}
            </div>
            <label>
              Режим
              <select
                aria-label="Режим"
                value={child.ageMode}
                onChange={e => game.setAgeMode(readAgeMode(e.target.value))}
              >
                <AgeOptions />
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
            <h3>Комната</h3>
            <label>Сезон
              <select aria-label="Сезон" value={game.settings.seasonMode}
                onChange={e => game.configure({ seasonMode: e.target.value as SeasonMode })}>
                {Object.entries(seasons).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label>Освещение
              <select aria-label="Освещение" value={game.settings.timeOfDayMode}
                onChange={e => game.configure({ timeOfDayMode: e.target.value as TimeOfDayMode })}>
                {Object.entries(lighting).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
          </section>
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
                {p.avatarId} {p.name} · {ageLabels[p.ageMode]} {i === game.active && "✓"}
              </button>
            ))}
            <ProfileLock key={child.id} child={child} />
            <label>
              <input type="checkbox" checked={game.settings.pinProfileOnDevice && game.settings.pinnedProfileId === child.id}
                onChange={e => game.configure({ pinProfileOnDevice: e.target.checked })} />
              Закрепить текущий профиль на этом устройстве
            </label>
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
                  readAgeMode(data.get("mode")),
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
              <div className="grid gap-2">
                <select defaultValue="junior" name="mode" aria-label="Возраст">
                  <AgeOptions />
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
      <UpdateRow />
    </dialog>
  );
}
