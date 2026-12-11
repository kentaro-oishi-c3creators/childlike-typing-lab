import { cosmos, garden, dash, modes, worlds, themes, plants } from "./content.js";
import { Matcher, Score, Clock, shuffle, seed } from "./core/typing.js";
import { bindTyping } from "./core/input.js";
import { activate, sound } from "./core/audio.js";
import { finishRecord } from "./core/save.js";
import { $, esc, titles, badges, options, btn, link, flower, specimen, map, heat } from "./ui.js";
export function deck(mode, cfg, rng) {
  const group = { practice: 5, standard: 6, expert: 8 }[cfg.level];
  if (mode === "dash") {
    const pool = dash.filter(({ text }) =>
      cfg.level === "practice"
        ? text.length <= 5
        : cfg.level === "standard"
          ? text.length >= 4
          : text.length >= 6,
    );
    return shuffle(pool, rng);
  }
  const pool = mode === "cosmos" ? cosmos.filter((c) => c.world === cfg.world) : garden;
  return shuffle(pool, rng).slice(0, group);
}
export function game({
  mode,
  s,
  save,
  daily,
  weekly = "",
  signal,
  drill = "",
  pack = null,
  onGuard,
}) {
  const m = modes[mode],
    root = $("#main"),
    s0 = s.settings;
  const challenge = daily || weekly;
  const cfg = {
    level: weekly ? "expert" : drill ? "practice" : "standard",
    world: 0,
    theme: "spring",
    duration: 60,
  };
  let phase = "setup",
    timer,
    frame,
    round,
    step,
    score,
    clock,
    matcher,
    discovered,
    flowers,
    pausedFrom,
    countLeft,
    deadline,
    confirming = false;
  const now = () => performance.now(),
    isDash = mode === "dash";
  let showGhost = false,
    ghost = [],
    ghostAt = 0,
    trace = [];
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal });
  const clear = () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  };
  signal.addEventListener("abort", clear, { once: true });
  onGuard(() => ["count", "play", "reveal", "paused"].includes(phase));
  function setup() {
    clear();
    phase = "setup";
    const worldOptions = worlds
      .map(
        (w, i) =>
          `<option value="${i}" ${i === cfg.world ? "selected" : ""} ${i && !s.mastery[i - 1] ? "disabled" : ""}>${w}${i && !s.mastery[i - 1] ? "（前の航路を完了で開放）" : ""}</option>`,
      )
      .join("");
    root.innerHTML = `<section class="setup panel ${mode}"><div class="setup-art"><img src="./art/${mode}.svg" alt=""></div><div class="pad"><small>${weekly ? "WEEKLY EXPERIMENT · " + weekly : daily ? "DAILY EXPERIMENT · " + daily : m.en.toUpperCase()}</small><h1>${pack ? esc(pack.title) : drill ? "苦手キー練習" : m.name}</h1><p>${{ cosmos: "一問打つと、観測窓が開きます。発見を持ち帰って次の空へ。", garden: "ひとつ打つたびに花が咲きます。どの庭でも、時間を気にせずに。", dash: "英単語をつないで光のコースへ。10打連続で倍率が上がります。" }[mode]}</p>
    ${mode === "cosmos" ? map(s.mastery, cfg.world) : ""}<div class="controls"><label>難易度<select id="level" ${challenge || drill ? "disabled" : ""}>${options(titles, cfg.level)}</select></label>
    ${mode === "cosmos" ? '<label>航路<select id="world" ' + (challenge ? "disabled" : "") + ">" + worldOptions + "</select></label>" : mode === "garden" ? '<label>庭の季節<select id="theme">' + options(themes, cfg.theme) + "</select></label>" : '<label>制限時間<select id="duration" ' + (challenge ? "disabled" : "") + ">" + options({ 30: "30秒", 60: "60秒", 120: "120秒" }, cfg.duration) + "</select></label>"}</div>
    ${isDash && !pack && !drill ? '<label class="setting"><input id="ghost" type="checkbox" ' + (showGhost ? "checked" : "") + "> 自己ベストのゴーストと走る（記録がある条件で表示）</label>" : ""}${pack ? "<p>工房コースは練習5問・標準12問・上級64問まで。個人記録への加算はありません。</p>" : ""}${btn("start", drill ? "練習を始める →" : m.verb + " →", "primary")} ${link("home", "実験室に戻る", "textlink")}</div></section>`;
    $("#level").onchange = (e) => (cfg.level = e.target.value);
    if ($("#world"))
      $("#world").onchange = (e) => {
        cfg.world = +e.target.value;
        setup();
        $("#world").focus();
      };
    if ($("#theme")) $("#theme").onchange = (e) => (cfg.theme = e.target.value);
    if ($("#duration")) $("#duration").onchange = (e) => (cfg.duration = +e.target.value);
    if ($("#ghost")) $("#ghost").onchange = (e) => (showGhost = e.target.checked);
    $("#start").onclick = start;
  }
  function start() {
    clear();
    activate();
    const rng = challenge ? seed((weekly ? "week" : "") + challenge + mode) : Math.random;
    round = deck(mode, cfg, rng);
    if (pack) {
      const cards = pack.prompts.map((q, i) => ({ ...q, id: "g" + i }));
      const n = { practice: 5, standard: 12, expert: 64 }[cfg.level];
      round = shuffle(cards).slice(0, n);
    }
    if (drill) {
      const pool = dash.filter((w) => w.text.includes(drill));
      round = shuffle(pool.length ? pool : [{ text: drill, reading: drill }]);
    }
    ghost = showGhost ? s.ghosts?.[cfg.level + "-" + cfg.duration] || [] : [];
    ghostAt = 0;
    trace = [];
    step = 0;
    score = new Score();
    clock = new Clock(isDash ? cfg.duration * 1000 : Infinity);
    discovered = [];
    flowers = [];
    newTarget();
    confirming = false;
    root.innerHTML = `<section class="arena ${mode}"><div class="arenahead"><div><small>${m.en.toUpperCase()} / ${titles[cfg.level]}</small><h1>${m.name}</h1></div>${btn("pause", "一時停止")}</div><div class="scene ${cfg.theme}" id="scene"></div><div class="hud"><span id="progress"></span><span id="liveScore"></span><span id="time"></span></div><div class="typepad"><div id="reading"></div><h2 id="target"></h2><div class="roman" aria-label="入力する文字"><span id="typed"></span><strong id="remain"></strong></div><input id="keys" aria-label="タイピング入力・半角英数" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="feedback" id="feedback" aria-live="polite"></div></div><div id="overlay"></div></section>`;
    $("#pause").onclick = () => pause(false);
    const input = $("#keys");
    bindTyping(input, hit);
    input.onblur = () => {
      if (phase === "play") pause(false);
    };
    // Open the mobile keyboard within the start gesture.
    phase = "count";
    input.focus();
    draw();
    countLeft = s0.count ? 1500 : 0;
    countIn();
  }
  function newTarget() {
    matcher = new Matcher(round[step].reading, pack ? round[step].type === "literal" : isDash);
  }
  function scene() {
    const p = round[step];
    if (mode === "garden")
      return `<div class="horizon"></div><div class="bed">${flowers.map(flower).join("") || '<span class="seedling">最初の芽が、土の中で待っています。</span>'}</div><div class="sprout" aria-hidden="true"><i></i><b></b></div><small>${themes[cfg.theme]}</small>`;
    if (mode === "cosmos")
      return `<div class="flight" style="left:${8 + (step / round.length) * 72}%"><svg viewBox="0 0 82 45" width="70" aria-hidden="true"><path d="M24 17L1 22l23 6" fill="#ffb76a"/><path d="M29 13L19 3l25 6m-15 22L18 41l26 -6" fill="#f28557" stroke="#29243c" stroke-width="2"/><path d="M21 14Q47 -1 70 21Q48 43 21 30Z" fill="#fff1cd" stroke="#29243c" stroke-width="3"/><circle cx="48" cy="21" r="7" fill="#96ccce" stroke="#44384c" stroke-width="2"/></svg></div><div class="orbitline"></div><div class="planet p${cfg.world}"></div><small>${worlds[cfg.world]} 軌道 · 星のかけら ${step}</small>`;
    return `<div class="lanes" style="--pace:${1.5 / score.multiplier}s"></div><div class="bolts">❯❯❯</div>${ghost.length ? '<span class="ghostLabel" id="ghostLabel"></span>' : ""}<small>BOOST ×${score.multiplier}</small>`;
  }
  function charge() {
    const total = matcher.typed.length + matcher.hint.length;
    $("#scene").style.setProperty("--charge", total ? matcher.typed.length / total : 0);
  }
  function updateTime() {
    const ms = clock.elapsed(now());
    if (ghost.length && $("#ghostLabel")) {
      while (ghostAt < ghost.length && ghost[ghostAt] <= ms) ghostAt++;
      const gap = score.good - ghostAt;
      $("#ghostLabel").textContent =
        "GHOST　" + ghostAt + "打　／　差 " + (gap >= 0 ? "+" : "") + gap + "打";
    }
    $("#time").textContent = isDash
      ? Math.ceil((clock.limit - ms) / 1000) + " 秒"
      : (ms / 1000).toFixed(1) + " 秒";
  }
  function draw() {
    const p = round[step];
    $("#scene").innerHTML = scene();
    charge();
    $("#target").textContent = p.text;
    $("#reading").textContent = isDash ? "TYPE THE SIGNAL" : p.reading;
    $("#typed").textContent = matcher.typed;
    $("#remain").textContent = matcher.hint;
    $("#progress").textContent = isDash ? step + " 語" : step + 1 + " / " + round.length + " 問";
    $("#liveScore").textContent = isDash
      ? score.points + " pt · " + score.combo + " 連続"
      : score.combo + " 連続";
    updateTime();
    $("#feedback").textContent = s0.hint
      ? "次のキー　" + (matcher.hint[0] === " " ? "Space" : matcher.hint[0] || "")
      : "";
  }
  function tick() {
    if (phase !== "play") return;
    if (clock.expired(now())) {
      finish();
      return;
    }
    updateTime();
    frame = requestAnimationFrame(tick);
  }
  function overlay(html) {
    for (const el of document.querySelectorAll(".arena > :not(#overlay)"))
      el.inert = Boolean(html) && phase !== "count";
    $("#overlay").innerHTML = html
      ? `<div class="veil"><div class="overlaybox ${phase === "reveal" ? "discovery" : ""}">${html}</div></div>`
      : "";
  }
  function countIn() {
    phase = "count";
    deadline = now() + countLeft;
    function count() {
      if (phase !== "count") return;
      const left = deadline - now();
      if (left <= 0) {
        play();
        return;
      }
      overlay("<small>GET READY</small><h2>" + Math.ceil(left / 500) + "</h2>");
      timer = setTimeout(count, Math.min(500, left));
    }
    count();
  }
  function play() {
    overlay("");
    phase = "play";
    clock.resume(now());
    $("#keys").focus();
    draw();
    tick();
  }
  function hit(key) {
    if (phase !== "play" || !/^[ -~]$/.test(key)) return;
    const t = now();
    if (clock.expired(t)) {
      finish();
      return;
    }
    const expected = matcher.hint[0],
      ok = matcher.key(key);
    score.hit(ok, expected, clock.elapsed(t));
    if (ok && isDash && !pack && !drill && trace.length < 3000)
      trace.push(Math.round(clock.elapsed(t)));
    sound(s0, ok ? "key" : "wrong", score.combo);
    $(".typepad").classList.toggle("error", !ok);
    if (!ok) {
      $("#feedback").textContent = "もう一度　" + (expected === " " ? "Space" : expected);
      $("#liveScore").textContent = isDash ? score.points + " pt · 0 連続" : "0 連続";
      if (isDash) $("#scene").innerHTML = scene();
      return;
    }
    if (!matcher.done) {
      charge();
      $("#typed").textContent = matcher.typed;
      $("#remain").textContent = matcher.hint;
      $("#liveScore").textContent = (isDash ? score.points + " pt · " : "") + score.combo + " 連続";
      $("#feedback").textContent = s0.hint
        ? "次のキー　" + (matcher.hint[0] === " " ? "Space" : matcher.hint[0])
        : "";
      if (isDash && score.combo % 10 === 0) $("#scene").innerHTML = scene();
      return;
    }
    const p = round[step];
    step++;
    sound(s0, "reveal", step);
    if (isDash) {
      if (step === round.length) {
        finish();
        return;
      }
      newTarget();
      draw();
      return;
    }
    phase = "reveal";
    clock.pause(t);
    score.last = null;
    cancelAnimationFrame(frame);
    if (mode === "cosmos") discovered.push(p.id);
    else
      flowers.push({
        kind: (Number(p.id.slice(1)) + score.peak) % 8,
        theme: cfg.theme,
        style: (Math.round(score.stats(clock.used).accuracy) * 13 + step * 17 + score.peak) % 10000,
      });
    $("#scene").innerHTML = scene();
    $("#typed").textContent = matcher.typed;
    $("#remain").textContent = "";
    const f = flowers.at(-1);
    overlay(
      `<small>${mode === "cosmos" ? "DISCOVERY / 観測成功" : "IN BLOOM / 開花"}</small>${mode === "cosmos" ? specimen(p) : flower(f)}<h2>${mode === "cosmos" ? p.text : plants[f.kind]}</h2><p>${mode === "cosmos" ? p.note : "「" + esc(p.text) + "」から、新しい一輪が咲きました。"}</p>${btn("next", step === round.length ? "記録を持ち帰る →" : "次へ →", "primary")}`,
    );
    $("#next").onclick = advance;
    $("#next").focus();
  }
  function advance() {
    if (step === round.length) {
      finish();
      return;
    }
    newTarget();
    play();
  }
  function pause(exit) {
    if (!["play", "count", "paused"].includes(phase) && !(exit && phase === "reveal")) return;
    if (phase !== "paused") {
      pausedFrom = phase;
      if (phase === "count") countLeft = Math.max(0, deadline - now());
      if (phase === "play" && clock.expired(now())) {
        finish();
        return;
      }
      clock.pause(now());
      clear();
      phase = "paused";
    }
    confirming = exit;
    if (pausedFrom === "reveal" && exit) {
      if (confirm("今回の途中記録を破棄して戻りますか？")) {
        setup();
        return;
      }
      phase = "reveal";
      confirming = false;
      return;
    }
    overlay(
      `<small>INTERMISSION</small><h2>${exit ? "探検を終了しますか？" : "ひとやすみ"}</h2><p>${exit ? "途中の記録は保存されません。" : "時計は止まっています。"}</p>${btn("resume", "続ける", "primary")} ${btn("quit", exit ? "終了する" : "終了を選ぶ")}`,
    );
    $("#resume").onclick = resume;
    $("#quit").onclick = () => (confirming ? setup() : pause(true));
    $("#resume").focus();
  }
  function resume() {
    confirming = false;
    if (pausedFrom === "count") countIn();
    else play();
  }
  function finish() {
    if (phase === "result") return;
    clock.pause(now());
    clear();
    phase = "result";
    const r = {
      ...score.stats(clock.used),
      at: Date.now(),
      mode,
      level: cfg.level,
      ms: clock.used,
      count: step,
      variant: isDash ? cfg.duration : mode === "cosmos" ? cfg.world : 0,
      week: weekly,
      daily: daily || "",
    };
    const award =
      drill || pack ? { fresh: [], isBest: false } : finishRecord(s, r, discovered, flowers);
    if (!drill && !pack) {
      if (isDash && award.isBest) s.ghosts[cfg.level + "-" + cfg.duration] = trace;
      save();
    }
    const summary =
      mode === "cosmos"
        ? worlds[cfg.world] + "の観測を終えました。"
        : mode === "garden"
          ? themes[cfg.theme] + "に" + step + "輪の花が咲きました。"
          : step + "語を走り抜けました。";
    root.innerHTML = `<section class="result panel ${mode}"><div class="pad"><small>FIELD REPORT / ${titles[cfg.level]}</small><h1>${summary}</h1>${award.isBest ? '<b class="record">✦ 自己ベスト</b>' : ""}${award.fresh.map((k) => '<b class="record">' + badges[k] + "</b>").join("")}
    <div class="metrics">${Object.entries({
      正確率: r.accuracy + "%",
      最長コンボ: r.peak,
      ミス: r.bad,
      実入力時間: (r.ms / 1000).toFixed(1) + "秒",
      CPM: r.cpm,
      WPM: r.wpm,
      安定度: r.consistency === null ? "—" : r.consistency + "%",
      スコア: r.points,
    })
      .map(([k, v]) => "<div><small>" + k + "</small><b>" + v + "</b></div>")
      .join("")}</div>
    ${mode === "garden" ? '<div class="bed finale">' + flowers.map(flower).join("") + "</div><p>いちばん気になる花を、図鑑で見つけてみよう。</p>" : mode === "cosmos" ? map(s.mastery, cfg.world) : "<h3>打ち直したキー</h3>" + heat([r])}
    ${!drill && !pack ? "<p>この条件の自己ベスト　" + (isDash ? s.bests[[mode, cfg.level, r.variant].join("-")] + " pt" : (s.bests[[mode, cfg.level, r.variant].join("-")] / 1000).toFixed(1) + " 秒") + "</p>" : ""}<div class="actions">${btn("replay", "もう一度遊ぶ ↻", "primary")}${!challenge && !drill && !pack && cfg.level !== "expert" && r.good && r.accuracy >= 90 ? btn("levelUp", "次の難度へ →") : ""}${pack ? link("studio", "工房に戻る") : link("journal", "発見図鑑")}${link("home", "実験室へ")}${isDash && r.bad ? link("drill/" + encodeURIComponent(Object.entries(r.miss).sort((a, b) => b[1] - a[1])[0][0]), "苦手キー練習") : ""}</div></div></section>`;
    $("#replay").onclick = start;
    $("#replay").focus();
    if ($("#levelUp"))
      $("#levelUp").onclick = () => {
        cfg.level = cfg.level === "practice" ? "standard" : "expert";
        setup();
        $("#start").focus();
      };
  }
  listen(document, "visibilitychange", () => {
    if (document.hidden) pause(false);
  });
  listen(window, "blur", () => pause(false));
  listen(document, "keydown", (e) => {
    if (e.repeat || e.isComposing) return;
    if (e.key === "Escape" && ["count", "play", "paused", "reveal"].includes(phase)) {
      e.preventDefault();
      pause(true);
    }
  });
  setup();
}
