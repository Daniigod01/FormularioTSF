/**
 * Contenido del autodiagnóstico de Talento Sin Fronteras.
 * Fuente: Formulario_Autodiagnostico_TSF.docx y Kit_Zoho_Autodiagnostico_TSF.xlsx (hoja «Preguntas»).
 */

export type CodigoComponente = "EV" | "DM" | "ED" | "FI";

export interface Pregunta {
  codigo: string;          // EV1 … FI6 (igual que el campo Resp_EV1 … de Zoho)
  numero: string;          // 1.1 … 4.6 (como aparece en el formulario en papel)
  texto: string;
  accionSugerida: string;  // brecha que se registra si la respuesta es 0 o 1
}

export interface Componente {
  codigo: CodigoComponente;
  numero: number;
  nombre: string;
  color: string;           // color del componente en la interfaz
  preguntas: Pregunta[];
}

export const OPCIONES_ESCALA = [
  { valor: 0, etiqueta: "No existe", descripcion: "No se hace ni se ha planeado." },
  { valor: 1, etiqueta: "Incipiente", descripcion: "Acciones puntuales o informales." },
  { valor: 2, etiqueta: "En desarrollo", descripcion: "Existe, pero no es sistemático ni se mide." },
  { valor: 3, etiqueta: "Consolidado", descripcion: "Formal, documentado, se aplica y se mide." },
] as const;

const p = (codigo: string, numero: string, texto: string, accionSugerida: string): Pregunta => ({ codigo, numero, texto, accionSugerida });

