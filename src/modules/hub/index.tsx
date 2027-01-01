import { ParentalGate } from "../../components/parent/ParentalGate";
import { useSessionClock } from "../../core/store/session";
import "./sleep.css";
import { lazy, Suspense, useEffect, useEffectEvent, useLayoutEffect, useState, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import { motion } from "framer-motion";
import { Room } from "./Room";
import { PlayerPicker } from "./PlayerPicker";
import { Album, StickerToast } from "./Album";
import { Workshop } from "../chores";
import { Shop } from "../shop";
import { DilemmaModal } from "./DilemmaModal";
import { Emergency } from "./Emergency";
import { ParentPanel } from "../../components/parent/ParentPanel";
import { BonusChest } from "./BonusChest";
import { Mascot, avatarName } from "../../components/mascot/Mascot";
import { Icon } from "../../components/ui/Icon";
import { nextStory, useGame } from "../../core/store";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { canAfford, total } from "../../core/economy";
import { priceFor, type ExpenseId } from "../../core/data/catalog";

const PiggyBank = lazy(() => import("../piggybank"));
const cues = {
  Дела: "workshop_intro",
  Магазин: "shop_welcome",
  Копилка: "piggy_welcome",
} as const;
type Zone = keyof typeof cues;
export function Hub() {
  // null — список, индекс — проверка замка, undefined — игра.
  const [picker, setPicker] = useState<number | null | undefined>(() => {
    const { profiles, settings, active } = useGame.getState();
    const pinned = settings.pinProfileOnDevice
      ? profiles.findIndex(p => p.id === settings.pinnedProfileId) : -1;
    if (profiles.length > 1 && pinned < 0) return null;
    const target = pinned < 0 ? active : pinned;
    return target === active && profiles[target].lockMode === "none" ? undefined : target;
  });
  useLayoutEffect(() => {
    if (typeof picker === "number" && useGame.getState().enterProfile(picker)) setPicker(undefined);
  }, [picker]);
  if (picker !== undefined) return <PlayerPicker initial={picker} done={() => setPicker(undefined)} />;
  return <><GameScreen changePlayer={() => { audio.stop(); setPicker(null); }} /><StickerToast /></>;
}

function GameScreen({ changePlayer }: { changePlayer: () => void }) {
  const multiple = useGame(s => s.profiles.length > 1);
  const child = useGame((s) => s.profiles[s.active]);
  const [zone, open] = useState<Zone | null>(null);
  const [parents, unlock] = useState(false);
  const [album, showAlbum] = useState(false);
  const albumButton = useRef<HTMLButtonElement>(null);
  const [story, showStory] = useState<number | null>(null);
  const [repair, showRepair] = useState<ExpenseId | null>(null);
  const [happy, smile] = useState(false);
  const [surprised, surprise] = useState(false);
  const [idle, hint] = useState(false);
  const [subtitle, show] = useState("");
  const wallet = useRef<HTMLDivElement>(null);
  const countdown = useSessionClock(parents);
  const sleeping = countdown !== null;
  const back = useEffectEvent((minimize: () => void) => {
    if (sleeping) return;
    if (parents) unlock(false);
    else if (album) showAlbum(false);
    else if (zone) {
      audio.stop();
      open(null);
    } else if (story === null && !repair) minimize();
  });
  useEffect(() => {
    let disposed = false;
    const listener = (async () => {
      if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return;
      const { App } = await import("@capacitor/app");
      if (disposed) return;
      return App.addListener("backButton", () => {
        if (!disposed) back(() => {
          void App.minimizeApp().catch(() => console.warn("Не удалось свернуть игру"));
        });
      });
    })().catch(() => console.warn("Кнопка «Назад» недоступна"));
    return () => {
      disposed = true;
      void listener.then(handle => handle?.remove()).catch(() => {});
    };
  }, []);
  useEffect(() => {
    if (!sleeping) return;
    open(null);
    showAlbum(false);
    showStory(null);
    showRepair(null);
    audio.enqueue({ key: "sleep_time" });
    return () => audio.stop();
  }, [sleeping]);
  const reaction = useRef(0);
  const lastPet = useRef({ id: child.id, avatar: child.avatarId });
  const welcomePet = useEffectEvent(() => greet(false, true));
  useEffect(() => {
    if (parents || zone || sleeping || story !== null || repair) return;
    const previous = lastPet.current;
    lastPet.current = { id: child.id, avatar: child.avatarId };
    if (previous.id === child.id && previous.avatar !== child.avatarId) welcomePet();
  }, [parents, zone, sleeping, story, repair, child.id, child.avatarId]);
  const target =
    !child.satiety &&
    canAfford(child.wallet, priceFor("food_apple", child.ageMode))
      ? "Магазин"
      : "Дела";
  useEffect(() => {
    let timer = 0,
      caption = 0;
    function reset() {
      hint(false);
      clearTimeout(timer);
      timer = window.setTimeout(() => hint(true), 8000);
    }
    function display(e: Event) {
      show((e as CustomEvent<string>).detail);
      clearTimeout(caption);
      caption = window.setTimeout(() => show(""), 3500);
    }
    reset();
    window.addEventListener("pointerdown", reset, { passive: true });
    window.addEventListener("keydown", reset);
    window.addEventListener("subtitle", display);
    return () => {
      clearTimeout(timer);
      clearTimeout(caption);
      clearTimeout(reaction.current);
      window.removeEventListener("subtitle", display);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
    };
  }, []);
  useEffect(() => {
    if (zone || parents || sleeping) return;
    const state = useGame.getState();
    const profile = state.profiles[state.active];
    const pending = nextStory(profile);
    if (pending !== null) {
      showStory(pending);
      return;
    }
    const bonus = profile.pendingBonus;
    // Сначала даём ребёнку забрать подарок. Ремонт предложим при следующем входе.
    if (bonus && total(bonus)) return;
    const event = state.checkEmergency();
    showRepair(event);
    if (!event && !profile.satiety) audio.speak("hungry_hint");
  }, [zone, parents, sleeping, child.id, child.dayCount]);
  function visit(name: Zone) {
    showRepair(null);
    open(name);
    playSfx("tap");
    if (child.ageMode === "toddler" && name !== "Копилка") {
      audio.speak(name === "Дела" ? "toddler_chores" : "toddler_shop");
      return;
    }
    audio.speak(
      name === "Дела" && child.ageMode === "senior"
        ? "chores_senior"
        : cues[name],
    );
  }
  function greet(tapped = false, changed = false) {
    const goat = tapped && child.avatarId === "🐐";
    if (tapped && (audio.playingTip || (goat && happy))) return;
    surprise(goat && Math.random() < .4);
    if (tapped) playSfx("tap");
    smile(true);
    clearTimeout(reaction.current);
    reaction.current = window.setTimeout(() => smile(false), 1300);
    audio.speak(changed ? "hello_play" : goat ? "goat_hello" : tapped ? "tip" : child.avatarId === "🦊" ? "welcome" : "friend_welcome");
  }
  const caption = import.meta.env.DEV && subtitle && (
    <output className="subtitle fixed inset-x-0 z-50 px-3 py-1 text-center text-xs bg-white/90 pointer-events-none">
      {subtitle}
    </output>
  );
  const panel = parents && (
    <ParentPanel countdown={countdown} close={() => unlock(false)} />
  );
  if (sleeping)
    return (
      <main className="night relative h-dvh overflow-hidden select-none">
        <div
          className="bed"
          role="img"
          aria-label={avatarName(child.avatarId) + " спит"}
        >
          <Mascot avatarId={child.avatarId} equipped={child.equipped} mood="sleeping" />
        </div>
        <time aria-label="До пробуждения">{countdown}</time>
        <ParentalGate night unlock={() => unlock(true)} />
        {panel}
        {caption}
      </main>
    );
  if (story !== null)
    return (
      <>
        <DilemmaModal index={story} idle={idle} close={() => showStory(null)} />
        {caption}
      </>
    );
  if (repair)
    return (
      <>
        <Emergency
          id={repair}
          idle={idle}
          earn={() => visit("Дела")}
          close={() => showRepair(null)}
        />
        {caption}
      </>
    );
  if (zone) {
    const Screen =
      zone === "Дела" ? Workshop : zone === "Копилка" ? PiggyBank : Shop;
    return (
      <>
        <Suspense fallback={<main className="h-dvh overflow-hidden" />}>
          <Screen
            key={child.id}
            idle={idle}
            earn={() => visit("Дела")}
            home={() => {
              open(null);
              if (child.satiety && !child.pendingStories && lastPet.current.avatar === child.avatarId) greet();
            }}
          />
        </Suspense>
        {caption}
      </>
    );
  }
  return (
    <>
    <main inert={album} aria-hidden={album} className="room relative h-dvh overflow-hidden select-none">
      <Room
        key={child.id}
        treeDecorations={child.treeDecorations}
        ownedItems={child.ownedItems}
        equipped={child.equipped}
        completedDreams={child.completedDreams}
      />
      <header className="absolute flex items-center gap-4 inset-x-[4%] top-[2%]" data-multiple={multiple}>
        <div
          className="pill"
          role="img"
          aria-label={`Сытость ${child.satiety} из 3`}
        >
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={n > child.satiety ? "opacity-25 grayscale" : ""}
            >
              <Icon id="apple" />
            </div>
          ))}
        </div>
        <div ref={wallet} className="pill mr-auto" aria-label="Кошелёк">
          <div>
            <Icon id="coin" />
          </div>
          {total(child.wallet)}
        </div>
        {multiple && <button className="hud-button change-player focus:outline-none"
          aria-label="Сменить игрока" onClick={changePlayer}>{child.avatarId}</button>}
        <button ref={albumButton} className="hud-button focus:outline-none" aria-label="Альбом" aria-haspopup="dialog" onClick={() => {
          showAlbum(true);
          playSfx("tap");
          audio.speak("album");
        }}>
          <Icon id="Альбом" />
        </button>
        <ParentalGate unlock={() => unlock(true)} />
      </header>
      <motion.button
        className="tim absolute rounded-full focus:outline-none"
        aria-label={avatarName(child.avatarId)}
        onClick={() => greet(true)}
        animate={{ y: happy ? [0, -16, 0] : [0, -4, 0] }}
        transition={{
          duration: happy ? 0.45 : 3,
          repeat: happy ? 0 : Infinity,
        }}
      >
        <Mascot
          avatarId={child.avatarId}
          equipped={child.equipped}
          mood={
            happy
              ? surprised && child.avatarId === "🐐" ? "surprised" : "happy"
              : child.mood === "sleepy" || child.mood === "sleeping"
                ? child.mood
                : !child.satiety
                  ? "hungry"
                  : "neutral"
          }
        />
      </motion.button>
      <nav className="absolute inset-x-0 mx-auto w-fit bottom-[5%] flex justify-center">
        {(Object.keys(cues) as Zone[]).map((name) => (
          <motion.button
            key={name}
            aria-label={name}
            className="tile"
            whileTap={{ scale: 0.93 }}
            animate={{ scale: idle && target === name ? [1, 1.08, 1] : 1 }}
            transition={{
              duration: 1.3,
              repeat: idle && target === name ? Infinity : 0,
            }}
            onClick={() => visit(name)}
          >
            <Icon id={name} />
          </motion.button>
        ))}
      </nav>
      {panel || <BonusChest wallet={wallet} idle={idle} />}
    </main>
    {album && <Album unlocked={child.stickers} idle={idle} close={() => {
      showAlbum(false);
      audio.stop();
      requestAnimationFrame(() => albumButton.current?.focus({ preventScroll: true }));
    }} />}
    {caption}
    </>
  );
}
