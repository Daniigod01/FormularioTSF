import React from "react";
import { Document, Page, View, Text, Image, StyleSheet } from "@react-pdf/renderer";
import { CM, COLOR, LOGO_FCI, LOGO_TSF, MARGEN } from "../pdf-comun/recursos";
import { Radar } from "./Radar";
import type { PlanTrabajoData } from "./types";

const { PETROLEO, TEAL, TERRACOTA, AMARILLO, AMARILLO_SUAVE, CREMA, ARENA, TEXTO, GRIS, LINEA } = COLOR;
const BORDE = 0.6;

const s = StyleSheet.create({
  pagina: { fontFamily: "Montserrat", fontSize: 8.6, color: TEXTO, paddingTop: 2.35 * CM, paddingBottom: 1.9 * CM, paddingHorizontal: MARGEN, lineHeight: 1.3 },
  encabezado: { position: "absolute", top: 0.8 * CM, left: MARGEN, right: MARGEN, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 7, borderBottomWidth: 2, borderBottomColor: PETROLEO },
  marcaTsf: { fontSize: 11, fontWeight: 800, color: TEAL, letterSpacing: 0.4 },
  marcaTsf2: { color: TERRACOTA },
  pie: { position: "absolute", top: 792 - 0.85 * CM - 18, left: MARGEN, right: MARGEN, flexDirection: "row", justifyContent: "space-between", borderTopWidth: BORDE, borderTopColor: LINEA, paddingTop: 5 },
  pieTexto: { fontSize: 7, color: GRIS },

  programa: { fontSize: 7.5, fontWeight: 700, color: TERRACOTA, letterSpacing: 1.2 },
  titulo: { fontSize: 17, fontWeight: 800, color: PETROLEO, lineHeight: 1.15, marginTop: 3 },
  subtitulo: { fontSize: 7.8, color: GRIS, marginTop: 2, marginBottom: 8 },

  banda: { flexDirection: "row", backgroundColor: AMARILLO_SUAVE, borderWidth: BORDE, borderColor: AMARILLO, marginBottom: 9 },
  bandaCelda: { paddingVertical: 7, paddingHorizontal: 9, justifyContent: "center" },
  bandaEtiqueta: { fontSize: 7, color: GRIS, marginBottom: 1 },
  bandaValor: { fontSize: 11, fontWeight: 800, color: PETROLEO },
  estado: { fontSize: 7, fontWeight: 700, color: "#FFFFFF", paddingVertical: 2.5, paddingHorizontal: 7, borderRadius: 8, alignSelf: "flex-start" },

  h2: { fontSize: 11, fontWeight: 800, color: PETROLEO, marginBottom: 4, marginTop: 2 },
  num: { color: TERRACOTA },
  seccion: { marginBottom: 8 },
  nota: { fontSize: 7.2, fontStyle: "italic", color: GRIS, marginTop: 4 },

  tabla: { borderTopWidth: BORDE, borderLeftWidth: BORDE, borderColor: LINEA },
  fila: { flexDirection: "row" },
  celda: { minHeight: 15, borderRightWidth: BORDE, borderBottomWidth: BORDE, borderColor: LINEA, paddingVertical: 3.6, paddingHorizontal: 6 },
  etiqueta: { backgroundColor: CREMA, fontWeight: 700, color: PETROLEO },
  cabecera: { backgroundColor: PETROLEO, color: "#FFFFFF", fontWeight: 700, fontSize: 7.8 },
  resaltada: { backgroundColor: AMARILLO_SUAVE, fontWeight: 700 },
  vacio: { minHeight: 15 },
  brecha: { flexDirection: "row", marginTop: 2 },
});

const Celda = ({ ancho, estilo, children }: { ancho: string; estilo?: object | object[]; children?: React.ReactNode }) => (
  <View style={[s.celda, { width: ancho }, ...(Array.isArray(estilo) ? estilo : estilo ? [estilo] : [])]}>
    {typeof children === "number" || (typeof children === "string" && children.trim() !== "" && children !== "\u00a0") ? <Text>{children}</Text> : typeof children === "string" ? null : children}
  </View>
);

