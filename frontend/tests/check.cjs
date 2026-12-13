const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 360, height: 760 } });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(
      process.argv[2] ||
        pathToFileURL(path.join(__dirname, "dist/CS-HUB.html")).href,
    );
    const click = async (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const home = () => click("Обзор");
    const openPage = async (name) => {
      await home();
      await p.locator(".tiles button").filter({ hasText: name }).first().click();
      await p.getByRole("heading", { name, exact: true }).waitFor();
    };
    for (const title of [
      "Рынок",
      "Настройки",
      "Инвентарь",
      "Аналитика",
      "Отчёты",
      "Подписки",
      "Upgrade",
      "Arena",
    ]) {
      await p
        .locator(".tiles button")
        .filter({ hasText: title })
        .first()
        .click();
      await p.getByRole("heading", { name: title, exact: true }).waitFor();
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        title,
      );
      if (title === "Настройки") {
        await click("Сохранить");
        await click("Конфиг 1 · Nova ↺");
        const saveButton = p.getByRole("button", {
          name: "Сохранить",
          exact: true,
        });
        assert.equal(await saveButton.isDisabled(), true);
        assert.equal(
          await p.getByText("Сохранено 1 · лимит тарифа Free: 1", {
            exact: true,
          }).count(),
          1,
        );

        await openPage("Подписки");
        await p.locator(".wide").nth(1).click();
        await openPage("Настройки");
        assert.equal(await saveButton.isDisabled(), false);
        await click("Сохранить");
        await click("Сохранить");
        assert.equal(await saveButton.isDisabled(), true);
        assert.equal(
          await p.getByText("Сохранено 3 · лимит тарифа Pro: 3", {
            exact: true,
          }).count(),
          1,
        );

        await openPage("Подписки");
        await p.locator(".wide").nth(2).click();
        await openPage("Настройки");
        for (let i = 3; i < 25; i++) await click("Сохранить");
        assert.equal(await saveButton.isDisabled(), true);
        assert.equal(
          await p.getByText("Сохранено 25 · лимит тарифа Trader: 25", {
            exact: true,
          }).count(),
          1,
        );

        await openPage("Подписки");
        await p.locator(".wide").nth(0).click();
        await openPage("Настройки");
        assert.equal(await saveButton.isDisabled(), true);
        assert.equal(
          await p.getByText("Сохранено 25 · лимит тарифа Free: 1", {
            exact: true,
          }).count(),
          1,
        );
        await click("Конфиг 25 · Nova ↺");
      }
      if (title === "Инвентарь" || title === "Настройки") {
        const [d] = await Promise.all([
          p.waitForEvent("download"),
          click(title === "Инвентарь" ? "Скачать CSV" : "Скачать CFG"),
        ]);
        assert.match(d.suggestedFilename(), /\.(cfg|csv)$/);
      }
      if (title === "Отчёты") {
        await click("Добавить");
        await click("День 1 →");
      }
      if (title === "Подписки") {
        await p.locator(".wide").nth(1).click();
        await click("Смоделировать возврат");
      }
      if (title === "Upgrade") {
        await p.locator(".wide").last().click();
        await p.getByText(/Добавить в историю/).click();
      }
      if (title === "Arena") {
        await click("Открыть бесплатный кейс");
        await click("Открыть бесплатный кейс");
        await click("Апгрейд · 2 → 1");
        await click("Обменять");
      }
      console.log(title, "OK");
      await home();
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
