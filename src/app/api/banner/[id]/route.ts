import { getBannerImage } from "@/lib/panel-api";

// Imagem do banner de promoção. O número muda a cada imagem nova, então pode ficar guardada no navegador por muito tempo.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("não encontrado", { status: 404 });
  try {
    const res = await getBannerImage(id);
    if (!res.ok) return new Response("não encontrado", { status: 404 });
    return new Response(await res.arrayBuffer(), {
      headers: { "content-type": res.headers.get("content-type") ?? "image/webp", "cache-control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("indisponível", { status: 502 });
  }
}
