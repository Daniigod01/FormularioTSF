import { NextResponse } from "next/server";
import { limpiarEmpresa, limpiarRespuestas, preguntasFaltantes, validarEmpresa } from "@/lib/preguntas";
import { calcularDiagnostico } from "@/lib/puntaje";
import { enviarAZoho } from "@/lib/zoho";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const empresa = limpiarEmpresa(body.empresa);
    const respuestas = limpiarRespuestas(body.respuestas);

    // Se valida otra vez en el servidor: el navegador no es de fiar.
    const errores = validarEmpresa(empresa);
    const faltan = preguntasFaltantes(respuestas);
    if (body.autoriza !== true || Object.keys(errores).length || faltan.length) {
      return NextResponse.json(
        { ok: false, error: "El formulario está incompleto.", errores, faltan, autoriza: body.autoriza === true },
        { status: 400 }
      );
    }

    // El resultado se calcula SIEMPRE aquí, nunca se toma del navegador.
    const diagnostico = calcularDiagnostico(respuestas);

    const envio = await enviarAZoho(empresa, respuestas, diagnostico);
    if (!envio.ok) {
      console.error("enviarAZoho falló:", envio.error);
      // Con MOSTRAR_DETALLE_ERROR=1 se devuelve el código de Zoho (nunca datos de la empresa).
      const detalle = process.env.MOSTRAR_DETALLE_ERROR === "1" ? envio.error : undefined;
      return NextResponse.json({ ok: false, error: "No pudimos guardar sus respuestas. Intente de nuevo.", detalle }, { status: 502 });
    }

    // A la empresa sí se le muestra su resultado (es un autodiagnóstico, no una calificación).
    return NextResponse.json({
      ok: true,
      modoPrueba: envio.modoPrueba ?? false,
      resultado: {
        componentes: diagnostico.componentes.map(({ codigo, nombre, puntaje, porcentaje, nivel }) => ({ codigo, nombre, puntaje, porcentaje, nivel })),
        puntajeTotal: diagnostico.puntajeTotal,
        porcentajeGlobal: diagnostico.porcentajeGlobal,
        nivelGlobal: diagnostico.nivelGlobal,
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Error al procesar la solicitud." }, { status: 500 });
  }
}
