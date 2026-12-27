// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { audio } from "../../core/audio";
import { AUDIO_SCRIPT, variants } from "../../core/data/script";
import { isFood, isWant, priceFor, shopItems } from "../../core/data/catalog";
import { coins, total } from "../../core/economy";
import { useGame } from "../../core/store";
import { Hub } from "../hub";

const child = () => useGame.getState().profiles[0];
const button = (name: string) =>
  screen.getAllByRole<HTMLButtonElement>("button", { name })[0];
function tap(name: string) {
  const target = button(name);
  fireEvent.pointerDown(target);
  fireEvent.click(target);
}
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  useGame.setState(useGame.getInitialState(), true);
  useGame.getState().configure({ sfxEnabled: false });
});
afterEach(() => {
  cleanup();
  audio.stop();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("картину за 9 можно оплатить точно из пяти пятёрок", () => {
  useGame.setState({ profiles: [{ ...child(), ageMode: "senior", wallet: coins(0, 0, 5) }] });
  render(<Hub />);
  tap("Магазин");
  tap("Комната");
  tap("Картина");
  for (let i = 0; i < 4; i++) tap("Положить монету 2");
  expect(screen.getByLabelText("Внесено").textContent).toBe("8");
  expect(document.querySelectorAll(".tray .money")).toHaveLength(3);
  tap("Положить монету 1");
  tap("Оплатить");
  expect(total(child().wallet)).toBe(16);
  expect(child().ownedItems).toContain("decor_picture");
});

it("во вкладке зверят можно примерить наряд и вернуться с новым другом", () => {
  useGame.setState({ profiles: [{ ...child(), ownedItems: ["wear_cap"], equipped: ["wear_cap"] }] });
  render(<Hub />);
  tap("Магазин");
  tap("Зверята");
  expect(document.querySelectorAll(".pets [data-item=wear_cap]")).toHaveLength(5);
  tap("Козочка");
  expect(button("Козочка").getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText(AUDIO_SCRIPT.hello)).toBeTruthy();
  tap("Домой");
  expect(button("Козочка").querySelector('[data-mood="happy"]')).toBeTruthy();
  expect(screen.getByText(AUDIO_SCRIPT.hello_play)).toBeTruthy();
});

it("последняя покупка показывает галочки, даёт бонус один раз и обновляет список", () => {
  useGame.getState().finish("memory");
  render(<Hub />);
  tap("Магазин");
  tap("Хрустящее яблоко");
  tap("Положить монету 1");
  tap("Оплатить");
  advance(600);
  expect(screen.getByLabelText("Хрустящее яблоко куплено")).toBeTruthy();
  tap("Тёплый супчик");
  tap("Положить монету 1");
  tap("Положить монету 1");
  tap("Оплатить");
  tap("Оплатить");
  expect(screen.getByLabelText("Тёплый супчик куплено")).toBeTruthy();
  expect(child().wallet).toEqual(coins(3));
  advance(1400);
  expect(screen.getByLabelText("Ягодный пирог в списке")).toBeTruthy();
});

it("junior может вернуть монету, отменить выбор и заплатить ровно один раз", () => {
  render(<Hub />);
  tap("Магазин");
  expect(screen.getByText(AUDIO_SCRIPT.shop_welcome.text)).toBeTruthy();
  tap("Хрустящее яблоко");
  tap("Положить монету 1");
  expect(button("Оплатить").disabled).toBe(false);
  tap("Положить монету 1");
  expect(button("Оплатить").disabled).toBe(true);
  expect(screen.getByText(AUDIO_SCRIPT.shop_too_many)).toBeTruthy();
  tap("Вернуть монету 1");
  expect(button("Оплатить").disabled).toBe(false);
  tap("К витрине");
  expect(child().wallet).toEqual(coins(2));
  tap("Хрустящее яблоко");
  tap("Положить монету 1");
  tap("Оплатить");
  expect(button("Оплатить").disabled).toBe(true);
  tap("Оплатить");
  advance(600);
  expect(child().wallet).toEqual(coins(1));
  expect(child().stats.needsBought).toBe(1);
  expect(variants.shop_bought_need.map(key => AUDIO_SCRIPT[key])).toContain(
    document.querySelector(".subtitle")?.textContent,
  );
  tap("Яркий мячик");
  expect(screen.getByText(AUDIO_SCRIPT.shop_not_enough)).toBeTruthy();
  tap("Положить монету 1");
  expect(button("Оплатить").disabled).toBe(true);
});

it("senior убирает лишние монеты с 16 до 5, покупает за 4 и получает 1", () => {
  const wallet = coins(0, 3, 2);
  useGame.setState({ profiles: [{ ...child(), ageMode: "senior", wallet }] });
  render(<Hub />);
  tap("Магазин");
  tap("Зонтик от дождя");
  const speak = vi.spyOn(audio, "speak");
  for (const value of [2, 2, 2, 5, 5]) tap(`Положить монету ${value}`);
  expect(screen.getByLabelText("Внесено").textContent).toBe("16");
  expect(button("Оплатить").disabled).toBe(true);
  expect(document.querySelectorAll(".counter .pulse")).toHaveLength(5);
  expect(speak).toHaveBeenCalledExactlyOnceWith("shop_too_many");
  speak.mockRestore();
  tap("Оплатить");
  expect(child().wallet).toEqual(wallet);
  for (const value of [5, 2, 2]) {
    tap(`Вернуть монету ${value}`);
    expect(button("Оплатить").disabled).toBe(true);
  }
  tap("Вернуть монету 2");
  expect(button("Оплатить").disabled).toBe(false);
  expect(document.querySelector(".counter .pulse")).toBeNull();
  tap("Оплатить");
  expect(document.querySelector('.change-coin[data-value="1"]')).toBeTruthy();
  expect(child().wallet).toEqual(coins(1, 3, 1));
});

it("senior слышит накопительный счёт, сдачу и благодарность по очереди", () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {
    speak,
    cancel: vi.fn(),
    getVoices: () => [{ lang: "ru-RU", localService: true }],
  });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  useGame.setState({
    profiles: [
      { ...child(), ageMode: "senior", wallet: coins(0, 2), satiety: 0 },
    ],
  });
  render(<Hub />);
  tap("Магазин");
  tap("Яркий мячик");
  speak.mockClear();
  tap("Положить монету 2");
  tap("Положить монету 2");
  tap("Оплатить");
  expect(child().wallet).toEqual(coins(1));
  expect(screen.getByLabelText("Кошелёк").textContent).toBe("1");
  expect(document.querySelectorAll(".change-coin")).toHaveLength(1);
  for (const text of [
    "Два!",
    "Четыре!",
    "Отлично! А вот твоя сдача — одна монетка!",
    AUDIO_SCRIPT.shop_bought_want,
    AUDIO_SCRIPT.hungry_hint,
  ]) {
    const line = speak.mock.lastCall![0];
    expect(line.text).toBe(text);
    line.onend();
  }
  advance(600);
  expect(button("Яркий мячик, уже в комнате").disabled).toBe(true);
  expect(document.querySelector(".belly-rub")).toBeTruthy();
  tap("Домой");
  expect(speak.mock.lastCall![0].text).toBe(AUDIO_SCRIPT.hungry_hint);
  tap("Яркий мячик");
  expect(button("Яркий мячик").dataset.playing).toBe("true");
  expect(child().stats.wantsBought).toBe(1);
  tap("Дела");
  expect(button("Собери урожай").disabled).toBe(false);
});

