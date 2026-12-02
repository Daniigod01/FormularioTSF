// npm run test:plan — arma el plan con datos de ejemplo y genera el PDF en /tmp (no usa Zoho)
import assert from "node:assert/strict";
import fs from "node:fs";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { construirPlan, fechaLarga, listaBrechas } from "../src/lib/plan-trabajo/build-data";
import { DIAGNOSTICO_DEMO, EMPRESA_DEMO, PLAN_DEMO, datosDemoPlan } from "../src/lib/plan-trabajo/demo";
import { PlanTrabajoPdf } from "../src/lib/plan-trabajo/PlanTrabajoPdf";

(async () => {
  assert.equal(fechaLarga("2026-12-02"), "2 de diciembre de 2026");
  assert.deepEqual(listaBrechas("• Uno\n• Dos\n"), ["Uno", "Dos"]);

  const d = datosDemoPlan();
  assert.equal(d.componente.codigo, "DM");
  assert.equal(d.empresa.nit, "900123456-7");
  assert.equal(d.acciones.length, 6, "completa hasta 6 filas");
  assert.equal(d.acciones[0].fecha, "31 de enero de 2027");
  assert.equal(d.resultadoComponente.brechas.length, 3);
  assert.equal(d.diagnostico?.global.porcentaje, 40);

  // Faltantes
  const sinComp = construirPlan({ ...PLAN_DEMO, Componente: null }, EMPRESA_DEMO, DIAGNOSTICO_DEMO);
  assert.equal(sinComp.ok, false);
  const sinEmpresa = construirPlan({ ...PLAN_DEMO, Empresa: null }, null, null);
  assert.equal(sinEmpresa.ok, false);

  // Plan recién creado: casi vacío, sin diagnóstico ligado → igual se genera (formato para llenar a mano)
  const vacio = construirPlan({ Empresa: { name: "900123456", id: "1" }, Componente: "Economía digital" }, EMPRESA_DEMO, null);
  assert.ok(vacio.ok);
  if (vacio.ok) {
    assert.equal(vacio.data.estado, "Borrador");
    fs.writeFileSync("/tmp/plan-vacio.pdf", await renderToBuffer(<PlanTrabajoPdf data={vacio.data} />));
  }

  fs.writeFileSync("/tmp/plan-demo.pdf", await renderToBuffer(<PlanTrabajoPdf data={d} ejemplo />));
  console.log("✔ test:plan OK → /tmp/plan-demo.pdf y /tmp/plan-vacio.pdf");
})().catch((e) => { console.error(e); process.exit(1); });
