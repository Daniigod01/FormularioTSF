import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { leerRegistro, ZohoError, zohoConfigurado } from "@/lib/zoho-lectura";
import { nombreArchivo, pagina, respuestaPdf, validarSolicitud } from "@/lib/pdf-comun/http";
import {
  CAMPO_PLAN, CAMPOS_DIAGNOSTICO_A_LEER, CAMPOS_EMPRESA_A_LEER, CAMPOS_PLAN_A_LEER, MODULO_DIAGNOSTICO, MODULO_EMPRESA, MODULO_PLAN,
} from "@/lib/plan-trabajo/config";
import { construirPlan, texto } from "@/lib/plan-trabajo/build-data";
import { datosDemoPlan } from "@/lib/plan-trabajo/demo";
import { PlanTrabajoPdf } from "@/lib/plan-trabajo/PlanTrabajoPdf";
import type { PlanTrabajoData } from "@/lib/plan-trabajo/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const TITULO = "Plan de trabajo · Talento Sin Fronteras";
/** El documento se arma fuera del try (regla de React: no construir JSX dentro de try/catch). */
const generar = (data: PlanTrabajoData, ejemplo = false) => renderToBuffer(<PlanTrabajoPdf data={data} ejemplo={ejemplo} />);

const idDe = (v: unknown) => (v && typeof v === "object" && "id" in v ? String((v as { id: unknown }).id ?? "") : "");

/** Lee un registro; si la lista de campos falla (un campo ya no existe), lo lee completo. */
async function leer(modulo: string, id: string, campos: string[]) {
  try {
    return await leerRegistro(modulo, id, campos);
  } catch (e) {
    if (!(e instanceof ZohoError) || e.status === 404) throw e;
    console.warn(`pdf/plan: lectura de ${modulo} con lista de campos falló, se lee completo:`, e.message);
    return leerRegistro(modulo, id);
  }
}

/**
 * GET /api/pdf/plan?id=<ID del registro de Planes Giz>&key=<PDF_ACCESS_KEY>
 *   &demo=1   -> PDF de ejemplo con datos ficticios (no usa Zoho; no necesita id)
 *   &debug=1  -> JSON con los registros tal como llegan de Zoho (para revisar nombres de campos)
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const demo = url.searchParams.get("demo") === "1";

  const solicitud = validarSolicitud(req, TITULO, { exigirId: !demo });
  if (!solicitud.ok) return solicitud.respuesta;

  try {
    if (demo) {
      const buffer = await generar(datosDemoPlan(), true);
      return respuestaPdf(buffer, "Plan-de-trabajo-TSF-EJEMPLO.pdf");
    }

    if (!zohoConfigurado()) return pagina(TITULO, 503, "Faltan las variables de Zoho en el servidor (ZOHO_REFRESH_TOKEN y las demás).");
    const depurar = url.searchParams.get("debug") === "1";

    const plan = depurar ? await leerRegistro(MODULO_PLAN, solicitud.id) : await leer(MODULO_PLAN, solicitud.id, CAMPOS_PLAN_A_LEER);

    const idEmpresa = idDe(plan[CAMPO_PLAN.empresa]);
    const idDiagnostico = idDe(plan[CAMPO_PLAN.diagnostico]);
    const [empresa, diagnostico] = await Promise.all([
      idEmpresa ? leer(MODULO_EMPRESA, idEmpresa, CAMPOS_EMPRESA_A_LEER).catch((e) => { console.warn("pdf/plan: empresa:", e?.message); return null; }) : null,
      idDiagnostico ? leer(MODULO_DIAGNOSTICO, idDiagnostico, CAMPOS_DIAGNOSTICO_A_LEER).catch((e) => { console.warn("pdf/plan: diagnóstico:", e?.message); return null; }) : null,
    ]);

    if (depurar) return Response.json({ plan, empresa, diagnostico }, { headers: { "Cache-Control": "no-store" } });

    const resultado = construirPlan(plan, empresa, diagnostico);
    if (!resultado.ok) return pagina(TITULO, 422, "Todavía no se puede generar el plan de trabajo:", resultado.faltantes);

    const buffer = await generar(resultado.data);
    const nit = resultado.data.empresa.nit || texto(plan[CAMPO_PLAN.empresa]);
    return respuestaPdf(buffer, nombreArchivo(`Plan-TSF-${resultado.data.componente.codigo}`, nit));
  } catch (e) {
    if (e instanceof ZohoError && e.status === 404) return pagina(TITULO, 404, "No se encontró el plan en el CRM.");
    console.error("pdf/plan:", e instanceof Error ? e.message : e);
    return pagina(TITULO, 502, "No se pudo generar el documento. Intente de nuevo en un momento.");
  }
}
