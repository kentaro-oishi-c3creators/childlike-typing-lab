import { $, esc, head, btn, options, link } from "./ui.js";
import { Clock, Matcher, Score, shuffle } from "./core/typing.js";
import { bindTyping } from "./core/input.js";
import { activate, sound } from "./core/audio.js";
const letters = [
  [
    "night",
    "月の封筒",
    "夜",
    "よる",
    "夜空の切手",
    "窓の大きさで空を切り取ってみよう。どんな形の夜が届く？",
  ],
  [
    "night",
    "影の封筒",
    "灯り",
    "あかり",
    "影絵の劇場",
    "机の灯りと手の間を、少しずつ離してみよう。影の輪郭はどう変わる？",
  ],
  [
    "night",
    "光の封筒",
    "星",
    "ほし",
    "星の点つなぎ",
    "離れた点を三つ選んで、まだ名前のない星座を描こう。",
  ],
  [
    "color",
    "絵の具の封筒",
    "色",
    "いろ",
    "ひと色の散歩",
    "部屋から同じ色を三つ探そう。隣に置くと、どれだけ違って見える？",
  ],
  [
    "color",
    "窓辺の封筒",
    "空色",
    "そらいろ",
    "空の色見本",
    "朝と夕方に同じ窓をのぞいて、自分だけの色の名前をつけよう。",
  ],
  [
    "color",
    "葉っぱの封筒",
    "緑",
    "みどり",
    "緑の小さな棚",
    "葉を一枚眺めてみよう。緑一色の中に、いくつ色が隠れている？",
  ],
  [
    "sound",
    "雨の封筒",
    "雨",
    "あめ",
    "雨粒の楽譜",
    "雨が屋根をたたく音を、点と線だけの楽譜にしてみよう。",
  ],
  [
    "sound",
    "木の封筒",
    "木音",
    "きおと",
    "机の打楽器",
    "指先で机の端と真ん中をそっとたたこう。音に名前をつけるとしたら？",
  ],
  [
    "sound",
    "静かな封筒",
    "耳",
    "みみ",
    "一分間の地図",
    "目を閉じて、いちばん遠くから届いた音の方角を指してみよう。",
  ],
];
export const labs = {
  mystery: ["ふしぎ郵便局", "Serendipity", "封を開いて、小さな観察の誘いを受け取ろう。"],
  boss: ["からくり蛾の夜", "Boss Lab", "光の羽が予告する三つの信号を、順番にほどこう。"],
  rhythm: ["リズム灯台", "Rhythm Lab", "四つの灯りに合わせて、短い音のことばを打とう。"],
};
const stages = [
  ["左の羽 / 短い信号", "zip", "glow", "blink"],
  ["右の羽 / 二連の信号", "tick tock", "flip flap", "pulse pulse"],
  ["中心核 / 長い信号", "lantern", "afterglow", "open the sky"],
];
const rhythm = ["tap", "echo", "ring", "tone", "chime", "sing"];
export function extraLab(kind, s, save, signal, onGuard) {
  const [title, en, desc] = labs[kind],
    root = $("#main");
  let topic = "all",
    bpm = 88,
    metro = false,
    timed = false,
    phase = "setup",
    frame,
    clock,
    score,
    targets,
    idx,
    matcher,
    beatIndex,
    offsets,
    pauseFrom;
  const mystery = kind === "mystery",
    boss = kind === "boss",
    isRhythm = kind === "rhythm";
  onGuard(() => ["play", "reveal", "paused"].includes(phase));
  signal.addEventListener("abort", () => cancelAnimationFrame(frame), { once: true });
  function setup() {
    phase = "setup";
    cancelAnimationFrame(frame);
    const received = s.letters || [];
    root.innerHTML =
      head(en.toUpperCase(), title, desc) +
      `<section class="box lab ${kind}"><div class="labvisual" aria-hidden="true">${symbol()}</div><div class="controls">${mystery ? '<label>好奇心の宛先<select id="topic">' + options({ all: "すべて", night: "夜空", color: "色", sound: "音" }, topic) + "</select></label>" : boss ? '<label>遭遇モード<select id="bossMode">' + options({ practice: "練習 · 時間自由", timed: "挑戦 · 45秒" }, timed ? "timed" : "practice") + "</select></label>" : '<label>テンポ<select id="tempo">' + options({ 60: "60 BPM", 88: "88 BPM", 120: "120 BPM", 150: "150 BPM" }, bpm) + '</select></label><label><input id="metro" type="checkbox" ' + (metro ? "checked" : "") + "> メトロノーム</label>"}</div>${btn("labStart", mystery ? "手紙をシャッフル →" : boss ? "遭遇する →" : "灯台を点す →", "primary")}</section>` +
      (mystery
        ? '<section class="box"><h2>届いた手紙　' +
          received.length +
          " / " +
          letters.length +
          "</h2>" +
          received
            .map(
              (i) =>
                "<details><summary>" +
                letters[i][4] +
                "</summary><p>" +
                letters[i][5] +
                "</p></details>",
            )
            .join("") +
          "</section>"
        : "") +
      link("home", "実験室へ", "textlink");
    if (mystery) $("#topic").onchange = (e) => (topic = e.target.value);
    if (boss) $("#bossMode").onchange = (e) => (timed = e.target.value === "timed");
    if (isRhythm) {
      $("#tempo").onchange = (e) => (bpm = +e.target.value);
      $("#metro").onchange = (e) => (metro = e.target.checked);
    }
    $("#labStart").onclick = start;
  }
  function symbol() {
    return mystery ? "✉" : boss ? "◀ ◈ ▶" : "●　○　○　○";
  }
  function start() {
    activate();
    phase = "play";
    idx = 0;
    score = new Score();
    beatIndex = -1;
    offsets = [];
    clock = new Clock(boss && timed ? 45000 : Infinity);
    if (mystery) {
      const ids = letters
        .map((_, i) => i)
        .filter((i) => topic === "all" || letters[i][0] === topic);
      const fresh = ids.filter((i) => !s.letters?.includes(i));
      targets = shuffle(fresh.length ? fresh : ids).slice(0, 1);
    } else targets = boss ? stages.flatMap((a) => a.slice(1)) : rhythm;
    root.innerHTML = `<section class="arena lab ${kind}"><div class="arenahead"><div><small>${en}</small><h1>${title}</h1></div>${btn("labPause", "一時停止")}</div><div class="labvisual" id="signal" aria-hidden="true">${symbol()}</div><div class="hud"><span id="stage"></span><span id="meter"></span></div><div class="typepad"><small id="preview"></small><h2 id="prompt"></h2><div class="roman"><span id="done"></span><strong id="left"></strong></div><input id="labKeys" aria-label="タイピング入力" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><div id="feel" class="feedback" role="status"></div></div><div id="labOverlay"></div></section>`;
    bindTyping($("#labKeys"), key);
    $("#labKeys").onblur = pause;
    $("#labPause").onclick = pause;
    target();
    clock.resume(performance.now());
    $("#labKeys").focus();
    tick();
  }
  function target() {
    const q = targets[idx],
      text = mystery ? letters[q][2] : q;
    matcher = new Matcher(mystery ? letters[q][3] : q, !mystery);
    $("#prompt").textContent = text;
    $("#stage").textContent = mystery
      ? letters[q][1]
      : boss
        ? stages[Math.floor(idx / 3)][0]
        : "灯火 " + (idx + 1) + " / " + targets.length;
    $("#preview").textContent = boss
      ? "予告　" + targets.slice(idx, Math.min(idx + 3, (Math.floor(idx / 3) + 1) * 3)).join(" → ")
      : mystery
        ? "封を開く合言葉　" + letters[q][3]
        : bpm + " BPM · 一拍に一文字";
    $("#done").textContent = "";
    $("#left").textContent = matcher.hint;
    if (boss) $("#signal").textContent = ["◀ ◈ ▷", "◁ ◈ ▶", "◀ ✦ ▶"][Math.floor(idx / 3)];
  }
  function tick() {
    if (phase !== "play") return;
    const t = clock.elapsed(performance.now());
    if (clock.expired(performance.now())) {
      result(false);
      return;
    }
    if (isRhythm) {
      const beat = Math.floor((t * bpm) / 60000);
      if (beat !== beatIndex) {
        beatIndex = beat;
        $("#signal").textContent = Array.from({ length: 4 }, (_, i) =>
          i === beat % 4 ? "●" : "○",
        ).join("　");
        $("#meter").textContent = "拍 " + ((beat % 4) + 1) + " / 4";
        if (metro) sound(s.settings, "key", beat);
      }
    } else
      $("#meter").textContent = boss
        ? idx + " / 9　" + (timed ? Math.ceil((45000 - t) / 1000) + "秒" : "時間自由")
        : "差出人は、まだ秘密";
    frame = requestAnimationFrame(tick);
  }
  function key(k) {
    if (phase !== "play" || !/^[ -~]$/.test(k)) return;
    const t = clock.elapsed(performance.now());
    if (clock.expired(performance.now())) {
      result(false);
      return;
    }
    const expected = matcher.hint[0],
      ok = matcher.key(k);
    score.hit(ok, expected, t);
    sound(s.settings, ok ? "key" : "wrong", score.combo);
    if (!ok) {
      $("#feel").textContent = "もう一度　" + expected;
      return;
    }
    if (isRhythm) {
      const period = 60000 / bpm,
        delta = Math.abs(t - Math.round(t / period) * period);
      offsets.push(delta);
      $("#feel").textContent = "拍との差 " + Math.round(delta) + " ms";
    } else $("#feel").textContent = "";
    $("#done").textContent = matcher.typed;
    $("#left").textContent = matcher.hint;
    if (!matcher.done) return;
    idx++;
    sound(s.settings, "reveal", idx);
    if (idx === targets.length) result(true);
    else target();
  }
  function result(completed) {
    phase = "result";
    clock.pause(performance.now());
    cancelAnimationFrame(frame);
    const a = score.stats(clock.used),
      q = mystery ? letters[targets[0]] : null;
    if (mystery) {
      s.letters = [...new Set([...(s.letters || []), targets[0]])];
      save();
    }
    const report = mystery
      ? q[5]
      : boss
        ? completed
          ? "最後の信号がほどけて、からくり蛾が夜空へ帰りました。"
          : "今回ほどいた信号は " + idx + " / 9。練習なら時間を気にせず挑めます。"
        : "正解打鍵と最も近い拍のずれは、平均 " +
          Math.round(offsets.reduce((a, b) => a + b, 0) / Math.max(1, offsets.length)) +
          " ms。";
    root.innerHTML = `<section class="box lab ${kind}"><div class="labvisual">${symbol()}</div><small>FIELD REPORT</small><h1>${mystery ? q[4] : boss ? (completed ? "羽がひらいた！" : "遭遇記録") : "灯りが一周しました"}</h1><p>${report}</p><p>正確率 ${a.accuracy}%　·　最長コンボ ${a.peak}</p>${btn("again", mystery ? "次の手紙へ" : "もう一度", "primary")} ${btn("config", "準備に戻る")} ${link("home", "実験室へ", "textlink")}</section>`;
    $("#again").onclick = start;
    $("#config").onclick = setup;
    $("#again").focus();
  }
  function pause() {
    if (phase !== "play") return;
    if (clock.expired(performance.now())) {
      result(false);
      return;
    }
    phase = "paused";
    clock.pause(performance.now());
    cancelAnimationFrame(frame);
    $("#labOverlay").innerHTML =
      '<div class="veil"><div class="overlaybox"><h2>ひとやすみ</h2>' +
      btn("labResume", "続ける", "primary") +
      " " +
      btn("labQuit", "終了する") +
      "</div></div>";
    $("#labResume").onclick = () => {
      phase = "play";
      $("#labOverlay").replaceChildren();
      clock.resume(performance.now());
      $("#labKeys").focus();
      tick();
    };
    $("#labQuit").onclick = () => {
      if (confirm("今回の実験を終了しますか？")) setup();
    };
    $("#labResume").focus();
  }
  window.addEventListener("blur", pause, { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) pause();
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && !e.repeat && phase === "play") {
        e.preventDefault();
        pause();
      }
    },
    { signal },
  );
  setup();
}
