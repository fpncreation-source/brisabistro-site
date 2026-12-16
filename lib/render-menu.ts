/** Gera o HTML do cardápio com as mesmas classes do site (menu-tabs, menu-category, menu-item…). */
import { SITE } from "@/site.config";
import { pick, type Lang, type MenuItem, type SiteMenu } from "@/lib/menu";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const TEXT: Record<Lang, { unavailable: string; promo: string; featured: string; allergens: string; empty: string }> = {
  pt: { unavailable: "Indisponível no momento", promo: "Promoção", featured: "Destaque", allergens: "Contém", empty: "Cardápio em preparação." },
  en: { unavailable: "Currently unavailable", promo: "Special offer", featured: "Featured", allergens: "Contains", empty: "Menu coming soon." },
  es: { unavailable: "No disponible por ahora", promo: "Promoción", featured: "Destacado", allergens: "Contiene", empty: "Carta en preparación." },
  fr: { unavailable: "Momentanément indisponible", promo: "Promotion", featured: "À la une", allergens: "Contient", empty: "Carte en préparation." },
};

const ALLERGEN_LABEL: Record<string, Record<Lang, string>> = {
  gluten: { pt: "Glúten", en: "Gluten", es: "Gluten", fr: "Gluten" },
  trigo: { pt: "Trigo", en: "Wheat", es: "Trigo", fr: "Blé" },
  lactose: { pt: "Lactose", en: "Lactose", es: "Lactosa", fr: "Lactose" },
  leite: { pt: "Leite", en: "Milk", es: "Leche", fr: "Lait" },
  ovo: { pt: "Ovo", en: "Egg", es: "Huevo", fr: "Œuf" },
  peixe: { pt: "Peixe", en: "Fish", es: "Pescado", fr: "Poisson" },
  crustaceos: { pt: "Crustáceos", en: "Crustaceans", es: "Crustáceos", fr: "Crustacés" },
  soja: { pt: "Soja", en: "Soy", es: "Soja", fr: "Soja" },
  castanhas: { pt: "Castanhas", en: "Nuts", es: "Frutos secos", fr: "Noix" },
  amendoas: { pt: "Amêndoas", en: "Almonds", es: "Almendras", fr: "Amandes" },
  corantes: { pt: "Corantes", en: "Food dyes", es: "Colorantes", fr: "Colorants" },
};

/** "R$ 35" para valores inteiros, "R$ 35,50" para os demais. */
export function money(v: number | null): string {
  if (v == null) return "";
  return `R$ ${Number.isInteger(v) ? v : v.toFixed(2).replace(".", ",")}`;
}

/** Nomes guardados como "043. Pepperoni" viram código "043" e nome "Pepperoni". */
export function splitCode(name: string): { code: string | null; name: string } {
  const m = name.match(/^(\d{1,4})\.\s+(.+)$/);
  return m ? { code: m[1], name: m[2] } : { code: null, name };
}

function renderItem(item: MenuItem, lang: Lang): string {
  const t = TEXT[lang];
  const { code, name } = splitCode(pick(item.name, lang));
  const desc = pick(item.description, lang);
  const hasPromo = item.promoPrice != null && item.price != null && item.promoPrice < item.price;
  const custom = (lang === "pt" ? item.unavailableMsg.pt : item.unavailableMsg.en).trim();
  const allergens = item.allergens.map((a) => ALLERGEN_LABEL[a]?.[lang] ?? a);

  const price = hasPromo
    ? `<span class="price"><s class="price-old">${esc(money(item.price))}</s> ${esc(money(item.promoPrice))}</span>`
    : item.price != null || item.priceLabel
      ? `<span class="price">${item.priceLabel ? `<small class="price-label">${esc(item.priceLabel)}</small> ` : ""}${esc(money(item.price))}</span>`
      : "";
  const badges = [item.featured ? t.featured : "", hasPromo ? t.promo : ""].filter(Boolean);

  return `
        <div class="menu-item${item.available ? "" : " is-unavailable"}">
          ${code ? `<span class="code">${esc(code)}</span>` : `<span class="code"></span>`}
          <div class="name-wrap">
            <h4>${esc(name)}${badges.map((b) => ` <span class="menu-badge">${esc(b)}</span>`).join("")}</h4>
            ${desc ? `<p>${esc(desc)}</p>` : ""}
            ${item.available ? "" : `<p class="menu-unavailable">${esc(custom || t.unavailable)}</p>`}
            ${allergens.length ? `<p class="menu-allergens">${esc(t.allergens)}: ${esc(allergens.join(", "))}</p>` : ""}
          </div>
          ${price}
        </div>`;
}

/** Trecho que vai no lugar do cardápio escrito à mão: abas de categorias + categorias com os itens. */
export function renderMenu(menu: SiteMenu | null, lang: Lang): string {
  if (!menu || menu.categories.length === 0) return `<p class="menu-empty">${esc(TEXT[lang].empty)}</p>`;

  // Ids estáveis (nome em português), iguais em todos os idiomas, para os links #massas, #pizzas… funcionarem.
  const used = new Set<string>();
  const ids = menu.categories.map((c) => {
    const base = slugify(c.name.pt || c.name[lang] || "categoria") || "categoria";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  });
  const aliasFor = (id: string) =>
    Object.entries(SITE.legacyAnchors)
      .filter(([, target]) => target === id)
      .map(([alias]) => `<span id="${esc(alias)}" class="anchor-alias"></span>`)
      .join("");

  const tabs = menu.categories
    .map((c, i) => `<button type="button" data-target="${esc(ids[i])}"${i === 0 ? ' class="is-active"' : ""}>${esc(pick(c.name, lang))}</button>`)
    .join("\n      ");

  const cats = menu.categories
    .map((c, i) => {
      const desc = pick(c.description, lang);
      return `
    <div class="menu-category" id="${esc(ids[i])}">${aliasFor(ids[i])}
      <div class="cat-head">
        <h2>${esc(pick(c.name, lang))}</h2>
      </div>
${desc ? `      <p class="cat-desc">${esc(desc)}</p>\n` : ""}      <div class="menu-list">${c.items.map((it) => renderItem(it, lang)).join("")}
      </div>
    </div>`;
    })
    .join("\n");

  return `<div class="menu-tabs" role="tablist" aria-label="${esc(lang === "pt" ? "Categorias do cardápio" : lang === "en" ? "Menu categories" : lang === "es" ? "Categorías de la carta" : "Catégories de la carte")}">
      ${tabs}
    </div>
${cats}`;
}
