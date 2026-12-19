import { NextResponse } from "next/server";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientesFirestore(20);
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al obtener las cartas recientes de Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las cartas recientes en este momento." },
      { status: 500 }
    );
  }
}
