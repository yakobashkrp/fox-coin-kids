import { useDeferSleep } from "../../core/store/session";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Coin } from "../../components/ui/Coin";
import { Money, type Move } from "../../components/ui/Money";
import { ItemIcon } from "../../components/ui/ItemIcon";
import { Mascot } from "../../components/mascot/Mascot";
import { Checkmark, Price } from "../shop/Display";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import {
  changeFor,
  coins,
  coinStacks,
  credit,
  debit,
  total,
  type AdvancedTask,
} from "../../core/economy";
import {
  bestDeal,
  cashierRounds,
  registerRounds,
  registerHint,
  checkCoins,
  dealRounds,
  offerTotal,
  exchangeRounds,
} from "../../core/economy/rounds";
import type { WalletCoins } from "../../core/data/types";
import "./finance.css";
import "./counter.css";

type Props = { idle: boolean; win: () => void };

function useRounds(game: AdvancedTask | "register", win: () => void) {
  const [variant] = useState(() => Math.floor(Math.random() * 12));
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<"right" | "retry" | null>(null);
  useDeferSleep(!!feedback);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function answer(correct: boolean) {
    if (timer.current) return;
    const result = correct ? "right" : "retry";
    setFeedback(result);
    playSfx(correct ? "success" : "wrong");
    if ((game === "cashier" || game === "register") && correct) audio.enqueue({ key: `${game}_right` });
    else audio.speak(`${game}_${result}`);
    timer.current = window.setTimeout(
      () => {
        if (correct && round === 2) return win();
        timer.current = 0;
        setFeedback(null);
        if (correct) {
          setRound(round + 1);
          if (game === "deal" && round === 1)
            audio.enqueue({ key: "deal_bundle" });
        }
      },
      correct ? 600 : 450,
    );
  }
  const progress = (
    <div className="round-dots" aria-label={`Раунд ${round + 1} из 3`}>
      {[0, 1, 2].map((i) => (
        <i
          key={i}
          data-lit={i < round || (i === round && feedback === "right")}
          data-current={i === round}
        />
      ))}
    </div>
  );
  return { variant, round, feedback, answer, progress };
}

function AnswerTray({
  selected,
  move,
  disabled,
  idle,
  sum,
}: {
  selected: WalletCoins;
  move: Move;
  disabled: boolean;
  idle: boolean;
  sum: number;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "answer", disabled });
  return (
    <div
      className="dish answer-dish"
      ref={setNodeRef}
      data-over={isOver}
      aria-label="Лоток выдачи"
    >
      {coinStacks(selected, 4).map((stack, i) => (
        <Money
          key={i}
          stack={stack}
          index={i}
          inTray={false}
          move={move}
          disabled={disabled}
          pulse={idle}
        />
      ))}
      {sum === 0 && <span className="coin-slot" aria-hidden />}
      <strong className="tray-total" aria-label="Сумма">
        {sum}
      </strong>
    </div>
  );
}

