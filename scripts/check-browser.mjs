import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { voiceScript } from "../src/core/data/script.ts";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4193, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ hasTouch: true });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://127.0.0.1:4193");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.context().setOffline(true);
  await page.reload();
  const files = readdirSync("public/audio/voice").filter((f) =>
    f.endsWith(".mp3"),
  );
  for (const name of Object.keys(voiceScript()))
    assert.ok(files.includes(name), name);
  // Проверяем весь комплект из кеша PWA, включая редко вызываемые реплики.
  const shortest = await page.evaluate(async (names) => {
    let minimum = Infinity;
    const context = new AudioContext();
    for (const name of names) {
      const url = "/audio/voice/" + name;
      if (!(await caches.match(url, { ignoreSearch: true })))
        throw new Error("Нет в кеше " + url);
      const response = await fetch(url);
      const data = await response.arrayBuffer();
      if (!response.ok || data.byteLength <= 2048) throw new Error(url);
      minimum = Math.min(minimum, data.byteLength);
      const clip = await context.decodeAudioData(data);
      const render = new OfflineAudioContext(1, clip.length, clip.sampleRate);
      const source = render.createBufferSource();
      source.buffer = clip;
      source.connect(render.destination);
      source.start();
      const output = await render.startRendering();
      if (!output.getChannelData(0).some((value) => Math.abs(value) > 0.01))
        throw new Error("Тишина в " + url);
    }
    await context.close();
    return minimum;
  }, files);
  console.log("Офлайн MP3", files.length, "минимум байт", shortest);
  const viewports = [
    [1024, 768],
    [844, 390],
    [800, 480],
    [390, 844],
    [1280, 800],
  ];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.waitForSelector("nav button");
    const result = await page.evaluate(() => {
      const boxes = Array.from(document.querySelectorAll("button"), (b) =>
        b.getBoundingClientRect(),
      );
      return [
        document.documentElement.scrollHeight,
        boxes.every(
          (b) =>
            b.left >= 0 &&
            b.right <= innerWidth &&
            b.bottom <= innerHeight &&
            b.top >= 0,
        ),
        boxes.slice(-3).every((b) => b.width >= 72 && b.height >= 72),
        boxes.every((b, i) =>
          boxes
            .slice(i + 1)
            .every(
              (c) =>
                Math.max(
                  b.left - c.right,
                  c.left - b.right,
                  b.top - c.bottom,
                  c.top - b.bottom,
                ) >= 15.9,
            ),
        ),
      ];
    });
    console.log(width, result);

    assert.deepEqual(result, [height, true, true, true]);
    for (const name of ["Дела", "Магазин", "Копилка"]) {
      await page.getByLabel(name, { exact: true }).click();
      await page.getByLabel("Домой").click();
    }
  }
  async function checkLayout() {
    const ok = await page.evaluate(() => {
      const boxes = Array.from(
        document.querySelectorAll("button,.destination"),
        (el) => el.getBoundingClientRect(),
      );
      return (
        document.documentElement.scrollHeight === innerHeight &&
        boxes.every(
          (b, i) =>
            b.width >= 64 &&
            b.height >= 64 &&
            b.x >= 0 &&
            b.y >= 0 &&
            b.right <= innerWidth &&
            b.bottom <= innerHeight &&
            boxes
              .slice(i + 1)
              .every(
                (c) =>
                  Math.max(
                    b.left - c.right,
                    c.left - b.right,
                    b.top - c.bottom,
                    c.top - b.bottom,
                  ) >= 15.9,
              ),
        )
      );
    });
    assert.ok(
      ok,
      "Размеры кнопок, отступы и прокрутка " +
        JSON.stringify(page.viewportSize()),
    );
  }
  const named = (name) => page.getByLabel(name, { exact: true });
  const panel = page.getByRole("dialog", { name: "Родительский уголок" });
  async function openParents() {
    await page
      .getByLabel(/Родительский уголок, удерживать/)
      .click({ delay: 3100 });
    await panel.waitFor();
  }
  async function closeParents() {
    await panel.getByText("Закрыть").tap();
    await panel.waitFor({ state: "detached" });
  }
  async function bonus(balance) {
    await panel.getByText("+2", { exact: true }).dblclick();
    await panel
      .getByRole("status")
      .filter({ hasText: /\+2 монеты/ })
      .waitFor();
    assert.ok(await panel.isVisible());
    await closeParents();
    const chest = named("Подарочный сундучок");
    await chest.waitFor();
    assert.equal(await named("Кошелёк").textContent(), String(balance));
    await chest.tap();
    await page.locator(".wallet-flight").first().waitFor();
    assert.equal(await chest.count(), 0);
    assert.equal(await named("Кошелёк").textContent(), String(balance + 2));
    await page.locator(".wallet-flight").first().waitFor({ state: "detached" });
  }
  async function furniture() {
    const pieces = page.locator(
      ".room-window,.room-cabinet,.room-shelf,.rug,.want_ball",
    );
    assert.equal(await pieces.count(), 5);
    return pieces.evaluateAll((els) =>
      els.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        if (!width || !height || !el.checkVisibility())
          throw new Error(el.className);
        return [x, y, width, height];
      }),
    );
  }
  async function shop(senior) {
    const named = (name) => page.getByLabel(name, { exact: true });
    const pay = named("Оплатить");
    const one = named("Положить монету 1").first();
    const counter = named("Прилавок");
    const balance = async (amount) =>
      assert.equal(await named("Кошелёк").textContent(), String(amount));
    await named("Магазин").tap();
    const prices = senior ? [2, 3, 5, 4, 3, 5, 6, 8] : [1, 2, 3, 3, 2, 3, 4, 5];
    const tags = page.locator(".goods .price-tag");
    assert.deepEqual((await tags.allTextContents()).map(Number), prices);
    assert.deepEqual(
      await tags.evaluateAll((els) =>
        els.map((el) => el.querySelectorAll("svg").length),
      ),
      prices,
    );
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      await checkLayout();
      await named("Вертолётик").tap();
      await checkLayout();
      await named("К витрине").tap();
    }
    await page.setViewportSize(
      senior ? { width: 844, height: 390 } : { width: 1024, height: 768 },
    );
    await named("Хрустящее яблоко").tap();
    assert.ok(await pay.isDisabled());
    await one.dragTo(counter, { steps: 12 });
    await named("Вернуть монету 1").first().tap();
    assert.equal(await counter.getByRole("button").count(), 0);
    if (senior) {
      await named("Положить монету 5").tap();
    } else {
      await one.tap();
      await one.tap();
      assert.ok(await pay.isDisabled());
      await named("Вернуть монету 1").first().tap();
    }
    assert.ok(await pay.isEnabled());
    await pay.dblclick();
    if (senior) {
      assert.deepEqual(
        await page
          .locator(".change-coin")
          .evaluateAll((els) => els.map((el) => Number(el.dataset.value))),
        [1, 2],
      );
    }
    await named("Яркий мячик").tap();
    await balance(senior ? 16 : 8);
    await one.tap();
    await named(senior ? "Положить монету 2" : "Положить монету 1")
      .first()
      .tap();
    await pay.tap();
    await named("Яркий мячик, уже в комнате").waitFor();
    assert.ok(await named("Яркий мячик, уже в комнате").isDisabled());
    await balance(senior ? 13 : 6);
    await named("Домой").tap();
    await named("Сытость 3 из 3").waitFor();
    await named("Яркий мячик").tap();
    await named("Копилка").tap();
    await named("Домой").tap();
    await page.reload();
    await named("Яркий мячик").waitFor();
    await balance(senior ? 13 : 6);
    console.log(
      "Магазин, сдача, комната и сохранение",
      senior ? "senior" : "junior",
    );
  }
  async function play(senior) {
    await page.setViewportSize(
      senior ? { width: 844, height: 390 } : { width: 1024, height: 768 },
    );
    await page.getByLabel("Дела", { exact: true }).tap();
    await checkLayout();
    for (const [game, amount] of [
      ["Собери урожай", senior ? 9 : 4],
      ["Порядок в комнате", senior ? 13 : 6],
      ["Помоги на кухне", senior ? 18 : 9],
    ]) {
      await page.getByLabel(game).tap();
      await checkLayout();
      const kitchen = game === "Помоги на кухне";
      const pieces = page.locator(".piece");
      let count = kitchen ? 3 : senior ? 6 : 4;
      assert.equal(await pieces.count(), count);
      if (game === "Собери урожай") {
        if (!senior) {
          await page.locator(".piece .pulse").waitFor({ timeout: 9500 });
          assert.equal(await page.locator(".destination .pulse").count(), 1);
        }
        const apple = page.getByLabel("Яблоко", { exact: true }).first();
        await apple.dragTo(page.locator("[data-goal=carrot]"), { steps: 12 });
        await page.waitForTimeout(480);
        assert.equal(await pieces.count(), count);
        await apple.dragTo(page.locator("[data-goal=apple]"), { steps: 12 });
        await page.waitForFunction(
          (n) => document.querySelectorAll(".piece").length === n,
          --count,
        );
      }
      if (kitchen) {
        await page.getByLabel("Украшение").tap();
        await page.waitForTimeout(500);
        assert.equal(await pieces.count(), 3);
        await named("Начинка").dragTo(named("Тарелка"), { steps: 12 });
        await page.waitForTimeout(500);
        assert.equal(await pieces.count(), 3);
      }
      if (game === "Порядок в комнате") {
        const toys = named("Коробка для игрушек");
        assert.equal(await toys.locator("span > svg > svg").count(), 2);
        if (senior) {
          await named("Мишка").first().tap();
          await named("Коробка для книг").tap();
          await page.waitForTimeout(500);
          assert.equal(await pieces.count(), count);
        }
      }
      const goals = {
        Яблоко: "apple",
        Морковь: "carrot",
        Мишка: "ball",
        Мяч: "ball",
        Книга: "book",
      };
      while (count) {
        const item = kitchen
          ? page.getByLabel(["Украшение", "Начинка", "Основа"][count - 1])
          : pieces.first();
        const goal = kitchen
          ? "plate"
          : goals[await item.getAttribute("aria-label")];
        const destination = page.locator(`[data-goal="${goal}"]`);
        await item.tap();
        assert.equal(await item.getAttribute("aria-pressed"), "true");
        assert.equal(await pieces.count(), count);
        if (count === 1) await destination.dblclick();
        else await destination.tap();
        await page.waitForFunction(
          (n) => document.querySelectorAll(".piece").length === n,
          --count,
        );
      }
      await page.waitForSelector(".cards");
      assert.equal(
        await page.getByLabel("Кошелёк").textContent(),
        String(amount),
      );
      console.log(game, amount);
    }
    await page.getByLabel("Домой").tap();
    await page.getByLabel("Сытость 2 из 3").waitFor();
  }
  async function savings(senior) {
    const named = (name) => page.getByLabel(name, { exact: true });
    const saved = async (amount, price) => {
      assert.equal(
        await named("В копилке").textContent(),
        `${amount} / ${price}`,
      );
    };
    if (!senior) {
      await openParents();
      await named("Звуки").tap();
      await named("Режим").selectOption("senior");
      await named("Режим").selectOption("junior");
      await named("Звуки").tap();
      await bonus(6);
    }
    const before = await furniture();
    await named("Копилка").tap();
    await named("Самокат").waitFor();
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      await checkLayout();
      assert.ok(
        await page
          .locator(".dream-card > span svg")
          .evaluateAll(
            (els) =>
              els.length === 3 &&
              els.every((el) => el.getBoundingClientRect().height > 64),
          ),
      );
      await named("Самокат").tap();
      await checkLayout();
      await named("Сменить мечту").tap();
    }
    await page.setViewportSize(
      senior ? { width: 844, height: 390 } : { width: 1024, height: 768 },
    );
    await named("Качели во двор").tap();
    const coin = named("Положить монету 1").first();
    const jar = named("Банка");
    const box = await jar.boundingBox();
    await coin.dragTo(jar, {
      targetPosition: { x: box.width / 2, y: box.height * 0.09 },
      steps: 14,
    });
    await saved(1, senior ? 18 : 8);
    await named("Сменить мечту").tap();
    await named("Самокат").tap();
    await saved(1, senior ? 15 : 6);
    if (senior) {
      await named("Вернуть монету 1").dblclick();
      await saved(0, 15);
      assert.equal(await named("Кошелёк").textContent(), "13");
      await named("Домой").tap();
      await openParents();
      await page.getByText(/Начать следующий день/).tap();
      await panel.getByText(/сейчас день 2/).waitFor();
      await closeParents();
      await named("Оплатить из кошелька").waitFor();
      await checkLayout();
      await named("Оплатить из кошелька").dblclick();
      await named("Копилка").waitFor();
      await page.reload();
      assert.equal(await named("Кошелёк").textContent(), "11");
    } else {
      assert.equal(await named("Вернуть монету 1").count(), 0);
      await coin.dblclick();
      await saved(2, 6);
      for (let i = 3; i <= 7; i++) await coin.tap();
      await saved(7, 6);
      await named("Получить мечту").dblclick();
      await page.locator(".dream-won").waitFor();
      await page.locator('.wallet-flight[data-value="1"]').waitFor();
      assert.equal(await named("Кошелёк").textContent(), "2");
      await named("Самокат, уже в комнате").waitFor();
      await named("Домой").tap();
      assert.deepEqual(await furniture(), before);
      await checkLayout();
      await named("Самокат").tap();
      await page.reload();
      await named("Самокат").waitFor();
      await checkLayout();
    }
    console.log("Копилка, жесты, сохранение", senior ? "senior" : "junior");
  }
  await play(false);
  await shop(false);
  await savings(false);
  await page.setViewportSize({ width: 844, height: 390 });
  await openParents();
  await page.fill("input[name=name]", "Тест");
  await page.selectOption("[name=mode]", "senior");
  await page.selectOption("[name=avatar]", "🐼");
  await page.getByText("Создать профиль").click();
  await panel.getByRole("button", { name: /Тим/ }).tap();
  await panel.getByRole("button", { name: /Тест/ }).tap();
  await named("Озвучка").tap();
  await named("Озвучка").tap();
  await bonus(4);
  await named("Панда").locator('svg[data-avatar="🐼"]').waitFor();
  await page.reload();
  await named("Панда").waitFor();
  assert.equal(await named("Кошелёк").textContent(), "6");
  await play(true);
  await shop(true);
  await savings(true);
  await openParents();
  await page.fill("input[name=name]", "Временный");
  await panel.getByText("Создать профиль").click();
  await panel.getByText("Удалить профиль").click();
  await panel.getByText("Да, удалить").click();
  await panel.getByRole("button", { name: /Тест/ }).tap();
  const five = panel.getByText("+5", { exact: true });
  await five.tap();
  await five.tap();
  await closeParents();
  await named("Подарочный сундучок").tap();
  assert.equal(await named("Кошелёк").textContent(), "21");
  const before = await furniture();
  await named("Копилка").tap();
  for (const value of [5, 5, 2, 2, 2, 2]) {
    await named(`Положить монету ${value}`).first().tap();
  }
  assert.equal(await named("В копилке").textContent(), "18 / 15");
  await named("Получить мечту").tap();
  await page.locator('.wallet-flight[data-value="2"]').waitFor();
  await page.locator('.wallet-flight[data-value="1"]').waitFor();
  assert.equal(await named("Кошелёк").textContent(), "6");
  await named("Самокат, уже в комнате").waitFor();
  assert.equal(await named("Открыть запас").count(), 0);
  await named("Домой").tap();
  await named("Самокат").waitFor();
  assert.deepEqual(await furniture(), before);
  await checkLayout();
  console.log("Профили, сундук, сдача за мечту и мебель senior OK");
  for (const [width, height] of viewports.slice(0, 2)) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => {
      const data = JSON.parse(localStorage.getItem("fox-coin-kids"));
      const child = data.state.profiles[data.state.active];
      child.wallet = { 1: 0, 2: 3, 5: 2 };
      child.ownedItems = child.ownedItems.filter(
        (id) => id !== "need_umbrella",
      );
      localStorage.setItem("fox-coin-kids", JSON.stringify(data));
    });
    await page.reload();
    await named("Магазин").tap();
    await named("Зонтик от дождя").tap();
    for (const value of [2, 2, 2, 5, 5])
      await named(`Положить монету ${value}`).first().tap();
    await checkLayout();
    assert.equal(await named("Внесено").textContent(), "16");
    assert.ok(await named("Оплатить").isDisabled());
    assert.equal(await page.locator(".counter .pulse").count(), 5);
    for (const value of [2, 2, 2, 5])
      await named(`Вернуть монету ${value}`).first().tap();
    assert.equal(await named("Внесено").textContent(), "5");
    assert.ok(await named("Оплатить").isEnabled());
    await named("Оплатить").tap();
    await page.locator('.change-coin[data-value="1"]').waitFor();
    assert.equal(await named("Кошелёк").textContent(), "12");
    console.log("Зонтик за 4, проверка 16, 5 и сдачи 1", width, height);
    await named("Домой").tap();
  }
  // Заполняем все места в отдельном тестовом хранилище Chrome.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("fox-coin-kids"));
    const child = data.state.profiles[data.state.active];
    child.ownedItems = [
      "need_umbrella",
      "want_ball",
      "want_car",
      "want_lights",
      "want_helicopter",
    ];
    child.completedDreams = ["dream_scooter", "dream_swing", "dream_treehouse"];
    child.pendingBonus = { 1: 2, 2: 0, 5: 0 };
    localStorage.setItem("fox-coin-kids", JSON.stringify(data));
  });
  await page.reload();
  await named("Подарочный сундучок").waitFor();
  await page.waitForTimeout(500);
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await furniture();
    assert.equal(await page.locator(".decoration").count(), 8);
    await checkLayout();
  }
  assert.deepEqual(errors, []);
  console.log("offline, profiles, navigation OK");
} finally {
  await browser.close();
  await server.close();
}
