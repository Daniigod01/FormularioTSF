/**
 * Integración con Incluyete 4.0 (Zoho CRM).
 *
 * Al enviar el autodiagnóstico:
 *  1. Busca la empresa por NIT en «Empresa Giz». Si existe, solo llena los campos que estén vacíos
 *     (nunca pisa lo que el equipo ya registró). Si no existe, la crea.
 *  2. Crea el registro en «Diagnosticos Giz» con las 24 respuestas y el resultado ya calculado
 *     (puntaje, porcentaje, nivel y brechas por componente, y el global).
 *
 * Sin ZOHO_REFRESH_TOKEN corre en modo prueba: no llama a Zoho y no guarda nada.
 */
import { PREGUNTAS, SECTORES, SECTOR_OTRO, type DatosEmpresa, type Respuestas, normalizarNit, sectorFinal } from "./preguntas";
import type { Diagnostico } from "./puntaje";
import { CAMPO_DIAGNOSTICO as D, CAMPO_EMPRESA as E, MODULO_DIAGNOSTICO, MODULO_EMPRESA } from "./zoho-campos";

export type ResultadoEnvio =
  | { ok: true; modoPrueba?: boolean; idDiagnostico?: string; idEmpresa?: string; empresaNueva?: boolean }
  | { ok: false; error: string };

/** Fecha (AAAA-MM-DD) en hora de Colombia: el servidor corre en UTC y de noche cambiaría el día. */
export function fechaBogota(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

// ---------- Armado de registros ----------
export function construirEmpresa(d: DatosEmpresa, ahora: Date = new Date()): Record<string, unknown> {
  const r: Record<string, unknown> = {
    [E.nit]: normalizarNit(d.nit),
    [E.empresa]: d.empresa,
    [E.sector]: sectorFinal(d),
    [E.direccion]: d.direccion,
    [E.ciudad]: d.ciudad,
    [E.rangoEmpleados]: d.rangoEmpleados,
    [E.contacto]: d.contacto,
    [E.cargo]: d.cargo,
    [E.telefono]: d.telefono,
    [E.correo]: d.correo,
    [E.fechaRegistro]: fechaBogota(ahora),
  };
  if (d.dv) r[E.dv] = d.dv;
  return r;
}

/** Para una empresa que ya existe: solo los campos que hoy están vacíos en Zoho. Nunca cambia NIT ni fecha de registro. */
export function camposParaCompletar(existente: Record<string, unknown>, nueva: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(nueva)) {
    if (k === E.nit || k === E.fechaRegistro) continue;
    const actual = existente[k];
    const vacio = actual === null || actual === undefined || String(actual).trim() === "" || actual === "-None-";
    if (vacio && v !== "" && v !== undefined) out[k] = v;
  }
  return out;
}

export function construirDiagnostico(
  d: DatosEmpresa,
  r: Respuestas,
  dx: Diagnostico,
  idEmpresa: string | null,
  ahora: Date = new Date()
): Record<string, unknown> {
  const fecha = fechaBogota(ahora);
  const reg: Record<string, unknown> = {
    [D.nombre]: `${d.empresa} - ${fecha}`.slice(0, 120),
    [D.fecha]: fecha,
    [D.nitReportado]: normalizarNit(d.nit),
    [D.personaResponde]: `${d.contacto} - ${d.cargo}`.slice(0, 250),
    [D.autoriza]: true,
  };
  if (idEmpresa) reg[D.empresa] = { id: idEmpresa };
  for (const q of PREGUNTAS) reg[D.respuesta(q.codigo)] = r[q.codigo];
  for (const c of dx.componentes) {
    reg[D.puntaje(c.codigo)] = c.puntaje;
    reg[D.porcentaje(c.codigo)] = c.porcentaje;
    reg[D.nivel(c.codigo)] = c.nivel;
    reg[D.brechas(c.codigo)] = c.brechas.map((b) => `• ${b}`).join("\n");
  }
  reg[D.puntajeTotal] = dx.puntajeTotal;
  reg[D.porcentajeGlobal] = dx.porcentajeGlobal;
  reg[D.nivelGlobal] = dx.nivelGlobal;
  return reg;
}

