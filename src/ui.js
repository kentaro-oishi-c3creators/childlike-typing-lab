import { modes, worlds, plants, themes } from "./content.js";
export const $ = (s) => document.querySelector(s);
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
export const titles = { practice: "練習", standard: "標準", expert: "上級" };
export const badges = {
  first: "はじめの一歩",
  accurate: "正確率95%",
  fluent: "30打の連なり",
  orbit: "四世界の観測者",
  botany: "八種の庭師",
};
export const num = (n) => n.toLocaleString("ja-JP");
export const date = (n) =>
  new Date(n).toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
export const btn = (id, label, cls = "") => `<button id="${id}" class="${cls}">${label}</button>`;
export const link = (hash, label, cls = "button") =>
  `<a class="${cls}" href="#${hash}">${label}</a>`;
export function head(en, title, desc = "") {
  return `<div class="pagehead"><small>${en}</small><h1>${title}</h1>${desc ? "<p>" + desc + "</p>" : ""}</div>`;
}
export function options(items, selected) {
  return Object.entries(items)
    .map(
      ([k, v]) => `<option value="${k}" ${String(selected) === k ? "selected" : ""}>${v}</option>`,
    )
    .join("");
}
export function flower(f) {
  const palette = {
    spring: ["#ffc187", "#f29a96", "#f7e9bd"],
    moon: ["#a9a3ff", "#e6cfec", "#9bd4e2"],
    autumn: ["#f3aa61", "#e87e57", "#d6c477"],
  }[f.theme];
  const col = palette[f.style % 3],
    n = 3 + f.kind,
    stem = 41 + (f.style % 12);
  return `<svg class="flower" role="img" aria-label="${plants[f.kind]}" viewBox="0 0 90 110"><g transform="translate(45 ${100 - stem})"><path d="M-4 ${stem} Q9 23 0 0" fill="none" stroke="#91b88d" stroke-width="3"/><ellipse cx="7" cy="25" rx="5" ry="10" transform="rotate(42 7 25)" fill="#7daf8e"/><ellipse cx="-3" cy="34" rx="4" ry="9" transform="rotate(-45 -3 34)" fill="#bfd588"/>${Array.from({ length: n }, (_, i) => `<ellipse cy="-9" rx="${3 + (f.kind % 4)}" ry="${9 + (f.style % 5)}" fill="${col}" transform="rotate(${(360 * i) / n})"/>`).join("")}<circle r="4" fill="#ffd877"/></g></svg>`;
}
export function specimen(c) {
  const i = Number(c.id.slice(1)),
    p = ["#96c7b0", "#cabadd", "#ffc180", "#b1a2ee"][c.world];
  return `<svg class="specimen" role="img" aria-label="${worlds[c.world]}の観測図" viewBox="0 0 140 88"><defs><clipPath id="clip${i}"><circle cx="70" cy="43" r="27"/></clipPath></defs><circle cx="70" cy="43" r="27" fill="${p}"/><g clip-path="url(#clip${i})" fill="none" stroke="#38354d" opacity=".5">${Array.from({ length: 5 }, (_, j) => (c.world === 1 ? `<circle cx="${51 + ((i * 7 + j * 13) % 42)}" cy="${25 + j * 9}" r="${3 + (j % 3)}"/>` : `<path d="M37 ${20 + j * 10} q18 ${((i % 4) + 1) * 4} 35 0 t36 -3" stroke-width="${2 + (j % 3)}"/>`)).join("")}</g><ellipse cx="70" cy="43" rx="44" ry="12" transform="rotate(-24 70 43)" stroke="${p}" fill="none" stroke-dasharray="3 3"/><path d="M18 22h7m-3.5 -3.5v7 M110 64h8m-4 -4v8" stroke="#ede9ca"/></svg>`;
}
export function map(mastery, current) {
  return `<div class="map" aria-label="航路">${worlds.map((w, i) => `<span class="${current === i ? "here" : ""} ${i === 0 || mastery[i - 1] ? "open" : ""}"><b>${mastery[i] ? "✦" : "○"}</b>${w}<small>${mastery[i]} 航海</small></span>`).join("")}</div>`;
}
export function heat(sessions) {
  const sums = {};
  for (const r of sessions)
    for (const [k, v] of Object.entries(r.miss)) sums[k] = (sums[k] || 0) + v;
  const ranked = Object.entries(sums).sort((a, b) => b[1] - a[1]);
  if (!ranked.length) return "<p>ミスしたキーはまだありません。</p>";
  const max = ranked[0][1];
  const keyboard = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"]
    .map(
      (row) =>
        "<div>" +
        [...row]
          .map(
            (k) =>
              '<span title="' +
              k +
              " · " +
              (sums[k] || 0) +
              '回" style="--intensity:' +
              (sums[k] || 0) / max +
              '">' +
              k +
              "</span>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  return (
    '<div class="keyboard" aria-hidden="true">' +
    keyboard +
    '</div><div class="heat">' +
    ranked.map(([k, v]) => `<kbd>${esc(k === " " ? "空白" : k)} <b>${v}</b></kbd>`).join("") +
    "</div>"
  );
}
