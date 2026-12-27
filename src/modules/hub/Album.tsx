import { useEffect, useState } from "react";
import { Icon } from "../../components/ui/Icon";
import { ItemIcon } from "../../components/ui/ItemIcon";
import { DreamIcon } from "../../components/ui/DreamIcon";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { AUDIO_SCRIPT } from "../../core/data/script";
import { useGame } from "../../core/store";
import { stickers, type Sticker } from "../../core/store/collection";

const badges = {
  sticker_coin: <Icon id="coin" />,
  sticker_three: <Icon id="Дела" />,
  sticker_ten: <ItemIcon id="wear_crown" />,
  sticker_buy: <Icon id="Магазин" />,
  sticker_full: <ItemIcon id="food_pie" />,
  sticker_save: <Icon id="Копилка" />,
  sticker_wear: <ItemIcon id="wear_cap" />,
  sticker_decor: <ItemIcon id="decor_flower" />,
  sticker_story: <ItemIcon id="need_umbrella" />,
  sticker_dream: <DreamIcon id="dream_rocket" />,
};

export function StickerToast() {
  const [fresh, setFresh] = useState<Sticker[]>([]);
  useEffect(() => {
    if (fresh.length) audio.enqueue({ key: "sticker_unlocked" });
  }, [fresh]);
  useEffect(() => {
    let timer = 0;
    const unsubscribe = useGame.subscribe((state, previous) => {
      const before = previous.profiles[previous.active];
      const child = state.profiles[state.active];
      if (child.id !== before.id) {
        setFresh([]);
        return;
      }
      if (child.stickers.length <= before.stickers.length) return;
      const added = child.stickers.filter(id => !before.stickers.includes(id));
      setFresh(current => [...current, ...added]);
      clearTimeout(timer);
      timer = window.setTimeout(() => setFresh([]), 1800);
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);
  return fresh.length > 0 && (
    <div className="sticker-toast" role="status" aria-label="Новые наклейки">
      {fresh.map(id => <span key={id} aria-label={AUDIO_SCRIPT[id]}>{badges[id]}</span>)}
    </div>
  );
}

export function Album({ unlocked, idle, close }: {
  unlocked: Sticker[];
  idle: boolean;
  close: () => void;
}) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Альбом"
      className="album fixed inset-0 z-30 overflow-hidden select-none touch-none"
      onKeyDown={event => { if (event.key === "Escape") close(); }}>
      <button autoFocus className="home" aria-label="Домой" onClick={close}>
        <svg viewBox="0 0 80 80" aria-hidden className={idle && !unlocked.length ? "pulse" : ""}>
          <path fill="#fff8da" d="M8 38L40 10 72 38H62V65H47V46H33V65H18V38Z"/>
        </svg>
      </button>
      <section>
        {stickers.map(id => {
          const open = unlocked.includes(id);
          return (
            <button key={id} disabled={!open}
              className={idle && unlocked[0] === id ? "pulse" : ""}
              aria-label={open ? AUDIO_SCRIPT[id] : "Закрытая наклейка"}
              onClick={() => {
                playSfx("tap");
                audio.speak(id);
              }}>
              {badges[id]}
            </button>
          );
        })}
      </section>
    </div>
  );
}
