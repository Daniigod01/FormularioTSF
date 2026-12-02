import type { CodigoComponente } from "@/lib/preguntas";

const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function IconoComponente({ codigo, size = 22 }: { codigo: CodigoComponente; size?: number }) {
  const p = { ...base, width: size, height: size, "aria-hidden": true };
  switch (codigo) {
    case "EV":
      return <svg {...p}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></svg>;
    case "DM":
      return <svg {...p}><circle cx="12" cy="8" r="5" /><path d="M12 13v8M9 18h6" /></svg>;
    case "ED":
      return <svg {...p}><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg>;
    default:
      return <svg {...p}><path d="M3 21h18M5 21V10l7-5 7 5v11" /><path d="M9 21v-6h6v6" /></svg>;
  }
}

export const IconoCheck = () => <svg {...base} width={20} height={20} aria-hidden><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>;
export const IconoPersonas = () => <svg {...base} width={20} height={20} aria-hidden><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
export const IconoDoc = () => <svg {...base} width={20} height={20} aria-hidden><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></svg>;
export const IconoGrafica = () => <svg {...base} width={20} height={20} aria-hidden><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></svg>;
export const IconoEdificio = () => <svg {...base} width={22} height={22} aria-hidden><path d="M3 21h18M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" /><path d="M10 7h4M10 11h4M10 15h4" /></svg>;
export const Flecha = () => <svg {...base} width={16} height={16} strokeWidth={2.5} aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const FlechaAtras = () => <svg {...base} width={16} height={16} strokeWidth={2.5} aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg>;
export const IconoInfo = () => <svg {...base} width={18} height={18} aria-hidden stroke="var(--teal)"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>;

/** Línea punteada ondulada del sitio de TSF. */
export function PuntosFondo() {
  return (
    <svg className="puntos-fondo" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden>
      <path d="M0 330 C 250 250, 450 380, 700 260 S 1050 120, 1200 160" fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="2 12" strokeLinecap="round" />
      <path d="M0 80 C 300 20, 500 140, 800 60 S 1100 20, 1200 40" fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="2 12" strokeLinecap="round" />
    </svg>
  );
}
