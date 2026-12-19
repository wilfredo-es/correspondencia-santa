"use client";

import { useEffect, useState } from "react";
import type { CartaGuardada } from "@/lib/santa";
import { BuzonPostal, type PestanaBuzon } from "./BuzonPostal";
import { FormularioCarta } from "./FormularioCarta";

export function CorrespondenciaClient() {
  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [postalActual, setPostalActual] = useState<CartaGuardada | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaGuardada[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  useEffect(() => {
    let activo = true;

    async function cargarInicial() {
      try {
        const res = await fetch("/api/cartas", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaGuardada[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Si falla la carga inicial, mantenemos el estado actual sin bloquear el formulario.
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    void cargarInicial();
    return () => {
      activo = false;
    };
  }, []);

  const manejarEnvio = async (datos: {
    nombre: string;
    ciudad: string;
    carta: string;
  }): Promise<boolean> => {
    setEnviando(true);
    setErrorServidor(null);
    setPestanaActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      const data = (await res.json()) as {
        carta?: CartaGuardada;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setErrorServidor(
          data.error ?? "No se pudo entregar tu carta. Intenta de nuevo.",
        );
        return false;
      }

      setPostalActual(data.carta);
      setCartasRecientes((previas) => [data.carta!, ...previas]);
      return true;
    } catch {
      setErrorServidor(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta de nuevo.",
      );
      return false;
    } finally {
      setEnviando(false);
    }
  };

  const manejarSeleccionCarta = (carta: CartaGuardada) => {
    setPostalActual(carta);
    setPestanaActiva("postal");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
      <FormularioCarta
        enviando={enviando}
        errorServidor={errorServidor}
        onEnviar={manejarEnvio}
      />

      <BuzonPostal
        pestanaActiva={pestanaActiva}
        onCambiarPestana={setPestanaActiva}
        enviando={enviando}
        postalActual={postalActual}
        cartasRecientes={cartasRecientes}
        cargandoRecientes={cargandoRecientes}
        onSeleccionarCarta={manejarSeleccionCarta}
      />
    </div>
  );
}
