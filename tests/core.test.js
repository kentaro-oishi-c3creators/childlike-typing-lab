import test from "node:test";
import assert from "node:assert/strict";
import { Matcher, Score, Clock, seed, shuffle, day } from "../src/core/typing.js";
import { load, decode, erase, blank, finishRecord, KEY, LIMIT } from "../src/core/save.js";
import { deck } from "../src/game.js";
import { cosmos, garden, dash } from "../src/content.js";
const accepts = (q, keys) => {
  const m = new Matcher(q);
  return [...keys].every((k) => m.key(k)) && m.done;
};
const cases = {
  し: ["si", "shi"],
  ち: ["ti", "chi"],
  つ: ["tu", "tsu"],
  ふ: ["hu", "fu"],
  しゃ: ["sha", "sya", "shixya"],
  じゃ: ["ja", "zya", "jya"],
  ぁ: ["xa", "la"],
  きゅ: ["kyu", "kilyu"],
  がっこう: ["gakkou", "gaxtukou"],
  まっちゃ: ["maccha", "matcha", "mattya"],
  ほん: ["honn", "hon'"],
  こんや: ["konnya", "kon'ya"],
  こんにちは: ["konnichiha", "konnnitiha"],
  ほんと: ["honto", "honnto"],
};
for (const [kana, paths] of Object.entries(cases))
  test(kana, () => {
    for (const path of paths) assert.ok(accepts(kana, path), path);
  });
test("invalid and ambiguous input does not advance", () => {
  assert.equal(accepts("こんや", "konya"), false);
  const m = new Matcher("し");
  assert.equal(m.key("shi"), false);
  assert.equal(m.key("x"), false);
  assert.equal(m.hint, "shi");
  assert.ok(m.key("s"));
  assert.ok(m.key("i"));
  assert.equal(m.key("x"), false);
});
test("complete curated decks using canonical display", () => {
  for (const [items, english, min] of [
    [cosmos, false, 30],
    [garden, false, 30],
    [dash, true, 100],
  ]) {
    assert.ok(items.length >= min);
    assert.equal(new Set(items.map((q) => q.text)).size, items.length);
    for (const q of items) {
      const m = new Matcher(q.reading, english);
      for (const k of m.hint) assert.ok(m.key(k));
      assert.ok(m.done);
    }
  }
});
test("monotonic clock stops at limit, pause idempotent", () => {
  const c = new Clock(100);
  c.resume(5);
  c.pause(30);
  c.pause(50);
  assert.equal(c.elapsed(500), 25);
  c.resume(1000);
  assert.equal(c.expired(1074), false);
  assert.equal(c.expired(1075), true);
  assert.equal(c.elapsed(1500), 100);
});
test("scoring units, multiplier, empty and timing stability", () => {
  const s = new Score();
  assert.equal(s.stats(0).consistency, null);
  for (let i = 0; i < 10; i++) s.hit(true, "a", i * 10);
  s.hit(false, "q", 100);
  assert.equal(s.stats(1000).accuracy, 90.9);
  assert.equal(s.stats(1000).cpm, 600);
  assert.equal(s.stats(1000).wpm, 120);
  assert.equal(s.stats(1000).consistency, 100);
  assert.equal(s.points, 110);
  assert.equal(s.peak, 10);
  assert.equal(s.miss.q, 1);
  assert.equal(s.combo, 0);
});
test("daily seed is local and deals without repeats", () => {
  assert.equal(day(new Date(2026, 0, 2, 23)), "2026-01-02");
  const cfg = { level: "standard", world: 0 };
  assert.deepEqual(deck("cosmos", cfg, seed("today")), deck("cosmos", cfg, seed("today")));
  assert.equal(new Set(shuffle(garden, seed("a"))).size, garden.length);
});
test("versioned records, legacy migration, reset, malformed data", () => {
  const map = new Map([["childlike-dash", "7"]]),
    store = { getItem: (k) => map.get(k) ?? null, removeItem: (k) => map.delete(k) };
  const s = load(store);
  assert.equal(s.legacy.dash, 7);
  assert.deepEqual(decode(JSON.stringify(s)), s);
  const r = {
    ...new Score().stats(10),
    mode: "cosmos",
    level: "standard",
    ms: 10,
    variant: 0,
    count: 6,
    at: 1,
    daily: "",
  };
  finishRecord(s, r, ["c0"], []);
  assert.equal(decode(JSON.stringify(s)).mastery[0], 1);
  map.set(KEY, "{");
  assert.deepEqual(load(store), blank());
  assert.deepEqual(erase(store), blank());
  assert.equal(map.size, 0);
  for (const bad of [
    "{}",
    "x".repeat(LIMIT + 1),
    JSON.stringify({ ...s, flowers: [{ kind: 88 }] }),
    JSON.stringify({ ...s, sessions: [{ ...r, miss: { html: 3 } }] }),
  ])
    assert.throws(() => decode(bad));
});

import { validatePack, MAX_PACK } from "../src/core/pack.js";
import { weekStart } from "../src/core/typing.js";
test("calendar Mondays and year rollover", () => {
  assert.equal(weekStart(new Date(2027, 0, 1, 23)), "2026-12-28");
  assert.equal(weekStart(new Date(2027, 0, 4)), "2027-01-04");
});
test("custom packs accept literal markup as text and reject incompatible readings", () => {
  const q = { type: "literal", reading: "open <door>!", text: "<b>door</b>" };
  const p = { version: 1, title: "test", prompts: [q] };
  assert.deepEqual(validatePack(p), p);
  for (const patch of [
    { type: "kana" },
    { text: "" },
    { reading: "x".repeat(101) },
    { reading: "one\ntwo" },
    { reading: "a | b" },
  ])
    assert.throws(() => validatePack({ ...p, prompts: [{ ...q, ...patch }] }));
  assert.throws(() => validatePack({ ...p, prompts: [q, q] }));
  assert.ok(MAX_PACK < LIMIT);
});
test("reject corrupted ghost timing and discovery IDs", () => {
  for (const change of [
    { ghosts: { "expert-30": [2, 1] } },
    { ghosts: { "expert-30": [30001] } },
    { letters: [9] },
    { cards: ["c99"] },
  ])
    assert.throws(() => decode(JSON.stringify({ ...blank(), ...change })));
});
test("record retention, best comparisons and enduring mastery", () => {
  const s = blank();
  const r = {
    ...new Score().stats(10),
    at: 1,
    ms: 1000,
    mode: "cosmos",
    variant: 0,
    level: "standard",
    count: 6,
    daily: "",
  };
  for (let i = 0; i < 252; i++) finishRecord(s, { ...r, ms: 1000 + i }, ["c0"], []);
  assert.equal(s.sessions.length, 250);
  assert.equal(s.mastery[0], 252);
  assert.equal(s.bests["cosmos-standard-0"], 1000);
  assert.deepEqual(s.cards, ["c0"]);
  assert.equal(decode(JSON.stringify(s)).sessions.length, 250);
});
