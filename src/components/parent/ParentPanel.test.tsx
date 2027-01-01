// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useGame } from "../../core/store";
import { ParentPanel } from "./ParentPanel";

afterEach(() => {
  cleanup();
  useGame.setState(useGame.getInitialState(), true);
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
});

it("родитель видит код, отменяет замену и снимает замок только у выбранного ребёнка", () => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  useGame.getState().addProfile("Зоя", "junior", "🐐");
  render(<ParentPanel close={vi.fn()} countdown={null} />);
  fireEvent.change(screen.getByLabelText("Защита профиля"), { target: { value: "picture" } });
  for (const name of ["Машинка", "Цветок", "Шарик"]) fireEvent.click(screen.getByLabelText(name));
  expect(screen.getByText("🚗 🌸 🎈")).toBeTruthy();
  fireEvent.click(screen.getByText("Изменить код"));
  fireEvent.click(screen.getByLabelText("Яблоко"));
  fireEvent.click(screen.getByText("Отменить ввод"));
  expect(useGame.getState().profiles[1].picturePin).toEqual(["🚗", "🌸", "🎈"]);
  expect(useGame.getState().profiles[0].lockMode).toBe("none");
  fireEvent.click(screen.getByText("Сбросить код и снять замок"));
  expect(useGame.getState().profiles[1].picturePin).toBeUndefined();
  expect(useGame.getState().profiles[1].lockMode).toBe("none");
});

it("родитель меняет режим активного профиля и создаёт отдельный профиль малыша", () => {
  // В jsdom нет методов открытия и закрытия нативного диалога.
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  const { container } = render(<ParentPanel close={vi.fn()} countdown={null} />);
  const dialog = container.querySelector("dialog")!;
  dialog.scrollTo = vi.fn();
  const current = screen.getByLabelText<HTMLSelectElement>("Режим");
  const next = screen.getByLabelText<HTMLSelectElement>("Возраст");
  for (const select of [current, next]) {
    expect(Array.from(select.options, option => option.text)).toEqual([
      "Малыш (2–3 года)", "Младший (4–5 лет)", "Старший (5–6+ лет)",
    ]);
    expect(select.value).toBe("junior");
    fireEvent.change(select, { target: { value: "toddler" } });
  }
  expect(useGame.getState().profiles[0].ageMode).toBe("toddler");
  fireEvent.change(current, { target: { value: "senior" } });
  fireEvent.change(screen.getByLabelText("Имя ребёнка"), { target: { value: "Лёва" } });
  fireEvent.submit(next.form!);
  expect(useGame.getState().profiles.map(p => p.ageMode)).toEqual(["senior", "toddler"]);
});
