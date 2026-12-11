const table = new Map();
function row(kana, values) {
  [...kana].forEach((k, i) => table.set(k, values.split(" ")[i].split("/")));
}
row("あいうえお", "a i u e o");
row("かきくけこ", "ka ki ku ke ko");
row("がぎぐげご", "ga gi gu ge go");
row("さしすせそ", "sa shi/si su se so");
row("ざじずぜぞ", "za ji/zi zu ze zo");
row("たちつてと", "ta chi/ti tsu/tu te to");
row("だぢづでど", "da di du de do");
row("なにぬねの", "na ni nu ne no");
row("はひふへほ", "ha hi fu/hu he ho");
row("ばびぶべぼ", "ba bi bu be bo");
row("ぱぴぷぺぽ", "pa pi pu pe po");
row("まみむめも", "ma mi mu me mo");
row("やゆよ", "ya yu yo");
row("らりるれろ", "ra ri ru re ro");
row("わをゔー", "wa wo vu -");
row("ぁぃぅぇぉゃゅょゎ", "xa/la xi/li xu/lu xe/le xo/lo xya/lya xyu/lyu xyo/lyo xwa/lwa");
const combos = Object.entries({
  き: "ky",
  ぎ: "gy",
  し: "sh/sy",
  じ: "j/jy/zy",
  ち: "ch/ty/cy",
  に: "ny",
  ひ: "hy",
  び: "by",
  ぴ: "py",
  み: "my",
  り: "ry",
  ぢ: "dy",
});
for (const [k, prefix] of combos)
  [..."ゃゅょ"].forEach((v, i) =>
    table.set(
      k + v,
      prefix.split("/").map((p) => p + "auo"[i]),
    ),
  );
for (const [k, v] of Object.entries({
  ふぁ: "fa",
  ふぃ: "fi",
  ふぇ: "fe",
  ふぉ: "fo",
  てぃ: "thi",
  でぃ: "dhi",
  しぇ: "she",
  ちぇ: "che",
  じぇ: "je",
}))
  table.set(k, [v]);

// Each edge consumes kana and emits a spelling. Keep every viable partial edge.
export function graph(reading, english = false) {
  const edges = Array.from({ length: reading.length + 1 }, () => []);
  for (let i = reading.length - 1; i >= 0; i--) {
    const k = reading[i],
      next = reading[i + 1];
    const add = (word, to = i + 1) => edges[i].push({ word, to });
    if (english || /^[ -~]$/.test(k)) {
      add(k);
      continue;
    }
    if (k === "ん") {
      if (next && !"あいうえおやゆよん".includes(next)) add("n");
      add("nn");
      add("n'");
      continue;
    }
    if (k === "っ") {
      for (const { word, to } of edges[i + 1])
        if (/^[bcdfghjklmpqrstvwxyz]/.test(word)) {
          add(word[0] + word, to);
          if (word.startsWith("ch")) add("t" + word, to);
        }
      for (const s of ["xtu", "ltu", "xtsu", "ltsu"]) add(s);
      continue;
    }
    for (const s of table.get(k + (next || " ")) || []) add(s, i + 2);
    if (!table.has(k)) throw Error("未対応の文字 " + k);
    for (const s of table.get(k)) add(s);
  }
  return edges;
}
export class Matcher {
  constructor(text, english = false) {
    this.edges = graph(text, english);
    this.states = this.edges[0];
    this.typed = "";
    this.done = false;
  }
  get hint() {
    let s = this.states[0],
      out = "";
    while (s) {
      out += s.word;
      s = this.edges[s.to][0];
    }
    return out;
  }
  key(k) {
    if (this.done || k.length !== 1) return false;
    const next = new Map();
    for (const s of this.states) {
      if (s.word[0] !== k) continue;
      if (s.word.length === 1 && s.to === this.edges.length - 1) {
        this.done = true;
        break;
      }
      const tails = s.word.length === 1 ? this.edges[s.to] : [{ word: s.word.slice(1), to: s.to }];
      for (const t of tails) next.set(t.to + " " + t.word, t);
    }
    if (!this.done && !next.size) return false;
    this.states = [...next.values()];
    this.typed += k;
    return true;
  }
}
export class Clock {
  constructor(limit = Infinity) {
    this.limit = limit;
    this.used = 0;
    this.start = null;
  }
  resume(t) {
    if (this.start === null) this.start = t;
  }
  elapsed(t) {
    return Math.min(
      this.limit,
      this.used + (this.start === null ? 0 : Math.max(0, t - this.start)),
    );
  }
  pause(t) {
    this.used = this.elapsed(t);
    this.start = null;
  }
  expired(t) {
    return this.elapsed(t) >= this.limit;
  }
}
export class Score {
  good = 0;
  bad = 0;
  combo = 0;
  peak = 0;
  points = 0;
  miss = {};
  times = [];
  last = null;
  hit(ok, key, t) {
    if (ok) {
      this.good++;
      this.combo++;
      this.peak = Math.max(this.peak, this.combo);
      this.points += 10 * this.multiplier;
      if (this.last !== null) this.times.push(t - this.last);
      this.last = t;
    } else {
      this.bad++;
      this.combo = 0;
      this.miss[key] = (this.miss[key] || 0) + 1;
    }
  }
  get multiplier() {
    return Math.min(5, 1 + Math.floor(this.combo / 10));
  }
  stats(ms) {
    const avg = this.times.reduce((a, b) => a + b, 0) / this.times.length;
    const variance = this.times.reduce((a, b) => a + (b - avg) ** 2, 0) / this.times.length;
    const cpm = ms ? Math.round((this.good * 60000) / ms) : 0;
    return {
      good: this.good,
      bad: this.bad,
      peak: this.peak,
      points: this.points,
      miss: this.miss,
      cpm,
      wpm: Math.round(cpm / 5),
      accuracy:
        this.good + this.bad ? Math.round((1000 * this.good) / (this.good + this.bad)) / 10 : 0,
      consistency:
        this.times.length > 1 && avg ? Math.round(100 / (1 + Math.sqrt(variance) / avg)) : null,
    };
  }
}
export function seed(value) {
  let h = 2166136261;
  for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 4294967296;
  };
}
export function shuffle(items, r = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function weekStart(date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return day(d);
}
export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
