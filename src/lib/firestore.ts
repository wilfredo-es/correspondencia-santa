import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-yinw6x";
const COLECCION_CARTAS = "cartas";

export interface CartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

export interface CartaRecienteFirestore {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

export interface CartaGuardadaFirestore extends CartaRecienteFirestore {
  carta: string;
}

const globalForFirestore = globalThis as unknown as {
  firestoreClient?: Firestore;
};

function getFirestoreClient(): Firestore {
  if (!globalForFirestore.firestoreClient) {
    // Usa Application Default Credentials (ADC) automáticamente en Cloud Run o en local.
    globalForFirestore.firestoreClient = new Firestore({
      projectId: PROJECT_ID,
    });
  }
  return globalForFirestore.firestoreClient;
}

function normalizarCreatedAt(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string" && valor.trim().length > 0) {
    return valor;
  }
  return new Date().toISOString();
}

/**
 * Guarda una carta y la respuesta de Santa en la colección `cartas` de Firestore.
 */
export async function guardarCartaEnFirestore(
  datos: CartaFirestoreInput
): Promise<CartaGuardadaFirestore> {
  const db = getFirestoreClient();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: datos.respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });

  return {
    id: docRef.id,
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: datos.respuesta,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Obtiene las cartas más recientes ordenadas por `createdAt` descendente.
 */
export async function obtenerCartasRecientesFirestore(
  limite = 20
): Promise<CartaRecienteFirestore[]> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .select("nombre", "ciudad", "respuesta", "createdAt")
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: normalizarCreatedAt(data.createdAt),
    };
  });
}
