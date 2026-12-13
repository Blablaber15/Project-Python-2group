import React, { useState } from "react";
import catalog from "./dist/catalog.json";

// Ordinary variants, first price in each exterior row, in the displayed currency.
const observed = "2026-12-13";
const models = [
  {
    title: "AK-47 | Азимов",
    slug: "AK-47 | Asiimov",
    currency: "EUR",
    prices: [4073, 4088, 3797],
  },
  {
    title: "AWP | Азимов",
    slug: "AWP | Asiimov",
    currency: "EUR",
    prices: [10221, 8869, 6488],
  },
  {
    title: "★ Нож-бабочка | Чёрный глянец",
    slug: "★ Butterfly Knife | Black Laminate",
    currency: "AUD",
    prices: [96062, 88690, 85299],
  },
];
const items = ["Field-Tested", "Well-Worn", "Battle-Scarred"].flatMap(
  (wear, w) =>
    models.map((model) => ({
      ...model,
      wear: ["После полевых испытаний", "Поношенное", "Закалённое в боях"][w],
      cents: model.prices[w],
      url:
        "https://steamcommunity.com/market/listings/730/" +
        encodeURIComponent(model.slug + " (" + wear + ")"),
    })),
);
export const ranges = ["Неделя", "Месяц", "Год", "Всё время"];
const dateLabel = (s: string) => s.split("-").reverse().join(".");
const today = () => new Date().toISOString().slice(0, 10);
function start(end: string, r: number, first: string) {
  if (r === 3) return first;
  const d = new Date(end);
  if (!r) d.setUTCDate(d.getUTCDate() - 7);
  else {
    const day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (r === 1 ? 1 : 12));
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
    d.setUTCDate(Math.min(day, last.getUTCDate()));
  }
  return d.toISOString().slice(0, 10);
}
type Notes = Record<string, number>;
const key = "cs-hub.steam-notes.v1";
function readNotes(): Notes {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    return Object.fromEntries(
      Object.entries(data).filter(
        ([k, v]) =>
          /^\d:\d{4}-\d{2}-\d{2}$/.test(k) &&
          typeof v === "number" &&
          Number.isSafeInteger(v) &&
          v > 0,
      ),
    ) as Notes;
  } catch {
    return {};
  }
}
export default function SteamWatch({
  plan,
  label,
}: {
  plan: number;
  label: string;
}) {
  const [notes, setNotes] = useState(readNotes),
    [range, setRange] = useState(0),
    [index, select] = useState(0);
  const listKey = "cs-hub.steam-lists.v1";
  const [lists, setLists] = useState<number[][]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(listKey) || "null");
      if (
        Array.isArray(stored) &&
        catalog.watchLimits.every((limit, i) => {
          const ids = stored[i];
          return (
            Array.isArray(ids) &&
            ids.length <= limit &&
            new Set(ids).size === ids.length &&
            ids.every((id) => Number.isInteger(id) && items[id])
          );
        })
      )
        return stored;
    } catch {
      /* Private browsing can disable storage. */
    }
    return catalog.watchLimits.map((limit) =>
      items.slice(0, limit).map((_, i) => i),
    );
  });
  function update(next: number[][]) {
    setLists(next);
    try {
      localStorage.setItem(listKey, JSON.stringify(next));
    } catch {
      warn("Список сохранён только до перезагрузки.");
    }
  }
  const [date, setDate] = useState(today),
    [amount, setAmount] = useState(""),
    [error, warn] = useState("");
  const list = lists[plan],
    limit = catalog.watchLimits[plan],
    item = items[index];
  const price = (i: number, cents: number) =>
    (cents / 100).toLocaleString("ru-RU", {
      style: "currency",
      currency: items[i].currency,
      currencyDisplay: "code",
    });
  const end = today() > observed ? today() : observed;
  const data = items.map((it, i) =>
    [
      { date: observed, cents: it.cents, manual: false },
      ...Object.entries(notes)
        .filter(([k]) => k.startsWith(i + ":"))
        .map(([k, cents]) => ({ date: k.slice(2), cents, manual: true })),
    ].sort((a, b) => a.date.localeCompare(b.date)),
  );
  const from = start(end, range, data[index][0].date);
  const points = data[index].filter((p) => p.date >= from && p.date <= end);
  const latest = data[index].at(-1)!;
  const values = points.map((p) => p.cents),
    min = Math.min(...values),
    max = Math.max(...values);
  const x = (s: string) =>
    Date.parse(end) === Date.parse(from)
      ? 155
      : 12 +
        (286 * (Date.parse(s) - Date.parse(from))) /
          (Date.parse(end) - Date.parse(from));
  const y = (n: number) =>
    max === min ? 52 : 92 - (80 * (n - min)) / (max - min);
  function save(next: Notes) {
    setNotes(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      warn("");
    } catch {
      warn("Хранилище недоступно. Изменения останутся до перезагрузки.");
    }
  }
  return (
    <article className="hero steam">
      <small>
        STEAM COMMUNITY MARKET · {label} · {list.length} из {limit}
      </small>
      <h2>Отслеживание</h2>
      {list.map((i) => {
        const last = data[i].at(-1)!;
        return (
          <button
            key={i}
            aria-pressed={i === index}
            className="row wide"
            onClick={() => {
              select(i);
              setAmount("");
            }}
          >
            <span>
              {items[i].title}
              <small>
                {items[i].wear} · {last.manual ? "Вручную" : "Steam"} ·{" "}
                {dateLabel(last.date)}
              </small>
            </span>
            <b>{price(i, last.cents)}</b>
          </button>
        );
      })}
      <select
        aria-label="Скин Steam"
        value={index}
        onChange={(e) => {
          select(+e.target.value);
          setAmount("");
        }}
      >
        {items.map((it, i) => (
          <option value={i} key={i}>
            {it.title} · {it.wear}
          </option>
        ))}
      </select>
      <div className="wrap">
        <button
          disabled={!list.includes(index) && list.length >= limit}
          onClick={() =>
            update(
              lists.map((v, i) =>
                i !== plan
                  ? v
                  : v.includes(index)
                    ? v.filter((n) => n !== index)
                    : [...v, index],
              ),
            )
          }
        >
          {list.includes(index)
            ? "Убрать из отслеживания"
            : list.length >= limit
              ? "Нет свободных мест"
              : "Следить"}
        </button>
        <a href={item.url} target="_blank" rel="noreferrer">
          Сверить в Steam ↗
        </a>
      </div>
      <h2>{item.title}</h2>
      <small>{item.wear} · без StatTrak™</small>
      <h1>{price(index, latest.cents)}</h1>
      {latest.manual && <small>Вручную · {dateLabel(latest.date)}</small>}
      <small>
        Цена предложения Steam · {price(index, item.cents)} ·{" "}
        {dateLabel(observed)} · без автообновления
      </small>
      <div className="wrap">
        {ranges.map((r, i) => (
          <button
            key={r}
            className={range === i ? "on" : ""}
            onClick={() => setRange(i)}
          >
            {r}
          </button>
        ))}
      </div>
      <small>
        {dateLabel(from)} — {dateLabel(end)} · {item.currency}
      </small>
      {points.length > 1 && points[0].date !== points.at(-1)!.date && (
        <b>
          Изменение за период ·{" "}
          {((points.at(-1)!.cents / points[0].cents - 1) * 100).toFixed(2)}%
        </b>
      )}
      {points.length > 0 && (
        <svg viewBox="0 0 310 105" role="img" aria-label="История наблюдений">
          {[12, 52, 92].map((v) => (
            <path
              key={v}
              d={"M10 " + v + "h290"}
              stroke="#44505c"
              strokeDasharray="3 5"
            />
          ))}
          <polyline
            fill="none"
            stroke="#56ebba"
            points={points.map((p) => x(p.date) + "," + y(p.cents)).join(" ")}
          />
          {points.map((p) => (
            <circle
              key={p.date + String(p.manual)}
              cx={x(p.date)}
              cy={y(p.cents)}
              r="4"
              fill={p.manual ? "#fdb65d" : "#56ebba"}
            >
              <title>
                {dateLabel(p.date)} · {price(index, p.cents)}
              </title>
            </circle>
          ))}
        </svg>
      )}
      {new Set(points.map((p) => p.date)).size < 2 && (
        <p>
          {points.length
            ? "Для динамики нужны наблюдения за разные даты."
            : "За период нет наблюдений."}
        </p>
      )}
      {points
        .slice()
        .reverse()
        .map((p) => (
          <div key={p.date + String(p.manual)} className="row">
            {dateLabel(p.date)} · {p.manual ? "Ввод" : "Steam"}
            <b>{price(index, p.cents)}</b>
            {p.manual && (
              <button
                onClick={() => {
                  const next = { ...notes };
                  delete next[index + ":" + p.date];
                  save(next);
                }}
              >
                Удалить
              </button>
            )}
          </div>
        ))}
      <details>
        <summary>Записать цену из Steam вручную</summary>
        <form
          className="wrap"
          onSubmit={(e) => {
            e.preventDefault();
            const cents = Math.round(Number(amount) * 100);
            if (!Number.isSafeInteger(cents) || cents <= 0) return;
            save({ ...notes, [index + ":" + date]: cents });
            setAmount("");
          }}
        >
          <input
            aria-label="Дата цены"
            type="date"
            min="2013-01-01"
            max={end}
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <input
            aria-label="Цена Steam"
            type="number"
            required
            min=".01"
            step=".01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          {item.currency}
          <button>
            {notes[index + ":" + date] ? "Обновить запись" : "Записать"}
          </button>
        </form>
        <small>
          По одной ручной записи в день на этом устройстве. Снимок Steam
          сохранится отдельно.
        </small>
      </details>
      {error && <p>{error}</p>}
    </article>
  );
}
