"use client";

import type { CartaGuardada } from "@/lib/santa";

export type PestanaBuzon = "postal" | "recientes";

interface BuzonPostalProps {
  pestanaActiva: PestanaBuzon;
  onCambiarPestana: (pestana: PestanaBuzon) => void;
  enviando: boolean;
  postalActual: CartaGuardada | null;
  cartasRecientes: CartaGuardada[];
  cargandoRecientes: boolean;
  onSeleccionarCarta: (carta: CartaGuardada) => void;
}

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function BuzonPostal({
  pestanaActiva,
  onCambiarPestana,
  enviando,
  postalActual,
  cartasRecientes,
  cargandoRecientes,
  onSeleccionarCarta,
}: BuzonPostalProps) {
  return (
    <section
      aria-labelledby="titulo-buzon"
      className="rounded-2xl border border-[#e6d8c3] bg-card p-6 sm:p-8 shadow-sm flex flex-col"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#eadfce] pb-4 mb-6">
        <div>
          <h2
            id="titulo-buzon"
            className="font-serif text-2xl font-bold text-ink"
          >
            Buzón Postal Navideño
          </h2>
          <p className="text-sm text-muted">
            Correspondencia oficial del taller de Santa
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Vistas del buzón postal"
          className="inline-flex rounded-xl bg-parchment p-1 border border-[#e2d4be]"
        >
          <button
            role="tab"
            type="button"
            aria-selected={pestanaActiva === "postal"}
            onClick={() => onCambiarPestana("postal")}
            className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
              pestanaActiva === "postal"
                ? "bg-pine text-white shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            Postal de Santa
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={pestanaActiva === "recientes"}
            onClick={() => onCambiarPestana("recientes")}
            className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
              pestanaActiva === "recientes"
                ? "bg-pine text-white shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            Cartas recientes ({cartasRecientes.length})
          </button>
        </div>
      </div>

      {enviando ? (
        <div
          role="status"
          aria-live="polite"
          className="flex-1 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/60 bg-gold-soft/40 p-8 text-center min-h-[320px]"
        >
          <div
            aria-hidden="true"
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cranberry text-2xl text-white shadow-sm animate-bounce"
          >
            🛷
          </div>
          <p className="font-serif text-xl font-bold text-ink">
            Los elfos están entregando tu carta...
          </p>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Tu sobre va camino al Polo Norte entre cascabeles y polvo de
            estrellas.
          </p>
        </div>
      ) : pestanaActiva === "postal" ? (
        postalActual ? (
          <div className="flex-1">
            <article className="airmail-border rounded-2xl p-2 shadow-md">
              <div className="rounded-xl bg-[#fffcf5] p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eadfce] pb-4 mb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-cranberry">
                      Correo Aéreo • Polo Norte
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-ink">
                      Para: {postalActual.nombre}
                    </h3>
                    <p className="text-sm font-medium text-muted">
                      Destino: {postalActual.ciudad}
                    </p>
                  </div>

                  <div className="flex flex-col items-center rounded-xl border-2 border-cranberry/70 bg-parchment px-3.5 py-2 text-center rotate-2">
                    <span className="text-lg" aria-hidden="true">
                      🎄
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cranberry">
                      Sello Polar
                    </span>
                    <span className="text-[10px] font-medium text-pine">
                      Taller Oficial
                    </span>
                  </div>
                </div>

                <div className="whitespace-pre-line text-base leading-relaxed text-ink">
                  {postalActual.respuesta}
                </div>

                <div className="mt-6 pt-4 border-t border-dashed border-[#dfd0b8] flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    Matasellos: {formatearFecha(postalActual.createdAt)}
                  </span>
                  <span className="font-semibold text-pine">
                    ✓ Entregada por los elfos postales
                  </span>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6c4aa] bg-parchment/70 p-8 text-center min-h-[320px]">
            <span className="text-4xl mb-3" aria-hidden="true">
              📮
            </span>
            <h3 className="font-serif text-xl font-bold text-ink">
              Tu buzón está esperando
            </h3>
            <p className="mt-2 max-w-sm text-sm sm:text-base text-muted">
              Completa el formulario de la izquierda y envía tu carta para recibir
              aquí la postal navideña de Santa Claus.
            </p>
          </div>
        )
      ) : (
        <div className="flex-1 space-y-3 max-h-[480px] overflow-y-auto pr-1">
          {cargandoRecientes ? (
            <p className="py-12 text-center text-sm text-muted">
              Cargando cartas recientes del buzón...
            </p>
          ) : cartasRecientes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d6c4aa] bg-parchment/70 p-8 text-center">
              <p className="font-serif text-lg font-bold text-ink">
                Aún no hay cartas en el buzón
              </p>
              <p className="mt-1 text-sm text-muted">
                ¡Sé la primera persona en enviar su carta al Polo Norte!
              </p>
            </div>
          ) : (
            cartasRecientes.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#e6d8c3] bg-parchment/60 p-4 transition hover:border-pine/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-ink">
                      {item.nombre}{" "}
                      <span className="font-normal text-muted">
                        desde {item.ciudad}
                      </span>
                    </h3>
                    <p className="text-xs text-muted">
                      {formatearFecha(item.createdAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSeleccionarCarta(item)}
                    className="rounded-lg border border-pine/30 bg-white px-3 py-1.5 text-xs font-semibold text-pine transition hover:bg-pine hover:text-white cursor-pointer"
                  >
                    Ver postal
                  </button>
                </div>

                <p className="mt-2.5 text-sm text-ink/90 line-clamp-3">
                  {item.carta ? `“${item.carta}”` : item.respuesta}
                </p>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
