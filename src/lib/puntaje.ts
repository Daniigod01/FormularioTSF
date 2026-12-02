/**
 * Motor de puntaje del autodiagnóstico (reglas del Kit: hojas «Campos y fórmulas» y «Niveles y textos»).
 *  - Cada respuesta vale 0–3; cada componente suma hasta 18; el global hasta 72.
 *  - Porcentaje = redondear(puntaje / máximo × 100).
 *  - Nivel: ≤25 Inicial · ≤50 En desarrollo · ≤75 Intermedio · resto Avanzado.
 *  - Brecha: respuesta 0 o 1 → se registra su acción sugerida.
 */
import { COMPONENTES, type CodigoComponente, type Respuestas } from "./preguntas";

export type Nivel = "Inicial" | "En desarrollo" | "Intermedio" | "Avanzado";

export interface ResultadoComponente {
  codigo: CodigoComponente;
  nombre: string;
  puntaje: number;
  porcentaje: number;
  nivel: Nivel;
  brechas: string[];
}

export interface Diagnostico {
  componentes: ResultadoComponente[];
  puntajeTotal: number;
  porcentajeGlobal: number;
  nivelGlobal: Nivel;
  /** Componentes por debajo del 76 %: se sugieren para plan de trabajo. */
  sugeridosParaPlan: CodigoComponente[];
}

export function nivelDe(porcentaje: number): Nivel {
  if (porcentaje <= 25) return "Inicial";
  if (porcentaje <= 50) return "En desarrollo";
  if (porcentaje <= 75) return "Intermedio";
  return "Avanzado";
}

export function calcularDiagnostico(r: Respuestas): Diagnostico {
  const componentes = COMPONENTES.map((c): ResultadoComponente => {
    let puntaje = 0;
    const brechas: string[] = [];
    for (const q of c.preguntas) {
      const v = r[q.codigo] ?? 0;
      puntaje += v;
      if (v <= 1) brechas.push(q.accionSugerida);
    }
    const porcentaje = Math.round((puntaje / 18) * 100);
    return { codigo: c.codigo, nombre: c.nombre, puntaje, porcentaje, nivel: nivelDe(porcentaje), brechas };
  });
  const puntajeTotal = componentes.reduce((s, c) => s + c.puntaje, 0);
  const porcentajeGlobal = Math.round((puntajeTotal / 72) * 100);
  return {
    componentes,
    puntajeTotal,
    porcentajeGlobal,
    nivelGlobal: nivelDe(porcentajeGlobal),
    sugeridosParaPlan: componentes.filter((c) => c.porcentaje < 76).map((c) => c.codigo),
  };
}
