"use client";

import { useEffect, useState } from "react";
import {
  COMPONENTES, DATOS_VACIOS, OPCIONES_ESCALA, RANGOS_EMPLEADOS, SECTORES, SECTOR_OTRO, preguntasFaltantes, validarEmpresa,
  type CodigoComponente, type DatosEmpresa, type ErroresEmpresa, type Respuestas,
} from "@/lib/preguntas";
import {
  Flecha, FlechaAtras, IconoCheck, IconoComponente, IconoDoc, IconoEdificio, IconoGrafica, IconoInfo, IconoPersonas, PuntosFondo,
} from "./Iconos";

type Paso = "intro" | "empresa" | CodigoComponente | "enviado";
const ORDEN: Paso[] = ["intro", "empresa", "EV", "DM", "ED", "FI", "enviado"];
const PASOS_FORM: Paso[] = ["empresa", "EV", "DM", "ED", "FI"];

interface Resultado {
  componentes: { codigo: CodigoComponente; nombre: string; puntaje: number; porcentaje: number; nivel: string }[];
  puntajeTotal: number;
  porcentajeGlobal: number;
  nivelGlobal: string;
}

const LOGO_TSF = "https://talentosinfronteras.fundacioncolombiaincluyente.org/_astro/logo-tsf.DuJ5JtNN_Z1kyXhj.webp";
const LOGO_FCI = "https://talentosinfronteras.fundacioncolombiaincluyente.org/_astro/logo-fci.CrH4S1Ss_KfWlC.webp";

const ETIQUETAS: Record<keyof DatosEmpresa, string> = {
  empresa: "Nombre de la empresa", nit: "NIT", dv: "DV", sector: "Sector económico", sectorOtro: "¿Cuál sector?", direccion: "Dirección", ciudad: "Ciudad",
  rangoEmpleados: "Número de personas empleadas", contacto: "Persona que responde", cargo: "Cargo", telefono: "Teléfono", correo: "Correo electrónico",
};

const claseNivel = (n: string) => "nivel-" + n.split(" ")[0];