// ---------- Llamadas a la API de Zoho ----------
const cache = globalThis as unknown as { __zohoToken?: { valor: string; vence: number } };
const apiBase = () => process.env.ZOHO_API_DOMAIN || "https://www.zohoapis.com";

async function obtenerAccessToken(): Promise<string> {
  const c = cache.__zohoToken;
  if (c && c.vence > Date.now() + 60_000) return c.valor;
  const cuentas = process.env.ZOHO_ACCOUNTS_URL || "https://accounts.zoho.com";
  const res = await fetch(`${cuentas}/oauth/v2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: process.env.ZOHO_CLIENT_ID || "",
      client_secret: process.env.ZOHO_CLIENT_SECRET || "",
      refresh_token: process.env.ZOHO_REFRESH_TOKEN || "",
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) throw new Error(`No se obtuvo token de Zoho (${data.error || res.status})`);
  cache.__zohoToken = { valor: data.access_token, vence: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return data.access_token;
}

async function zoho(metodo: "GET" | "POST" | "PUT", ruta: string, cuerpo?: unknown) {
  const res = await fetch(`${apiBase()}/crm/v8/${ruta}`, {
    method: metodo,
    headers: { Authorization: `Zoho-oauthtoken ${await obtenerAccessToken()}`, "Content-Type": "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  // La búsqueda responde 204 (sin cuerpo) cuando no encuentra nada
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  return { res, data };
}

export const modoPrueba = () => !process.env.ZOHO_REFRESH_TOKEN;

const SECTORES_ZOHO = new Set<string>(SECTORES);

const CAMPOS_EMPRESA_LECTURA = Object.values(E).join(",");

/**
 * ¿El NIT guardado en el CRM es el mismo que escribió la empresa?
 * En Empresa Giz hay NIT guardados con espacios, puntos, comas o con el DV pegado
 * ("9 0 0 7 3 1 7 4 7", "900.979.918", "860,090,915 -9", "9 0 0 9 8 4 3 3 4 1").
 */
export function mismoNit(guardado: unknown, nit: string, dv = ""): boolean {
  const g = normalizarNit(String(guardado ?? ""));
  if (!g || !nit) return false;
  if (g === nit) return true;
  // Uno de los dos trae el DV pegado al final (sin guion)
  const [largo, corto] = g.length > nit.length ? [g, nit] : [nit, g];
  if (largo.length !== corto.length + 1 || !largo.startsWith(corto) || corto.length < 8) return false;
  return !dv || largo.endsWith(dv);
}

/** Empresa por NIT. Si hay varias (duplicados viejos), se usa la más antigua. null si no existe. */
export async function buscarEmpresaPorNit(nit: string, dv = ""): Promise<Record<string, unknown> | null> {
  // 1. Búsqueda rápida por NIT exacto
  const criterio = encodeURIComponent(`(${E.nit}:equals:${nit})`);
  const { res, data } = await zoho("GET", `${MODULO_EMPRESA}/search?criteria=${criterio}&fields=${CAMPOS_EMPRESA_LECTURA},Created_Time`);
  if (!res.ok && res.status !== 204) throw new Error(`Zoho no permitió buscar la empresa (${data?.code ?? res.status})`);
  const exactas = ((res.status === 204 ? [] : data?.data) ?? []) as Record<string, unknown>[];
  const exacta = exactas.filter((x) => String(x[E.nit]) === nit).sort(porAntiguedad)[0];
  if (exacta) return exacta;

  // 2. Si no aparece, se revisan todas las empresas comparando el NIT sin espacios, puntos ni DV
  for (let pagina = 1; pagina <= 25; pagina++) {
    const r = await zoho("GET", `${MODULO_EMPRESA}?fields=${CAMPOS_EMPRESA_LECTURA},Created_Time&per_page=200&page=${pagina}&sort_by=Created_Time&sort_order=asc`);
    if (r.res.status === 204) break;
    if (!r.res.ok) throw new Error(`Zoho no permitió listar empresas (${r.data?.code ?? r.res.status})`);
    const fila = (r.data?.data ?? []).find((x: Record<string, unknown>) => mismoNit(x[E.nit], nit, dv));
    if (fila) return fila;
    if (!r.data?.info?.more_records) break;
  }
  return null;
}

const porAntiguedad = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  String(a.Created_Time ?? "").localeCompare(String(b.Created_Time ?? ""));

const fallo = (que: string, res: Response, fila: { code?: string; details?: { api_name?: string } } | undefined) =>
  `Zoho rechazó ${que}: ${fila?.code ?? res.status} ${fila?.details?.api_name ?? ""}`.trim();

type FilaZoho = { code?: string; details?: { api_name?: string; id?: string } };

/**
 * Guarda la empresa (POST o PUT). Si la empresa escribió un sector propio («Otro») y la lista
 * de Zoho no lo acepta, reintenta con «Otro» y, si tampoco, sin sector: nunca se pierde el diagnóstico.
 */
async function guardarEmpresa(metodo: "POST" | "PUT", ruta: string, registro: Record<string, unknown>) {
  const intentos: Record<string, unknown>[] = [registro];
  const sector = registro[E.sector];
  if (typeof sector === "string" && sector && sector !== SECTOR_OTRO && !SECTORES_ZOHO.has(sector)) {
    intentos.push({ ...registro, [E.sector]: SECTOR_OTRO });
    const { [E.sector]: _omitido, ...sinSector } = registro;
    void _omitido;
    intentos.push(sinSector);
  }
  let ultimo!: { res: Response; fila: FilaZoho | undefined };
  for (const cuerpo of intentos) {
    const { res, data } = await zoho(metodo, ruta, { data: [cuerpo] });
    const fila = data?.data?.[0] as FilaZoho | undefined;
    ultimo = { res, fila };
    if (res.ok && fila?.code === "SUCCESS") return ultimo;
    if (fila?.details?.api_name !== E.sector) return ultimo; // otro error: no tiene que ver con el sector
  }
  return ultimo;
}

export async function enviarAZoho(d: DatosEmpresa, r: Respuestas, dx: Diagnostico): Promise<ResultadoEnvio> {
  if (modoPrueba()) return { ok: true, modoPrueba: true };
  try {
    const nit = normalizarNit(d.nit);
    const nueva = construirEmpresa(d);

    // 1. Empresa
    let idEmpresa: string;
    let empresaNueva = false;
    const existente = await buscarEmpresaPorNit(nit, (d.dv ?? "").trim());
    if (existente) {
      idEmpresa = String(existente.id);
      const completar = camposParaCompletar(existente, nueva);
      if (Object.keys(completar).length) {
        const { res, fila } = await guardarEmpresa("PUT", `${MODULO_EMPRESA}/${idEmpresa}`, completar);
        if (!res.ok || fila?.code !== "SUCCESS") console.error(fallo("la actualización de la empresa", res, fila)); // no detiene el envío
      }
    } else {
      const { res, fila } = await guardarEmpresa("POST", MODULO_EMPRESA, nueva);
      if (!res.ok || fila?.code !== "SUCCESS") return { ok: false, error: fallo("la empresa", res, fila) };
      idEmpresa = String(fila.details?.id);
      empresaNueva = true;
    }

    // 2. Diagnóstico
    const { res, data } = await zoho("POST", MODULO_DIAGNOSTICO, { data: [construirDiagnostico(d, r, dx, idEmpresa)] });
    const fila = data?.data?.[0];
    if (!res.ok || fila?.code !== "SUCCESS") return { ok: false, error: fallo("el diagnóstico", res, fila) };
    return { ok: true, idDiagnostico: fila.details?.id, idEmpresa, empresaNueva };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
