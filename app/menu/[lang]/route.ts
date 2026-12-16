import { notFound } from "next/navigation";
import { SITE } from "@/site.config";
import { getSiteMenu, isLang } from "@/lib/menu";
import { renderMenu } from "@/lib/render-menu";
import { TEMPLATES } from "@/lib/templates.generated";

// Página estática regenerada a cada SITE.revalidateSeconds (ou na hora, quando o admin avisa em /api/revalidate).
export const dynamic = "force-static";
export const revalidate = 300; // = SITE.revalidateSeconds (a configuração de rota precisa ser um valor literal)

export function generateStaticParams() {
  return [{ lang: "pt" }, { lang: "en" }, { lang: "es" }, { lang: "fr" }];
}

export async function GET(_req: Request, ctx: { params: Promise<{ lang: string }> }) {
  const { lang } = await ctx.params;
  if (!isLang(lang)) notFound();
  const menu = await getSiteMenu(SITE.restaurantSlug);
  const html = TEMPLATES[lang].replace("<!--MENU-->", () => renderMenu(menu, lang));
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
