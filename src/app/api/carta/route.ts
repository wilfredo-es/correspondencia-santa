import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { guardarCartaEnFirestore } from "@/lib/firestore";

export const runtime = "nodejs";

const GEMINI_MODEL = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-yinw6x";
const LOCATION = "global";
const MAX_CARACTERES_CARTA = 500;

const SYSTEM_INSTRUCTION = `Eres Santa Claus respondiendo personalmente desde tu taller en el Polo Norte.
Escribe siempre en español cálido, alegre y mágico, apropiado para todas las edades.
- Dirígete a la persona por su nombre y menciona su ciudad de manera natural.
- Responde directamente a los deseos, anécdotas o agradecimientos incluidos en su carta.
- Puedes mencionar brevemente a los elfos, el trineo, las galletas o a Rodolfo cuando quede natural.
- Redacta una postal breve (2 a 3 párrafos cortos, aprox. 100 a 160 palabras) en texto plano sin Markdown ni asteriscos.
- Incluye un saludo festivo, una posdata cariñosa opcional y termina firmando como "Santa Claus, Polo Norte".`;

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      vertexai: true,
      project: PROJECT_ID,
      location: LOCATION,
    });
  }
  return aiClient;
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARACTERES_CARTA) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARACTERES_CARTA} caracteres (actual: ${carta.length}).`,
      },
      { status: 400 }
    );
  }

  try {
    const ai = getAIClient();
    const prompt = `Nombre del remitente: ${nombre}
Ciudad: ${ciudad}
Carta para Santa:
${carta}`;

    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    const respuesta = result.text?.trim();

    if (!respuesta) {
      console.error("Vertex AI devolvió una respuesta vacía.");
      return NextResponse.json(
        {
          error:
            "Santa Claus no pudo escribir su respuesta en este momento. Intenta de nuevo.",
        },
        { status: 502 }
      );
    }

    let registro = {
      id: crypto.randomUUID(),
      nombre,
      ciudad,
      carta,
      respuesta,
      createdAt: new Date().toISOString(),
    };

    try {
      registro = await guardarCartaEnFirestore({
        nombre,
        ciudad,
        carta,
        respuesta,
      });
    } catch (firestoreError) {
      console.error("Error al guardar la carta en Firestore:", firestoreError);
    }

    return NextResponse.json({ respuesta, carta: registro }, { status: 200 });
  } catch (error) {
    console.error("Error al generar la respuesta de Santa:", error);
    return NextResponse.json(
      {
        error:
          "No pudimos comunicarnos con el taller de Santa en este momento. Intenta de nuevo más tarde.",
      },
      { status: 500 }
    );
  }
}
