import { useDeferSleep } from "../../core/store/session";
import { useEffect, useRef, useState } from "react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { motion } from "framer-motion";
import { Mascot } from "../../components/mascot/Mascot";
import { Icon } from "../../components/ui/Icon";
import { Coin } from "../../components/ui/Coin";
import { Money, type Move } from "../../components/ui/Money";
import { WalletFlight, walletFlight } from "../../components/ui/WalletFlight";
import { Star } from "../../components/ui/ItemIcon";
import { DreamIcon } from "../../components/ui/DreamIcon";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import {
  dreamIds,
  dreamNames,
  dreamPrice,
  type DreamId,
} from "../../core/data/catalog";
import type { CoinDenomination, WalletCoins } from "../../core/data/types";
import {
  canAfford,
  changeFor,
  coinStacks,
  debit,
  total,
} from "../../core/economy";
import { useGame } from "../../core/store";
import { Jar } from "./Jar";
import "./style.css";

export function dreamStage(saved: number, price: number) {
  if (saved >= price) return 100;
  if (saved * 4 >= price * 3) return 75;
  if (saved * 2 >= price) return 50;
  return saved * 4 >= price ? 25 : 0;
}

function Celebration({ id }: { id: DreamId }) {
  return (
    <div className="dream-won">
      {Array.from({ length: 56 }, (_, i) => (
        <motion.i
          key={i}
          style={{
            background: ["#ffd137", "#ff687e", "#64f4dd", "#9664fc", "#ff963d"][
              i % 5
            ],
            left: ((i * 31) % 100) + "%",
          }}
          initial={{ y: "-10dvh" }}
          animate={{ y: "110dvh", x: [0, 30, -20], rotate: 540 + i * 7 }}
          transition={{
            duration: 1.2 + (i % 6) * 0.08,
            delay: (i % 7) * 0.05,
            ease: "easeIn",
          }}
        />
      ))}
      <motion.div
        initial={{ scale: 0.3 }}
        animate={{ scale: [0.3, 1.1, 1], rotate: [-12, 8, 0] }}
        transition={{ duration: 0.6 }}
      >
        <DreamIcon id={id} />
      </motion.div>
    </div>
  );
}

function Gift() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <path
        d="M50 34Q4 25 27 12Q42 5 50 34Q58 5 73 12Q96 25 50 34"
        fill="none"
        stroke="#ffcf34"
        strokeWidth="10"
      />
      <rect x="17" y="39" width="66" height="50" rx="7" fill="#ea4262" />
      <rect x="11" y="31" width="78" height="20" rx="6" fill="#ff7476" />
      <path d="M50 31V89" stroke="#fff279" strokeWidth="15" />
    </svg>
  );
}

