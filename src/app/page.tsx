"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { CartaGuardada } from "@/lib/santa";

const MAX_CARACTERES = 500;

const SUGERENCIAS_RAPIDAS = [
  "Deseo mucha salud, paz y alegría para toda mi familia.",
  "Este año me esforcé mucho y ayudé en casa todo lo que pude.",
  "Me encantaría recibir un libro de aventuras para leer en invierno.",
  "Dejaré galletas tibias para ti y zanahorias frescas para Rodolfo.",
];

type PestanaBuzon = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaGuardada | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaGuardada[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  const cargarCartasRecientes = useCallback(async () => {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaGuardada[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial; se reintenta al enviar o cambiar pestaña
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  const agregarSugerencia = (texto: string) => {
    setErrorFormulario(null);
    setCarta((actual) => {
      const base = actual.trim();
      if (!base) return texto.slice(0, MAX_CARACTERES);
      if (base.includes(texto)) return actual;
      const combinado = `${base} ${texto}`;
      return combinado.slice(0, MAX_CARACTERES);
    });
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorFormulario(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setErrorFormulario(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARACTERES) {
      setErrorFormulario(
        `Tu carta no puede superar los ${MAX_CARACTERES} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setPestanaActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaGuardada;
        error?: string;
      };

      if (!res.ok || typeof data.respuesta !== "string" || !data.respuesta) {
        setErrorFormulario(
          data.error ?? "No pudimos enviar tu carta. Intenta de nuevo."
        );
        return;
      }

      const registro: CartaGuardada = data.carta ?? {
        id: crypto.randomUUID(),
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta: data.respuesta,
        createdAt: new Date().toISOString(),
      };

      setPostalActual({ ...registro, respuesta: data.respuesta });
      setCarta("");
      await cargarCartasRecientes();
    } catch {
      setErrorFormulario(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  };

  const LUCES_CIELO = [
    { top: "8%", left: "6%", delay: "0s", size: "h-2 w-2" },
    { top: "14%", left: "18%", delay: "0.7s", size: "h-1.5 w-1.5" },
    { top: "10%", left: "34%", delay: "1.4s", size: "h-2.5 w-2.5" },
    { top: "16%", left: "52%", delay: "0.3s", size: "h-1.5 w-1.5" },
    { top: "9%", left: "68%", delay: "1.1s", size: "h-2 w-2" },
    { top: "15%", left: "82%", delay: "1.9s", size: "h-2.5 w-2.5" },
    { top: "11%", left: "93%", delay: "0.5s", size: "h-1.5 w-1.5" },
    { top: "24%", left: "12%", delay: "1.6s", size: "h-1.5 w-1.5" },
    { top: "22%", left: "89%", delay: "0.9s", size: "h-2 w-2" },
  ];

  const ESTRELLAS = [
    { top: "12%", left: "24%", delay: "0.2s", size: "text-sm" },
    { top: "7%", left: "46%", delay: "1.1s", size: "text-base" },
    { top: "18%", left: "61%", delay: "0.6s", size: "text-xs" },
    { top: "13%", left: "76%", delay: "1.7s", size: "text-sm" },
    { top: "21%", left: "39%", delay: "2.1s", size: "text-xs" },
  ];

  const COPOS_NIEVE = [
    { left: "4%", duration: "13s", delay: "-2s", size: "text-sm", simbolo: "❄" },
    { left: "11%", duration: "16s", delay: "-7s", size: "text-xs", simbolo: "✻" },
    { left: "19%", duration: "11s", delay: "-4s", size: "text-base", simbolo: "❄" },
    { left: "28%", duration: "15s", delay: "-9s", size: "text-xs", simbolo: "✻" },
    { left: "37%", duration: "12s", delay: "-1s", size: "text-sm", simbolo: "❄" },
    { left: "45%", duration: "17s", delay: "-11s", size: "text-xs", simbolo: "✻" },
    { left: "54%", duration: "13s", delay: "-5s", size: "text-base", simbolo: "❄" },
    { left: "63%", duration: "14s", delay: "-8s", size: "text-xs", simbolo: "✻" },
    { left: "72%", duration: "11.5s", delay: "-3s", size: "text-sm", simbolo: "❄" },
    { left: "81%", duration: "16.5s", delay: "-10s", size: "text-xs", simbolo: "✻" },
    { left: "89%", duration: "12.5s", delay: "-6s", size: "text-base", simbolo: "❄" },
    { left: "95%", duration: "15s", delay: "-12s", size: "text-xs", simbolo: "✻" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,_#0a1728_0%,_#122742_46%,_#1d3852_76%,_#dce7e2_100%)] text-[#1f2421]">
      {/* Paisaje nocturno nevado: aurora boreal, estrellas, Santa con su trineo y renos, montañas y cabañas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Aurora boreal verde y violeta */}
        <svg
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="aurora-boreal absolute top-0 left-0 h-[42vh] min-h-[240px] w-full blur-[22px]"
        >
          <defs>
            <linearGradient id="auroraVerde" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
              <stop offset="30%" stopColor="#34d399" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#2dd4bf" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="auroraVioleta" x1="0" y1="0.2" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0" />
              <stop offset="38%" stopColor="#a855f7" stopOpacity="0.42" />
              <stop offset="72%" stopColor="#7c3aed" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-60 150 Q260 40 580 135 T1180 95 T1520 140 L1520 260 Q1160 185 840 245 T240 215 L-60 250 Z"
            fill="url(#auroraVerde)"
          />
          <path
            d="M-40 110 Q340 185 680 80 T1320 130 L1500 220 Q1080 150 740 205 T140 175 L-40 210 Z"
            fill="url(#auroraVioleta)"
          />
        </svg>

        {/* Luces brillantes en el cielo nocturno */}
        {LUCES_CIELO.map((luz, idx) => (
          <span
            key={idx}
            style={{ top: luz.top, left: luz.left, animationDelay: luz.delay }}
            className={`luz-brillante absolute rounded-full bg-[#fde68a] shadow-[0_0_12px_3px_rgba(250,204,21,0.75)] ${luz.size}`}
          />
        ))}

        {/* Estrellas animadas */}
        {ESTRELLAS.map((estrella, idx) => (
          <span
            key={idx}
            style={{
              top: estrella.top,
              left: estrella.left,
              animationDelay: estrella.delay,
            }}
            className={`estrella-animada absolute select-none text-[#fef08a] drop-shadow-[0_0_8px_rgba(253,224,71,0.85)] ${estrella.size}`}
          >
            ✦
          </span>
        ))}

        {/* Santa Claus y su trineo con renos + estela dorada de polvo mágico */}
        <div className="trineo-vuelo absolute top-[15%] left-0 w-[260px] sm:w-[320px]">
          <svg
            viewBox="0 0 360 90"
            fill="none"
            className="h-auto w-full drop-shadow-[0_4px_12px_rgba(212,163,72,0.45)]"
          >
            <defs>
              <linearGradient id="estelaDorada" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#facc15" stopOpacity="0" />
                <stop offset="65%" stopColor="#fde047" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#fef08a" stopOpacity="0.95" />
              </linearGradient>
            </defs>

            {/* Estela dorada de polvo mágico */}
            <path
              d="M4 66 Q58 76 115 58 T188 52"
              stroke="url(#estelaDorada)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="6 5"
            />
            <circle cx="48" cy="64" r="2" fill="#fef08a" opacity="0.7" />
            <circle cx="78" cy="72" r="1.6" fill="#fde047" opacity="0.85" />
            <circle cx="105" cy="57" r="2.3" fill="#fef08a" opacity="0.9" />
            <circle cx="136" cy="63" r="1.8" fill="#facc15" opacity="0.9" />
            <circle cx="162" cy="50" r="2.5" fill="#fef08a" />

            {/* Trineo y Santa Claus */}
            <g fill="#f8fafc">
              {/* Patines del trineo */}
              <path
                d="M172 64 L224 64 Q233 64 236 57"
                stroke="#d4a348"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Cuerpo del trineo */}
              <path d="M176 58 L182 44 L216 44 L224 58 Z" fill="#9b1c24" />
              {/* Saco de regalos */}
              <circle cx="187" cy="40" r="7" fill="#b8860b" />
              {/* Silueta de Santa */}
              <circle cx="203" cy="34" r="5" fill="#ffffff" />
              <path d="M196 44 Q203 37 210 44 Z" fill="#9b1c24" />
              {/* Gorro de Santa */}
              <path d="M198 31 L204 23 L208 31 Z" fill="#9b1c24" />
              <circle cx="204" cy="23" r="2" fill="#ffffff" />
            </g>

            {/* Riendas doradas */}
            <path
              d="M216 46 Q256 49 322 44"
              stroke="#d4a348"
              strokeWidth="1.2"
              opacity="0.85"
            />

            {/* Equipo de renos */}
            <g fill="#e2e8f0">
              {/* Reno 3 (trasero) */}
              <ellipse cx="256" cy="46" rx="10" ry="5" />
              <path d="M262 43 L266 34 L272 35 L268 44 Z" />
              <path d="M250 50 L247 58 M261 50 L264 58" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
              {/* Reno 2 (medio) */}
              <ellipse cx="290" cy="43" rx="10" ry="5" />
              <path d="M296 40 L300 31 L306 32 L302 41 Z" />
              <path d="M284 47 L281 55 M295 47 L298 55" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
              {/* Rodolfo (guía delantero) */}
              <ellipse cx="324" cy="40" rx="10.5" ry="5" />
              <path d="M330 37 L334 28 L341 29 L336 38 Z" />
              <path d="M318 44 L315 52 M329 44 L332 52" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
              {/* Astas de Rodolfo */}
              <path d="M334 28 L331 21 M334 28 L338 22" stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            {/* Nariz brillante de Rodolfo */}
            <circle cx="342" cy="30" r="3" fill="#ef4444" />
          </svg>
        </div>

        {/* Copos de nieve cayendo suavemente */}
        {COPOS_NIEVE.map((copo, idx) => (
          <span
            key={idx}
            style={{
              left: copo.left,
              animationDuration: copo.duration,
              animationDelay: copo.delay,
            }}
            className={`copo-nieve absolute -top-8 select-none text-[#ffffff] drop-shadow-[0_1px_4px_rgba(22,78,54,0.28)] ${copo.size}`}
          >
            {copo.simbolo}
          </span>
        ))}

        {/* Montañas nevadas, colinas y árboles de Navidad */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[44vh] min-h-[260px] w-full"
        >
          <defs>
            <linearGradient id="montanaLejana" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#35516b" />
              <stop offset="100%" stopColor="#58748c" />
            </linearGradient>
            <linearGradient id="montanaCercana" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#264356" />
              <stop offset="100%" stopColor="#466875" />
            </linearGradient>
          </defs>

          {/* Cordillera lejana */}
          <path
            d="M0 320 L180 170 L350 265 L540 130 L740 250 L940 145 L1140 255 L1310 160 L1440 245 L1440 420 L0 420 Z"
            fill="url(#montanaLejana)"
          />
          {/* Cumbres nevadas */}
          <path
            d="M180 170 L225 205 L195 198 L180 212 L155 195 Z M540 130 L592 170 L558 162 L540 180 L515 160 Z M940 145 L988 182 L958 175 L940 190 L912 172 Z M1310 160 L1352 192 L1326 186 L1310 200 L1286 184 Z"
            fill="#ffffff"
            opacity="0.92"
          />

          {/* Cordillera intermedia */}
          <path
            d="M0 340 L140 235 L300 325 L470 210 L660 320 L860 220 L1050 325 L1230 215 L1440 315 L1440 420 L0 420 Z"
            fill="url(#montanaCercana)"
            opacity="0.9"
          />

          {/* Colina nevada principal */}
          <path
            d="M0 330 Q360 285 720 335 T1440 325 L1440 420 L0 420 Z"
            fill="#f8faf9"
            opacity="0.96"
          />

          {/* Cabañas a lo lejos con luces cálidas */}
          <g>
            {/* Cabaña izquierda */}
            <rect x="255" y="303" width="26" height="16" fill="#2b211b" />
            <polygon points="252,304 268,291 284,304" fill="#e2e8f0" />
            <rect x="261" y="308" width="6" height="6" fill="#fbbf24" className="luz-brillante-lenta" />
            <rect x="271" y="308" width="5" height="6" fill="#f59e0b" className="luz-brillante" />

            {/* Cabaña central-izquierda */}
            <rect x="410" y="311" width="22" height="14" fill="#2b211b" />
            <polygon points="407,312 421,301 435,312" fill="#e2e8f0" />
            <rect x="417" y="315" width="6" height="5" fill="#fbbf24" className="luz-brillante" />

            {/* Cabaña derecha */}
            <rect x="1125" y="305" width="28" height="17" fill="#2b211b" />
            <polygon points="1121,306 1139,292 1157,306" fill="#e2e8f0" />
            <rect x="1131" y="310" width="6" height="6" fill="#fbbf24" className="luz-brillante" />
            <rect x="1141" y="310" width="6" height="6" fill="#f59e0b" className="luz-brillante-lenta" />
          </g>

          {/* Árboles de Navidad a la izquierda */}
          <g fill="#164e36" opacity="0.9">
            <polygon points="75,260 40,350 110,350" />
            <polygon points="75,225 46,300 104,300" />
            <polygon points="75,195 54,255 96,255" />
            <polygon points="145,285 118,360 172,360" />
            <polygon points="145,255 123,315 167,315" />
          </g>
          {/* Luces doradas y rojas animadas en los árboles izquierdos */}
          <circle cx="75" cy="193" r="4.5" fill="#d4a348" className="luz-brillante" />
          <circle cx="66" cy="245" r="3" fill="#9b1c24" className="luz-brillante-lenta" />
          <circle cx="85" cy="285" r="3" fill="#d4a348" className="luz-brillante" />
          <circle cx="62" cy="322" r="3.5" fill="#9b1c24" className="luz-brillante-lenta" />
          <circle cx="145" cy="253" r="3.5" fill="#d4a348" className="luz-brillante" />
          <circle cx="137" cy="305" r="2.8" fill="#9b1c24" className="luz-brillante-lenta" />

          {/* Árboles de Navidad a la derecha */}
          <g fill="#164e36" opacity="0.9">
            <polygon points="1355,255 1318,350 1392,350" />
            <polygon points="1355,220 1326,298 1384,298" />
            <polygon points="1355,190 1334,252 1376,252" />
            <polygon points="1275,285 1248,355 1302,355" />
            <polygon points="1275,255 1254,312 1296,312" />
          </g>
          {/* Luces doradas y rojas animadas en los árboles derechos */}
          <circle cx="1355" cy="188" r="4.5" fill="#d4a348" className="luz-brillante" />
          <circle cx="1346" cy="242" r="3" fill="#9b1c24" className="luz-brillante-lenta" />
          <circle cx="1364" cy="282" r="3" fill="#d4a348" className="luz-brillante" />
          <circle cx="1340" cy="320" r="3.5" fill="#9b1c24" className="luz-brillante-lenta" />
          <circle cx="1275" cy="253" r="3.5" fill="#d4a348" className="luz-brillante" />
          <circle cx="1283" cy="302" r="2.8" fill="#9b1c24" className="luz-brillante-lenta" />
        </svg>
      </div>

      {/* Encabezado festivo */}
      <header className="relative z-10 border-b-2 border-[#d4a348]/55 bg-[#ffffff]/90 backdrop-blur-md">
        {/* Guirnalda sutil de luces navideñas */}
        <div
          aria-hidden="true"
          className="flex items-center justify-around border-b border-[#d4a348]/25 bg-[#f8faf9]/80 px-6 py-1"
        >
          {[
            "bg-[#9b1c24]",
            "bg-[#d4a348]",
            "bg-[#164e36]",
            "bg-[#d4a348]",
            "bg-[#9b1c24]",
            "bg-[#164e36]",
            "bg-[#d4a348]",
            "bg-[#9b1c24]",
            "bg-[#164e36]",
            "bg-[#d4a348]",
          ].map((colorClass, i) => (
            <span
              key={i}
              style={{ animationDelay: `${i * 0.35}s` }}
              className={`luz-brillante-lenta h-2 w-2 rounded-full shadow-[0_0_8px_rgba(212,163,72,0.85)] ${colorClass}`}
            />
          ))}
        </div>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#9b1c24] text-[#ffffff] shadow-sm ring-2 ring-[#d4a348]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="font-serif-postal text-2xl font-bold tracking-tight text-[#7a141b] sm:text-3xl">
                La Correspondencia de Santa
              </h1>
              <p className="text-sm font-medium text-[#4a5550]">
                Servicio Postal Expreso · Polo Norte
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#d4a348]/60 bg-[#164e36]/10 px-3.5 py-1.5 text-xs font-semibold text-[#164e36]">
            <span className="h-2 w-2 rounded-full bg-[#164e36]" />
            Taller de Santa abierto hoy
          </div>
        </div>
      </header>

      {/* Contenido principal en dos paneles (adaptable a móvil, tableta y computadora) */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 md:gap-8 lg:grid-cols-12">
          {/* Panel Izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="rounded-2xl border border-[#d4a348]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_-12px_rgba(22,78,54,0.14)] sm:p-8 lg:col-span-6"
          >
            <div className="mb-6 border-b border-[#e5ebe7] pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9b1c24]">
                Paso 1 · Escribe tu mensaje
              </span>
              <h2
                id="titulo-formulario"
                className="font-serif-postal mt-1 text-2xl font-bold text-[#1f2421]"
              >
                Tu carta para Santa Claus
              </h2>
              <p className="mt-1 text-sm text-[#4a5550]">
                Cuéntale a Santa quién eres, desde dónde escribes y cuáles son
                tus deseos para esta Navidad.
              </p>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nombre"
                    className="mb-1.5 block text-sm font-semibold text-[#1f2421]"
                  >
                    Tu nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    maxLength={80}
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (errorFormulario) setErrorFormulario(null);
                    }}
                    placeholder="Ej. Sofía"
                    className="w-full rounded-xl border border-[#cdd8d2] bg-[#f8faf9] px-4 py-2.5 text-base text-[#1f2421] placeholder-[#7f8c85] transition focus:border-[#9b1c24] focus:bg-[#ffffff] focus:outline-none focus:ring-2 focus:ring-[#9b1c24]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ciudad"
                    className="mb-1.5 block text-sm font-semibold text-[#1f2421]"
                  >
                    Tu ciudad
                  </label>
                  <input
                    id="ciudad"
                    name="ciudad"
                    type="text"
                    required
                    maxLength={80}
                    value={ciudad}
                    onChange={(e) => {
                      setCiudad(e.target.value);
                      if (errorFormulario) setErrorFormulario(null);
                    }}
                    placeholder="Ej. Monterrey"
                    className="w-full rounded-xl border border-[#cdd8d2] bg-[#f8faf9] px-4 py-2.5 text-base text-[#1f2421] placeholder-[#7f8c85] transition focus:border-[#9b1c24] focus:bg-[#ffffff] focus:outline-none focus:ring-2 focus:ring-[#9b1c24]/20"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#1f2421]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold ${
                      carta.length > MAX_CARACTERES
                        ? "text-[#9b1c24]"
                        : "text-[#4a5550]"
                    }`}
                  >
                    {carta.length} / {MAX_CARACTERES}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  required
                  maxLength={MAX_CARACTERES}
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value);
                    if (errorFormulario) setErrorFormulario(null);
                  }}
                  placeholder="Querido Santa, esta Navidad quiero..."
                  className="w-full resize-y rounded-xl border border-[#cdd8d2] bg-[#f8faf9] px-4 py-3 text-base leading-relaxed text-[#1f2421] placeholder-[#7f8c85] transition focus:border-[#9b1c24] focus:bg-[#ffffff] focus:outline-none focus:ring-2 focus:ring-[#9b1c24]/20"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#b8860b]">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                    <button
                      key={sugerencia}
                      type="button"
                      onClick={() => agregarSugerencia(sugerencia)}
                      className="btn-animado cursor-pointer rounded-full border border-[#d4a348]/50 bg-[#f8faf9] px-3 py-1.5 text-left text-xs font-medium text-[#164e36] hover:border-[#9b1c24]/50 hover:bg-[#9b1c24]/5 hover:text-[#7a141b] hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-[#d4a348]/40"
                    >
                      + {sugerencia}
                    </button>
                  ))}
                </div>
              </div>

              {errorFormulario && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#9b1c24]/30 bg-[#9b1c24]/10 px-4 py-3 text-sm font-medium text-[#7a141b]"
                >
                  {errorFormulario}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="btn-animado flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#9b1c24] px-6 py-3.5 text-base font-bold text-[#ffffff] shadow-md ring-1 ring-[#d4a348]/50 hover:bg-[#7a141b] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#9b1c24]/30 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {enviando ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                    />
                    Enviando al Polo Norte...
                  </>
                ) : (
                  <>
                    <span>Enviar carta al Polo Norte</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 12h14M13 5l7 7-7 7"
                      />
                    </svg>
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Panel Derecho: Buzón Postal Navideño */}
          <section
            aria-labelledby="titulo-buzon"
            className="rounded-2xl border border-[#d4a348]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_-12px_rgba(22,78,54,0.14)] sm:p-8 lg:col-span-6"
          >
            <div className="mb-5 flex flex-col gap-4 border-b border-[#e5ebe7] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#164e36]">
                  Paso 2 · Buzón Postal Navideño
                </span>
                <h2
                  id="titulo-buzon"
                  className="font-serif-postal mt-1 text-2xl font-bold text-[#1f2421]"
                >
                  Correo del Polo Norte
                </h2>
              </div>

              {/* Pestañas */}
              <div
                role="tablist"
                aria-label="Opciones del buzón"
                className="inline-flex rounded-xl border border-[#d4a348]/40 bg-[#f8faf9] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestanaActiva === "postal"}
                  onClick={() => setPestanaActiva("postal")}
                  className={`btn-animado cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
                    pestanaActiva === "postal"
                      ? "bg-[#9b1c24] text-[#ffffff] shadow-sm"
                      : "text-[#4a5550] hover:bg-[#ffffff]/70 hover:text-[#1f2421]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestanaActiva === "recientes"}
                  onClick={() => {
                    setPestanaActiva("recientes");
                    void cargarCartasRecientes();
                  }}
                  className={`btn-animado cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
                    pestanaActiva === "recientes"
                      ? "bg-[#164e36] text-[#ffffff] shadow-sm"
                      : "text-[#4a5550] hover:bg-[#ffffff]/70 hover:text-[#1f2421]"
                  }`}
                >
                  Cartas recientes ({cartasRecientes.length})
                </button>
              </div>
            </div>

            {/* Contenido de pestaña: Postal de Santa */}
            {pestanaActiva === "postal" && (
              <div
                key={`postal-${enviando ? "cargando" : postalActual?.id ?? "vacio"}`}
                className="transicion-seccion"
              >
                {enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d4a348]/70 bg-[#f8faf9] p-8 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#9b1c24]/10 text-[#9b1c24] ring-2 ring-[#d4a348]/40">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-8 w-8 animate-bounce"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                    </div>
                    <p className="font-serif-postal text-xl font-bold text-[#7a141b]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#4a5550]">
                      Rodolfo prepara el trineo mientras Santa lee tu mensaje
                      junto a la chimenea.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="borde-sello-postal rounded-sm">
                    <div className="borde-correo-navidad rounded-lg p-1">
                      <div className="rounded-md bg-[#ffffff] p-5 sm:p-7">
                        {/* Cabecera de la postal con matasellos y estampilla */}
                        <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#d4a348]/60 pb-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-[#164e36]">
                              Taller Central del Polo Norte
                            </p>
                            <p className="mt-1 text-xs text-[#4a5550]">
                              Para:{" "}
                              <span className="font-semibold text-[#1f2421]">
                                {postalActual.nombre}
                              </span>{" "}
                              · {postalActual.ciudad}
                            </p>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {/* Matasellos circular */}
                            <div
                              aria-hidden="true"
                              className="hidden h-12 w-12 -rotate-12 flex-col items-center justify-center rounded-full border border-[#9b1c24]/55 text-center text-[8px] font-bold uppercase leading-tight text-[#9b1c24]/80 sm:flex"
                            >
                              <span>Polo</span>
                              <span>Norte</span>
                            </div>

                            {/* Estampilla postal */}
                            <div className="flex shrink-0 flex-col items-center justify-center rounded-sm border-2 border-dashed border-[#9b1c24]/75 bg-[#f8faf9] px-3 py-2 text-center ring-1 ring-[#d4a348]/70">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9b1c24]">
                                Correo Aéreo
                              </span>
                              <span className="font-serif-postal text-xs font-bold text-[#b8860b]">
                                ★ 25 DIC ★
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Cuerpo manuscrito de la postal */}
                        <div className="font-manuscrita mt-5 whitespace-pre-line text-[17px] leading-relaxed text-[#1f2421]">
                          {postalActual.respuesta}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#d4a348]/60 pt-4">
                          <p className="text-xs font-semibold text-[#164e36]">
                            ✓ Entregada desde el Polo Norte
                          </p>
                          <span className="text-xs text-[#5d6862]">
                            {formatearFecha(postalActual.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d4a348]/70 bg-[#f8faf9] p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#164e36]/10 text-[#164e36] ring-2 ring-[#d4a348]/40">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-7 w-7"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-serif-postal text-lg font-bold text-[#1f2421]">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4a5550]">
                      Completa el formulario de la izquierda y envíalo al Polo
                      Norte para recibir la respuesta personalizada de Santa
                      Claus.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña: Cartas recientes */}
            {pestanaActiva === "recientes" && (
              <div key="recientes" className="transicion-seccion space-y-3">
                {cargandoRecientes ? (
                  <p className="py-10 text-center text-sm text-[#4a5550]">
                    Abriendo el saco de correspondencia...
                  </p>
                ) : cartasRecientes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#d4a348]/70 bg-[#f8faf9] p-8 text-center">
                    <p className="font-serif-postal text-base font-semibold text-[#1f2421]">
                      Aún no hay cartas en el buzón
                    </p>
                    <p className="mt-1 text-sm text-[#4a5550]">
                      ¡Sé la primera persona en enviar su carta al Polo Norte!
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-[430px] space-y-3 overflow-y-auto pr-1">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-[#d4a348]/40 bg-[#f8faf9] p-4 transition hover:border-[#9b1c24]/50 hover:bg-[#ffffff]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-serif-postal font-bold text-[#7a141b]">
                              {item.nombre}
                            </span>
                            <span className="text-xs font-medium text-[#4a5550]">
                              desde {item.ciudad}
                            </span>
                          </div>
                          <span className="text-xs text-[#5d6862]">
                            {formatearFecha(item.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#2c332f]">
                          {item.carta ? `“${item.carta}”` : item.respuesta}
                        </p>
                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setPostalActual(item);
                              setPestanaActiva("postal");
                            }}
                            className="btn-animado cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-[#164e36] underline-offset-2 hover:bg-[#164e36]/10 hover:text-[#b8860b] hover:underline"
                          >
                            Ver postal de Santa →
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
