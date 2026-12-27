import { useRef, useState, useLayoutEffect, type RefObject } from "react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { motion } from "framer-motion";
import { CoinStack, Money, type Move } from "../../components/ui/Money";
import { Icon } from "../../components/ui/Icon";
import { ItemIcon } from "../../components/ui/ItemIcon";
import { audio } from "../../core/audio";
import { playSfx } from "../../core/audio/sfx";
import {
  isFood,
  itemNames,
  priceFor,
  type ItemId,
} from "../../core/data/catalog";
import type { WalletCoins } from "../../core/data/types";
import {
  canAfford,
  changeFor,
  coins,
  coinStacks,
  credit,
  debit,
  hasRedundantCoins,
  paymentReady,
  total,
} from "../../core/economy";
import { useGame } from "../../core/store";
import { completesList } from "../../core/economy/shopping";
import { Checkmark, Price } from "./Display";

type Position = Pick<DOMRect, "left" | "top">;

function Counter({
  paid,
  slots,
  hint,
  disabled,
  move,
}: {
  paid: WalletCoins;
  slots: number;
  hint: boolean;
  disabled: boolean;
  move: Move;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "counter", disabled });
  const stacks = coinStacks(paid);
  return (
    <section
      ref={setNodeRef}
      aria-label="Прилавок"
      className="counter"
      data-over={isOver}
    >
      {stacks.map((stack, i) => (
        <Money
          key={i}
          index={i}
          stack={stack}
          inTray={false}
          disabled={disabled}
          pulse={hint}
          move={move}
        />
      ))}
      {Array.from({ length: slots - stacks.length }, (_, i) => (
        <span className="coin-slot" key={i} aria-hidden>
          {i === 0 && (
            <svg viewBox="0 0 80 80">
              <path
                d="M40 18V60M22 42 40 60 58 42"
                stroke="currentColor"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
      ))}
    </section>
  );
}

type Receipt = { change: WalletCoins; dx: number; dy: number };
export function Checkout({
  id,
  idle,
  wallet,
  purchased,
}: {
  id: ItemId;
  idle: boolean;
  wallet: RefObject<HTMLDivElement | null>;
  purchased: (finished: boolean) => void;
}) {
  const child = useGame((s) => s.profiles[s.active]);
  const [paid, setPaid] = useState(coins());
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const locked = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  const flight = useRef<{ start: Position; target: string } | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } }),
  );
  const price = priceFor(id, child.ageMode);
  const enough = canAfford(child.wallet, price);
  const ready = !receipt && enough && paymentReady(child.ageMode, paid, price);
  const tray = receipt ? child.wallet : debit(child.wallet, paid);
  const hint = idle && enough && !ready && !receipt;
  const paidAmount = total(paid);
  const overpaid = !receipt && hasRedundantCoins(paid, price);

  // При тапе монета летит между лотком и прилавком, при броске — от пальца.
  useLayoutEffect(() => {
    if (!flight.current) return;
    const { start, target } = flight.current;
    flight.current = null;
    const end = Array.from(
      board.current!.querySelectorAll<HTMLElement>(target),
    ).at(-1);
    if (!end?.animate) return;
    const box = end.getBoundingClientRect();
    end.animate(
      [
        { translate: `${start.left - box.left}px ${start.top - box.top}px` },
        { translate: "0 0" },
      ],
      { duration: 280, easing: "ease-out" },
    );
  }, [paid]);

  const move: Move = (value, fromTray, start) => {
    if (locked.current || !(fromTray ? tray : paid)[value]) return;
    if (child.ageMode === "toddler" && fromTray && ready) return;
    const coin = changeFor(value);
    const next = fromTray ? credit(paid, coin) : debit(paid, coin);
    flight.current = {
      start,
      target: `.${fromTray ? "counter" : "tray"} [data-value="${value}"] > span`,
    };
    setPaid(next);
    playSfx("coin");
    // Подсказываем один раз, даже если ребёнок продолжает добавлять монеты.
    if (hasRedundantCoins(next, price)) {
      if (!overpaid) audio.speak("shop_too_many");
    } else if (overpaid) {
      audio.stop();
    } else if (fromTray) {
      audio.enqueue({ key: "shop_count", value: total(next) });
    }
  };

  function buy() {
    if (!ready || locked.current) return;
    locked.current = true;
    const change = useGame.getState().buy(id, paid);
    if (!change) {
      locked.current = false;
      return;
    }
    const from = board
      .current!.querySelector(".counter")!
      .getBoundingClientRect();
    const to = wallet.current!.getBoundingClientRect();
    setReceipt({
      change,
      dx: to.left + to.width / 2 - from.left - from.width / 2,
      dy: to.top + to.height / 2 - from.top - from.height / 2,
    });
    playSfx("success");
    if (total(change))
      audio.enqueue({ key: "shop_change", value: total(change) });
    const finished = completesList(child.shoppingList, id);
    audio.enqueue({
      key: finished ? "list_done" : id.startsWith("wear_") ? "dressed"
        : id.startsWith("decor_") ? "placed"
        : isFood(id) ? "shop_bought_need" : "shop_bought_want",
    });
    if (!isFood(id) && !child.satiety) audio.enqueue({ key: "hungry_hint" });
    purchased(finished);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={() => playSfx("pickup")}
      onDragEnd={({ active, over }) => {
        const start = active.rect.current.translated;
        if (over?.id === "counter" && start)
          move(active.data.current?.value, true, start);
        else playSfx("wrong");
      }}
    >
      <div ref={board} className="checkout">
        <div className="purchase" aria-label={itemNames[id]}>
          <motion.div
            className="product"
            animate={{ scale: receipt ? [1, 1.14, 1] : 1 }}
          >
            <ItemIcon id={id} />
          </motion.div>
          <Price price={price} paid={paidAmount} />
        </div>
        <div className="pay-pad">
          <Counter
            paid={receipt ? coins() : paid}
            slots={receipt ? 0 : child.ageMode !== "senior" ? Math.min(price, 5) : 1}
            hint={overpaid}
            disabled={!!receipt}
            move={move}
          />
          {(child.ageMode === "senior" || price > 5 || overpaid) &&
            !receipt &&
            paidAmount > 0 && (
              <span
                className="paid-amount"
                data-overpaid={overpaid}
                aria-label="Внесено"
              >
                <Icon id="coin" />
                {paidAmount}
              </span>
            )}
          {receipt &&
            coinStacks(receipt.change).map((stack, i, all) => (
              <motion.div
                className="change-coin"
                key={i}
                data-value={stack.value}
                animate={{
                  x: [
                    (i - (all.length - 1) / 2) * 72,
                    (i - (all.length - 1) / 2) * 80,
                    receipt.dx,
                  ],
                  y: [0, -18, receipt.dy],
                  scale: [0.75, 1, 0.35],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.57, times: [0, 0.42, 1] }}
              >
                <CoinStack {...stack} />
              </motion.div>
            ))}
        </div>
        <button
          className="pay"
          aria-label="Оплатить"
          disabled={!ready}
          onClick={buy}
          data-bought={!!receipt}
        >
          <span className={idle && ready ? "pulse" : ""}>
            <Checkmark />
          </span>
        </button>
        <section className="tray" aria-label="Лоток">
          {coinStacks(tray, child.ageMode === "toddler" ? 2 : 5).map((stack, i) => (
            <Money
              key={i}
              index={i}
              stack={stack}
              inTray
              disabled={!!receipt || (child.ageMode === "toddler" && ready)}
              pulse={hint && !overpaid && i === 0}
              move={move}
            />
          ))}
          {!total(tray) && <span className="coin-slot" aria-hidden />}
        </section>
      </div>
    </DndContext>
  );
}