/** Tabla de dos columnas: etiqueta | valor. Valor vacío = espacio para llenar a mano. */
function TablaDatos({ filas, anchoEtiqueta = "32%" }: { filas: [string, React.ReactNode][]; anchoEtiqueta?: string }) {
  const resto = `${100 - parseFloat(anchoEtiqueta)}%`;
  return (
    <View style={s.tabla}>
      {filas.map(([e, v]) => (
        <View key={e} style={s.fila} wrap={false}>
          <Celda ancho={anchoEtiqueta} estilo={s.etiqueta}>{e}</Celda>
          <Celda ancho={resto} estilo={s.vacio}>{v === "" ? " " : v}</Celda>
        </View>
      ))}
    </View>
  );
}

const pct = (v: number | null) => (v === null ? "" : `${v}%`);
const pts = (v: number | null) => (v === null ? "" : String(v));
const COLOR_ESTADO: Record<string, string> = { Borrador: GRIS, Validado: TEAL, Firmado: PETROLEO };

function Encabezado() {
  return (
    <View style={s.encabezado} fixed>
      {LOGO_TSF ? (
        // eslint-disable-next-line jsx-a11y/alt-text -- Image de react-pdf no lleva alt
        <Image src={LOGO_TSF} style={{ height: 0.95 * CM, objectFit: "contain" }} />
      ) : (
        <Text style={s.marcaTsf}>TALENTO <Text style={s.marcaTsf2}>SIN FRONTERAS</Text></Text>
      )}
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <Image src={LOGO_FCI} style={{ height: 0.95 * CM, width: (0.95 * CM * 915) / 346 }} />
    </View>
  );
}

function Firma({ titulo, nombre, cargo }: { titulo: string; nombre: string; cargo: string }) {
  return (
    <View style={{ width: "50%" }}>
      <Celda ancho="100%" estilo={s.cabecera}>{titulo}</Celda>
      <Celda ancho="100%" estilo={{ height: 1.5 * CM }}> </Celda>
      <Celda ancho="100%">{`Nombre: ${nombre}`}</Celda>
      <Celda ancho="100%">{`Cargo: ${cargo}`}</Celda>
      <Celda ancho="100%">Fecha:</Celda>
    </View>
  );
}

