import { readFile, writeFile, mkdir, copyFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
async function tree(dir) {
  return (
    await Promise.all(
      (await readdir(dir, { withFileTypes: true })).map((e) =>
        e.isDirectory() ? tree(dir + "/" + e.name) : dir + "/" + e.name,
      ),
    )
  ).flat();
}
const files = [
  "index.html",
  "style.css",
  "manifest.webmanifest",
  ...(await tree("src")),
  ...(await tree("art")),
].sort();
const hash = createHash("sha256");
for (const path of files) hash.update(path).update(await readFile(path));
const template = await readFile("tools/worker.template", "utf8");
const worker = template
  .replace("VERSION", hash.update(template).digest("hex").slice(0, 16))
  .replace("FILES", JSON.stringify(files));
await writeFile("sw.js", worker);
for (const path of [...files, "sw.js"]) {
  await mkdir("dist/" + path.split("/").slice(0, -1).join("/"), { recursive: true });
  await copyFile(path, "dist/" + path);
}
console.log("Built " + (files.length + 1) + " static files");
