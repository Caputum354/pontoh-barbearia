import { NextResponse, type NextRequest } from "next/server";
import { getSlots } from "@/lib/panel-api";

// Repassa ao painel o pedido de horários livres (o navegador só fala com o site).
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const query = new URLSearchParams({
    servicos: (p.get("servicos") ?? "").slice(0, 60),
    barbeiro: (p.get("barbeiro") ?? "0").slice(0, 6),
    dia: (p.get("dia") ?? "").slice(0, 10),
  });
  try {
    return NextResponse.json(await getSlots(query.toString()), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("horários indisponíveis", err);
    return NextResponse.json({ slots: [], error: "indisponível" }, { status: 502 });
  }
}
