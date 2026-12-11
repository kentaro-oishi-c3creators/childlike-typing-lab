import { validatePack } from "./pack.js";
import { cosmos, themes, modes } from "../content.js";
export const KEY = "childlike-lab.v1",
  LIMIT = 1024 * 1024;
export const levels = ["practice", "standard", "expert"];
const defaults = {
  nickname: "",
  accent: "#def581",
  mute: false,
  calm: false,
  contrast: false,
  hint: true,
  count: true,
  sfx: 0.45,
  music: 0.18,
  walked: false,
  guest: false,
};
export function blank() {
  return {
    version: 1,
    settings: { ...defaults },
    sessions: [],
    bests: {},
    cards: [],
    flowers: [],
    mastery: [0, 0, 0, 0],
    legacy: {},
    badges: [],
    ghosts: {},
  };
}
const num = (x, max = 1e12) => Number.isFinite(x) && x >= 0 && x <= max;
const int = (x, max) => Number.isInteger(x) && num(x, max);
const record = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const own = (obj, key) => typeof key === "string" && Object.hasOwn(obj, key);
const check = (b) => {
  if (!b) throw Error("セーブ形式または値が不正です");
};
export function decode(raw) {
  check(typeof raw === "string" && new Blob([raw]).size <= LIMIT);
  const s = JSON.parse(raw);
  check(record(s) && s.version === 1 && record(s.settings));
  const t = s.settings;
  t.accent ??= "#def581";
  check(/^#[0-9a-f]{6}$/i.test(t.accent));
  if (t.guest === undefined) t.guest = false;
  check(typeof t.nickname === "string" && t.nickname.length <= 24);
  for (const [k, v] of Object.entries(defaults))
    if (typeof v === "boolean") check(typeof t[k] === "boolean");
  check(num(t.sfx, 1) && num(t.music, 1));
  check(
    Array.isArray(s.cards) &&
      s.cards.length <= 32 &&
      s.cards.every((id) => cosmos.some((c) => c.id === id)),
  );
  check(Array.isArray(s.mastery) && s.mastery.length === 4 && s.mastery.every((n) => int(n)));
  check(
    Array.isArray(s.flowers) &&
      s.flowers.length <= 480 &&
      s.flowers.every(
        (f) => record(f) && int(f.kind, 7) && int(f.style, 9999) && own(themes, f.theme),
      ),
  );
  check(
    Array.isArray(s.badges) &&
      s.badges.every((x) => ["first", "accurate", "fluent", "orbit", "botany"].includes(x)),
  );
  check(record(s.legacy) && Object.entries(s.legacy).every(([k, v]) => own(modes, k) && num(v)));
  check(
    record(s.bests) &&
      Object.entries(s.bests).every(
        ([k, v]) =>
          /^(cosmos|garden|dash)-(practice|standard|expert)-(0|1|2|3|30|60|120)$/.test(k) && num(v),
      ),
  );
  check(Array.isArray(s.sessions) && s.sessions.length <= 250);
  for (const r of s.sessions) {
    check(
      record(r) &&
        own(modes, r.mode) &&
        levels.includes(r.level) &&
        num(r.at, 864e13) &&
        num(r.ms) &&
        int(r.count) &&
        [0, 1, 2, 3, 30, 60, 120].includes(r.variant),
    );
    for (const k of ["good", "bad", "peak", "points", "cpm", "wpm"]) check(int(r[k]));
    check(num(r.accuracy, 100) && (r.consistency === null || num(r.consistency, 100)));
    check(record(r.miss) && Object.entries(r.miss).every(([k, v]) => /^[ -~]$/.test(k) && int(v)));
    if (r.week !== undefined) check(r.week === "" || /^\d{4}-\d{2}-\d{2}$/.test(r.week));
    check(r.daily === "" || /^\d{4}-\d{2}-\d{2}$/.test(r.daily));
  }
  s.ghosts ??= {};
  check(
    record(s.ghosts) &&
      Object.entries(s.ghosts).every(
        ([k, v]) =>
          /^(practice|standard|expert)-(30|60|120)$/.test(k) &&
          Array.isArray(v) &&
          v.length <= 3000 &&
          v.every((t, i) => int(t, Number(k.split("-")[1]) * 1000) && (!i || t >= v[i - 1])),
      ),
  );
  if (s.letters !== undefined)
    check(
      Array.isArray(s.letters) &&
        s.letters.length <= 9 &&
        s.letters.every((i) => int(i, 8)) &&
        new Set(s.letters).size === s.letters.length,
    );
  if (s.pack != null) s.pack = validatePack(s.pack);
  return s;
}
export function load(storage) {
  const s = blank();
  try {
    const raw = storage.getItem(KEY);
    if (raw !== null) return decode(raw);
    for (const mode of Object.keys(modes)) {
      const v = storage.getItem("childlike-" + mode);
      if (v !== null && v.trim() && num(Number(v))) s.legacy[mode] = Number(v);
    }
  } catch {}
  return s;
}
export function erase(storage) {
  storage.removeItem(KEY);
  for (const m of Object.keys(modes)) storage.removeItem("childlike-" + m);
  return blank();
}
export function fileSave(data, name) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function finishRecord(s, r, cards, flowers) {
  s.sessions = [r, ...s.sessions].slice(0, 250);
  s.cards = [...new Set([...s.cards, ...cards])];
  s.flowers = [...s.flowers, ...flowers].slice(-480);
  if (r.mode === "cosmos") s.mastery[r.variant]++;
  const k = [r.mode, r.level, r.variant].join("-"),
    v = r.mode === "dash" ? r.points : r.ms;
  const isBest = !(k in s.bests) || (r.mode === "dash" ? v > s.bests[k] : v < s.bests[k]);
  if (isBest) s.bests[k] = v;
  const badges = ["first"];
  if (r.good && r.accuracy >= 95) badges.push("accurate");
  if (r.peak >= 30) badges.push("fluent");
  if (s.mastery.every(Boolean)) badges.push("orbit");
  if (new Set(s.flowers.map((f) => f.kind)).size === 8) badges.push("botany");
  const fresh = badges.filter((x) => !s.badges.includes(x));
  s.badges.push(...fresh);
  return { isBest, fresh };
}
