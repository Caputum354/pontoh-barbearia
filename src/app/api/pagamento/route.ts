import { NextResponse, type NextRequest } from "next/server";
import { getPayStatus } from "@/lib/panel-api";

// Repassa ao painel a pergunta "o Pix já foi pago?" (o navegador só fala com o site).
export async function GET(req: NextRequest) {
  const t = (req.nextUrl.searchParams.get("t") ?? "").slice(0, 64);
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(t)) return NextResponse.json({ error: "inválido" }, { status: 400 });
  try {
    const s = await getPayStatus(t);
    if (!s) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    return NextResponse.json(s, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("situação do Pix indisponível", err);
    return NextResponse.json({ error: "indisponível" }, { status: 502 });
  }
}
