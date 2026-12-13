import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  ChartSpline,
  SlidersHorizontal,
  Backpack,
  Activity,
  Bell,
  Star,
  Gift,
  Trophy,
} from "lucide-react";
import catalog from "./dist/catalog.json";
import "./preview.css";

const titles = [
  "Обзор",
  "Рынок",
  "Настройки",
  "Инвентарь",
  "Аналитика",
  "Отчёты",
  "Подписки",
  "Upgrade",
  "Arena",
];
const icons = [
  LayoutGrid,
  ChartSpline,
  SlidersHorizontal,
  Backpack,
  Activity,
  Bell,
  Star,
  Gift,
  Trophy,
];
const names = [
  "Стикер · Север",
  "Кейс · Спектр",
  "Граффити · Лёд",
  "Значок · Неон",
  "Музыка · Эхо",
  "Брелок · Орбита",
];
const base = [840, 420, 180, 1260, 640, 320];
const colors = [
  "#56ebba",
  "#fdb65d",
  "#aa97ff",
  "#60caff",
  "#ff7996",
  "#edec8c",
];
const plans = ["Free", "Pro", "Trader"];
const configLimits = [1, 3, 25];
const money = (v: number) =>
  v.toLocaleString("ru", { maximumFractionDigits: 2 }) + " ₽";
const pct = (v: number) => (v > 0 ? "+" : "") + v.toFixed(1) + "%";
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const toggle = (a: number[], i: number) =>
  a.includes(i) ? a.filter((x) => x !== i) : [...a, i];