export function PlanTrabajoPdf({ data, ejemplo = false }: { data: PlanTrabajoData; ejemplo?: boolean }) {
  const { empresa, diagnostico, resultadoComponente: rc } = data;
  const plan = data.numeroPlan ? `${data.numeroPlan}${data.totalPlanes ? ` de ${data.totalPlanes}` : ""}` : "___ de ___";

  return (
    <Document title={`Plan de trabajo - ${empresa.nombre || empresa.nit} - ${data.componente.nombre}`} author="Fundación Colombia Incluyente" subject="Programa Talento Sin Fronteras">
      <Page size="LETTER" style={s.pagina}>
        <Encabezado />
        <View style={s.pie} fixed>
          <Text style={s.pieTexto}>Talento Sin Fronteras · Plan de Trabajo · {empresa.nombre || empresa.nit}</Text>
          <Text style={s.pieTexto} render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>

        <Text style={s.programa}>PROGRAMA TALENTO SIN FRONTERAS{ejemplo ? " · EJEMPLO CON DATOS FICTICIOS" : ""}</Text>
        <Text style={s.titulo}>Plan de Trabajo para el Fortalecimiento de Prácticas Inclusivas</Text>
        <Text style={s.subtitulo}>Un plan por componente: Empleos verdes · Desmasculinización de cargos · Economía digital · Fortalecimiento institucional</Text>

        <View style={s.banda}>
          <View style={[s.bandaCelda, { width: "62%", borderRightWidth: BORDE, borderRightColor: AMARILLO }]}>
            <Text style={s.bandaEtiqueta}>Componente a fortalecer</Text>
            <Text style={s.bandaValor}>{data.componente.nombre}</Text>
          </View>
          <View style={[s.bandaCelda, { width: "38%", flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
            <View>
              <Text style={s.bandaEtiqueta}>Plan N.º (máximo 4 por empresa)</Text>
              <Text style={s.bandaValor}>{plan}</Text>
            </View>
            <Text style={[s.estado, { backgroundColor: COLOR_ESTADO[data.estado] ?? GRIS }]}>{data.estado.toUpperCase()}</Text>
          </View>
        </View>

        <View style={s.seccion}>
          <Text style={s.h2}><Text style={s.num}>1.</Text> Datos de la empresa</Text>
          <TablaDatos
            filas={[
              ["Nombre de la empresa", empresa.nombre],
              ["Sector económico", empresa.sector],
              ["NIT", empresa.nit],
              ["Dirección", empresa.direccion],
              ["Contacto (nombre, cargo, teléfono y correo)", empresa.contacto.length ? <View>{[empresa.contacto.slice(0, 2), empresa.contacto.slice(2)].filter((l) => l.length).map((l) => <Text key={l.join()}>{l.join(" · ")}</Text>)}</View> : ""],
            ]}
          />
        </View>

        <View style={s.seccion}>
          <Text style={s.h2}><Text style={s.num}>2.</Text> Diagnóstico</Text>
          {diagnostico ? (
            <>
              <TablaDatos
                filas={[
                  ["Fecha del diagnóstico", diagnostico.fecha],
                  ["Resultado global", [pts(diagnostico.global.puntaje) && `${diagnostico.global.puntaje} de 72 puntos`, pct(diagnostico.global.porcentaje), diagnostico.global.nivel].filter(Boolean).join(" · ")],
                ]}
              />
              <Text style={[s.nota, { marginBottom: 3, marginTop: 4 }]}>Resultado por componente. El componente de este plan aparece resaltado.</Text>
              <View style={s.tabla} wrap={false}>
                <View style={s.fila}>
                  {[["Componente", "36%"], ["Puntaje (máx. 18)", "16%"], ["Porcentaje", "14%"], ["Nivel", "16%"], ["Este plan", "18%"]].map(([t, w]) => (
                    <Celda key={t} ancho={w} estilo={s.cabecera}>{t}</Celda>
                  ))}
                </View>
                {diagnostico.componentes.map((c) => {
                  const es = c.codigo === data.componente.codigo;
                  const e = es ? s.resaltada : undefined;
                  return (
                    <View key={c.codigo} style={s.fila}>
                      <Celda ancho="36%" estilo={e}>{c.nombre}</Celda>
                      <Celda ancho="16%" estilo={[{ textAlign: "center" }, ...(e ? [e] : [])]}>{pts(c.puntaje)}</Celda>
                      <Celda ancho="14%" estilo={[{ textAlign: "center" }, ...(e ? [e] : [])]}>{pct(c.porcentaje)}</Celda>
                      <Celda ancho="16%" estilo={[{ textAlign: "center" }, ...(e ? [e] : [])]}>{c.nivel}</Celda>
                      <Celda ancho="18%" estilo={[{ textAlign: "center", color: TERRACOTA }, ...(e ? [e] : [])]}>{es ? "Componente de este plan" : ""}</Celda>
                    </View>
                  );
                })}
                <View style={s.fila}>
                  <Celda ancho="36%" estilo={{ fontWeight: 700, backgroundColor: ARENA }}>Global</Celda>
                  <Celda ancho="16%" estilo={{ textAlign: "center", fontWeight: 700, backgroundColor: ARENA }}>{diagnostico.global.puntaje === null ? "" : `${diagnostico.global.puntaje} de 72`}</Celda>
                  <Celda ancho="14%" estilo={{ textAlign: "center", fontWeight: 700, backgroundColor: ARENA }}>{pct(diagnostico.global.porcentaje)}</Celda>
                  <Celda ancho="16%" estilo={{ textAlign: "center", fontWeight: 700, backgroundColor: ARENA }}>{diagnostico.global.nivel}</Celda>
                  <Celda ancho="18%" estilo={{ backgroundColor: ARENA }}> </Celda>
                </View>
              </View>
              <View style={{ alignItems: "center", marginTop: 4 }} wrap={false}>
                <Radar filas={diagnostico.componentes} resaltar={data.componente.codigo} />
                <Text style={[s.nota, { textAlign: "center", marginTop: 0 }]}>
                  Escala: 0–25 % Inicial · 26–50 % En desarrollo · 51–75 % Intermedio · 76–100 % Avanzado.
                </Text>
              </View>
            </>
          ) : (
            <>
              <TablaDatos filas={[["Fecha del diagnóstico", ""], ["Resultado global", ""]]} />
              <Text style={s.nota}>El plan no está ligado a un diagnóstico en el CRM (campo «Diagnostico»). Al ligarlo, aquí aparecen la tabla y el gráfico por componente.</Text>
            </>
          )}
        </View>

        <View style={s.seccion} wrap={false}>
          <Text style={s.h2}><Text style={s.num}>3.</Text> Taller</Text>
          <TablaDatos filas={[["Fecha del taller", data.taller.fecha], ["Número de asistentes", data.taller.asistentes]]} />
        </View>

        <View style={s.seccion}>
          <Text style={s.h2} minPresenceAhead={120}><Text style={s.num}>4.</Text> Plan de trabajo del componente</Text>
          <TablaDatos
            filas={[
              ["Componente a fortalecer", data.componente.nombre],
              [
                "Resultado específico del diagnóstico en este componente",
                <View key="r">
                  <Text>
                    <Text style={{ fontWeight: 700 }}>Puntaje: </Text>{rc.puntaje === null ? "____" : rc.puntaje} de 18{"     "}
                    <Text style={{ fontWeight: 700 }}>Porcentaje: </Text>{rc.porcentaje === null ? "____ " : rc.porcentaje}%{"     "}
                    <Text style={{ fontWeight: 700 }}>Nivel: </Text>{rc.nivel || "____________"}
                  </Text>
                  <Text style={{ marginTop: 4, fontWeight: 700 }}>Brechas identificadas (prácticas en «No existe» o «Incipiente»):</Text>
                  {rc.brechas.length ? (
                    rc.brechas.map((b) => (
                      <View key={b} style={s.brecha}>
                        <Text style={{ color: TERRACOTA, width: 9 }}>•</Text>
                        <Text style={{ flex: 1 }}>{b}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={{ color: GRIS }}>{rc.puntaje === null ? " " : "No se identificaron brechas en este componente."}</Text>
                  )}
                </View>,
              ],
              ["Objetivo específico del plan", data.objetivo ? data.objetivo : <View key="o" style={{ height: 1.2 * CM }} />],
            ]}
          />

          <View style={[s.tabla, { marginTop: 8 }]} wrap={false}>
            <View style={s.fila} wrap={false}>
              <Celda ancho="7%" estilo={[s.cabecera, { textAlign: "center" }]}>N.º</Celda>
              <Celda ancho="47%" estilo={s.cabecera}>Acción</Celda>
              <Celda ancho="27%" estilo={s.cabecera}>Responsable (nombre y cargo)</Celda>
              <Celda ancho="19%" estilo={s.cabecera}>Fecha de cumplimiento</Celda>
            </View>
            {data.acciones.map((a, i) => (
              <View key={i} style={s.fila} wrap={false}>
                <Celda ancho="7%" estilo={{ textAlign: "center", fontWeight: 700, color: PETROLEO, minHeight: 18 }}>{String(i + 1)}</Celda>
                <Celda ancho="47%" estilo={{ minHeight: 18 }}>{a.accion || "\u00a0"}</Celda>
                <Celda ancho="27%" estilo={{ minHeight: 18 }}>{a.responsable || "\u00a0"}</Celda>
                <Celda ancho="19%" estilo={{ minHeight: 18 }}>{a.fecha || "\u00a0"}</Celda>
              </View>
            ))}
          </View>
        </View>

        <View style={s.seccion} wrap={false}>
          <Text style={s.h2}><Text style={s.num}>5.</Text> Reunión de seguimiento</Text>
          <TablaDatos filas={[["Fecha de la reunión de seguimiento", data.fechaSeguimiento]]} />
        </View>

        <View style={s.seccion} wrap={false}>
          <Text style={s.h2}><Text style={s.num}>6.</Text> Recomendaciones del programa</Text>
          <View style={s.tabla}>
            <View style={s.fila}><Celda ancho="100%" estilo={{ minHeight: 1.6 * CM }}>{data.recomendaciones || " "}</Celda></View>
          </View>
        </View>

        <View style={s.seccion} wrap={false}>
          <Text style={s.h2}><Text style={s.num}>7.</Text> Firmas</Text>
          <View style={[s.tabla, { flexDirection: "row" }]}>
            <Firma titulo="Coordinadora del programa" nombre={data.firmas.coordinadora.nombre} cargo={data.firmas.coordinadora.cargo} />
            <Firma titulo="Representante de la empresa" nombre={data.firmas.representante.nombre} cargo={data.firmas.representante.cargo} />
          </View>
        </View>

      </Page>
    </Document>
  );
}
