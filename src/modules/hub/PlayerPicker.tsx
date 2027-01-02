import { useEffect, useState } from "react";
import { Mascot } from "../../components/mascot/Mascot";
import { ParentalGate } from "../../components/parent/ParentalGate";
import { ParentPanel } from "../../components/parent/ParentPanel";
import { PicturePad } from "../../components/ui/PicturePad";
import { Icon } from "../../components/ui/Icon";
import { useGame } from "../../core/store";
import { useSessionClock } from "../../core/store/session";
import "./players.css";

function PictureEntry({ enter }: { enter: (pin: string[]) => boolean }) {
  const [pin, setPin] = useState<string[]>([]);
  const retry = pin.length === 3;
  useEffect(() => {
    if (!retry) return;
    const timer = window.setTimeout(() => setPin([]), 500);
    return () => clearTimeout(timer);
  }, [retry]);
  return <section className="picture-entry" data-retry={retry}>
    <PicturePad pin={pin} disabled={retry} press={icon => {
      const next = [...pin, icon];
      if (next.length < 3 || !enter(next)) setPin(next);
    }} />
  </section>;
}

export function PlayerPicker({ initial, done }: { initial: number | null; done: () => void }) {
  const profiles = useGame(s => s.profiles);
  const [selected, choose] = useState(initial);
  const [parents, openParents] = useState(false);
  const [idle, hint] = useState(false);
  const countdown = useSessionClock(true);
  const child = selected === null ? null : profiles[selected];
  useEffect(() => {
    let timer = 0;
    function reset() {
      hint(false);
      clearTimeout(timer);
      timer = window.setTimeout(() => hint(true), 8000);
    }
    reset();
    window.addEventListener("pointerdown", reset);
    window.addEventListener("keydown", reset);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
    };
  }, []);
  function enter(index: number, proof?: string[] | "parent") {
    if (!useGame.getState().enterProfile(index, proof)) return false;
    done();
    return true;
  }
  return <main className="players relative h-dvh overflow-hidden select-none touch-none" data-idle={idle}
    aria-label="Кто сейчас играет?">
    {child && selected !== null ? <>
      <button className="player-back focus:outline-none" aria-label="Назад к профилям"
        onClick={() => choose(null)}>
        <svg viewBox="0 0 80 80" aria-hidden>
          <path d="M36 17 13 40 36 63M16 40H65" stroke="var(--ui-milk)"
            fill="none" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="player-avatar size-[1.15em]" aria-label={child.name}>
        <Mascot avatarId={child.avatarId} equipped={child.equipped} mood="neutral" />
      </div>
      {child.lockMode === "picture"
        ? <PictureEntry enter={pin => enter(selected, pin)} />
        : <ParentalGate entry unlock={() => enter(selected, "parent")} />}
    </> : <>
      <ParentalGate unlock={() => openParents(true)} />
      <h1>Кто сейчас играет?</h1>
      <section className="player-cards">
        {profiles.map((profile, index) =>
          <button key={profile.id} className="focus:outline-none" aria-label={profile.name}
            onClick={() => { if (!enter(index)) choose(index); }}>
            <Mascot avatarId={profile.avatarId} mood="happy" equipped={profile.equipped} />
            <strong>{profile.name}</strong>
            {profile.lockMode !== "none" && <span aria-label="Защищён"><Icon id="lock" /></span>}
          </button>)}
      </section>
      {parents && <ParentPanel countdown={countdown} close={() => openParents(false)} />}
    </>}
  </main>;
}
