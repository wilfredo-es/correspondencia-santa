"use client";

import { useState, type FormEvent } from "react";

const MAX_CARACTERES = 500;

const SUGERENCIAS_RAPIDAS = [
  "Deseo mucha salud y alegría para toda mi familia.",
  "Este año me esforcé mucho y quiero agradecer por todo lo bueno.",
  "Me gustaría recibir un libro de aventuras para leer junto al árbol.",
  "Mando un saludo especial a los elfos y a Rodolfo en el Polo Norte.",
];

interface FormularioCartaProps {
  enviando: boolean;
  errorServidor: string | null;
  onEnviar: (datos: {
    nombre: string;
    ciudad: string;
    carta: string;
  }) => Promise<boolean>;
}

export function FormularioCarta({
  enviando,
  errorServidor,
  onEnviar,
}: FormularioCartaProps) {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  const aplicarSugerencia = (sugerencia: string) => {
    setErrorLocal(null);
    setCarta((actual) => {
      const limpio = actual.trim();
      if (!limpio) {
        return sugerencia.slice(0, MAX_CARACTERES);
      }
      if (limpio.includes(sugerencia)) {
        return actual;
      }
      const combinado = `${limpio} ${sugerencia}`;
      return combinado.slice(0, MAX_CARACTERES);
    });
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorLocal(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setErrorLocal(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARACTERES) {
      setErrorLocal(
        `Tu carta no puede superar los ${MAX_CARACTERES} caracteres.`,
      );
      return;
    }

    const exito = await onEnviar({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
    });

    if (exito) {
      setCarta("");
    }
  };

  const mensajeError = errorLocal ?? errorServidor;
  const caracteresRestantes = MAX_CARACTERES - carta.length;

  return (
    <section
      aria-labelledby="titulo-formulario"
      className="rounded-2xl border border-[#e6d8c3] bg-card p-6 sm:p-8 shadow-sm"
    >
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pine-light px-3 py-1 text-xs font-semibold tracking-wide text-pine uppercase">
          <span aria-hidden="true">✉️</span> Correo Expreso Polar
        </span>
        <h2
          id="titulo-formulario"
          className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-ink"
        >
          Escribe tu carta para Santa
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-muted">
          Cuéntale a Santa quién eres, desde dónde escribes y tus deseos para
          esta Navidad.
        </p>
      </div>

      <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="nombre"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Tu nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              maxLength={80}
              required
              disabled={enviando}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Sofía Martínez"
              className="w-full rounded-xl border border-[#d6c4aa] bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-[#8c7a6e] focus:border-cranberry focus:outline-none focus:ring-2 focus:ring-cranberry/25 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="ciudad"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Tu ciudad
            </label>
            <input
              id="ciudad"
              name="ciudad"
              type="text"
              maxLength={80}
              required
              disabled={enviando}
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              placeholder="Ej. Guadalajara"
              className="w-full rounded-xl border border-[#d6c4aa] bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-[#8c7a6e] focus:border-cranberry focus:outline-none focus:ring-2 focus:ring-cranberry/25 disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="carta"
              className="block text-sm font-semibold text-ink"
            >
              Tu carta para Santa
            </label>
            <span
              className={`text-xs font-medium ${
                caracteresRestantes <= 40 ? "text-cranberry" : "text-muted"
              }`}
              aria-live="polite"
            >
              {carta.length} / {MAX_CARACTERES}
            </span>
          </div>
          <textarea
            id="carta"
            name="carta"
            rows={5}
            maxLength={MAX_CARACTERES}
            required
            disabled={enviando}
            value={carta}
            onChange={(e) => setCarta(e.target.value)}
            placeholder="Querido Santa, este año quiero contarte..."
            className="w-full resize-y rounded-xl border border-[#d6c4aa] bg-white px-3.5 py-3 text-base leading-relaxed text-ink placeholder:text-[#8c7a6e] focus:border-cranberry focus:outline-none focus:ring-2 focus:ring-cranberry/25 disabled:opacity-60"
          />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">
            Sugerencias rápidas
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
              <button
                key={sugerencia}
                type="button"
                disabled={enviando}
                onClick={() => aplicarSugerencia(sugerencia)}
                className="rounded-full border border-[#d6c4aa] bg-parchment px-3 py-1.5 text-left text-xs sm:text-sm font-medium text-ink transition hover:border-pine hover:bg-pine-light hover:text-pine focus:outline-none focus:ring-2 focus:ring-pine/30 disabled:opacity-50 cursor-pointer"
              >
                + {sugerencia}
              </button>
            ))}
          </div>
        </div>

        {mensajeError && (
          <div
            role="alert"
            className="rounded-xl border border-cranberry/30 bg-cranberry/10 px-4 py-3 text-sm font-medium text-cranberry-dark"
          >
            {mensajeError}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-xl bg-cranberry px-5 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-cranberry-dark focus:outline-none focus:ring-2 focus:ring-cranberry focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {enviando
            ? "Los elfos están entregando tu carta..."
            : "Enviar carta al Polo Norte"}
        </button>
      </form>
    </section>
  );
}
