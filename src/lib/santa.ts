export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaGuardada {
  id: string;
  nombre: string;
  ciudad: string;
  carta?: string;
  respuesta: string;
  createdAt: string;
}