function CoinRound({
  paid,
  price,
  exact = false,
  register = false,
  round,
  feedback,
  answer,
  idle,
}: Pick<ReturnType<typeof useRounds>, "round" | "feedback" | "answer"> & {
  paid: WalletCoins;
  price?: number;
  exact?: boolean;
  register?: boolean;
  idle: boolean;
}) {
  const [assisted, setAssisted] = useState(false);
  const exchange = price === undefined;
  const [selected, setSelected] = useState(coins());
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } }),
  );
  const { sum, difference, correct } = checkCoins(paid, selected, price, exact);
  const move: Move = (value, add) => {
    if (feedback || (!add && !selected[value])) return;
    const next = (add ? credit : debit)(selected, changeFor(value));
    const check = checkCoins(paid, next, price, exact);
    if (check.sum > 20) {
      playSfx("wrong");
      audio.speak("shop_too_many");
      return;
    }
    setSelected(next);
    playSfx("coin");
    if (exchange) {
      if (check.correct || check.difference > 0) answer(check.correct);
      else playSfx("tilt");
    } else if (add) audio.enqueue({ key: "shop_count", value: check.sum });
    else audio.stop();
  };
  const tilt = Math.max(-1, Math.min(1, difference / 8));
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={() => playSfx("pickup")}
      onDragEnd={({ active, over }) => {
        const start = active.rect.current.translated;
        if (over?.id === "answer" && start)
          move(active.data.current?.value, true, start);
        else playSfx("wrong");
      }}
    >
      {register && price !== undefined ? (
        <RegisterCounter {...{ paid, price, exact, round, selected, sum, move, idle, feedback, assisted }}
          confirm={() => {
            if (!correct) setAssisted(true);
            answer(correct);
          }}/>
      ) : <>
      <div
        className={exchange ? "balance" : "register-board"}
        data-feedback={feedback}
        style={{ "--tilt": tilt } as CSSProperties}
      >
        {exchange && (
          <>
            <div className="fulcrum" />
            <div className="beam" />
            <i className="balance-light" />
          </>
        )}
        <div className={exchange ? "dish buyer" : "cashier-sale"} data-exact={exact}>
          {!exchange && (
            <>
              <div className="customer" role="img" aria-label="Покупатель">
                <Mascot avatarId={"🐰"} mood="happy" />
              </div>
              <div className="order">
                <ItemIcon
                  id={
                    round === 0
                      ? "want_ball"
                      : round === 1
                        ? "need_umbrella"
                        : "food_apple"
                  }
                />
                <Price price={price} />
              </div>
            </>
          )}
          {exchange && (
            <strong className="tray-total" aria-label="Сумма для размена">
              {total(paid)}
            </strong>
          )}
          {!exact && <div
            className="tender"
            aria-label={exchange ? "Монеты для размена" : "Монеты покупателя"}
          >
            {!exchange && (
              <svg viewBox="0 0 64 32" aria-hidden>
                <path
                  d="M6 16H54M42 5L55 16 42 27"
                  fill="none"
                  stroke="#12655e"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {coinStacks(paid)
              .reverse()
              .map(({ value }, i) => (
                <span key={i}>
                  <Coin value={value} />
                </span>
              ))}
          </div>}

        </div>
        <AnswerTray
          selected={selected}
          sum={sum}
          idle={idle && difference > 0}
          move={move}
          disabled={!!feedback}
        />
      </div>
      <div className="cash-drawer">
        {(exchange ? ([1, 2] as const) : ([1, 2, 5] as const)).map(
          (value, i) => (
            <Money
              key={value}
              index={i}
              stack={{ value, count: 3 }}
              inTray
              move={move}
              disabled={!!feedback}
              pulse={idle && difference < 0 && value === 1}
            />
          ),
        )}
        {!exchange && (
          <button
            aria-label={exact ? "Подтвердить сумму" : "Отдать сдачу"}
            disabled={!!feedback}
            className={idle && correct ? "give-change pulse" : "give-change"}
            onClick={() => answer(correct)}
          >
            <Checkmark />
          </button>
        )}
      </div>
      </>}
    </DndContext>
  );
}

