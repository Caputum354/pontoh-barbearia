"use server";

import { headers } from "next/headers";
import { postBooking, type BookingInput, type BookingResult } from "@/lib/panel-api";

export async function book(input: BookingInput & { website?: string }): Promise<BookingResult> {
  // Campo escondido: só robôs preenchem.
  if (input.website) return { ok: false, error: "Não foi possível agendar." };
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  try {
    return await postBooking(
      {
        serviceIds: Array.isArray(input.serviceIds) ? input.serviceIds.map(Number).slice(0, 6) : [],
        barberId: Number(input.barberId) || 0,
        day: String(input.day).slice(0, 10),
        min: Number(input.min),
        name: String(input.name ?? "").slice(0, 80),
        phone: String(input.phone ?? "").slice(0, 30),
        optin: input.optin === true,
      },
      ip,
    );
  } catch (err) {
    console.error("agendamento falhou", err);
    return { ok: false, error: "Não conseguimos agendar agora. Tente de novo em instantes." };
  }
}
