import type { CSSProperties, ReactNode } from "react";

/**
 * Decoraciones del hero de bienvenida (BD-057, docs/09 A-16): figuras de escritura alrededor del
 * logo, decorativas (`aria-hidden`), en SVG en línea y con los colores de los tokens. Cada una
 * tiene dos capas: la de afuera entra (pop) y se desplaza con el cursor según su profundidad
 * (`--depth`, la propiedad `translate`); la de adentro hace su bucle (orbitar, titilar, flotar,
 * escribirse y borrarse). Todo con transform, opacity y stroke-dashoffset (motion.css). En móvil
 * solo se ven las marcadas `data-wide="false"`; las demás, desde md.
 */

type Decoration = {
  key: string;
  /** Bucle de la capa de adentro: una clase de motion.css. */
  loop: "orbit" | "twinkle" | "float" | "scribble" | "drift" | "sway";
  /** Posición en la sección (porcentajes) y ancho. */
  style: CSSProperties;
  /** Cuánto la mueve el cursor (px por unidad de desplazamiento). */
  depth: number;
  /** Solo desde md. */
  wide: boolean;
  svg: ReactNode;
};

const DECORATIONS: Decoration[] = [
  {
    key: "garabato",
    loop: "scribble",
    style: { top: "16%", left: "6%", width: "clamp(4.5rem, 12vw, 9rem)" },
    depth: 18,
    wide: false,
    svg: (
      <svg viewBox="0 0 120 60" className="stroke-yellow">
        <path
          d="M6 40c14-28 30-30 34-12s-8 24-2 14S64 8 74 22s-6 26 4 20 24-30 36-24"
          pathLength={1}
          className="welcome-ink-path"
        />
      </svg>
    ),
  },
  {
    key: "destello",
    loop: "twinkle",
    style: { top: "14%", right: "9%", width: "clamp(2rem, 5vw, 3.5rem)" },
    depth: 26,
    wide: false,
    svg: (
      <svg viewBox="0 0 40 40" className="fill-yellow">
        <path d="M20 0c2 11 9 18 20 20-11 2-18 9-20 20-2-11-9-18-20-20C11 18 18 11 20 0Z" />
      </svg>
    ),
  },
  {
    key: "destello-chico",
    loop: "twinkle",
    style: { top: "58%", left: "12%", width: "1.5rem", "--loop-delay": "1" } as CSSProperties,
    depth: 34,
    wide: true,
    svg: (
      <svg viewBox="0 0 40 40" className="fill-paper">
        <path d="M20 0c2 11 9 18 20 20-11 2-18 9-20 20-2-11-9-18-20-20C11 18 18 11 20 0Z" />
      </svg>
    ),
  },
  {
    key: "punta",
    loop: "sway",
    style: { top: "44%", right: "7%", width: "clamp(2.75rem, 6vw, 4.5rem)" },
    depth: 22,
    wide: true,
    svg: (
      // Punta de bolígrafo con su gota de tinta.
      <svg viewBox="0 0 48 64">
        <path className="fill-coral" d="M12 0h24v30l-12 22-12-22Z" />
        <path className="fill-navy" d="M22 30h4v14h-4z" />
        <circle className="fill-yellow" cx="24" cy="60" r="4" />
      </svg>
    ),
  },
  {
    key: "puntos",
    loop: "drift",
    style: { bottom: "14%", left: "8%", width: "clamp(3.5rem, 8vw, 5.5rem)" },
    depth: 14,
    wide: false,
    svg: (
      <svg viewBox="0 0 60 40" className="fill-on-dark-muted">
        <circle cx="6" cy="6" r="4" />
        <circle cx="30" cy="6" r="4" />
        <circle cx="54" cy="6" r="4" />
        <circle cx="18" cy="22" r="4" />
        <circle cx="42" cy="22" r="4" />
        <circle cx="30" cy="36" r="4" />
      </svg>
    ),
  },
  {
    key: "onda",
    loop: "float",
    style: {
      bottom: "18%",
      right: "10%",
      width: "clamp(5rem, 11vw, 8rem)",
      "--loop-delay": "2",
    } as CSSProperties,
    depth: 16,
    wide: true,
    svg: (
      <svg viewBox="0 0 120 24" className="stroke-on-dark">
        <path
          d="M2 12c10-10 20-10 30 0s20 10 30 0 20-10 30 0 20 10 26 4"
          className="welcome-line"
        />
      </svg>
    ),
  },
  {
    key: "anillo",
    loop: "orbit",
    style: { top: "30%", left: "20%", width: "clamp(2rem, 4vw, 3rem)" },
    depth: 30,
    wide: true,
    svg: (
      <svg viewBox="0 0 40 40" className="stroke-yellow">
        <circle cx="20" cy="20" r="16" className="welcome-line" strokeDasharray="6 7" />
      </svg>
    ),
  },
];

export function HeroDecorations() {
  return (
    <div className="welcome-decos" aria-hidden="true">
      {/* Órbita de tres puntos alrededor del logo: su centro es el del logo (--welcome-mark-y). */}
      <div className="welcome-orbit" style={{ "--depth": 10, "--i": 0 } as CSSProperties}>
        <div className="welcome-orbit__ring">
          <span className="welcome-orbit__dot bg-yellow" />
          <span className="welcome-orbit__dot bg-coral" />
          <span className="welcome-orbit__dot bg-paper" />
        </div>
      </div>
      {DECORATIONS.map((decoration, index) => (
        <div
          key={decoration.key}
          className="welcome-deco"
          data-wide={decoration.wide}
          style={
            { ...decoration.style, "--depth": decoration.depth, "--i": index + 1 } as CSSProperties
          }
        >
          <div className={`welcome-deco__shape welcome-loop-${decoration.loop}`}>
            {decoration.svg}
          </div>
        </div>
      ))}
    </div>
  );
}
