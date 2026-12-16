// Lê templates/{lang}.html e gera lib/templates.generated.ts (as páginas do cardápio, com <!--MENU--> no lugar das categorias).
import { readFileSync, writeFileSync } from "node:fs";

const langs = ["pt", "en", "es", "fr"];
const map = Object.fromEntries(langs.map((l) => [l, readFileSync(new URL(`../templates/${l}.html`, import.meta.url), "utf8")]));
const out = `// GERADO por scripts/build-templates.mjs — não editar (edite templates/*.html).\nexport const TEMPLATES: Record<"pt" | "en" | "es" | "fr", string> = ${JSON.stringify(map, null, 1)};\n`;
writeFileSync(new URL("../lib/templates.generated.ts", import.meta.url), out);
console.log("templates gerados:", langs.join(", "));
