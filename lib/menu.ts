/** Cardápio do restaurante deste site, lido do Supabase com a chave pública (só leitura). */
import { publicClient } from "@/lib/supabase";

export const LANGS = ["pt", "en", "es", "fr"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);

export type Multi = Record<Lang, string>;
export type MenuItem = {
  id: string;
  name: Multi;
  description: Multi;
  price: number | null;
  priceLabel: string | null;
  promoPrice: number | null;
  featured: boolean;
  available: boolean;
  unavailableMsg: { pt: string; en: string };
  allergens: string[];
  order: number;
};
export type MenuCategory = { id: string; name: Multi; description: Multi; order: number; items: MenuItem[] };
export type SiteMenu = { restaurantName: string; categories: MenuCategory[] };

/** Texto no idioma pedido; se estiver vazio, cai para o português. */
export const pick = (m: Multi, lang: Lang) => (m[lang] || "").trim() || (m.pt || "").trim();

/* eslint-disable @typescript-eslint/no-explicit-any -- linhas cruas do Supabase */
const multi = (r: any, base: string): Multi => ({
  pt: String(r[`${base}_pt`] ?? ""),
  en: String(r[`${base}_en`] ?? ""),
  es: String(r[`${base}_es`] ?? ""),
  fr: String(r[`${base}_fr`] ?? ""),
});
const num = (v: any) => (v == null || v === "" ? null : Number(v));

/** Monta o cardápio a partir das linhas cruas do banco (separado da leitura para poder ser testado sem rede). */
export function buildSiteMenu(restaurantName: string, catRows: any[], itemRows: any[]): SiteMenu {
  const mappedItems: (MenuItem & { categoryId: string })[] = itemRows
    .filter((i) => i.active !== false)
    .map((i) => ({
      id: i.id,
      categoryId: i.category_id,
      name: multi(i, "name"),
      description: multi(i, "description"),
      price: num(i.price),
      priceLabel: i.price_label?.toString().trim() || null,
      promoPrice: num(i.promo_price),
      featured: i.featured === true,
      available: i.available !== false,
      unavailableMsg: { pt: i.unavailable_msg_pt ?? "", en: i.unavailable_msg_en ?? "" },
      allergens: Array.isArray(i.allergens) ? i.allergens.filter((a: unknown) => typeof a === "string") : [],
      order: i.display_order ?? 0,
    }));
  const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;
  const categories: MenuCategory[] = catRows
    .filter((c) => c.active !== false)
    .map((c) => ({ id: c.id, name: multi(c, "name"), description: multi(c, "description"), order: c.display_order ?? 0, items: [] as MenuItem[] }))
    .sort(byOrder)
    .map((c) => ({ ...c, items: mappedItems.filter((i) => i.categoryId === c.id).sort(byOrder) }))
    .filter((c) => c.items.length > 0);
  return { restaurantName, categories };
}

export async function getSiteMenu(slug: string): Promise<SiteMenu | null> {
  const db = publicClient();
  const { data: r } = await db
    .from("restaurants")
    .select("id,name,menu_plan_enabled,menu_published")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (!r || r.menu_plan_enabled !== true || r.menu_published !== true) return null;

  const [cats, items] = await Promise.all([
    db.from("menu_categories").select("*").eq("restaurant_id", r.id),
    db.from("menu_items").select("*").eq("restaurant_id", r.id),
  ]);
  if (cats.error || items.error) throw new Error("Não foi possível ler o cardápio.");
  return buildSiteMenu(r.name, cats.data || [], items.data || []);
}
