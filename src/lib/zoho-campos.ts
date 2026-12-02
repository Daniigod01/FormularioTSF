/**
 * Nombres API de Incluyete 4.0 (verificados el 1-dic-2026).
 * Si se renombra o recrea un campo en Zoho, actualizar aquí (Zoho cambia el nombre API al recrear un campo).
 */

export const MODULO_EMPRESA = "Empresa_Giz";
export const MODULO_DIAGNOSTICO = "Diagnosticos_Giz";

/** Empresa Giz: el NIT es el campo principal (Name). */
export const CAMPO_EMPRESA = {
  nit: "Name",
  dv: "D_gito_de_verificaci_n",
  empresa: "Nombre_de_la_empresa",
  sector: "Sector_al_que_pertenece",
  direccion: "Direcci_n",
  ciudad: "Ciudad",
  rangoEmpleados: "Rango_de_empleados",
  contacto: "Nombre_Contacto",
  cargo: "Cargo_del_contacto",
  telefono: "Tel_fono_del_contacto",
  correo: "Email",
  fechaRegistro: "Fecha_de_registro",
} as const;

/** Diagnosticos Giz. Respuestas: Resp_EV1 … Resp_FI6. Resultados: Puntaje_XX, Porcentaje_XX, Nivel_XX, Brechas_XX. */
export const CAMPO_DIAGNOSTICO = {
  nombre: "Name",
  empresa: "Empresa",
  fecha: "Fecha_del_diagnostico",
  nitReportado: "NIT_reportado",
  personaResponde: "Persona_que_responde",
  autoriza: "Autoriza_tratamiento",
  respuesta: (codigo: string) => `Resp_${codigo}`,
  puntaje: (c: string) => `Puntaje_${c}`,
  porcentaje: (c: string) => `Porcentaje_${c}`,
  nivel: (c: string) => `Nivel_${c}`,
  brechas: (c: string) => `Brechas_${c}`,
  puntajeTotal: "Puntaje_total",
  porcentajeGlobal: "Porcentaje_global",
  nivelGlobal: "Nivel_global",
} as const;
