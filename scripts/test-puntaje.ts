// npm run test:puntaje — verifica el cálculo de puntajes y niveles (mismo resultado que tsf_calcular_diagnostico en Zoho)
import assert from "node:assert/strict";
import { COMPONENTES, type Respuestas } from "../src/lib/preguntas";
import { calcularDiagnostico, nivelDe } from "../src/lib/puntaje";

function respuestas(valores: Record<string, number[]>): Respuestas {
  const r: Respuestas = {};
  for (const c of COMPONENTES) c.preguntas.forEach((q, i) => (r[q.codigo] = valores[c.codigo][i]));
  return r;
}

// Caso de referencia (probado también en el CRM): 29/72 → 40 % En desarrollo
const dx = calcularDiagnostico(respuestas({
  EV: [2, 1, 1, 1, 1, 1], // 7
  DM: [1, 1, 1, 1, 1, 0], // 5
  ED: [2, 2, 2, 1, 1, 1], // 9
  FI: [2, 2, 1, 1, 1, 1], // 8
}));
const por = Object.fromEntries(dx.componentes.map((c) => [c.codigo, c]));
assert.equal(dx.puntajeTotal, 29);
assert.equal(dx.porcentajeGlobal, 40);
assert.equal(dx.nivelGlobal, "En desarrollo");
assert.deepEqual([por.EV.porcentaje, por.DM.porcentaje, por.ED.porcentaje, por.FI.porcentaje], [39, 28, 50, 44]);
assert.deepEqual([por.EV.nivel, por.DM.nivel, por.ED.nivel, por.FI.nivel], ["En desarrollo", "En desarrollo", "En desarrollo", "En desarrollo"]);
assert.equal(por.DM.brechas.length, 6, "respuestas 0 o 1 generan brecha");
assert.deepEqual(dx.sugeridosParaPlan.sort(), ["DM", "ED", "EV", "FI"]);

// Límites de nivel
assert.equal(nivelDe(0), "Inicial");
assert.equal(nivelDe(25), "Inicial");
assert.equal(nivelDe(26), "En desarrollo");
assert.equal(nivelDe(50), "En desarrollo");
assert.equal(nivelDe(51), "Intermedio");
assert.equal(nivelDe(75), "Intermedio");
assert.equal(nivelDe(76), "Avanzado");

// Todo consolidado
const max = calcularDiagnostico(respuestas({ EV: Array(6).fill(3), DM: Array(6).fill(3), ED: Array(6).fill(3), FI: Array(6).fill(3) }));
assert.equal(max.puntajeTotal, 72);
assert.equal(max.porcentajeGlobal, 100);
assert.equal(max.sugeridosParaPlan.length, 0);

console.log("✔ test:puntaje OK");
