/**
 * Nombres API de Zoho que usa el PDF del plan de trabajo (verificados en Incluyete 4.0 el 02-dic-2026).
 * Si un campo se recrea en Zoho con otro nombre, se cambia SOLO aquí.
 */
import type { CodigoComponente } from "../preguntas";

export const MODULO_PLAN = "Planes_Giz";
export const MODULO_EMPRESA = "Empresa_Giz";
export const MODULO_DIAGNOSTICO = "Diagnosticos_Giz";

export const CAMPO_PLAN = {
  empresa: "Empresa",
  diagnostico: "Diagnostico",
  componente: "Componente",
  numero: "Numero_de_plan",
  total: "Total_de_planes",
  estado: "Estado_del_plan",
  puntaje: "Puntaje_componente",
  porcentaje: "Porcentaje_componente",
  nivel: "Nivel_componente",
  brechas: "Brechas_componente",
  fechaTaller: "Fecha_del_taller",
  asistentes: "Numero_de_asistentes",
  objetivo: "Objetivo_especifico",
  fechaSeguimiento: "Fecha_de_seguimiento",
  recomendaciones: "Recomendaciones",
  nombreCoordinadora: "Nombre_coordinadora",
  cargoCoordinadora: "Cargo_coordinadora",
  nombreRepresentante: "Nombre_representante",
  cargoRepresentante: "Cargo_representante",
  acciones: "Acciones_del_plan", // subformulario
} as const;

/** Campos del subformulario «Acciones del plan». */
export const CAMPO_ACCION = { accion: "Accion", responsable: "Responsable", fecha: "Fecha_de_cumplimiento" } as const;

export const CAMPO_EMPRESA_PDF = {
  nit: "Name",
  dv: "D_gito_de_verificaci_n",
  nombre: "Nombre_de_la_empresa",
  sector: "Sector_al_que_pertenece",
  direccion: "Direcci_n",
  ciudad: "Ciudad",
  contacto: "Nombre_Contacto",
  cargo: "Cargo_del_contacto",
  telefono: "Tel_fono_del_contacto",
  correo: "Email",
} as const;

export const CAMPO_DIAGNOSTICO_PDF = {
  fecha: "Fecha_del_diagnostico",
  puntajeTotal: "Puntaje_total",
  porcentajeGlobal: "Porcentaje_global",
  nivelGlobal: "Nivel_global",
  puntaje: (c: CodigoComponente) => `Puntaje_${c}`,
  porcentaje: (c: CodigoComponente) => `Porcentaje_${c}`,
  nivel: (c: CodigoComponente) => `Nivel_${c}`,
  brechas: (c: CodigoComponente) => `Brechas_${c}`,
};

export const CAMPOS_PLAN_A_LEER = ["Name", ...Object.values(CAMPO_PLAN)];
export const CAMPOS_EMPRESA_A_LEER = Object.values(CAMPO_EMPRESA_PDF);
export const CAMPOS_DIAGNOSTICO_A_LEER = [
  "Name",
  CAMPO_DIAGNOSTICO_PDF.fecha, CAMPO_DIAGNOSTICO_PDF.puntajeTotal, CAMPO_DIAGNOSTICO_PDF.porcentajeGlobal, CAMPO_DIAGNOSTICO_PDF.nivelGlobal,
  ...(["EV", "DM", "ED", "FI"] as CodigoComponente[]).flatMap((c) => [
    CAMPO_DIAGNOSTICO_PDF.puntaje(c), CAMPO_DIAGNOSTICO_PDF.porcentaje(c), CAMPO_DIAGNOSTICO_PDF.nivel(c), CAMPO_DIAGNOSTICO_PDF.brechas(c),
  ]),
];

/** Filas mínimas de la tabla de acciones (como el formato: 6). Si hay más acciones, se muestran todas. */
export const FILAS_ACCIONES = 6;
