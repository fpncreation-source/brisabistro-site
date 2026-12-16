import { revalidatePath } from "next/cache";
import { LANGS } from "@/lib/menu";

/**
 * Aviso de que o cardápio mudou (enviado pelo admin do visit-amontada).
 * Exige o cabeçalho Authorization: Bearer <REVALIDATE_SECRET>.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Não autorizado", { status: 401 });
  for (const l of LANGS) revalidatePath(`/menu/${l}`);
  return Response.json({ ok: true, revalidated: LANGS.map((l) => `/menu/${l}`) });
}
