import { construirPlan } from "./build-data";
import type { PlanTrabajoData } from "./types";

/** Datos ficticios para ver el PDF sin Zoho (?demo=1). Es el mismo ejemplo del formato: 29/72, 40 %. */
export const PLAN_DEMO = {
  Name: "Empresa Ejemplo SAS - Desmasculinización de cargos",
  Empresa: { name: "900123456", id: "1" },
  Diagnostico: { name: "Empresa Ejemplo SAS - 2026-11-20", id: "2" },
  Componente: "Desmasculinización de cargos",
  Numero_de_plan: 2,
  Total_de_planes: 3,
  Estado_del_plan: "Validado",
  Puntaje_componente: 5,
  Porcentaje_componente: 28,
  Nivel_componente: "En desarrollo",
  Brechas_componente:
    "• Revisar el lenguaje y los requisitos de las vacantes\n• Definir metas de vinculación de mujeres en cargos tradicionalmente masculinos\n• Sensibilizar a líderes sobre sesgos de género en la selección",
  Fecha_del_taller: "2026-11-27",
  Numero_de_asistentes: 14,
  Objetivo_especifico:
    "Aumentar la participación de mujeres en los cargos operativos de bodega y conducción, revisando los perfiles y el proceso de selección durante el primer semestre de 2027.",
  Acciones_del_plan: [
    { Accion: "Revisar y ajustar el lenguaje de los perfiles de cargo operativos", Responsable: "Laura Gómez, Jefe de Talento Humano", Fecha_de_cumplimiento: "2027-01-31" },
    { Accion: "Incluir al menos una mujer en cada terna de selección para cargos operativos", Responsable: "Laura Gómez, Jefe de Talento Humano", Fecha_de_cumplimiento: "2027-03-15" },
    { Accion: "Taller de sesgos de género para líderes de área", Responsable: "Carlos Ruiz, Gerente de Operaciones", Fecha_de_cumplimiento: "2027-02-28" },
  ],
  Fecha_de_seguimiento: "2027-03-30",
  Recomendaciones:
    "Publicar las vacantes operativas en canales dirigidos a mujeres (bolsas de empleo locales y el programa). Medir cada trimestre la proporción de mujeres postuladas y vinculadas en estos cargos.",
  Nombre_coordinadora: "Coordinadora del programa",
  Cargo_coordinadora: "Coordinadora Talento Sin Fronteras",
  Nombre_representante: "Andrés Martínez",
  Cargo_representante: "Gerente General",
};

export const EMPRESA_DEMO = {
  Name: "900123456",
  D_gito_de_verificaci_n: "7",
  Nombre_de_la_empresa: "Empresa Ejemplo SAS",
  Sector_al_que_pertenece: "Transporte",
  Direcci_n: "Calle 10 # 5-20",
  Ciudad: "Cúcuta",
  Nombre_Contacto: "Laura Gómez",
  Cargo_del_contacto: "Jefe de Talento Humano",
  Tel_fono_del_contacto: "300 123 4567",
  Email: "talento@empresaejemplo.co",
};

export const DIAGNOSTICO_DEMO = {
  Fecha_del_diagnostico: "2026-11-20",
  Puntaje_total: 29, Porcentaje_global: 40, Nivel_global: "En desarrollo",
  Puntaje_EV: 7, Porcentaje_EV: 39, Nivel_EV: "En desarrollo",
  Puntaje_DM: 5, Porcentaje_DM: 28, Nivel_DM: "En desarrollo",
  Puntaje_ED: 9, Porcentaje_ED: 50, Nivel_ED: "En desarrollo",
  Puntaje_FI: 8, Porcentaje_FI: 44, Nivel_FI: "En desarrollo",
};

export function datosDemoPlan(): PlanTrabajoData {
  const r = construirPlan(PLAN_DEMO, EMPRESA_DEMO, DIAGNOSTICO_DEMO);
  if (!r.ok) throw new Error(r.faltantes.join(" "));
  return r.data;
}