function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function Graph({ lines, ids = [0] }: { lines: number[][]; ids?: number[] }) {
  const all = lines.flat(),
    lo = Math.min(...all),
    hi = Math.max(...all);
  return (
    <svg viewBox="0 0 320 122" role="img" aria-label="Изменение за период">
      {[12, 44, 76, 108].map((y) => (
        <path
          key={y}
          d={"M0 " + y + "h320"}
          stroke="#354152"
          strokeDasharray="3 5"
        />
      ))}
      {lines.map((line, j) => (
        <polyline
          key={j}
          fill="none"
          stroke={colors[ids[j]]}
          strokeWidth="2.6"
          strokeLinejoin="round"
          points={line
            .map((v, i) =>
              [
                3 + (i * 314) / (line.length - 1),
                108 - (96 * (v - lo)) / (hi - lo || 1),
              ].join(","),
            )
            .join(" ")}
        />
      ))}
    </svg>
  );
}
const presets = ["Nova", "Iris", "Flux", "Vega", "Lime"].map((name, i) => ({
  name,
  size: 2 + i,
  gap: i - 2,
  width: 1 + (i % 3),
  fov: 60 + i * 2,
  fps: 120 + 60 * i,
  key: ["f", "v", "c", "x", "z"][i],
  action: "+lookatweapon",
  color: i,
}));
type Config = (typeof presets)[number];
function Editor({ plan }: { plan: number }) {
  const [c, set] = useState(presets[0]),
    [history, save] = useState<Config[]>([]),
    [compare, pick] = useState([0, 1]);
  const configLimit = configLimits[plan] ?? configLimits[0];
  const cross = [
    "cl_crosshairstyle 4",
    "cl_crosshairsize " + c.size,
    "cl_crosshairgap " + c.gap,
    "cl_crosshairthickness " + c.width,
    "cl_crosshaircolor " + c.color,
  ].join("\n");
  const cfg =
    cross +
    "\nviewmodel_fov " +
    c.fov +
    "\nfps_max " +
    c.fps +
    '\nbind "' +
    c.key +
    '" "' +
    c.action +
    '"';
  return (
    <>
      <article>
        <small>Учебные профили · выбрать для применения</small>
        <div className="wrap">
          {presets.map((p) => (
            <button
              key={p.name}
              className={c.name === p.name ? "on" : ""}
              onClick={() => set(p)}
            >
              {p.name}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 300 120" className="grid" aria-label="Прицел">
          {[0, 90, 180, 270].map((a) => (
            <path
              key={a}
              transform={"rotate(" + a + " 150 60)"}
              d={"M" + (156 + 2 * c.gap) + " 60h" + c.size * 4}
              stroke={["red", "lime", "yellow", "blue", "cyan"][c.color]}
              strokeWidth={c.width * 2}
            />
          ))}
        </svg>
        {(
          [
            ["size", "Длина", 1, 10],
            ["width", "Толщина", 1, 4],
            ["gap", "Зазор", -2, 5],
            ["color", "Цвет", 0, 4],
            ["fov", "ViewModel FOV", 54, 68],
            ["fps", "Графика · лимит FPS", 60, 500],
          ] as const
        ).map(([k, label, min, max]) => (
          <label key={k}>
            {label} · {c[k]}
            <input
              type="range"
              min={min}
              max={max}
              value={c[k]}
              onChange={(e) => set({ ...c, [k]: +e.target.value })}
            />
          </label>
        ))}
        <div className="row">
          Бинд
          <select
            value={c.key}
            onChange={(e) => set({ ...c, key: e.target.value })}
          >
            {"fvcxz".split("").map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            value={c.action}
            onChange={(e) => set({ ...c, action: e.target.value })}
          >
            <option value="+lookatweapon">Осмотр</option>
            <option value="+jump">Прыжок</option>
            <option value="+voicerecord">Микрофон</option>
          </select>
        </div>
        <pre>{cfg}</pre>
        <label>
          Импорт прицела из CFG этого демо
          <input
            type="file"
            accept=".cfg,.txt"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              if (file.size > 8192) return window.alert("Файл больше 8 КБ");
              const lines = (await file.text()).trim().split(/\r?\n/);
              const values = ["size", "gap", "thickness", "color"].map(
                (key) => {
                  const prefix = "cl_crosshair" + key + " ";
                  const raw = lines
                    .find((line) => line.startsWith(prefix))
                    ?.slice(prefix.length);
                  return raw?.trim() ? Number(raw) : NaN;
                },
              );
              if (
                !values.every(
                  (v, i) =>
                    Number.isInteger(v) &&
                    v >= [1, -2, 1, 0][i] &&
                    v <= [10, 5, 4, 4][i],
                )
              )
                return window.alert("Проверьте формат CFG");
              const [size, gap, width, color] = values;
              set({ ...c, size, gap, width, color });
            }}
          />
        </label>
        <div className="wrap">
          <button
            className="on"
            disabled={history.length >= configLimit}
            onClick={() => {
              if (history.length < configLimit) save([c, ...history]);
            }}
          >
            Сохранить
          </button>
          <button onClick={() => download("hub.cfg", cfg)}>Скачать CFG</button>
          <button onClick={() => download("crosshair.cfg", cross)}>
            Прицел ↓
          </button>
        </div>
        <small aria-live="polite">
          Сохранено {history.length} · лимит тарифа {plans[plan]}: {configLimit}
        </small>
        {history.length >= configLimit && (
          <small role="status">
            Лимит тарифа достигнут. Уже сохранённые конфиги остаются доступны.
          </small>
        )}
        {history.map((x, i) => (
          <button key={i} onClick={() => set(x)}>
            Конфиг {history.length - i} · {x.name} ↺
          </button>
        ))}
      </article>
      <article>
        <h2>Сравнить игроков</h2>
        <div className="wrap">
          {presets.map((p, i) => (
            <button
              key={i}
              className={compare.includes(i) ? "on" : ""}
              onClick={() => pick(toggle(compare, i))}
            >
              {p.name}
            </button>
          ))}
        </div>
        {compare.map((i) => (
          <p key={i}>
            {presets[i].name} · длина {presets[i].size} · FOV {presets[i].fov} ·{" "}
            {presets[i].fps} FPS
          </p>
        ))}
      </article>
    </>
  );
}
function Demo() {
  const [page, select] = useState(0),
    [day, next] = useState(0),
    [days, period] = useState(7),
    [id, focusItem] = useState(0),
    [watch, track] = useState([0, 1]),
    [compare, pick] = useState([1]);
  const [q, search] = useState(""),
    [sort, order] = useState(0),
    [only, filter] = useState(false);
  const [bags, save] = useState([
      [1, 2, 0, 0, 1, 0],
      [0, 0, 2, 1, 0, 0],
    ]),
    [bag, choose] = useState(0),
    [costs, buy] = useState([700, 380, 190, 1100, 520, 290]),
    [fee, rate] = useState(13);
  const [time, schedule] = useState("09:00"),
    [zone, tz] = useState("UTC+5"),
    [freq, repeat] = useState("Ежедневно"),
    [target, limit] = useState(850),
    [jump, threshold] = useState(4),
    [below, direction] = useState(false);
  const [rules, alert] = useState<
    { id: number; target: number; below: boolean }[]
  >([]);
  const [plan, activate] = useState(0),
    [expires, extend] = useState(0),
    [auto, renew] = useState(false),
    [promo, code] = useState(""),
    [log, record] = useState<string[]>([]),
    [offer, cart] = useState(0);
  const [loot, keep] = useState<string[]>([]),
    [xp, score] = useState(0);
  const prices = base.map((b, i) =>
    Array.from({ length: days + 1 }, (_, k) => {
      const t = k + day - days;
      return Math.round(
        b *
          (1 +
            0.09 * Math.sin(t * 0.49 + i * 2) +
            0.035 * Math.sin(t * 1.8 + i) +
            0.06 * Math.cos(t * 0.13 + i)),
      );
    }),
  );
  const now = prices.map((a) => a[days]),
    change = prices.map((a, i) => 100 * (now[i] / a[days - 1] - 1)),
    volume = base.map((_, i) => Math.round(140 + 120 * Math.sin(day + i * 5)));
  const counts = bags[bag],
    value = prices[0].map((_, k) =>
      sum(prices.map((a, i) => a[k] * counts[i])),
    ),
    total = value[days],
    paid = sum(costs.map((v, i) => v * counts[i])),
    net = total * (1 - fee / 100);
  const shown = [id, ...compare.filter((i) => i !== id)];
  const list = names
    .map((_, i) => i)
    .filter(
      (i) =>
        names[i].toLowerCase().includes(q.toLowerCase()) &&
        (!only || watch.includes(i)),
    )
    .sort(
      (a, b) =>
        [
          change[b] - change[a],
          change[a] - change[b],
          volume[b] - volume[a],
          now[a] - now[b],
        ][sort],
    );
  const hits = rules.filter((r) =>
    r.below ? now[r.id] <= r.target : now[r.id] >= r.target,
  );
  const go = (i: number) => {
    select(i);
    window.scrollTo(0, 0);
  };
  const step = () => {
    next(day + 1);
    if (plan && day + 1 >= expires) {
      if (auto) {
        extend(expires + 30);
        record(["Продление " + plans[plan], ...log]);
      } else activate(0);
    }
  };
  const periodButtons = (
    <div className="wrap">
      {[7, 30, 90].map((n) => (
        <button
          key={n}
          onClick={() => period(n)}
          className={days === n ? "on" : ""}
        >
          {n} дн.
        </button>
      ))}
    </div>
  );
  const item = (
    <select
      aria-label="Предмет"
      value={id}
      onChange={(e) => focusItem(+e.target.value)}
    >
      {names.map((n, i) => (
        <option key={n} value={i}>
          {n}
        </option>
      ))}
    </select>
  );
  const summary = (
    <article className="hero">
      <small>ПОРТФЕЛЬ {bag + 1} · ОЦЕНКА</small>
      <h1>{money(total)}</h1>
      <b>{money(total - value[days - 1])} за сутки</b>
      <Graph lines={[value]} />
      {periodButtons}
    </article>
  );
  const csv = () =>
    download(
      "portfolio.csv",
      [
        "Предмет;Количество;Покупка;Оценка;Объём",
        ...names.map((n, i) =>
          [n, counts[i], costs[i], now[i], volume[i]].join(";"),
        ),
      ].join("\r\n"),
    );
  return (
    <main>
      <header>
        <strong onClick={() => go(0)}>
          CS <em>HUB</em>
        </strong>
        <button onClick={() => go(6)}>★ {plans[plan]}</button>
        <button className="on" onClick={step}>
          День {day + 1} →
        </button>
      </header>
      <aside>ДЕМО · Учебные данные · Без списаний</aside>
      <h2>{titles[page]}</h2>
      {page === 0 && (
        <>
          {summary}
          <div className="tiles">
            {icons.slice(1).map((Icon, i) => (
              <button key={i} onClick={() => go(i + 1)}>
                <Icon size={22} />
                {titles[i + 1]}
                <small>
                  {
                    [
                      "Графики и цены",
                      "Прицел и CFG",
                      "Прибыль и CSV",
                      "Тепловая карта",
                      "Сигналы · " + hits.length,
                      "Тарифы и Stars",
                      "Магазин услуг",
                      "Бесплатные кейсы",
                    ][i]
                  }
                </small>
              </button>
            ))}
          </div>
          <p>
            Нажмите «День →», чтобы изменить цены и проверить сигналы.
            Перезагрузка сбрасывает демо.
          </p>
        </>
      )}
      <div hidden={page !== 2}>
        <Editor plan={plan} />
      </div>
      {page === 1 && (
        <article className="hero">
          {item}
          <h1>{money(now[id])}</h1>
          <b>
            {pct(change[id])} за сутки · день {day + 1}
          </b>
          <Graph lines={shown.map((i) => prices[i])} ids={shown} />
          {periodButtons}
          <p>Сравнение цен в ₽</p>
          {shown.map((i) => (
            <button
              key={i}
              style={{ color: colors[i] }}
              disabled={i === id}
              onClick={() => pick(toggle(compare, i))}
            >
              {names[i]} {i !== id && "×"}
            </button>
          ))}
          <div className="wrap">
            <button onClick={() => track(toggle(watch, id))}>
              {watch.includes(id) ? "★ Отслеживается" : "☆ Следить"}
            </button>
            <button
              onClick={() => {
                limit(now[id]);
                go(5);
              }}
            >
              Задать сигнал
            </button>
          </div>
        </article>
      )}
      {(page === 1 || page === 4) && (
        <article>
          <input
            placeholder="Поиск предмета"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <div className="wrap">
            <select
              aria-label="Сортировка"
              value={sort}
              onChange={(e) => order(+e.target.value)}
            >
              {["Топ роста", "Топ падения", "По продажам", "Цена ↑"].map(
                (n, i) => (
                  <option key={i} value={i}>
                    {n}
                  </option>
                ),
              )}
            </select>
            <button className={only ? "on" : ""} onClick={() => filter(!only)}>
              ★ Мои
            </button>
          </div>
          {!list.length && <p>Ничего не найдено</p>}
          {page === 4 && (
            <>
              <div className="tiles">
                {list.map((i) => (
                  <button
                    key={i}
                    style={{
                      background: change[i] < 0 ? "#612a41" : "#14564d",
                    }}
                    onClick={() => {
                      focusItem(i);
                      go(1);
                    }}
                  >
                    {names[i]}
                    <strong>{pct(change[i])}</strong>
                  </button>
                ))}
              </div>
              <h2>Продажи за {days} дн.</h2>
              {item}
              <Graph
                lines={[
                  prices[id].map((_, k) =>
                    Math.round(140 + 120 * Math.sin(day - days + k + id * 5)),
                  ),
                ]}
              />
              {periodButtons}
            </>
          )}
          {list.map((i) => (
            <div className="row" key={i}>
              <button
                onClick={() => {
                  focusItem(i);
                  go(1);
                }}
              >
                {names[i]}
                <small>
                  {volume[i]} продаж · ликвидность{" "}
                  {volume[i] > 150
                    ? "высокая"
                    : volume[i] > 70
                      ? "средняя"
                      : "низкая"}
                </small>
              </button>
              <div>
                {money(now[i])}
                <small style={{ color: change[i] < 0 ? "#ff8298" : colors[0] }}>
                  {pct(change[i])}
                </small>
              </div>
              {page === 1 && i !== id && (
                <button
                  aria-label={"Сравнить " + names[i]}
                  onClick={() => pick(toggle(compare, i))}
                >
                  {compare.includes(i) ? "−" : "+"}
                </button>
              )}
            </div>
          ))}
          <a
            href="https://steamcommunity.com/market/search?appid=730"
            target="_blank"
            rel="noreferrer"
          >
            Открыть Steam Market ↗
          </a>
        </article>
      )}
      {page === 3 && (
        <>
          <div className="wrap">
            {bags.map((_, i) => (
              <button
                key={i}
                className={bag === i ? "on" : ""}
                onClick={() => choose(i)}
              >
                № {i + 1}
              </button>
            ))}
            <button
              onClick={() => {
                choose(bags.length);
                save([...bags, base.map(() => 0)]);
              }}
            >
              + Портфель
            </button>
          </div>
          {summary}
          <article>
            <h2>Расчёт при продаже</h2>
            <label>
              Примерная комиссия · {fee}%
              <input
                type="range"
                value={fee}
                min={0}
                max={30}
                onChange={(e) => rate(+e.target.value)}
              />
            </label>
            <p>
              Затраты {money(paid)} · комиссия {money(total - net)}
            </p>
            На руки {money(net)}
            <p>
              <b>
                Прибыль {money(net - paid)}{" "}
                {paid > 0 && pct(100 * (net / paid - 1))}
              </b>
            </p>
            <button className="on" onClick={csv}>
              Скачать CSV
            </button>
          </article>
          <article>
            <small>Предмет · цена покупки за шт. · количество</small>
            {names.map((n, i) => (
              <div className="row" key={i}>
                <div>
                  {n}
                  <small>{money(now[i])}</small>
                </div>
                <input
                  type="number"
                  aria-label={"Покупка " + n}
                  min="0"
                  value={costs[i]}
                  onChange={(e) =>
                    buy(
                      costs.map((v, j) =>
                        j === i ? Math.max(0, +e.target.value) : v,
                      ),
                    )
                  }
                />
                <button
                  disabled={!counts[i]}
                  onClick={() =>
                    save(
                      bags.map((a, j) =>
                        j === bag ? a.map((v, k) => v - Number(k === i)) : a,
                      ),
                    )
                  }
                >
                  −
                </button>
                {counts[i]}
                <button
                  onClick={() =>
                    save(
                      bags.map((a, j) =>
                        j === bag ? a.map((v, k) => v + Number(k === i)) : a,
                      ),
                    )
                  }
                >
                  +
                </button>
              </div>
            ))}
            <p>
              График пересчитан для текущего состава. Цена покупки общая для
              портфелей.
            </p>
            <a
              href="https://steamcommunity.com/my/inventory/"
              target="_blank"
              rel="noreferrer"
            >
              Инвентарь Steam ↗
            </a>
          </article>
        </>
      )}
      {page === 5 && (
        <>
          <article>
            <h2>Расписание · предпросмотр</h2>
            <div className="wrap">
              <input
                type="time"
                value={time}
                onChange={(e) => schedule(e.target.value)}
              />
              <select value={zone} onChange={(e) => tz(e.target.value)}>
                {["UTC", "UTC+3", "UTC+5", "UTC+7"].map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
              <select value={freq} onChange={(e) => repeat(e.target.value)}>
                <option>Ежедневно</option>
                <option>Еженедельно</option>
              </select>
            </div>
            <h2>Сигналы</h2>
            {item}
            <div className="wrap">
              <select
                onChange={(e) => direction(e.target.value === "≤")}
                value={below ? "≤" : "≥"}
              >
                <option>≥</option>
                <option>≤</option>
              </select>
              <input
                aria-label="Цель"
                type="number"
                value={target}
                onChange={(e) => limit(+e.target.value)}
              />{" "}
              ₽
              <button
                className="on"
                disabled={
                  target <= 0 ||
                  rules.some(
                    (r) =>
                      r.id === id && r.target === target && r.below === below,
                  )
                }
                onClick={() => alert([...rules, { id, target, below }])}
              >
                Добавить
              </button>
            </div>
            {rules.map((r, i) => (
              <button
                key={i}
                onClick={() => alert(rules.filter((x) => x !== r))}
              >
                {hits.includes(r) ? "🔔" : "…"} {names[r.id]}{" "}
                {r.below ? "≤" : "≥"} {money(r.target)} ×
              </button>
            ))}
            <label>
              Резкое изменение ±{jump}%
              <input
                type="range"
                min={1}
                max={10}
                value={jump}
                onChange={(e) => threshold(+e.target.value)}
              />
            </label>
          </article>
          <article>
            <small>
              {freq} · {time} {zone} · без отправки
            </small>
            <h2>Сводка · день {day + 1}</h2>Портфель № {bag + 1} ·{" "}
            {money(total)}
            <p>
              Растут {change.filter((v) => v > 0).length} из {names.length} ·{" "}
              {sum(volume)} продаж
            </p>
            {hits.map((r, i) => (
              <p key={i}>
                Цель достигнута · {names[r.id]} · {money(now[r.id])}
              </p>
            ))}
            {watch.map((i) => (
              <div key={i}>
                {Math.abs(change[i]) >= jump && "⚡ "}
                {names[i]} · {pct(change[i])}
                <Graph lines={[prices[i]]} />
              </div>
            ))}
            <button onClick={csv}>CSV портфеля</button>
          </article>
        </>
      )}
      {page === 6 && (
        <>
          <article>
            <small>Все инструменты открыты для показа</small>
            <h2>
              {plans[plan]}{" "}
              {plan > 0 && "· осталось " + (expires - day) + " дн."}
            </h2>
            {plans.map((n, i) => (
              <button
                className="row wide"
                key={i}
                onClick={() => {
                  activate(i);
                  extend(i ? (plan === i ? expires : day) + 30 : day);
                  record([n + " · " + catalog.plans[i], ...log]);
                }}
              >
                {i === plan && i > 0 ? "Продлить " : ""}
                {n}
                <b>{catalog.plans[i]}</b>
              </button>
            ))}
            <button onClick={() => renew(!auto)}>
              Автопродление · {auto ? "вкл" : "выкл"}
            </button>
            <p>Промокод для показа · HUB</p>
            <input
              placeholder="Промокод"
              value={promo}
              onChange={(e) => code(e.target.value)}
            />
            <button
              disabled={promo !== "HUB"}
              onClick={() => {
                activate(1);
                extend(day + 1);
                code("");
                record(["Промо Pro на сутки", ...log]);
              }}
            >
              Применить
            </button>
            <h2>История операций</h2>
            {log.length === 0
              ? "Пока пусто"
              : log.map((v, i) => <p key={i}>{v}</p>)}
            {plan > 0 && (
              <button
                onClick={() => {
                  activate(0);
                  renew(false);
                  record(["Возврат · " + plans[plan], ...log]);
                }}
              >
                Смоделировать возврат
              </button>
            )}
            <p>Поддержка · /paysupport (макет)</p>
          </article>
          <article>
            <h2>Условия · {plans[plan]}</h2>
            {catalog.features.map((row) => (
              <div className="row" key={row[0]}>
                {row[0]}
                <b>{row[plan + 1]}</b>
              </div>
            ))}
          </article>
        </>
      )}
      {page === 7 && (
        <article>
          <small>Фиксированный результат · имитация покупки</small>
          {catalog.offers.map(([n, p], i) => (
            <button
              key={i}
              className={"row wide " + (offer === i ? "on" : "")}
              onClick={() => cart(i)}
            >
              {n}
              <span>{p} ★</span>
            </button>
          ))}
          <button
            className="on"
            onClick={() => {
              record([catalog.offers[offer].join(" · ") + " ★", ...log]);
              go(6);
            }}
          >
            Добавить в историю · {catalog.offers[offer][1]} ★
          </button>
        </article>
      )}
      {page === 8 && (
        <article className="hero">
          <small>Только виртуальные предметы · без вывода</small>
          <h1>{xp} XP</h1>
          <p>
            Уровень {1 + Math.floor(xp / 50)} · ранг{" "}
            {xp >= 100 ? "Золото" : xp >= 50 ? "Серебро" : "Бронза"}
          </p>
          <button
            className="on"
            onClick={() => {
              keep([names[Math.floor(Math.random() * names.length)], ...loot]);
              score(xp + 10);
            }}
          >
            Открыть бесплатный кейс
          </button>
          <p>
            {xp >= 30 ? "✓ Достижение получено" : "Задание · наберите 30 XP"}
          </p>
          <button
            disabled={loot.length < 2}
            onClick={() => {
              keep(["Кристалл ✦", ...loot.slice(2)]);
              score(xp + 15);
            }}
          >
            Апгрейд · 2 → 1
          </button>
          <h2>Коллекция · {loot.length}</h2>
          {loot.map((v, i) => (
            <div key={i} className="row">
              {v}
              <button
                onClick={() =>
                  keep(
                    loot.map((x, j) =>
                      i === j
                        ? names[(names.indexOf(x) + 1) % names.length]
                        : x,
                    ),
                  )
                }
              >
                Обменять
              </button>
            </div>
          ))}
          <h2>Рейтинг демо</h2>
          {[
            { n: "Вы", xp },
            { n: "Iris", xp: 70 },
            { n: "Flux", xp: 20 },
          ]
            .sort((a, b) => b.xp - a.xp)
            .map((x, i) => (
              <p key={x.n}>
                {i + 1}. {x.n} · {x.xp} XP
              </p>
            ))}
        </article>
      )}
      <nav>
        {[0, 1, 2, 3, 6].map((i) => {
          const Icon = icons[i];
          return (
            <button
              key={i}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              <Icon size={20} />
              {i === 6 ? "Профиль" : titles[i]}
            </button>
          );
        })}
      </nav>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