export const COMPONENTES: Componente[] = [
  {
    codigo: "EV", numero: 1, nombre: "Empleos verdes", color: "#0B7285",
    preguntas: [
      p("EV1", "1.1", "La empresa identifica en sus operaciones cargos o funciones ligados a la sostenibilidad ambiental (residuos, eficiencia energética, energías renovables, economía circular, etc.).", "Identificar y mapear los cargos verdes existentes y potenciales"),
      p("EV2", "1.2", "La empresa tiene prácticas ambientales definidas y documentadas (manejo de residuos, ahorro de agua y energía, etc.).", "Documentar las prácticas ambientales de la empresa"),
      p("EV3", "1.3", "Los perfiles de cargo incluyen competencias ambientales o de sostenibilidad.", "Incorporar competencias verdes en los perfiles de cargo"),
      p("EV4", "1.4", "La empresa capacita a su personal en temas ambientales o de sostenibilidad.", "Diseñar un plan de formación en sostenibilidad para el personal"),
      p("EV5", "1.5", "La empresa vincula, o tiene metas para vincular, a mujeres, jóvenes u otras poblaciones vulnerables en cargos verdes.", "Definir metas de vinculación inclusiva en cargos verdes"),
      p("EV6", "1.6", "La empresa mide sus resultados ambientales o de empleos verdes con indicadores.", "Definir indicadores de seguimiento de empleos verdes"),
    ],
  },
  {
    codigo: "DM", numero: 2, nombre: "Desmasculinización de cargos", color: "#B24A34",
    preguntas: [
      p("DM1", "2.1", "La empresa conoce cuántas mujeres y hombres hay por tipo de cargo (directivo, administrativo, técnico, operativo).", "Levantar datos del personal desagregados por sexo y tipo de cargo"),
      p("DM2", "2.2", "Las vacantes usan lenguaje inclusivo y no excluyen a las mujeres de cargos tradicionalmente masculinos.", "Revisar el lenguaje y los requisitos de las vacantes"),
      p("DM3", "2.3", "La empresa identifica las barreras que enfrentan las mujeres para ingresar y permanecer en cargos tradicionalmente masculinos.", "Realizar un diagnóstico de barreras para las mujeres en estos cargos"),
      p("DM4", "2.4", "La infraestructura y la dotación (baños, vestuarios, elementos de protección por talla) están adecuadas para mujeres.", "Adecuar infraestructura y dotación para mujeres"),
      p("DM5", "2.5", "Existen acciones afirmativas, mentorías o programas para vincular y promover mujeres en cargos tradicionalmente masculinos.", "Diseñar acciones afirmativas y mentoría para mujeres"),
      p("DM6", "2.6", "Existe un protocolo de prevención y atención del acoso laboral y sexual, conocido por el personal.", "Adoptar y difundir un protocolo de prevención del acoso"),
    ],
  },
  {
    codigo: "ED", numero: 3, nombre: "Economía digital", color: "#003399",
    preguntas: [
      p("ED1", "3.1", "La empresa usa herramientas digitales en sus procesos clave (gestión, ventas, comunicación, nómina, etc.).", "Digitalizar los procesos clave de la empresa"),
      p("ED2", "3.2", "La empresa cuenta con cargos o funciones digitales (comercio electrónico, mercadeo digital, datos, soporte técnico, etc.).", "Identificar o crear cargos y funciones digitales"),
      p("ED3", "3.3", "La empresa ofrece trabajo remoto o híbrido en los cargos que lo permiten.", "Evaluar modalidades de trabajo remoto o híbrido"),
      p("ED4", "3.4", "La empresa capacita a su personal en competencias digitales.", "Diseñar un plan de formación en competencias digitales"),
      p("ED5", "3.5", "Los procesos de selección digitales (postulación en línea, entrevistas virtuales) son accesibles para personas con baja conectividad o alfabetización digital.", "Hacer accesibles los procesos de selección digitales"),
      p("ED6", "3.6", "La empresa hace seguimiento a las brechas digitales de su personal (género, edad, territorio).", "Medir las brechas digitales del personal"),
    ],
  },
  {
    codigo: "FI", numero: 4, nombre: "Fortalecimiento institucional", color: "#073E48",
    preguntas: [
      p("FI1", "4.1", "La empresa tiene una política escrita de diversidad, inclusión e igualdad de género.", "Formular una política escrita de diversidad e inclusión"),
      p("FI2", "4.2", "Hay una persona o equipo responsable de implementar la política de inclusión (punto focal).", "Designar un punto focal responsable de la inclusión"),
      p("FI3", "4.3", "La empresa tiene objetivos, metas e indicadores de inclusión en gestión humana y los revisa periódicamente.", "Definir metas e indicadores de inclusión con seguimiento"),
      p("FI4", "4.4", "El manual o la política de selección está escrito, difundido y libre de discriminación.", "Revisar y difundir el manual de selección sin discriminación"),
      p("FI5", "4.5", "La empresa capacita periódicamente a su personal en género e inclusión social.", "Programar capacitaciones periódicas en género e inclusión"),
      p("FI6", "4.6", "La empresa asigna recursos (tiempo, presupuesto) y documenta buenas prácticas y aprendizajes en inclusión.", "Asignar recursos y documentar buenas prácticas en inclusión"),
    ],
  },
];

export const PREGUNTAS: Pregunta[] = COMPONENTES.flatMap((c) => c.preguntas);

/** Lista «Sector al que pertenece» del módulo Empresa Giz (valores exactos de Zoho). */
export const SECTORES = [
  "Agricultura y ganadería", "Bienes y consumo", "Comercio electrónico", "Comercio en establecimientos",
  "Comercio internacional", "Comunicación y marketing", "Construcción", "Cultura y deporte", "Educación",
  "Finanzas", "Minas y energía", "Salud", "Servicios", "Tecnología y telecomunicaciones", "Transporte",
] as const;

/** Opción extra del formulario: la empresa escribe su sector en «sectorOtro». */
export const SECTOR_OTRO = "Otro";

/** Sector que se guarda: el de la lista o, si eligió «Otro», el que escribió. */
export function sectorFinal(d: Pick<DatosEmpresa, "sector" | "sectorOtro">): string {
  return d.sector === SECTOR_OTRO ? String(d.sectorOtro ?? "").trim().replace(/\s+/g, " ").slice(0, 100) : d.sector;
}

