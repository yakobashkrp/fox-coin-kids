import { useDeferSleep } from "../../core/store/session";
import { useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "framer-motion";
import { WalletFlight, walletFlight } from "../../components/ui/WalletFlight";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import { total } from "../../core/economy";
import { useGame } from "../../core/store";

export function BonusChest({
  wallet,
  idle,
}: {
  wallet: RefObject<HTMLDivElement | null>;
  idle: boolean;
}) {
  const bonus = useGame((s) => s.profiles[s.active].pendingBonus);
  const [flight, setFlight] = useState<ReturnType<typeof walletFlight> | null>(
    null,
  );
  const timer = useRef(0);
  useDeferSleep(!!flight);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (flight) return <WalletFlight flight={flight} />;
  if (!bonus || !total(bonus)) return null;
  return (
    <motion.button
      className="bonus-chest"
      aria-label="Подарочный сундучок"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      onClick={(e) => {
        const reward = useGame.getState().claimBonus();
        if (!reward) return;
        setFlight(walletFlight(reward, e.currentTarget, wallet.current!));
        playSfx("coin");
        audio.speak("parent_bonus");
        timer.current = window.setTimeout(() => setFlight(null), 600);
      }}
    >
      <svg viewBox="0 0 120 110" aria-hidden className={idle ? "pulse" : ""}>
        <ellipse cx="60" cy="98" rx="52" ry="9" fill="#733318" opacity=".2" />
        <path
          d="M12 55V42Q12 20 35 20H85Q108 20 108 42V55Z"
          fill="#ff7363"
          stroke="#a3452d"
          strokeWidth="5"
        />
        <rect
          x="13"
          y="54"
          width="94"
          height="42"
          rx="8"
          fill="#d94744"
          stroke="#a3452d"
          strokeWidth="5"
        />
        <path d="M14 75H106" stroke="#b52b35" strokeWidth="4" />
        <path
          d="M27 92V44Q27 24 39 24M93 92V44Q93 24 81 24"
          fill="none"
          stroke="#ffcc37"
          strokeWidth="10"
        />
        <rect
          x="7"
          y="46"
          width="106"
          height="14"
          rx="6"
          fill="#ffdc58"
          stroke="#c67520"
          strokeWidth="3"
        />
        <path
          d="M60 30L69 45 87 48 74 62 76 80 60 72 44 80 46 62 33 48 51 45Z"
          fill="#ffbd26"
          stroke="#fff78a"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M10 2L13 12 23 15 13 18 10 28 7 18 -1 15 7 12ZM97 0L100 7 107 10 100 12 97 20 94 12 87 10 94 7"
          fill="#fffde1"
        />
      </svg>
    </motion.button>
  );
}
