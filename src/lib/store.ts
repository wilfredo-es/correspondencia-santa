export interface CartaRecord {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  fechaCreacion: string;
}

const MAX_CARTAS_EN_MEMORIA = 50;

const globalForStore = globalThis as unknown as {
  cartasSantaStore?: CartaRecord[];
};

function getStore(): CartaRecord[] {
  if (!globalForStore.cartasSantaStore) {
    globalForStore.cartasSantaStore = [];
  }
  return globalForStore.cartasSantaStore;
}

export function guardarCarta(
  datos: Omit<CartaRecord, "id" | "fechaCreacion">
): CartaRecord {
  const nuevaCarta: CartaRecord = {
    id: crypto.randomUUID(),
    ...datos,
    fechaCreacion: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(nuevaCarta);

  if (store.length > MAX_CARTAS_EN_MEMORIA) {
    store.length = MAX_CARTAS_EN_MEMORIA;
  }

  return nuevaCarta;
}

export function obtenerCartasRecientes(): CartaRecord[] {
  return [...getStore()];
}
