import { revalidatePath, revalidateTag } from "next/cache";
import { isFromPanel } from "@/lib/panel-api";

// O painel chama aqui quando serviços, preços ou barbeiros mudam: o site se atualiza na hora.
export async function POST(req: Request) {
  if (!isFromPanel(req)) return Response.json({ error: "não autorizado" }, { status: 401 });
  revalidateTag("catalogo", { expire: 0 });
  revalidatePath("/");
  return Response.json({ ok: true });
}
