import React from "react";
import { Svg, Line, Circle, Polygon, Rect, Text as SvgText } from "@react-pdf/renderer";
import { COLOR } from "../pdf-comun/recursos";
import type { CodigoComponente } from "../preguntas";
import type { FilaComponente } from "./types";

const { PETROLEO, TEAL, TERRACOTA, AMARILLO, AMARILLO_SUAVE, LINEA, TEXTO, GRIS } = COLOR;

export const RADAR_W = 330;
export const RADAR_H = 170;
const CX = RADAR_W / 2;
const CY = 84;
const R = 48;

/** Nombre corto en una o dos líneas para cada eje. */
const ETIQUETA: Record<CodigoComponente, string[]> = {
  EV: ["Empleos verdes"],
  DM: ["Desmasculinización", "de cargos"],
  ED: ["Economía digital"],
  FI: ["Fortalecimiento", "institucional"],
};

const punto = (i: number, n: number, radio: number) => {
  const a = (i * 2 * Math.PI) / n;
  return { x: CX + radio * Math.sin(a), y: CY - radio * Math.cos(a), sen: Math.sin(a), cos: Math.cos(a) };
};

/** Gráfico de araña (0–100 %) de los 4 componentes; el componente del plan va resaltado. */
export function Radar({ filas, resaltar }: { filas: FilaComponente[]; resaltar: CodigoComponente }) {
  const n = filas.length;
  const valor = (f: FilaComponente) => Math.max(0, Math.min(100, f.porcentaje ?? 0));
  const poligono = filas.map((f, i) => { const p = punto(i, n, (R * valor(f)) / 100); return `${p.x},${p.y}`; }).join(" ");

  return (
    <Svg width={RADAR_W} height={RADAR_H} viewBox={`0 0 ${RADAR_W} ${RADAR_H}`}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <Polygon key={f} points={filas.map((_, i) => { const p = punto(i, n, R * f); return `${p.x},${p.y}`; }).join(" ")}
          fill="none" stroke={LINEA} strokeWidth={0.7} />
      ))}
      {[25, 50, 75, 100].map((v) => (
        <SvgText key={v} x={CX + 3} y={CY - (R * v) / 100 + 8} fill={GRIS} style={{ fontFamily: "Montserrat", fontSize: 6 }}>{`${v}%`}</SvgText>
      ))}
      {filas.map((f, i) => {
        const p = punto(i, n, R);
        const es = f.codigo === resaltar;
        return <Line key={f.codigo} x1={CX} y1={CY} x2={p.x} y2={p.y} stroke={es ? TERRACOTA : LINEA} strokeWidth={es ? 1.4 : 0.7} />;
      })}

      <Polygon points={poligono} fill={TEAL} fillOpacity={0.18} stroke={PETROLEO} strokeWidth={1.8} />
      {filas.map((f, i) => {
        const p = punto(i, n, (R * valor(f)) / 100);
        const es = f.codigo === resaltar;
        return <Circle key={f.codigo} cx={p.x} cy={p.y} r={es ? 4.6 : 3.2} fill={es ? AMARILLO : "#FFFFFF"} stroke={es ? TERRACOTA : PETROLEO} strokeWidth={es ? 1.8 : 1.2} />;
      })}

      {filas.map((f, i) => {
        const p = punto(i, n, R + 12);
        const es = f.codigo === resaltar;
        const lineas = [...ETIQUETA[f.codigo], f.porcentaje === null ? "—" : `${f.porcentaje}%`];
        const anchor = p.sen > 0.25 ? "start" : p.sen < -0.25 ? "end" : "middle";
        const alto = lineas.length * 10;
        const arriba = p.y - (alto * (1 + p.cos)) / 2;
        const ancho = 92;
        const x0 = anchor === "start" ? p.x - 4 : anchor === "end" ? p.x - ancho + 4 : p.x - ancho / 2;
        return (
          <React.Fragment key={f.codigo}>
            {es && <Rect x={x0} y={arriba - 1} width={ancho} height={alto + 5} rx={3} fill={AMARILLO_SUAVE} stroke={AMARILLO} strokeWidth={0.8} />}
            {lineas.map((l, j) => (
              <SvgText key={j} x={p.x} y={arriba + 8 + j * 10} textAnchor={anchor}
                fill={j === lineas.length - 1 ? (es ? TERRACOTA : PETROLEO) : TEXTO}
                style={{ fontFamily: "Montserrat", fontSize: j === lineas.length - 1 ? 8 : 7, fontWeight: es || j === lineas.length - 1 ? 700 : 400 }}>
                {l}
              </SvgText>
            ))}
          </React.Fragment>
        );
      })}
    </Svg>
  );
}
