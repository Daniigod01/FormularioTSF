// npm run test:zoho — simula Zoho (fetch falso) y verifica qué se envía al CRM. No llama a Zoho de verdad.
import assert from "node:assert/strict";
import { COMPONENTES, type DatosEmpresa, type Respuestas } from "../src/lib/preguntas";
import { calcularDiagnostico } from "../src/lib/puntaje";
import { camposParaCompletar, construirEmpresa, enviarAZoho, fechaBogota } from "../src/lib/zoho";

process.env.ZOHO_REFRESH_TOKEN = "prueba";
process.env.ZOHO_CLIENT_ID = "x";
process.env.ZOHO_CLIENT_SECRET = "y";

const datos: DatosEmpresa = {
  empresa: "Empresa Demo SAS", nit: "900.123.456", dv: "7", sector: "Servicios", direccion: "Cra 1 # 2-3", ciudad: "Cúcuta",
  rangoEmpleados: "11 a 50", contacto: "Ana Pérez", cargo: "Gerente", telefono: "3001234567", correo: "ana@demo.co",
};
const r: Respuestas = {};
COMPONENTES.forEach((c) => c.preguntas.forEach((q) => (r[q.codigo] = 2)));
const dx = calcularDiagnostico(r);

type Llamada = { metodo: string; url: string; cuerpo?: { data: Record<string, unknown>[] } };
function simular(empresaExistente: Record<string, unknown> | null) {
  const llamadas: Llamada[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const metodo = init?.method ?? "GET";
    const cuerpo = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
    if (url.includes("/oauth/v2/token")) return new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 }));
    llamadas.push({ metodo, url, cuerpo });
    if (url.includes("/search")) {
      return empresaExistente ? new Response(JSON.stringify({ data: [empresaExistente] })) : new Response(null, { status: 204 });
    }
    const id = url.includes("Diagnosticos_Giz") ? "DX1" : "EMP1";
    return new Response(JSON.stringify({ data: [{ code: "SUCCESS", details: { id } }] }), { status: metodo === "POST" ? 201 : 200 });
  }) as typeof fetch;
  return llamadas;
}

(async () => {
  datos.sector = "Servicios";

  // 1. Empresa nueva → busca, crea empresa, crea diagnóstico
  let llamadas = simular(null);
  let res = await enviarAZoho(datos, r, dx);
  assert.deepEqual(res, { ok: true, idDiagnostico: "DX1", idEmpresa: "EMP1", empresaNueva: true });
  assert.deepEqual(llamadas.map((l) => l.metodo), ["GET", "POST", "POST"]);
  assert.ok(decodeURIComponent(llamadas[0].url).includes("(Name:equals:900123456)"), "busca por NIT normalizado");
  const emp = llamadas[1].cuerpo!.data[0];
  assert.equal(emp.Name, "900123456");
  assert.equal(emp.Fecha_de_registro, fechaBogota(new Date()));
  const diag = llamadas[2].cuerpo!.data[0];
  assert.deepEqual(diag.Empresa, { id: "EMP1" });
  assert.equal(diag.Resp_EV1, 2);
  assert.equal(diag.Puntaje_total, 48);
  assert.equal(diag.Porcentaje_global, 67);
  assert.equal(diag.Nivel_global, "Intermedio");

  // 2. Empresa existente con campos vacíos → solo completa lo vacío
  llamadas = simular({ id: "EMP9", Name: "900123456", Nombre_de_la_empresa: "Nombre oficial", Ciudad: "", Email: null });
  res = await enviarAZoho(datos, r, dx);
  assert.deepEqual(res, { ok: true, idDiagnostico: "DX1", idEmpresa: "EMP9", empresaNueva: false });
  assert.deepEqual(llamadas.map((l) => l.metodo), ["GET", "PUT", "POST"]);
  const put = llamadas[1].cuerpo!.data[0];
  assert.equal(put.Nombre_de_la_empresa, undefined, "no pisa el nombre que ya existe");
  assert.equal(put.Ciudad, "Cúcuta");
  assert.equal(put.Email, "ana@demo.co");
  assert.equal(put.Name, undefined);
  assert.equal(put.Fecha_de_registro, undefined);
  assert.deepEqual(llamadas[2].cuerpo!.data[0].Empresa, { id: "EMP9" });

  // 3. Coincidencia parcial del buscador (equals se comporta como contiene) → se trata como nueva
  llamadas = simular({ id: "OTRA", Name: "9001234567" });
  res = await enviarAZoho(datos, r, dx);
  assert.equal(res.ok && res.empresaNueva, true);

  // 4. Helper directo
  assert.deepEqual(Object.keys(camposParaCompletar(construirEmpresa(datos), construirEmpresa(datos))), []);

  // 5. Sin refresh token → modo prueba
  delete process.env.ZOHO_REFRESH_TOKEN;
  assert.deepEqual(await enviarAZoho(datos, r, dx), { ok: true, modoPrueba: true });

  console.log("✔ test:zoho OK");
})().catch((e) => { console.error(e); process.exit(1); });
