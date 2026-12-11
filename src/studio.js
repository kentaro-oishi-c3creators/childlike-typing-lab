import { $, esc, btn, head, link } from "./ui.js";
import { validatePack, MAX_PACK } from "./core/pack.js";
import { Matcher } from "./core/typing.js";
import { fileSave } from "./core/save.js";
export function studio(s, save) {
  const sample = {
    version: 1,
    title: "小さな夜の散歩",
    prompts: [
      { text: "窓辺の月", reading: "まどべのつき", type: "kana" },
      { text: "灯りをつけて", reading: "light it up!", type: "literal" },
    ],
  };
  let current = s.pack ?? sample;
  $("#main").innerHTML =
    head(
      "CREATOR STUDIO",
      "ことばの工房",
      "好きな言葉を集めて、自分のタイピングコースを作れます。",
    ) +
    `<section class="box"><label class="setting">パック名<input id="packTitle" maxlength="48"></label><label class="setting">出題リスト（1行に1問）<textarea id="lines" rows="7" spellcheck="false"></textarea></label><p>日本語の表示文と読みは「花が咲く | はながさく」の形で入力。英語は1行にそのまま書けます。読みを半角英数にすると、指定した綴りで遊べます。</p><div class="actions">${btn("preview", "試し読み")}${btn("storePack", "保存する", "primary")}${btn("packOut", "JSON書き出し")}${btn("packIn", "JSON読み込み")}</div><input id="packFile" type="file" accept=".json" hidden><p id="packMsg" role="status"></p><div id="previewList"></div></section><section class="box"><h2>保存したコースで遊ぶ</h2><div id="packPlay"></div></section>`;
  function populate(p) {
    $("#packTitle").value = p.title;
    $("#lines").value = p.prompts
      .map((q) =>
        q.type === "literal" && q.reading === q.text ? q.text : q.text + " | " + q.reading,
      )
      .join("\n");
  }
  function parse() {
    return validatePack({
      version: 1,
      title: $("#packTitle").value.trim(),
      prompts: $("#lines")
        .value.split(/\r?\n/)
        .filter((x) => x.trim())
        .map((l) => {
          const pieces = l.split(" | ");
          if (pieces.length > 2) throw Error("区切りは1行に1つまでです。");
          const text = pieces[0].trim(),
            reading = (pieces[1] ?? text).trim();
          return { text, reading, type: /^[ -~]+$/.test(reading) ? "literal" : "kana" };
        }),
    });
  }
  function preview(p) {
    $("#previewList").innerHTML = p.prompts
      .map(
        (q) =>
          "<p><b>" +
          esc(q.text) +
          "</b>　<code>" +
          esc(new Matcher(q.reading, q.type === "literal").hint) +
          "</code></p>",
      )
      .join("");
  }
  function play() {
    const p = s.pack;
    $("#packPlay").innerHTML = p
      ? "<p>" +
        esc(p.title) +
        " · " +
        p.prompts.length +
        "問</p>" +
        link("studio-garden", "花を育てる") +
        " " +
        link("studio-dash", "タイムアタック")
      : "<p>パックを保存すると遊べます。</p>";
  }
  function action(fn) {
    return () => {
      try {
        current = parse();
        fn(current);
      } catch (e) {
        $("#packMsg").textContent = e.message;
      }
    };
  }
  populate(current);
  play();
  $("#preview").onclick = action((p) => {
    preview(p);
    $("#packMsg").textContent = "入力する綴りを確認できます。";
  });
  $("#storePack").onclick = action((p) => {
    s.pack = p;
    save();
    preview(p);
    play();
    $("#packMsg").textContent = "コースを保存しました。";
  });
  $("#packOut").onclick = action((p) => fileSave(p, "childlike-pack.json"));
  $("#packIn").onclick = () => $("#packFile").click();
  $("#packFile").onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > MAX_PACK) throw Error("64 KiB以下のJSONを選んでください。");
      const p = validatePack(JSON.parse(await f.text()));
      populate(p);
      preview(p);
      $("#packMsg").textContent = "読み込みました。保存するとコースに反映されます。";
    } catch (err) {
      $("#packMsg").textContent = err.message;
    } finally {
      e.target.value = "";
    }
  };
}
