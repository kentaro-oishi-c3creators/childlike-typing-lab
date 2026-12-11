import { Matcher } from "./typing.js";
export const MAX_PACK = 64 * 1024;
export function validatePack(p) {
  if (
    p?.version !== 1 ||
    typeof p.title !== "string" ||
    !p.title.trim() ||
    p.title.length > 48 ||
    !Array.isArray(p.prompts) ||
    !p.prompts.length ||
    p.prompts.length > 64
  )
    throw Error("タイトルは1〜48文字、問題は1〜64問です。");
  const seen = new Set();
  const prompts = p.prompts.map((q, i) => {
    if (
      !q ||
      typeof q.text !== "string" ||
      !q.text.trim() ||
      q.text.length > 100 ||
      typeof q.reading !== "string" ||
      !q.reading.trim() ||
      q.reading.length > 100 ||
      !["kana", "literal"].includes(q.type)
    )
      throw Error(i + 1 + "行目の文章・読み・形式を確認してください。");
    if (q.type === "literal" && !/^[ -~]+$/.test(q.reading))
      throw Error(i + 1 + "行目は半角英数・記号を使ってください。");
    if (q.type === "kana" && !/^[ぁ-ゔー]+$/.test(q.reading))
      throw Error(i + 1 + "行目の読みはひらがなで入力してください。");
    if (/[\r\n]/.test(q.text + q.reading) || q.text.includes(" | ") || q.reading.includes(" | "))
      throw Error("改行と区切り文字は文章の中では使えません。");
    if (seen.has(q.text)) throw Error("同じ表示文が重複しています。");
    seen.add(q.text);
    new Matcher(q.reading, q.type === "literal");
    return { text: q.text, reading: q.reading, type: q.type };
  });
  return { version: 1, title: p.title, prompts };
}
