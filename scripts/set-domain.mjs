// Troca o endereço do site em todas as páginas (canonical, hreflang, og:url, sitemap, robots).
// Uso: node scripts/set-domain.mjs https://www.exemplo.com.br
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const target = (process.argv[2] || "").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+$/i.test(target)) {
  console.error("Informe o endereço completo, ex.: node scripts/set-domain.mjs https://www.exemplo.com.br");
  process.exit(1);
}
const pattern = /https:\/\/(www\.)?brisabistro[a-z]*\.com\.br/g;
let files = 0, hits = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== "img") walk(p); continue; }
    if (!/\.(html|xml|txt|webmanifest)$/.test(name)) continue;
    const s = readFileSync(p, "utf8");
    const n = (s.match(pattern) || []).length;
    if (n) { writeFileSync(p, s.replace(pattern, target)); files++; hits += n; }
  }
};
for (const d of ["public", "templates"]) walk(new URL(`../${d}`, import.meta.url).pathname);
console.log(`${hits} ocorrências trocadas em ${files} arquivos → ${target}`);
console.log("Rode também: npm run templates");