export default function Home() {
  const [paso, setPaso] = useState<Paso>("intro");
  const [acepta, setAcepta] = useState(false);
  const [empresa, setEmpresa] = useState<DatosEmpresa>(DATOS_VACIOS);
  const [errores, setErrores] = useState<ErroresEmpresa>({});
  const [respuestas, setRespuestas] = useState<Respuestas>({});
  const [faltantes, setFaltantes] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [logoTsfOk, setLogoTsfOk] = useState(true);
  const [logoFciOk, setLogoFciOk] = useState(true);

  // Si el logo falló antes de hidratar, onError no alcanza a dispararse: se revisa al montar
  useEffect(() => {
    document.querySelectorAll<HTMLImageElement>("img[data-logo]").forEach((img) => {
      if (img.complete && img.naturalWidth === 0) (img.dataset.logo === "tsf" ? setLogoTsfOk : setLogoFciOk)(false);
    });
  }, []);

  const comp = COMPONENTES.find((c) => c.codigo === paso);
  const idxForm = PASOS_FORM.indexOf(paso);
  const respondidas = Object.keys(respuestas).length;

  function subir() { window.scrollTo({ top: 0, behavior: "smooth" }); }

  function irA(destino: Paso) { setFaltantes([]); setError(null); setPaso(destino); subir(); }

  function siguiente() {
    if (paso === "empresa") {
      const e = validarEmpresa(empresa);
      setErrores(e);
      if (Object.keys(e).length) { subir(); return; }
    }
    if (comp) {
      const faltan = preguntasFaltantes(respuestas, comp.preguntas.map((q) => q.codigo));
      if (faltan.length) { setFaltantes(faltan); subir(); return; }
    }
    irA(ORDEN[ORDEN.indexOf(paso) + 1]);
  }

  function setCampo(k: keyof DatosEmpresa, v: string) {
    setEmpresa((prev) => ({ ...prev, [k]: v }));
    if (errores[k]) setErrores((prev) => ({ ...prev, [k]: undefined }));
  }

  function responder(codigo: string, valor: number) {
    setRespuestas((prev) => ({ ...prev, [codigo]: valor }));
    setFaltantes((prev) => prev.filter((c) => c !== codigo));
  }

  async function enviar() {
    if (!comp) return;
    const faltanAqui = preguntasFaltantes(respuestas, comp.preguntas.map((q) => q.codigo));
    if (faltanAqui.length) { setFaltantes(faltanAqui); subir(); return; }
    setEnviando(true);
    setError(null);
    try {
      const res = await fetch("/api/enviar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ empresa, respuestas, autoriza: acepta }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const base = data.error || "No se pudo enviar. Intente de nuevo.";
        throw new Error(data.detalle ? `${base} [${data.detalle}]` : base);
      }
      setResultado(data.resultado);
      irA("enviado");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setEnviando(false);
    }
  }

  // ---------------------------------------------------------------- Encabezado
  const encabezado = (
    <header className="sobre-oscuro sticky top-0 z-30 bg-[var(--petroleo)] shadow-[0_2px_0_rgba(0,0,0,.06)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="logo-caja">
            {logoTsfOk ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img data-logo="tsf" src={LOGO_TSF} alt="Talento Sin Fronteras" onError={() => setLogoTsfOk(false)} />
            ) : (
              <span className="titulo text-[0.8rem] leading-tight text-[var(--teal)]">Talento <span className="text-[var(--terracota)]">Sin Fronteras</span></span>
            )}
          </span>
          {logoFciOk && (
            <span className="logo-caja">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-logo="fci" src={LOGO_FCI} alt="Fundación Colombia Incluyente" onError={() => setLogoFciOk(false)} />
            </span>
          )}
        </div>
        {idxForm >= 0 && (
          <div className="flex items-center gap-3 text-white">
            <span className="hidden text-xs font-bold tracking-wide sm:inline">Paso {idxForm + 1} de {PASOS_FORM.length}</span>
            <div className="flex gap-1.5" aria-hidden>
              {PASOS_FORM.map((p, i) => (
                <span key={p} className="h-2.5 rounded-full transition-all"
                  style={{ width: i === idxForm ? 28 : 10, background: i < idxForm ? "var(--amarillo)" : i === idxForm ? "#fff" : "rgba(255,255,255,.3)" }} />
              ))}
            </div>
          </div>
        )}
      </div>
      {idxForm >= 1 && (
        <div className="h-1.5 bg-white/15">
          <div className="h-full bg-[var(--amarillo)] transition-all" style={{ width: `${(respondidas / 24) * 100}%` }} />
        </div>
      )}
    </header>
  );

  // ---------------------------------------------------------------- Intro
  if (paso === "intro") {
    return (
      <div className="min-h-screen">
        {encabezado}
        <section className="sobre-oscuro relative overflow-hidden bg-[var(--petroleo)] pb-16 pt-12 text-white sm:pb-20 sm:pt-16">
          <PuntosFondo />
          <div className="relative mx-auto max-w-5xl px-5 sm:px-6">
            <div className="eyebrow text-[var(--amarillo)]">Para empresas aliadas</div>
            <h1 className="titulo mt-4 max-w-3xl text-[clamp(2rem,5vw,3.4rem)]">
              Autodiagnóstico de{" "}
              <span className="text-[var(--amarillo)] underline decoration-[var(--terracota)] decoration-4 underline-offset-[6px]">prácticas inclusivas</span>
            </h1>
            <p className="mt-5 max-w-xl text-[1.05rem] text-white/90">
              Conozca el punto de partida de su empresa en los cuatro componentes del programa e identifique en cuáles conviene formular un plan de trabajo.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.82rem] font-semibold">
              <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[var(--amarillo)]" />24 afirmaciones</span>
              <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[var(--terracota)]" />Unos 10 minutos</span>
              <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-white" />Resultado inmediato</span>
            </div>
          </div>
        </section>
        <div className="franja py-3.5 text-center text-[0.85rem] font-bold text-[var(--petroleo)]">
          {COMPONENTES.map((c, i) => <span key={c.codigo}>{i > 0 && <b className="mx-2">·</b>}{c.nombre}</span>)}
        </div>

        <main className="mx-auto max-w-5xl px-5 pb-20 sm:px-6">
          <section className="pt-14">
            <div className="grid items-end gap-6 md:grid-cols-2">
              <div><div className="eyebrow text-[var(--terracota)]">El recorrido</div><h2 className="titulo mt-2.5 text-[clamp(1.6rem,3.2vw,2.3rem)] text-[var(--petroleo)]">¿Cómo funciona?</h2></div>
              <p className="text-[var(--gris)]">Este autodiagnóstico es el primer paso del plan de fortalecimiento. Con sus resultados, la empresa participa en un taller y formula un plan de trabajo por cada componente que decida fortalecer (hasta cuatro).</p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { t: "1. Autodiagnóstico", d: "Punto de partida en cada componente.", bg: "var(--teal)", fg: "#fff", i: <IconoCheck /> },
                { t: "2. Taller", d: "Formación y sensibilización en los cuatro componentes.", bg: "var(--azul)", fg: "#fff", i: <IconoPersonas /> },
                { t: "3. Plan de trabajo", d: "Objetivo, acciones, responsables y fechas.", bg: "var(--terracota)", fg: "#fff", i: <IconoDoc /> },
                { t: "4. Seguimiento", d: "Reunión para verificar los avances.", bg: "var(--amarillo)", fg: "var(--petroleo)", i: <IconoGrafica /> },
              ].map((x) => (
                <div key={x.t} className="tarjeta p-6">
                  <div className="mb-3.5 grid h-10 w-10 place-items-center rounded-[10px]" style={{ background: x.bg, color: x.fg }}>{x.i}</div>
                  <b className="titulo block text-[1.02rem]">{x.t}</b>
                  <span className="text-[0.88rem] text-[var(--gris)]">{x.d}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="pt-14">
            <div className="grid items-end gap-6 md:grid-cols-2">
              <div><div className="eyebrow text-[var(--terracota)]">Escala de respuesta</div><h2 className="titulo mt-2.5 text-[clamp(1.6rem,3.2vw,2.3rem)] text-[var(--petroleo)]">¿Cómo responder?</h2></div>
              <p className="text-[var(--gris)]">Para cada afirmación, marque la opción que mejor describa la situación <b>actual</b> de la empresa. No hay respuestas correctas o incorrectas.</p>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {OPCIONES_ESCALA.map((o) => (
                <div key={o.valor} className="tarjeta p-4">
                  <span className="mb-1.5 inline-block rounded-full bg-[var(--crema)] px-2.5 text-[0.72rem] font-extrabold text-[var(--petroleo)]">{o.valor}</span>
                  <b className="block">{o.etiqueta}</b>
                  <small className="text-[0.85rem] text-[var(--gris)]">{o.descripcion}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="pt-14">
            <div className="tarjeta p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-2.5 rounded-[14px] bg-[var(--arena)] px-4 py-3 text-[0.88rem] text-[var(--gris)]">
                <IconoInfo /> Los resultados orientan el acompañamiento del programa y no constituyen una calificación de la empresa.
              </div>
              <label className="flex cursor-pointer items-start gap-3.5 leading-relaxed">
                <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-1 shrink-0" />
                <span>
                  {/* TEXTO PROVISIONAL: validar redacción de la autorización (Ley 1581 de 2012) con el programa */}
                  Autorizo el tratamiento de los datos suministrados para los fines del programa Talento Sin Fronteras. <span className="text-[var(--terracota)]">*</span>
                </span>
              </label>
              <button className="btn-prim mt-6" onClick={() => irA("empresa")} disabled={!acepta}>Comenzar <Flecha /></button>
            </div>
          </section>
        </main>
        <Pie />
      </div>
    );
  }

  // ---------------------------------------------------------------- Resultado
  if (paso === "enviado" && resultado) {
    return (
      <div className="min-h-screen">
        {encabezado}
        <main className="mx-auto max-w-5xl px-5 pb-16 pt-10 sm:px-6">
          <div className="sobre-oscuro relative overflow-hidden rounded-[22px] bg-[var(--petroleo)] p-7 text-white sm:p-9">
            <PuntosFondo />
            <div className="relative">
              <div className="eyebrow text-[var(--amarillo)]">Resultado del diagnóstico</div>
              <h1 className="titulo mt-2.5 text-[clamp(1.5rem,3.5vw,2.3rem)]">{empresa.empresa}</h1>
              <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-4">
                <div><div className="titulo text-[clamp(3rem,8vw,5rem)] leading-[.9] text-[var(--amarillo)]">{resultado.porcentajeGlobal}%</div><small className="text-[0.8rem] font-semibold text-white/80">Resultado global</small></div>
                <div><div className="text-[1.2rem] font-extrabold">{resultado.puntajeTotal} de 72 puntos</div><small className="text-[0.8rem] font-semibold text-white/80">Puntaje total</small></div>
                <div><span className={`inline-block rounded-full px-3.5 py-1 text-[0.78rem] font-extrabold uppercase tracking-wide ${claseNivel(resultado.nivelGlobal)}`}>{resultado.nivelGlobal}</span><small className="mt-1.5 block text-[0.8rem] font-semibold text-white/80">Nivel global</small></div>
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resultado.componentes.map((r) => {
              const c = COMPONENTES.find((x) => x.codigo === r.codigo)!;
              return (
                <div key={r.codigo} className="tarjeta p-5">
                  <div className="mb-3 grid h-[38px] w-[38px] place-items-center rounded-[10px] text-white" style={{ background: c.color }}><IconoComponente codigo={c.codigo} size={20} /></div>
                  <h3 className="mb-2.5 text-[0.92rem] font-bold leading-tight">{c.nombre}</h3>
                  <div className="titulo text-[2rem] leading-none" style={{ color: c.color }}>{r.porcentaje}%</div>
                  <div className="text-[0.8rem] font-semibold text-[var(--gris)]">{r.puntaje} de 18 puntos</div>
                  <div className="my-3 h-2 overflow-hidden rounded-full bg-[var(--arena)]"><span className="block h-full rounded-full" style={{ width: `${r.porcentaje}%`, background: c.color }} /></div>
                  <span className={`inline-block rounded-full px-3 py-1 text-[0.72rem] font-extrabold uppercase tracking-wide ${claseNivel(r.nivel)}`}>{r.nivel}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 rounded-[14px] bg-[var(--arena)] px-4 py-3 text-[0.88rem] text-[var(--gris)]">Niveles: 0–25 % Inicial · 26–50 % En desarrollo · 51–75 % Intermedio · 76–100 % Avanzado.</div>
          <div className="tarjeta mt-4 p-6">
            <b>¡Gracias por completar el autodiagnóstico!</b>
            <p className="mt-1 text-[var(--gris)]">El equipo de Talento Sin Fronteras se pondrá en contacto con ustedes para el taller y la formulación de los planes de trabajo. Ya puede cerrar esta página.</p>
          </div>
        </main>
        <Pie />
      </div>
    );
  }

  // ---------------------------------------------------------------- Pasos del formulario
  const esUltimo = paso === "FI";
  const nErrores = Object.values(errores).filter(Boolean).length;

  return (
    <div className="min-h-screen">
      {encabezado}
      <main className="mx-auto max-w-4xl px-5 pb-20 pt-10 sm:px-6">
        {paso === "empresa" && (
          <>
            <div className="flex items-center gap-3.5">
              <div className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-[var(--amarillo)] text-[var(--petroleo)]"><IconoEdificio /></div>
              <div><div className="eyebrow text-[var(--terracota)]">Paso 1 de 5</div><h1 className="titulo mt-1 text-[clamp(1.5rem,3.2vw,2.2rem)] text-[var(--petroleo)]">Datos de la empresa</h1></div>
            </div>
            <p className="mt-3 text-[var(--gris)]">Con el NIT vinculamos el diagnóstico a la empresa en el programa.</p>

            {nErrores > 0 && (
              <div role="alert" className="mt-5 rounded-[14px] border-2 border-[var(--terracota)] bg-[#fff4f1] px-4 py-3 font-semibold text-[var(--terracota)]">
                Revise los campos marcados ({nErrores}).
              </div>
            )}

            <div className="tarjeta mt-5 grid gap-5 p-6 sm:grid-cols-2 sm:p-7">
              <Campo k="empresa" className="sm:col-span-2" empresa={empresa} errores={errores} setCampo={setCampo} auto="organization" />
              <div>
                <label className="mb-1.5 block text-[0.86rem] font-bold" htmlFor="nit">NIT y dígito de verificación <span className="text-[var(--terracota)]">*</span></label>
                <div className="grid grid-cols-[1fr_84px] gap-2">
                  <input id="nit" className="campo-input" inputMode="numeric" placeholder="900123456" value={empresa.nit} aria-invalid={!!errores.nit} onChange={(e) => setCampo("nit", e.target.value)} />
                  <input id="dv" className="campo-input" inputMode="numeric" maxLength={1} placeholder="DV" value={empresa.dv} aria-invalid={!!errores.dv} onChange={(e) => setCampo("dv", e.target.value)} aria-label="Dígito de verificación" />
                </div>
                {(errores.nit || errores.dv) && <p className="mt-1 text-[0.8rem] font-semibold text-[var(--terracota)]">{errores.nit || errores.dv}</p>}
              </div>
              <div>
                <Lista k="sector" opciones={[...SECTORES, SECTOR_OTRO]} empresa={empresa} errores={errores} setCampo={setCampo} />
                {empresa.sector === SECTOR_OTRO && (
                  <div className="mt-2">
                    <label className="sr-only" htmlFor="sectorOtro">{ETIQUETAS.sectorOtro}</label>
                    <input id="sectorOtro" className="campo-input" maxLength={100} autoFocus placeholder="Escriba el sector de su empresa"
                      value={empresa.sectorOtro} aria-invalid={!!errores.sectorOtro} onChange={(e) => setCampo("sectorOtro", e.target.value)} />
                    {errores.sectorOtro && <p className="mt-1 text-[0.8rem] font-semibold text-[var(--terracota)]">{errores.sectorOtro}</p>}
                  </div>
                )}
              </div>
              <Campo k="direccion" empresa={empresa} errores={errores} setCampo={setCampo} auto="street-address" />
              <Campo k="ciudad" empresa={empresa} errores={errores} setCampo={setCampo} auto="address-level2" />
              <Lista k="rangoEmpleados" className="sm:col-span-2" opciones={RANGOS_EMPLEADOS} empresa={empresa} errores={errores} setCampo={setCampo} />
              <Campo k="contacto" empresa={empresa} errores={errores} setCampo={setCampo} auto="name" placeholder="Nombre completo" />
              <Campo k="cargo" empresa={empresa} errores={errores} setCampo={setCampo} auto="organization-title" />
              <Campo k="telefono" tipo="tel" empresa={empresa} errores={errores} setCampo={setCampo} auto="tel" />
              <Campo k="correo" tipo="email" empresa={empresa} errores={errores} setCampo={setCampo} auto="email" />
            </div>
          </>
        )}

        {comp && (
          <div style={{ ["--c" as string]: comp.color }}>
            <div className="flex items-center gap-3.5">
              <div className="grid h-12 w-12 flex-none place-items-center rounded-xl text-white" style={{ background: comp.color }}><IconoComponente codigo={comp.codigo} /></div>
              <div>
                <div className="eyebrow" style={{ color: comp.color }}>Paso {idxForm + 1} de 5 · Componente {comp.numero} de 4</div>
                <h1 className="titulo mt-1 text-[clamp(1.4rem,3.2vw,2.1rem)] text-[var(--petroleo)]">{comp.nombre}</h1>
              </div>
            </div>
            <p className="mt-3 text-[var(--gris)]">Marque la opción que mejor describa la situación actual de la empresa.</p>

            {faltantes.length > 0 && (
              <div role="alert" className="mt-5 rounded-[14px] border-2 border-[var(--terracota)] bg-[#fff4f1] px-4 py-3 font-semibold text-[var(--terracota)]">
                Faltan por responder: {comp.preguntas.filter((q) => faltantes.includes(q.codigo)).map((q) => q.numero).join(", ")}
              </div>
            )}

            <div className="tarjeta mt-5 px-6 sm:px-7">
              {comp.preguntas.map((q, i) => {
                const falta = faltantes.includes(q.codigo);
                return (
                  <fieldset key={q.codigo} className={`border-[var(--linea)] py-5 ${i > 0 ? "border-t" : ""} ${falta ? "-mx-6 bg-[#fff4f1] px-6 sm:-mx-7 sm:px-7" : ""}`}>
                    <legend className="contents">
                      <p className="mb-3 font-semibold"><span className="mr-2 inline-block min-w-[34px] font-extrabold" style={{ color: comp.color }}>{q.numero}</span>{q.texto}</p>
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {OPCIONES_ESCALA.map((o) => (
                        <label key={o.valor} className="opcion">
                          <input type="radio" name={q.codigo} checked={respuestas[q.codigo] === o.valor} onChange={() => responder(q.codigo, o.valor)} />
                          <span>{o.etiqueta}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          </div>
        )}

        {error && <p role="alert" className="mt-5 font-bold text-[var(--terracota)]">{error}</p>}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button className="btn-sec" onClick={() => irA(ORDEN[ORDEN.indexOf(paso) - 1])} disabled={enviando}><FlechaAtras /> Volver</button>
          {esUltimo ? (
            <button className="btn-prim" onClick={enviar} disabled={enviando}>{enviando ? "Enviando…" : <>Enviar autodiagnóstico <Flecha /></>}</button>
          ) : (
            <button className="btn-prim" onClick={siguiente}>Siguiente <Flecha /></button>
          )}
          {idxForm >= 1 && <span className="ml-auto text-[0.8rem] font-bold text-[var(--gris)]">{respondidas} de 24 respondidas</span>}
        </div>
      </main>
      <Pie />
    </div>
  );
}

// ---------------------------------------------------------------- Piezas
type PropsCampo = {
  k: keyof DatosEmpresa; empresa: DatosEmpresa; errores: ErroresEmpresa; setCampo: (k: keyof DatosEmpresa, v: string) => void;
  className?: string; tipo?: string; auto?: string; placeholder?: string;
};

function Campo({ k, empresa, errores, setCampo, className = "", tipo = "text", auto, placeholder }: PropsCampo) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-[0.86rem] font-bold" htmlFor={k}>{ETIQUETAS[k]} <span className="text-[var(--terracota)]">*</span></label>
      <input id={k} type={tipo} className="campo-input" value={empresa[k]} autoComplete={auto} placeholder={placeholder}
        aria-invalid={!!errores[k]} onChange={(e) => setCampo(k, e.target.value)} />
      {errores[k] && <p className="mt-1 text-[0.8rem] font-semibold text-[var(--terracota)]">{errores[k]}</p>}
    </div>
  );
}

function Lista({ k, opciones, empresa, errores, setCampo, className = "" }: PropsCampo & { opciones: readonly string[] }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-[0.86rem] font-bold" htmlFor={k}>{ETIQUETAS[k]} <span className="text-[var(--terracota)]">*</span></label>
      <select id={k} className="campo-input" value={empresa[k]} aria-invalid={!!errores[k]} onChange={(e) => setCampo(k, e.target.value)}>
        <option value="">Seleccione…</option>
        {opciones.map((o) => <option key={o}>{o}</option>)}
      </select>
      {errores[k] && <p className="mt-1 text-[0.8rem] font-semibold text-[var(--terracota)]">{errores[k]}</p>}
    </div>
  );
}

function Pie() {
  return (
    <footer className="bg-[var(--petroleo)] py-7 text-[0.85rem] text-white/80">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 sm:px-6">
        <span>Programa Talento Sin Fronteras · Fundación Colombia Incluyente</span>
        <span>Autodiagnóstico de prácticas inclusivas</span>
      </div>
    </footer>
  );
}
