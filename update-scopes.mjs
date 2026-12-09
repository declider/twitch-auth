// Regenerates the <fieldset> of scopes in index.html from Twitch's docs.
// Keeps the checked state of scopes that still exist. Run: node update-scopes.mjs
import { readFile, writeFile } from "node:fs/promises";

const DOCS = "https://dev.twitch.tv/docs/authentication/scopes.md";
const FILE = new URL("./index.html", import.meta.url);

const md = await (await fetch(DOCS)).text();
const scopes = [...md.matchAll(/^- `([^`]+)` — (.+)$/gm)].map(([, id, desc]) => ({ id, desc }));
if (scopes.length < 30) throw new Error(`only ${scopes.length} scopes parsed, docs format probably changed`);
if (new Set(scopes.map((s) => s.id)).size !== scopes.length) throw new Error("duplicate scope ids parsed");
if (scopes.some((s) => !/^[a-z0-9:_-]+$/.test(s.id))) throw new Error("unexpected scope id format parsed");

let html = await readFile(FILE, "utf8");
const nl = html.includes("\r\n") ? "\r\n" : "\n";
const checked = new Set([...html.matchAll(/id="([^"]+)" class="scope"[^>]*\bchecked\b/g)].map((m) => m[1]));

const esc = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const block = scopes
  .map(({ id, desc }) => [
    "\t\t\t\t<label>",
    `\t\t\t\t\t<input type="checkbox" id="${esc(id)}" class="scope" title="${esc(desc)}"${checked.has(id) ? " checked" : ""}>`,
    `\t\t\t\t\t${esc(id)}`,
    "\t\t\t\t</label>",
  ].join(nl))
  .join(nl);

const open = "<fieldset>";
const start = html.indexOf(open);
const end = html.indexOf("</fieldset>", start);
if (start < 0 || end < 0) throw new Error("no <fieldset>...</fieldset> in index.html");

html = html.slice(0, start + open.length) + nl + block + nl + "\t\t\t" + html.slice(end);
await writeFile(FILE, html);
console.log(`wrote ${scopes.length} scopes (${checked.size} checked before, ${scopes.filter((s) => checked.has(s.id)).length} kept)`);
