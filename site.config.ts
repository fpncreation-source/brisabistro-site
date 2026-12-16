/**
 * Configuração do site (um site por restaurante). Para criar outro site a partir deste modelo,
 * troque o slug do restaurante (ou a variável SITE_RESTAURANT_SLUG) e as páginas em /public.
 */
export const SITE = {
  /** Slug do restaurante no banco (tabela restaurants). Só os dados deste restaurante são lidos. */
  restaurantSlug: process.env.SITE_RESTAURANT_SLUG || "brisa-bistro",
  /** Segundos até uma página do cardápio ser regenerada, caso não receba aviso de atualização. */
  revalidateSeconds: 300,
  /** Âncoras antigas (#peixes, #vinhos…) que os links do site ainda usam: apontam para o id da categoria atual. */
  legacyAnchors: { peixes: "peixes-e-frutos-do-mar", vinhos: "vinho-em-taca-e-sangria" } as Record<string, string>,
};
