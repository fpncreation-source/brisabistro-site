# Brisa Bistrô — site

Site do Brisa Bistrô (modelo de site para restaurantes com domínio próprio).
Páginas institucionais em HTML estático (`public/`, nos 4 idiomas). **O cardápio vem do banco do visit-amontada.com**:
quem edita preços, itens, traduções, destaques e disponibilidade é o admin do visit-amontada — aqui só se lê.

## Como funciona
- `/cardapio.html` e `/{en,es,fr}/cardapio.html` → `app/menu/[lang]/route.ts` (reescritas em `next.config.ts`; o endereço no navegador não muda).
- `templates/{pt,en,es,fr}.html` = páginas do cardápio sem as categorias (marcador `<!--MENU-->`). `npm run templates` gera `lib/templates.generated.ts` (roda sozinho antes de `dev`/`build`).
- `lib/menu.ts` lê com a chave pública (RLS: só cardápio publicado e itens ativos) apenas o restaurante `SITE_RESTAURANT_SLUG`.
- `lib/render-menu.ts` monta as abas e itens com as mesmas classes do design original.
- Páginas estáticas regeneradas a cada 5 min; `POST /api/revalidate` (`Authorization: Bearer $REVALIDATE_SECRET`) atualiza na hora.

## Variáveis de ambiente
Veja `.env.example`.

## Trocar o domínio
`node scripts/set-domain.mjs https://www.seudominio.com.br && npm run templates` (canonical, hreflang, sitemap, robots).

## Novo restaurante a partir deste modelo
Copie o repositório, troque `SITE_RESTAURANT_SLUG`, as páginas de `public/` e `templates/`.