/** Lista «Rango de empleados» de Empresa Giz. */
export const RANGOS_EMPLEADOS = ["1 a 10", "11 a 50", "51 a 200", "Más de 200"] as const;

export interface DatosEmpresa {
  empresa: string;
  nit: string;
  dv: string;
  sector: string;
  /** Solo si sector = «Otro». */
  sectorOtro: string;
  direccion: string;
  ciudad: string;
  rangoEmpleados: string;
  contacto: string;
  cargo: string;
  telefono: string;
  correo: string;
}

export type Respuestas = Record<string, number>;

export const DATOS_VACIOS: DatosEmpresa = {
  empresa: "", nit: "", dv: "", sector: "", sectorOtro: "", direccion: "", ciudad: "", rangoEmpleados: "", contacto: "", cargo: "", telefono: "", correo: "",
};

/** Deja solo dígitos del NIT (quita puntos, guiones y el DV si lo pegaron con guion). */
export function normalizarNit(nit: string): string {
  const limpio = String(nit ?? "").trim().split("-")[0];
  return limpio.replace(/[^0-9]/g, "");
}

export type ErroresEmpresa = Partial<Record<keyof DatosEmpresa, string>>;

/** Validación de la sección de la empresa (se usa igual en el navegador y en el servidor). */
export function validarEmpresa(d: DatosEmpresa): ErroresEmpresa {
  const e: ErroresEmpresa = {};
  const req: (keyof DatosEmpresa)[] = ["empresa", "nit", "sector", "direccion", "ciudad", "rangoEmpleados", "contacto", "cargo", "telefono", "correo"];
  for (const k of req) if (!String(d[k] ?? "").trim()) e[k] = "Obligatorio";
  const nit = normalizarNit(d.nit);
  if (d.nit && (nit.length < 6 || nit.length > 15)) e.nit = "NIT no válido";
  if (d.dv && !/^\d$/.test(d.dv.trim())) e.dv = "Un dígito";
  if (d.sector && d.sector !== SECTOR_OTRO && !(SECTORES as readonly string[]).includes(d.sector)) e.sector = "Elija una opción de la lista";
  if (d.sector === SECTOR_OTRO) {
    const otro = String(d.sectorOtro ?? "").trim();
    if (!otro) e.sectorOtro = "Escriba el sector";
    else if (otro.length < 3) e.sectorOtro = "Escriba el sector completo";
    else if (otro.length > 100) e.sectorOtro = "Máximo 100 caracteres";
  }
  if (d.rangoEmpleados && !(RANGOS_EMPLEADOS as readonly string[]).includes(d.rangoEmpleados)) e.rangoEmpleados = "Elija una opción de la lista";
  if (d.correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.correo.trim())) e.correo = "Correo no válido";
  if (d.telefono && d.telefono.replace(/[^0-9]/g, "").length < 7) e.telefono = "Teléfono no válido";
  return e;
}

/** Códigos de las preguntas sin responder (o con valor fuera de 0–3). */
export function preguntasFaltantes(r: Respuestas, codigos: string[] = PREGUNTAS.map((q) => q.codigo)): string[] {
  return codigos.filter((c) => ![0, 1, 2, 3].includes(r[c] as number));
}

/** Se queda solo con las 24 respuestas válidas (descarta cualquier otra cosa que llegue). */
export function limpiarRespuestas(r: unknown): Respuestas {
  const out: Respuestas = {};
  if (!r || typeof r !== "object") return out;
  for (const q of PREGUNTAS) {
    const v = Number((r as Record<string, unknown>)[q.codigo]);
    if ([0, 1, 2, 3].includes(v)) out[q.codigo] = v;
  }
  return out;
}

/** Recorta y limpia los textos de la empresa. */
export function limpiarEmpresa(d: unknown): DatosEmpresa {
  const src = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
  const out = { ...DATOS_VACIOS };
  for (const k of Object.keys(DATOS_VACIOS) as (keyof DatosEmpresa)[]) out[k] = String(src[k] ?? "").trim().slice(0, 250);
  return out;
}
