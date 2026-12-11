import { cosmos, modes, plants, worlds, themes } from "./content.js";
import { seed, day, weekStart } from "./core/typing.js";
import { KEY, LIMIT, load, decode, erase, fileSave } from "./core/save.js";
import { extraLab, labs } from "./labs.js";
import { studio } from "./studio.js";
import { game } from "./game.js";
import {
  $,
  esc,
  num,
  date,
  btn,
  link,
  head,
  titles,
  badges,
  flower,
  specimen,
  map,
  heat,
} from "./ui.js";
let storage;
try {
  storage = window.localStorage;
} catch {}
let s = load(storage),
  scope,
  guard = () => false,
  lastHash = "",
  undoHash = false,
  messageTimer;
const root = $("#main"),
  keys = Object.keys(modes);
function notify(msg) {
  $("#status").textContent = msg;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => ($("#status").textContent = ""), 3500);
}
function save() {
  try {
    const persisted = s.settings.guest
      ? { ...load(storage), settings: s.settings, pack: s.pack }
      : s;
    storage.setItem(KEY, JSON.stringify(persisted));
  } catch {
    notify("このブラウザでは保存できません。設定から書き出せます。");
  }
}
function apply() {
  document.body.style.setProperty("--lime", s.settings.contrast ? "#edff72" : s.settings.accent);
  document.body.classList.toggle("calm", s.settings.calm);
  document.body.classList.toggle("high", s.settings.contrast);
}
function dailyMode(d) {
  return keys[Math.floor(seed(d)() * 3)];
}
function home() {
  const today = day(),
    m = dailyMode(today);
  root.innerHTML = `<section class="hero"><div class="herocopy"><div class="eyebrow">THE TYPING ARCADE</div><h1>Keep Touching<br><em>Childlike.</em></h1><p>指先から、まだ知らない世界へ。</p>${btn("choose", "実験を選ぶ ↓", "primary")} ${btn("random", "おまかせ探検 ↗", "random")}</div><img src="./art/hero.svg" alt="星の軌道を漂う、キーボード付きの小さな探査ロボット"></section>
  <section id="worlds"><div class="sectionrow"><div><small>WORLD SELECT</small><h2>実験を選ぶ</h2></div><span class="mono">03 WORLDS</span></div><div class="worlds">${keys
    .map((k, i) => {
      const w = modes[k];
      return `<a class="world ${k}" href="#${k}"><div class="art"><img src="./art/${k}.svg" alt=""><span class="stamp">LAB / 0${i + 1}</span></div><div class="worldcopy"><small>${w.en.toUpperCase()}</small><h3>${w.name}</h3><p>${w.desc}</p><div class="worldfoot"><span>${w.tag}　·　${w.time}　·　3難度</span><span class="arrow">↗</span></div></div></a>`;
    })
    .join("")}</div></section>
  <section class="strip"><div><small>DAILY EXPERIMENT · ${today}</small><h2>今日の実験 <strong>✦</strong></h2><p>${modes[m].name}　同じ日に開くと、同じ順番の課題に出会えます。</p></div>${link("daily/" + today, "今日の実験へ →")}</section>
  ${!s.settings.walked ? '<aside class="walk"><b>初めての探検へ</b><p>絵を選ぶ → 難易度を決める → 表示された文字を半角英数で入力。宇宙と庭は、一問目から発見が待っています。</p>' + btn("walked", "わかった") + " " + link("help", "遊び方を読む", "textlink") + "</aside>" : ""}
  <div class="sectionrow"><div><small>EXPERIMENTAL WING</small><h2>もうひとつの実験室</h2></div></div><div class="trio">${Object.entries(
    labs,
  )
    .map(
      ([id, [title, en, desc]]) =>
        `<a href="#${id}" class="experiment ${id}"><img src="./art/${id}.svg" alt=""><div><small>${en.toUpperCase()}</small><h3>${title} ↗</h3><p>${desc}</p></div></a>`,
    )
    .join(
      "",
    )}</div><section class="strip"><div><small>CREATOR STUDIO</small><h2>ことばの工房</h2><p>自分で書いた言葉を、花の種やダッシュのコースに。</p></div>${link("studio", "工房を開く →")}</section><div class="grid2"><section class="box"><small>FIELD NOTES</small><h2>${esc(s.settings.nickname || "あなた")}の観測記録</h2><p>${s.sessions[0] ? modes[s.sessions[0].mode].name + " · 最近の正確率 " + s.sessions[0].accuracy + "%" : "最初の実験を終えると、ここに記録が残ります。"}</p>${link("stats", "記録を開く →", "textlink")}</section><section class="box"><small>COLLECTION</small><h2>発見図鑑</h2><p>観測カード ${s.cards.length} 枚　·　花 ${s.flowers.length} 輪　·　実績 ${s.badges.length} 個</p>${link("journal", "標本を見る →", "textlink")}</section></div>`;
  $("#choose").onclick = () => {
    document.querySelector(".world").focus();
    $("#worlds").scrollIntoView({ block: "nearest" });
  };
  $("#random").onclick = () => (location.hash = keys[Math.floor(Math.random() * 3)]);
  if ($("#walked"))
    $("#walked").onclick = () => {
      s.settings.walked = true;
      save();
      home();
      $("#choose").focus();
    };
}
function journal() {
  root.innerHTML =
    head("DISCOVERY JOURNAL", "発見図鑑") +
    `<section class="box"><h2>航路と観測カード　${s.cards.length} / 32</h2>${map(s.mastery, -1)}<div class="collection">${
      s.cards
        .map((id) => {
          const c = cosmos.find((q) => q.id === id);
          return (
            "<article>" +
            specimen(c) +
            "<small>" +
            worlds[c.world] +
            "</small><b>" +
            c.text +
            "</b><p>" +
            c.note +
            "</p></article>"
          );
        })
        .join("") || "<p>宇宙で最初の航海を終えると、観測カードが並びます。</p>"
    }</div></section>
  <section class="box"><h2>庭の標本　${new Set(s.flowers.map((f) => f.kind)).size} / 8 種</h2>${
    Object.entries(themes)
      .map(([k, v]) => {
        const fs = s.flowers.filter((f) => f.theme === k);
        return fs.length
          ? "<details open><summary>" +
              v +
              " · " +
              fs.length +
              '輪</summary><div class="collection">' +
              plants
                .map((p, i) => {
                  const found = fs.filter((f) => f.kind === i);
                  return found.length
                    ? "<article>" +
                        flower(found.at(-1)) +
                        "<b>" +
                        p +
                        "</b><small>" +
                        found.length +
                        "輪</small></article>"
                    : "";
                })
                .join("") +
              "</div></details>"
          : "";
      })
      .join("") || "<p>庭で一回の栽培を終えると、ここに花が咲きます。</p>"
  }${s.flowers.length ? btn("clearFlowers", "庭を片付ける") : ""}</section>
  <section class="box"><h2>実績</h2>${Object.entries(badges)
    .map(([k, v]) => "<p>" + (s.badges.includes(k) ? "✦ 獲得済み" : "○ 未発見") + "　" + v + "</p>")
    .join("")}</section>`;
  if ($("#clearFlowers"))
    $("#clearFlowers").onclick = () => {
      if (confirm("全季節の花を消しますか？ 実績とプレイ記録は残ります。")) {
        s.flowers = [];
        save();
        journal();
      }
    };
}
const table = (headings, rows) =>
  "<table><thead><tr>" +
  headings.map((h) => "<th>" + h + "</th>").join("") +
  "</tr></thead><tbody>" +
  rows.map((row) => "<tr>" + row.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") +
  "</tbody></table>";
function stats() {
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return day(d);
  });
  const weeks = Array.from({ length: 4 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 7 * i);
    return weekStart(d);
  });
  root.innerHTML =
    head("OBSERVATION LOG", "プレイ記録", "このブラウザで終えた実験を振り返れます。") +
    keys
      .map((k) => {
        const runs = s.sessions.filter((r) => r.mode === k),
          recent = runs.slice(0, 12).reverse();
        const bests = Object.entries(s.bests)
          .filter(([key]) => key.startsWith(k + "-"))
          .map(([key, v]) => {
            const [, difficulty, variant] = key.split("-");
            return (
              titles[difficulty] +
              " " +
              (k === "dash" ? variant + "秒" : k === "cosmos" ? worlds[+variant] : "") +
              "　" +
              (k === "dash" ? v + " pt" : (v / 1000).toFixed(1) + "秒")
            );
          });
        return (
          '<section class="box"><h2>' +
          modes[k].name +
          "</h2><p>" +
          (bests.join(" ／ ") || "自己ベストはまだありません。") +
          "</p>" +
          (recent.length
            ? '<small>直近の正確率（古い順）</small><div class="chart" role="img" aria-label="' +
              recent.map((r) => r.accuracy + "%").join("、") +
              '">' +
              recent
                .map(
                  (r) => '<i title="' + r.accuracy + '%" style="height:' + r.accuracy + '%"></i>',
                )
                .join("") +
              "</div>"
            : "") +
          (k === "dash" && runs.length
            ? "<h3>ローカル順位</h3>" +
              [30, 60, 120]
                .map((sec) => {
                  const a = runs
                    .filter((r) => r.variant === sec)
                    .sort((a, b) => b.points - a.points)
                    .slice(0, 5);
                  return a.length
                    ? "<p>" +
                        sec +
                        "秒</p>" +
                        table(
                          ["順位", "難易度", "スコア"],
                          a.map((r, i) => [i + 1, titles[r.level], r.points + " pt"]),
                        )
                    : "";
                })
                .join("")
            : "") +
          "</section>"
        );
      })
      .join("") +
    '<section class="box"><h2>打ち直したキー</h2>' +
    heat(s.sessions) +
    Object.entries(
      s.sessions.reduce((a, r) => {
        for (const [k, v] of Object.entries(r.miss)) a[k] = (a[k] || 0) + v;
        return a;
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([k]) =>
        link("drill/" + encodeURIComponent(k), esc(k === " " ? "Space" : k) + " を練習"),
      )
      .join(" ") +
    "</section>" +
    '<section class="box"><h2>最近の実験</h2>' +
    (s.sessions.length
      ? table(
          ["日付", "実験", "正確率", "CPM"],
          s.sessions
            .slice(0, 20)
            .map((r) => [date(r.at), modes[r.mode].name, r.accuracy + "%", r.cpm]),
        )
      : "<p>記録はまだありません。</p>") +
    "</section>" +
    '<section class="box"><h2>今週の日替わり実験</h2>' +
    table(
      ["日付", "実験", "記録"],
      dates.map((d) => [
        d.slice(5),
        link("daily/" + d, modes[dailyMode(d)].name, "textlink"),
        s.sessions.filter((r) => r.daily === d).length + "回",
      ]),
    ) +
    "</section>" +
    '<section class="box"><h2>週替わりの上級航路</h2>' +
    table(
      ["月曜始まり", "実験", "記録"],
      weeks.map((d) => [
        d,
        link("weekly/" + d, modes[dailyMode("week" + d)].name, "textlink"),
        s.sessions.filter((r) => r.week === d).length + "回",
      ]),
    ) +
    "</section>" +
    (Object.keys(s.legacy).length
      ? '<section class="box"><h2>v0.1 の自己ベスト</h2>' +
        Object.entries(s.legacy)
          .map(([k, v]) => "<p>" + modes[k].name + "　" + v + (k === "dash" ? "問" : "秒") + "</p>")
          .join("") +
        "</section>"
      : "");
}
function settings() {
  const t = s.settings;
  root.innerHTML =
    head("CONTROL ROOM", "設定") +
    `<div class="grid2"><section class="box"><h2>プレイ環境</h2><label class="setting">アクセントカラー<input type="color" id="accent" value="${t.accent}"></label><label class="setting">ニックネーム（任意・空欄で匿名）<input id="nickname" maxlength="24"></label>
 ${Object.entries({
   guest: "ゲストプレイ（この間の成績を端末に残さない）",
   mute: "すべての音を消す",
   calm: "動きを抑える",
   contrast: "高コントラスト",
   hint: "次のキーを表示",
   count: "開始前のカウントイン",
 })
   .map(
     ([k, v]) =>
       `<label class="setting"><input id="${k}" type="checkbox" ${t[k] ? "checked" : ""}>${v}</label>`,
   )
   .join("")}
 ${[
   ["sfx", "効果音"],
   ["music", "発見のメロディー"],
 ]
   .map(
     ([k, v]) =>
       `<label class="setting">${v}の音量<input id="${k}" type="range" min="0" max="1" step=".01" value="${t[k]}"></label>`,
   )
   .join("")}</section>
 <section class="box"><h2>セーブデータ</h2><p>記録はこのブラウザに保存します。名前の登録は任意です。別端末へはJSONファイルで引き継げます。</p><div class="actions">${btn("export", "書き出す")}${btn("import", "読み込む")}${btn("reset", "すべて初期化")}</div><input id="file" type="file" accept=".json,application/json" hidden><p>読み込み上限は1 MiB。現在の記録は確認後に置き換わります。</p></section></div>`;
  $("#nickname").value = t.nickname;
  for (const k of [
    "nickname",
    "accent",
    "guest",
    "mute",
    "calm",
    "contrast",
    "hint",
    "count",
    "music",
    "sfx",
  ])
    $("#" + k).oninput = (e) => {
      const el = e.target;
      t[k] = el.type === "checkbox" ? el.checked : el.type === "range" ? +el.value : el.value;
      if (k === "guest" && !el.checked) s = { ...load(storage), settings: t };
      apply();
      save();
    };
  $("#export").onclick = () => fileSave(s, "childlike-" + day() + ".json");
  $("#import").onclick = () => $("#file").click();
  $("#file").onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > LIMIT) throw Error("1 MiBを超えています");
      const data = decode(await f.text());
      if (confirm("このファイルで現在の記録を置き換えますか？")) {
        s = data;
        storage.setItem(KEY, JSON.stringify(s));
        apply();
        settings();
        notify("読み込みました");
      }
    } catch (err) {
      notify("読み込めません。" + err.message);
    } finally {
      if ($("#file")) $("#file").value = "";
    }
  };
  $("#reset").onclick = () => {
    if (confirm("全記録・図鑑・設定・旧記録を初期化しますか？")) {
      try {
        s = erase(storage);
        apply();
        settings();
        notify("初期化しました");
      } catch {
        notify("初期化できませんでした");
      }
    }
  };
}
function help() {
  root.innerHTML =
    head("FIELD GUIDE", "遊び方") +
    `<section class="box"><h2>最初の一問</h2><p>絵を選んでスタート。半角英数で、明るく表示されたローマ字を打ちます。スマートフォンでは入力欄をタップし、英字キーボードに切り替えてください。</p><p>「し」は shi / si、「っち」は cchi / tchi / tti。「ん」は子音前で n、母音・や行の前や語末では nn または n' を使えます。小さい「ゃ」は xya / lya でも入力できます。</p><p>Tabで移動、Enterで選択、Escで終了確認。別タブに移動したときや入力欄から離れたときは時計が止まります。「続ける」で再開します。</p></section>
 <section class="box"><h2>世界ごとの遊び方</h2><p>宇宙は地球から出航。一航海を終えるたびに次の航路が開きます。庭は3つの季節から選びます。言葉と連続打鍵で花の種類や装飾が変わります。宇宙と庭は練習5問、標準6問、上級8問。時間制限はありません。</p><p>ダッシュは30 / 60 / 120秒。難易度で単語の長さが変わり、上級では空白や句読点を含むフレーズも登場します。一周で全問を走破した場合もゴールです。</p></section>
 <section class="box"><h2>記録の読み方</h2><p>正解1打は10点。10連続ごとに倍率が1ずつ上がり、最大5倍。ミスで倍率が戻ります。正確率は正解打数÷全打数、CPMは実入力1分あたりの正解打数、WPMは5打を1語として換算します。安定度は正解間隔の変動係数を使った100÷（1＋変動係数）。間隔が2件未満なら「—」です。</p><p>発見を読む時間、一時停止、カウントインは計時対象外。自己ベストは難度と航路／秒数ごとに、宇宙と庭は最短時間、ダッシュは最高点を残します。苦手キー練習は記録対象外です。</p></section>
 <section class="box"><h2>プライバシーとクレジット</h2><p>アカウント・広告・解析はありません。プレイ履歴は最新250回、花は最新480輪を端末に保管します。CDNは使いません。イラスト・出題・合成音はこの実験室のためのオリジナルです。</p><p>オフライン利用は最初の読み込みとキャッシュ完了後から。対応ブラウザのメニューで「アプリをインストール」または「ホーム画面に追加」を選べます。新しい版の準備ができると更新ボタンが現れます。</p><p>制作 C3CREATORS。着想は、はらくくるちゃんさんの「稼ぐ力10ヶ条タイピング」。宇宙の解説はNASA Scienceの Earth、Moon、Planets、Stars を参照しています。</p></section>${link("home", "実験を選ぶ →", "button primary")}`;
}
function render() {
  if (undoHash) {
    undoHash = false;
    return;
  }
  if (guard() && !confirm("実験を終了して移動しますか？ 途中の記録は保存されません。")) {
    undoHash = true;
    location.hash = lastHash;
    return;
  }
  scope?.abort();
  scope = new AbortController();
  guard = () => false;
  lastHash = location.hash || "#home";
  let [route, param] = lastHash.slice(1).split("/");
  const daily = route === "daily" && /^\d{4}-\d{2}-\d{2}$/.test(param || "") ? param : "";
  let drill = "";
  if (route === "drill")
    try {
      drill = decodeURIComponent(param || "");
      if (!/^[ -~]$/.test(drill)) drill = "";
    } catch {}
  const weekly = route === "weekly" && /^\d{4}-\d{2}-\d{2}$/.test(param || "") ? param : "";
  const pack = route === "studio-garden" || route === "studio-dash" ? s.pack : null;
  const mode = weekly
    ? dailyMode("week" + weekly)
    : pack
      ? route.slice(7)
      : daily
        ? dailyMode(daily)
        : drill
          ? "dash"
          : route;
  if (keys.includes(mode))
    game({
      mode,
      s,
      save,
      daily,
      weekly,
      drill,
      pack,
      signal: scope.signal,
      onGuard: (fn) => (guard = fn),
    });
  else if (Object.hasOwn(labs, route)) extraLab(route, s, save, scope.signal, (fn) => (guard = fn));
  else if (route.startsWith("studio")) studio(s, save);
  else
    (Object.hasOwn({ settings, journal, stats, help }, route)
      ? { settings, journal, stats, help }[route]
      : home)();
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === lastHash) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  root.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
$(".skip").onclick = (e) => {
  e.preventDefault();
  root.focus();
};
apply();
render();
window.addEventListener("hashchange", render);
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js")
    .then((reg) => {
      const offer = () => {
        if (!reg.waiting || !navigator.serviceWorker.controller) return;
        const b = $("#update");
        b.hidden = false;
        b.onclick = () => {
          if (!guard() || confirm("実験を終了して更新しますか？")) {
            navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), {
              once: true,
            });
            reg.waiting?.postMessage("activate");
          }
        };
      };
      offer();
      reg.addEventListener("updatefound", () =>
        reg.installing?.addEventListener("statechange", offer),
      );
    })
    .catch(() => {});
}
