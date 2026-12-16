import { createClient } from "@supabase/supabase-js";

// Chaves PÚBLICAS do Supabase do visit-amontada (as mesmas que o navegador do visit-amontada.com já usa).
// Podem ser sobrescritas pelas variáveis de ambiente; o acesso é protegido pelas regras RLS do banco.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://yxmjeqsokdyvssumuvlr.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_HC79Ojtr3xo98jswvwYFOw_6U47LQkj";

/** Cliente anônimo, só leitura: as regras de acesso (RLS) do banco só entregam cardápios publicados e itens ativos. */
export function publicClient() {
  return createClient(url, key, { auth: { persistSession: false } });
}
