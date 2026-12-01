import type { NextConfig } from "next";
import { parseServerEnv, shouldSkipEnvValidation } from "./src/env.schema";
import { MEDIA_WIDTHS } from "./src/lib/image-loader";

// Next evalúa este archivo al arrancar dev y build (ya con .env.local cargado): una variable
// faltante detiene el arranque con su nombre. El servidor standalone valida en src/instrumentation.ts.
const env = shouldSkipEnvValidation(process.env) ? null : parseServerEnv(process.env);
// Las cabeceras quedan fijas en el build: cambiar CSP_ENFORCE requiere volver a compilar.
const cspEnforced = (env?.CSP_ENFORCE ?? process.env.CSP_ENFORCE) === "true";
// Staging nunca se indexa (BD-016): también queda fijo en el build de ese entorno. En staging la
// validación nunca se omite, así que basta con la variable validada.
const isStaging = env?.APP_ENV === "staging";

// CSP: ver docs/15 §6 (por qué 'unsafe-inline' en scripts con páginas prerenderizadas).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://tile.openstreetmap.org https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com",
  "font-src 'self'",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms",
  "media-src 'self'",
  "frame-src https://www.google.com https://www.youtube-nocookie.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // El navegador ignora (y reporta como error) esta directiva en una política Report-Only.
  ...(cspEnforced ? ["upgrade-insecure-requests"] : []),
].join("; ");

/** En toda respuesta: nosniff importa en scripts y estilos; el referrer de una hoja de estilos
 * rige lo que ella pide (fuentes). */
const baseHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

/**
 * Solo en documentos (BD-047): el navegador no aplica CSP, Permissions-Policy, X-Frame-Options ni
 * COOP a un .js, una fuente o una imagen, y ~0.8 KB por archivo pesaban en el JS que mide
 * Lighthouse. En producción IIS sirve /_next/static y /media sin pasar por Next (docs/15 §4), así
 * que tampoco las llevan: la CI mide lo mismo que recibe el visitante.
 */
const documentHeaders = [
  // Report-Only hasta validar en staging (BD-142); CSP_ENFORCE=true la vuelve obligatoria.
  {
    key: cspEnforced ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only",
    value: csp,
  },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), geolocation=(self)" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/** Todo salvo los archivos estáticos (los que en producción sirve IIS). */
const DOCUMENTS = "/((?!_next/static/|media/).*)";

const noindex = (value: string) => [{ key: "X-Robots-Tag", value }];

const nextConfig: NextConfig = {
  output: "standalone", // IIS → Node (docs/15)
  cacheComponents: true, // 'use cache' + cacheLife + cacheTag (docs/03 §5)
  partialPrefetching: true,
  typedRoutes: true,
  // Adaptador de SQL Server (BD-032): se carga de node_modules en el servidor, sin empaquetar.
  // Turbopack no puede seguir su cadena (mssql → tedious → @azure/identity → open → powershell-utils);
  // fuera del bundle, el trazado del standalone copia el paquete con sus dependencias.
  // nodemailer (BD-074): solo servidor, con módulos de Node (net, tls, dns); sin empaquetar.
  serverExternalPackages: ["@prisma/adapter-mssql", "nodemailer"],
  // La barra final la quita proxy.ts después de las redirecciones (BD-046): la de Next corre antes
  // del proxy y una URL vieja con barra daba dos saltos.
  skipTrailingSlashRedirect: true,
  // sharp (BD-034) carga un binario por plataforma. El trazado solo copia el de la máquina que
  // construye (Linux en la CI): se agrega el de Windows, donde corre el servidor (IIS). Con la
  // estructura de pnpm en local el patrón no encuentra nada, y no hace falta.
  // Los textos legales (BD-112) se leen de src/content/legal al construir: van también al standalone
  // por si una página se vuelve a generar en el servidor.
  outputFileTracingIncludes: {
    "/*": ["./node_modules/@img/sharp-win32-x64/**/*"],
    "/legal/*": ["./src/content/legal/*.md"],
  },
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [...MEDIA_WIDTHS],
    imageSizes: [64, 128, 256],
    qualities: [75],
    formats: ["image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: baseHeaders },
      { source: DOCUMENTS, headers: documentHeaders },
      { source: "/admin/:path*", headers: noindex("noindex, nofollow") },
      { source: "/styleguide/:path*", headers: noindex("noindex, nofollow") },
      { source: "/cotizacion/:path*", headers: noindex("noindex") },
      // Va al final: si dos reglas fijan la misma cabecera, Next usa la última.
      ...(isStaging ? [{ source: "/:path*", headers: noindex("noindex, nofollow") }] : []),
    ];
  },
};

export default nextConfig;
