import type { NextConfig } from "next";

/**
 * As páginas institucionais são HTML estático em /public e mantêm os endereços de sempre (/index.html, /en/sobre.html…).
 * Só o cardápio é gerado a partir do banco: /cardapio.html e /<idioma>/cardapio.html apontam para /menu/<idioma>.
 */
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/", destination: "/index.html" },
      { source: "/bio", destination: "/bio/index.html" },
      { source: "/nova.html", destination: "/index.html" }, // a página inicial atual declara /nova.html como endereço canônico
      { source: "/cardapio.html", destination: "/menu/pt" },
      ...(["en", "es", "fr"] as const).flatMap((l) => [
        { source: `/${l}`, destination: `/${l}/index.html` },
        { source: `/${l}/`, destination: `/${l}/index.html` },
        { source: `/${l}/cardapio.html`, destination: `/menu/${l}` },
      ]),
    ];
  },
};

export default nextConfig;
