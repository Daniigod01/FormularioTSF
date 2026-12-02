import { COMPONENTES, type CodigoComponente } from "../preguntas";
import { CAMPO_ACCION, CAMPO_DIAGNOSTICO_PDF as D, CAMPO_EMPRESA_PDF as E, CAMPO_PLAN as P, FILAS_ACCIONES } from "./config";
import type { Accion, PlanTrabajoData } from "./types";

type Registro = Record<string, unknown>;

export const texto = (v: unknown): string => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object" && "name" in (v as Registro)) return String((v as Registro).name ?? "").trim();
  return String(v).trim();
};

const numero = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "2026-12-02" → "2 de diciembre de 2026". Vacío si no hay fecha. */
export function fechaLarga(v: unknown): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto(v));
  if (!m) return texto(v);
  return `${Number(m[3])} de ${MESES[Number(m[2]) - 1]} de ${m[1]}`;
}

/** Brechas guardadas como "• texto\n• texto" → lista sin viñetas. */
export function listaBrechas(v: unknown): string[] {
  return texto(v)
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s•\-–*]+/, "").trim())
    .filter(Boolean);
}

function codigoDe(componente: string): CodigoComponente | null {
  const limpio = componente.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const c = COMPONENTES.find((x) => x.nombre.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase() === limpio);
  return c?.codigo ?? null;
}

export type ResultadoConstruccion = { ok: true; data: PlanTrabajoData } | { ok: false; faltantes: string[] };

/**
 * Arma los datos del PDF a partir de los registros de Zoho.
 * Solo exige lo que hace falta para identificar el plan (componente y empresa). Lo demás, si está vacío,
 * queda como espacio en blanco en el PDF, igual que el formato impreso, para poder llenarlo a mano.
 */
export function construirPlan(plan: Registro, empresa: Registro | null, diagnostico: Registro | null): ResultadoConstruccion {
  const faltantes: string[] = [];
  const componenteNombre = texto(plan[P.componente]);
  const codigo = codigoDe(componenteNombre);
  if (!componenteNombre) faltantes.push("El campo «Componente» del plan está vacío.");
  else if (!codigo) faltantes.push(`El componente «${componenteNombre}» no es uno de los cuatro del programa.`);
  if (!plan[P.empresa]) faltantes.push("El plan no tiene una empresa asociada (campo «Empresa»).");
  if (faltantes.length || !codigo) return { ok: false, faltantes };

  const emp = empresa ?? {};
  const nit = texto(emp[E.nit]) || texto(plan[P.empresa]);
  const dv = texto(emp[E.dv]);

  // Diagnóstico completo (los 4 componentes) si el plan está ligado a uno
  const componentes = COMPONENTES.map((c) => ({
    codigo: c.codigo,
    nombre: c.nombre,
    puntaje: diagnostico ? numero(diagnostico[D.puntaje(c.codigo)]) : null,
    porcentaje: diagnostico ? numero(diagnostico[D.porcentaje(c.codigo)]) : null,
    nivel: diagnostico ? texto(diagnostico[D.nivel(c.codigo)]) : "",
  }));

  // Resultado del componente: primero lo copiado en el plan; si falta, lo del diagnóstico
  const delDiag = componentes.find((c) => c.codigo === codigo)!;
  const brechasPlan = listaBrechas(plan[P.brechas]);
  const resultadoComponente = {
    puntaje: numero(plan[P.puntaje]) ?? delDiag.puntaje,
    porcentaje: numero(plan[P.porcentaje]) ?? delDiag.porcentaje,
    nivel: texto(plan[P.nivel]) || delDiag.nivel,
    brechas: brechasPlan.length ? brechasPlan : diagnostico ? listaBrechas(diagnostico[D.brechas(codigo)]) : [],
  };

  const acciones: Accion[] = (Array.isArray(plan[P.acciones]) ? (plan[P.acciones] as Registro[]) : [])
    .map((a) => ({ accion: texto(a[CAMPO_ACCION.accion]), responsable: texto(a[CAMPO_ACCION.responsable]), fecha: fechaLarga(a[CAMPO_ACCION.fecha]) }))
    .filter((a) => a.accion || a.responsable || a.fecha);
  while (acciones.length < FILAS_ACCIONES) acciones.push({ accion: "", responsable: "", fecha: "" });

  const asistentes = numero(plan[P.asistentes]);

  return {
    ok: true,
    data: {
      estado: texto(plan[P.estado]) || "Borrador",
      componente: { codigo, nombre: COMPONENTES.find((c) => c.codigo === codigo)!.nombre },
      numeroPlan: texto(plan[P.numero]),
      totalPlanes: texto(plan[P.total]),
      empresa: {
        nombre: texto(emp[E.nombre]),
        sector: texto(emp[E.sector]),
        nit: dv ? `${nit}-${dv}` : nit,
        direccion: [texto(emp[E.direccion]), texto(emp[E.ciudad])].filter(Boolean).join(", "),
        contacto: [texto(emp[E.contacto]), texto(emp[E.cargo]), texto(emp[E.telefono]), texto(emp[E.correo])].filter(Boolean),
      },
      diagnostico: diagnostico
        ? {
            fecha: fechaLarga(diagnostico[D.fecha]),
            global: { puntaje: numero(diagnostico[D.puntajeTotal]), porcentaje: numero(diagnostico[D.porcentajeGlobal]), nivel: texto(diagnostico[D.nivelGlobal]) },
            componentes,
          }
        : null,
      resultadoComponente,
      taller: { fecha: fechaLarga(plan[P.fechaTaller]), asistentes: asistentes === null ? "" : String(asistentes) },
      objetivo: texto(plan[P.objetivo]),
      acciones,
      fechaSeguimiento: fechaLarga(plan[P.fechaSeguimiento]),
      recomendaciones: texto(plan[P.recomendaciones]),
      firmas: {
        coordinadora: { nombre: texto(plan[P.nombreCoordinadora]), cargo: texto(plan[P.cargoCoordinadora]) },
        representante: { nombre: texto(plan[P.nombreRepresentante]), cargo: texto(plan[P.cargoRepresentante]) },
      },
    },
  };
}
