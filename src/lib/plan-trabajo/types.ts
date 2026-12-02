import type { CodigoComponente } from "../preguntas";

export interface FilaComponente {
  codigo: CodigoComponente;
  nombre: string;
  puntaje: number | null;
  porcentaje: number | null;
  nivel: string;
}

export interface Accion {
  accion: string;
  responsable: string;
  fecha: string;
}

/** Todo lo que necesita el PDF. Los textos ya vienen formateados; "" = campo vacío (se deja el espacio en blanco). */
export interface PlanTrabajoData {
  estado: string; // Borrador / Validado / Firmado
  componente: { codigo: CodigoComponente; nombre: string };
  numeroPlan: string;
  totalPlanes: string;
  empresa: {
    nombre: string;
    sector: string;
    nit: string;
    direccion: string;
    contacto: string[]; // nombre, cargo, teléfono, correo (los que existan)
  };
  diagnostico: {
    fecha: string;
    global: { puntaje: number | null; porcentaje: number | null; nivel: string };
    componentes: FilaComponente[];
  } | null;
  resultadoComponente: { puntaje: number | null; porcentaje: number | null; nivel: string; brechas: string[] };
  taller: { fecha: string; asistentes: string };
  objetivo: string;
  acciones: Accion[];
  fechaSeguimiento: string;
  recomendaciones: string;
  firmas: {
    coordinadora: { nombre: string; cargo: string };
    representante: { nombre: string; cargo: string };
  };
}