function RegisterCounter({ paid, price, exact, round, selected, sum, move, idle, feedback, assisted, confirm }: {
  paid: WalletCoins; price: number; exact: boolean; round: number; selected: WalletCoins;
  sum: number; move: Move; idle: boolean; feedback: "right" | "retry" | null;
  assisted: boolean; confirm: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "answer", disabled: !!feedback });
  const { status, target, remove } = registerHint(paid, selected, price, exact);
  const showUnits = exact || round === 0 || assisted;
  const retry = feedback === "retry";
  return <>
    <div className="sale-story">
      <div aria-label={`Цена ${price}`}>
        <span><ItemIcon id={round === 0 ? "want_ball" : round === 1 ? "need_umbrella" : "food_apple"}/></span>
        <b>{price}</b>
      </div>
      {!exact && <div aria-label="Монеты покупателя">
        <span><Mascot avatarId={["🐰","🐼","🐻"][round]} mood="happy"/></span>
        {coinStacks(paid).map(({value},i) => <span key={i}><Coin value={value}/></span>)}
      </div>}
      <svg viewBox="0 0 40 40" aria-hidden><path d="M4 20H35L22 7M35 20L22 33" stroke="#854225" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <div aria-label={exact ? "Собери цену" : "Сдача"}>
        <b>{exact ? price : status === "exact" ? sum : "?"}</b>
      </div>
    </div>
    <div className="green-mat" ref={setNodeRef} data-over={isOver} data-right={feedback === "right"}>
      <div className="unit-row">
        {showUnits && Array.from({length: target}, (_,i) =>
          <i key={i} data-full={i < sum} className={retry && i >= sum ? "missing-unit" : ""}/>)}
        <strong aria-label="Сумма">{sum}</strong>
      </div>
      <div className="mat-coins" aria-label="Лоток выдачи">
        {!sum && <span className="coin-slot"/>}
        {coinStacks(selected,4).map((stack,i) =>
          <div key={i} className={retry && stack.value === remove ? "return-coin" : ""}>
            <Money stack={stack} index={i} inTray={false} move={move} disabled={!!feedback}
              pulse={idle && stack.value === remove}/>
            {stack.count > 1 && <small>×{stack.count}</small>}
          </div>)}
      </div>
    </div>
    <div className="till">
      {([1,2,5] as const).map((value,i) =>
        <Money key={value} stack={{ value, count: 3 }} index={i} inTray move={move}
          disabled={!!feedback} pulse={idle && status === "short" && value === 1}/>)}
      <button className={`focus:outline-none focus-visible:outline-4 ${status === "exact" ? "pulse" : ""}`}
        aria-label={exact ? "Подтвердить сумму" : "Отдать сдачу"} disabled={!!feedback} onClick={confirm}>
        <Checkmark/>
      </button>
    </div>
  </>;
}

export function RegisterGame({ senior, win, idle }: Props & { senior: boolean }) {
  const state = useRounds("register", win);
  useEffect(() => {
    audio.speak(senior ? "register_change" : "register_exact");
  }, [senior]);
  return <div className="book-register">
    {state.progress}
    <CoinRound key={state.round} {...state} {...registerRounds(senior)[state.round]}
      register idle={idle} />
  </div>;
}

export function CashierGame({ win, idle }: Props) {
  const state = useRounds("cashier", win);
  return (
    <div className="finance">
      {state.progress}
      <CoinRound
        key={state.round}
        {...state}
        {...cashierRounds(state.variant)[state.round]}
        idle={idle}
      />
    </div>
  );
}

export function CoinExchangeGame({ win, idle }: Props) {
  const state = useRounds("exchange", win);
  return (
    <div className="finance">
      {state.progress}
      <CoinRound
        key={state.round}
        {...state}
        paid={exchangeRounds(state.variant)[state.round]}
        idle={idle}
      />
    </div>
  );
}

export function BestDealGame({ win, idle }: Props) {
  const { variant, round, feedback, answer, progress } = useRounds("deal", win);
  const [choice, choose] = useState(0);
  const offers = dealRounds(variant)[round];
  const best = bestDeal(offers);
  return (
    <div className="finance">
      {progress}
      <div className="offers" data-bundle={round === 2}>
        {offers.map((prices, i) => (
          <button
            key={i}
            aria-label={`Прилавок ${i + 1}`}
            disabled={!!feedback}
            className={idle && i === best ? "stall pulse" : "stall"}
            data-feedback={choice === i ? feedback : null}
            onClick={() => {
              choose(i);
              answer(i === best);
            }}
          >
            {prices.map((price, j) => (
              <span className="lot" key={j}>
                <span className="lot-items">
                  {round === 1 ? (
                    <ItemIcon id="want_ball" />
                  ) : (
                    j === 0 && <ItemIcon id="food_apple" />
                  )}
                  {round === 2 && (prices.length === 1 || j === 1) && (
                    <ItemIcon id="food_pie" />
                  )}
                </span>
                <Price price={price} />
              </span>
            ))}
            {round === 2 && prices.length > 1 && (
              <strong className="offer-total" aria-label="Итого">
                = {offerTotal(prices)}
              </strong>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