it("через восемь секунд подсказывает следующий шаг на каждом экране", () => {
  render(<Hub />);
  tap("Магазин");
  advance(7999);
  expect(document.querySelector(".pulse")).toBeNull();
  advance(1);
  expect(button("Хрустящее яблоко").querySelector(".pulse")).toBeTruthy();
  tap("Тёплый супчик");
  expect(document.querySelector(".pulse")).toBeNull();
  advance(8000);
  expect(button("Положить монету 1").querySelector(".pulse")).toBeTruthy();
  tap("Положить монету 1");
  tap("Положить монету 1");
  expect(document.querySelector(".pulse")).toBeNull();
  advance(8000);
  expect(button("Оплатить").querySelector(".pulse")).toBeTruthy();
});

it("кепка сразу видна дома, её можно снять и надеть бесплатно", () => {
  useGame.setState({ profiles: [{ ...child(), wallet: coins(4) }] });
  render(<Hub />);
  tap("Магазин");
  tap("Одежда");
  tap("Кепка");
  for (let i = 0; i < 4; i++) tap("Положить монету 1");
  tap("Оплатить");
  advance(600);
  tap("Домой");
  expect(document.querySelector('.tim [data-item="wear_cap"]')).toBeTruthy();
  tap("Магазин");
  tap("Одежда");
  tap("Кепка, снять");
  tap("Кепка, надеть");
  tap("Домой");
  expect(document.querySelector('.tim [data-item="wear_cap"]')).toBeTruthy();
  expect(child().wallet).toEqual(coins());
});