type Flight = {
  value: CoinDenomination;
  bank?: WalletCoins;
  tray?: WalletCoins;
  x: number[];
  y: number[];
};
type Props = { home: () => void; idle: boolean; earn: () => void };
export default function PiggyBank({ home, idle, earn }: Props) {
  const child = useGame((s) => s.profiles[s.active]);
  const {
    wallet,
    piggyBank,
    ageMode,
    selectedDreamId: id,
    completedDreams,
  } = child;
  const [choosing, setChoosing] = useState(!id);
  const [growth, showGrowth] = useState(child.growthNotice);
  useEffect(() => {
    if (!growth) return;
    const start = window.setTimeout(() => {
      audio.speak("piggy_growth");
      useGame.getState().dismissGrowth();
    }, 0);
    const end = window.setTimeout(() => showGrowth(false), 3200);
    return () => { clearTimeout(start); clearTimeout(end); };
  }, [growth]);
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (!preview) return;
    const end = window.setTimeout(() => setPreview(false), 1600);
    return () => clearTimeout(end);
  }, [preview]);
  const [won, setWon] = useState<DreamId | null>(null);
  const [refund, setRefund] = useState<ReturnType<typeof walletFlight> | null>(
    null,
  );
  const purse = useRef<HTMLDivElement>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const timer = useRef(0);
  const board = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLElement>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } }),
  );
  const target = dreamIds.find((d) => !completedDreams.includes(d));
  const price = id ? dreamPrice(id, ageMode) : null;
  const ready = price !== null && canAfford(piggyBank, price);
  const saved = total(piggyBank);
  const stage = price ? dreamStage(saved, price) : 0;
  const balance = total(wallet);
  const senior = ageMode === "senior";
  const locked = !!flight || !!won;
  useDeferSleep(locked);
  const backCoin = coinStacks(piggyBank)[0]?.value;
  const showReserve = senior && (saved > 0 || !target);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!idle || locked) return;
    if (choosing && target) audio.speak("big_dream");
    else if (!choosing && ready) audio.speak("piggy_ready");
    else if (!choosing && stage === 75 && balance) audio.speak("piggy_almost");
    else if (!choosing && !balance) audio.speak("piggy_earn");
  }, [idle, locked, choosing, target, ready, balance, stage]);

  const move: Move = (value, deposit, start) => {
    if (timer.current || !(deposit ? wallet : piggyBank)[value]) return;
    const jar = board
      .current!.querySelector(".glass-jar")!
      .getBoundingClientRect();
    const row = tray.current!.getBoundingClientRect();
    const middle = jar.left + jar.width / 2;
    // Центр прорези в координатах SVG хрюшки.
    const mouth = jar.top + jar.height * (30.5 / 248);
    const radius =
      (tray.current!.querySelector(".money")?.clientWidth ?? 64) / 2;
    const above = Math.max(radius, mouth - jar.height * .18);
    const x = deposit
      ? [start.left + radius, middle, middle]
      : [middle, middle, row.left + row.width / 2];
    const y = deposit
      ? [start.top + radius, above, mouth]
      : [mouth, above, row.top + row.height / 2];
    useGame.getState().move(changeFor(value), deposit ? "deposit" : "withdraw");
    // Баланс меняется сразу, а монету в месте назначения показываем после полёта.
    setFlight({
      value,
      x,
      y,
      ...(deposit ? { bank: piggyBank } : { tray: wallet }),
    });
    setPreview(false);
    const state = useGame.getState();
    const nextStage = price && deposit
      ? dreamStage(total(state.profiles[state.active].piggyBank), price)
      : null;
    playSfx(nextStage === 100 && !ready ? "piggyGoal" : deposit ? "piggyDeposit" : "piggyWithdraw");
    if (nextStage === 100 && !ready) audio.speak("piggy_ready");
    else if (nextStage === 75 && stage < 75) audio.speak("piggy_almost");
    else audio.speak(deposit ? "piggy_drop" : "piggy_withdraw");
    timer.current = window.setTimeout(() => {
      setFlight(null);
      timer.current = 0;
    }, 500);
  };

  function claim() {
    if (timer.current || !id || !useGame.getState().claimDream()) return;
    setWon(id);
    playSfx("piggyGoal");
    const state = useGame.getState();
    const change = debit(state.profiles[state.active].wallet, wallet);
    if (total(change)) {
      setRefund(
        walletFlight(
          change,
          board.current!.querySelector(".glass-jar")!,
          purse.current!,
        ),
      );
      // Сообщаем о сдаче во время полёта, пока ребёнок ещё на экране награды.
      audio.stop();
      audio.enqueue({ key: "shop_change", value: total(change) });
      audio.enqueue({ key: "piggy_goal_reached" });
    } else audio.speak("piggy_goal_reached");
    timer.current = window.setTimeout(() => {
      setChoosing(true);
      setRefund(null);
      setWon(null);
      timer.current = 0;
    }, 2000);
  }

  return (
    <main className="piggy relative h-dvh overflow-hidden select-none">
      <header>
        <button
          className="home"
          aria-label="Домой"
          disabled={locked}
          onClick={home}
        >
          <svg
            viewBox="0 0 80 80"
            aria-hidden
            className={idle && choosing && !target ? "pulse" : ""}
          >
            <path
              fill="#fff8da"
              d="M8 38L40 10 72 38H62V65H47V46H33V65H18V38Z"
            />
          </svg>
        </button>
        {choosing && showReserve && (
          <button
            className="home reserve"
            aria-label="Открыть запас"
            onClick={() => setChoosing(false)}
          >
            <Icon id="Копилка" />
          </button>
        )}
        <div ref={purse} className="pill ml-auto" aria-label="Кошелёк">
          <div>
            <Icon id="coin" />
          </div>
          {balance}
        </div>
      </header>
      {growth && <motion.div className="pill growth" role="status" aria-label="В копилке ещё одна монетка"
        initial={{ scale: 0 }} animate={{ scale: 1, y: [10, -5, 0] }}>
        <div><Icon id="coin" /></div>+1
      </motion.div>}
      {refund && <WalletFlight flight={refund} />}
      {won ? (
        <Celebration id={won} />
      ) : choosing ? (
        <>
          <div className="dream-guide">
            <Mascot avatarId={child.avatarId} mood="happy" />
          </div>
          <section className="dreams">
            {dreamIds.map((d) => {
              const complete = completedDreams.includes(d);
              return (
                <button
                  key={d}
                  className="dream-card"
                  aria-label={
                    dreamNames[d] + (complete ? ", уже в комнате" : "")
                  }
                  disabled={complete}
                  onClick={() => {
                    playSfx("tap");
                    useGame.getState().chooseDream(d);
                    setPreview(true);
                    setChoosing(false);
                    audio.speak(`${d}_preview`);
                    const progress = dreamStage(saved, dreamPrice(d, ageMode));
                    if (progress === 100) audio.enqueue({ key: "piggy_ready" });
                    else if (progress === 75) audio.enqueue({ key: "piggy_almost" });
                  }}
                >
                  <span className={idle && d === target ? "pulse" : ""}>
                    <DreamIcon id={d} />
                  </span>
                  <strong>
                    <Icon id="coin" />
                    {dreamPrice(d, ageMode)}
                  </strong>
                  {complete && (
                    <svg
                      className="dream-star"
                      viewBox="0 0 100 100"
                      aria-hidden
                    >
                      <Star />
                    </svg>
                  )}
                </button>
              );
            })}
          </section>
        </>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={() => playSfx("pickup")}
          onDragEnd={({ active, over }) => {
            const start = active.rect.current.translated;
            if (over?.id === "jar" && start)
              move(active.data.current?.value, true, start);
            else playSfx("wrong");
          }}
        >
          <div className="saving-board" ref={board}>
            <button
              className="swap-dream"
              disabled={locked}
              aria-label="Сменить мечту"
              onClick={() => {
                playSfx("tap");
                setPreview(false);
                setChoosing(true);
                if (target) audio.speak("big_dream");
              }}
            >
              {id && price ? (
                <span className="dream-model" data-stage={stage} role="progressbar"
                  aria-label="До мечты" aria-valuenow={Math.min(saved, price)} aria-valuemax={price}>
                  <DreamIcon id={id} />
                  {stage >= 50 && [0, 1, 2].map(i => (
                    <svg className="glint" key={i} viewBox="0 0 40 40" aria-hidden>
                      <path d="M20 0Q21 19 40 20Q21 21 20 40Q19 21 0 20Q19 19 20 0" fill="#fffde5" />
                    </svg>
                  ))}
                  {preview && (
                    <span className="dream-preview">
                      <DreamIcon id={id} />
                    </span>
                  )}
                </span>
              ) : <Icon id="Копилка" />}
              <svg viewBox="0 0 80 80" className="swap-arrows" aria-hidden>
                <path
                  d="M15 32A26 26 0 0 1 61 24L66 30M66 13V30H49M65 48A26 26 0 0 1 19 56L14 50M14 67V50H31"
                  fill="none"
                  stroke="white"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="jar-group" data-moving={!!flight}>
              <Jar bank={flight?.bank ?? piggyBank} />
              <div className="saving-scale">
                {price && (
                  <span className="saving-track" aria-hidden>
                    <span style={{ transform: `scaleX(${Math.min(saved / price, 1)})` }} />
                  </span>
                )}
                <strong aria-label="В копилке">
                  {saved}
                  {price && " / " + price}
                </strong>
              </div>
            </div>
            <div className="bank-actions">
              {ready ? (
                <button
                  className="claim"
                  aria-label="Исполнить мечту!"
                  disabled={locked}
                  onClick={claim}
                >
                  <span>
                    <Gift />
                  </span>
                </button>
              ) : (
                !balance && (
                  <button
                    aria-label="Заработать монеты"
                    disabled={locked}
                    onClick={earn}
                  >
                    <span className={idle ? "pulse" : ""}>
                      <Icon id="Дела" />
                    </span>
                  </button>
                )
              )}
              {senior && backCoin && (
                <button
                  aria-label={`Вернуть монету ${backCoin}`}
                  disabled={locked}
                  className="withdraw"
                  onClick={() => move(backCoin, false, { left: 0, top: 0 })}
                >
                  <Coin value={backCoin} />
                  <svg viewBox="0 0 80 80" aria-hidden>
                    <path
                      d="M40 12V65M17 43L40 66 63 43"
                      fill="none"
                      stroke="white"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <section ref={tray} className="bank-tray" aria-label="Лоток">
            {coinStacks(flight?.tray ?? wallet).map((stack, index) => (
              <Money
                key={index}
                stack={stack}
                index={index}
                inTray
                pulse={idle && !ready && index === 0}
                disabled={locked}
                move={move}
              />
            ))}
            {!balance && <div className="coin-slot" />}
          </section>
          {flight && (
            <motion.div
              className="bank-flight"
              initial={{ x: flight.x[0], y: flight.y[0] }}
              animate={{
                x: flight.x, y: flight.y,
                scale: flight.bank ? [1, .78, .22] : [.22, .78, 1],
                opacity: flight.bank ? [1, 1, 0] : [0, 1, 1],
              }}
              transition={{ duration: 0.5, times: [0, flight.bank ? .6 : .4, 1] }}
            >
              <Coin value={flight.value} />
            </motion.div>
          )}
        </DndContext>
      )}
    </main>
  );
}