it("гирлянда за 12 монет оплачивается стопками, появляется в комнате и открывает наклейки", () => {
  useGame.setState({ profiles: [{ ...child(), wallet: coins(12) }] });
  render(<Hub />);
  tap("Магазин");
  tap("Комната");
  tap("Гирлянда");
  expect(document.querySelectorAll(".counter .coin-slot")).toHaveLength(5);
  for (let i = 0; i < 12; i++) tap("Положить монету 1");
  expect(screen.getByLabelText("Внесено").textContent).toBe("12");
  tap("Оплатить");
  expect(screen.getByLabelText("Новые наклейки").children).toHaveLength(2);
  advance(600);
  expect(button("Гирлянда, убрать").getAttribute("aria-pressed")).toBe("true");
  tap("Домой");
  expect(screen.getByLabelText("Гирлянда")).toBeTruthy();
  tap("Магазин");
  tap("Комната");
  tap("Гирлянда, убрать");
  tap("Гирлянда, поставить");
  tap("Домой");
  tap("Альбом");
  expect(screen.getByRole("dialog", { name: "Альбом" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Магазин" })).toBeNull();
  expect(screen.getAllByLabelText("Закрытая наклейка")).toHaveLength(8);
  tap(AUDIO_SCRIPT.sticker_decor);
  expect(screen.getByText(AUDIO_SCRIPT.sticker_decor)).toBeTruthy();
  advance(1200);
  expect(screen.queryByLabelText("Новые наклейки")).toBeNull();
  tap("Домой");
  expect(button("Магазин")).toBeTruthy();
});

it("малыш покупает еду и игрушки за одну-две монеты без бонуса за список", () => {
  for (const id of shopItems.filter(id => isFood(id) || isWant(id))) {
    expect([1, 2]).toContain(priceFor(id, "toddler"));
  }
  useGame.getState().setAgeMode("toddler");
  useGame.getState().finish("tree");
  render(<Hub />);
  tap("Магазин");
  expect(screen.queryByLabelText("Список от зверька")).toBeNull();
  expect(document.querySelectorAll(".shop-display button")).toHaveLength(3);
  tap("Хрустящее яблоко");
  tap("Положить монету 1");
  tap("Оплатить");
  advance(600);
  tap("Следующая полка");
  tap("Яркий мячик");
  tap("Положить монету 1");
  tap("Положить монету 1");
  tap("Оплатить");
  tap("Оплатить");
  expect(child().wallet).toEqual(coins());
  expect(child().ownedItems).toContain("want_ball");
  expect(child().shoppingList.items).toEqual([]);
});
