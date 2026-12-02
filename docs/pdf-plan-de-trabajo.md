# PDF del plan de trabajo con un clic

Desde un registro de **Planes Giz**, el botón **Generar plan de trabajo (PDF)** abre el documento en una pestaña nueva, listo para descargar o imprimir. Sigue el formato «Plan de Trabajo Empresa TSF» (7 secciones). El PDF se arma al momento con los datos del CRM y no se guarda en ningún lado.

La ruta es `/api/pdf/plan`. Lee tres registros:
- el plan;
- la empresa ligada;
- el diagnóstico ligado.

> **Estado de las pruebas:** el armado del PDF está probado, con datos de ejemplo y con los registros reales de la empresa de prueba (NIT 900000001). La lectura en vivo desde Zoho y el botón se prueban en el paso 5.

## De dónde sale cada sección

| Sección | Origen en Incluyete 4.0 |
|---|---|
| Componente y Plan N.º _ de _ | Planes Giz: `Componente`, `Numero_de_plan`, `Total_de_planes` (los numera `tsf_preparar_plan`) y `Estado_del_plan` |
| 1. Datos de la empresa | Empresa Giz (lookup `Empresa`): nombre, sector, NIT y DV, dirección y ciudad, contacto, cargo, teléfono, correo |
| 2. Diagnóstico | Diagnosticos Giz (lookup `Diagnostico`): fecha, resultado global y tabla de los 4 componentes con el del plan resaltado, más el gráfico de araña |
| 3. Taller | `Fecha_del_taller`, `Numero_de_asistentes` |
| 4. Resultado del componente | `Puntaje_componente`, `Porcentaje_componente`, `Nivel_componente`, `Brechas_componente` (los copia `tsf_preparar_plan`; si faltan, se toman del diagnóstico) |
| 4. Objetivo y acciones | `Objetivo_especifico` y el subformulario **Acciones del plan** (`Accion`, `Responsable`, `Fecha_de_cumplimiento`). Siempre muestra al menos 6 filas |
| 5. Seguimiento | `Fecha_de_seguimiento` |
| 6. Recomendaciones | `Recomendaciones` |
| 7. Firmas | `Nombre_coordinadora`, `Cargo_coordinadora`, `Nombre_representante`, `Cargo_representante`. La firma y la fecha se ponen a mano |

**Cuándo se genera:** basta con que el plan tenga **Componente** y **Empresa**. Lo que esté vacío sale como espacio en blanco, igual que el formato impreso, para llenarlo a mano. El estado (Borrador, Validado o Firmado) aparece arriba a la derecha.

Cuando el plan esté firmado, se escanea y se sube al campo **Plan firmado** del registro.

## 1. Clave del PDF (Vercel)

En Vercel, ve a **Settings → Environment Variables** y agrega:

| Variable | Valor |
|---|---|
| `PDF_ACCESS_KEY` | Una cadena larga y aleatoria. Sin ella, la ruta no abre ningún PDF. |

Después dale **Redeploy**.

## 2. Probar el PDF sin Zoho

`https://TU-DOMINIO/api/pdf/plan?demo=1&key=TU_CLAVE`

Debe abrir un plan de ejemplo con datos ficticios.

## 3. Variables de organización en Zoho

Ve a Configuración → Developer Hub → **Variables** y crea:

| Nombre API | Valor |
|---|---|
| `tsf_url_formulario` | La dirección de Vercel, sin "/" al final. Ej.: `https://formulariotsf.vercel.app` |
| `tsf_clave_pdf` | La misma `PDF_ACCESS_KEY` |

## 4. Función y botón en Zoho

1. Ve a Configuración → Developer Hub → Funciones → **Nueva función**:
   - Nombre: `tsf_abrir_plan_pdf`
   - Categoría: **Botón**
   - Parámetro: `planId` (texto)

   ```deluge
   string button.tsf_abrir_plan_pdf(String planId)
   {
     enlace = zoho.crm.getOrgVariable("tsf_url_formulario") + "/api/pdf/plan?id=" + planId + "&key=" + zoho.crm.getOrgVariable("tsf_clave_pdf");
     openUrl(enlace, "new window");
     return "";
   }
   ```

2. Ve a Configuración → Módulos y campos → **Planes Giz** → **Enlaces y botones** → Nuevo botón:
   - Nombre: **Generar plan de trabajo (PDF)**
   - Ubicación: **Vista de detalle**
   - Acción: **Escribir una función** → `tsf_abrir_plan_pdf`
   - Asigna `planId` al **ID de Planes Giz**, el del propio registro (no al de Empresa ni al de Diagnóstico).

## 5. Primera prueba con el CRM

1. Crea un plan de prueba en Planes Giz para la empresa de prueba, con un componente y una acción.
2. Presiona **Generar plan de trabajo (PDF)**.
3. Revisa los datos de empresa, la tabla y el gráfico del diagnóstico, y el resultado del componente.

Si algo no cuadra, abre `…/api/pdf/plan?id=ID_DEL_PLAN&key=TU_CLAVE&debug=1`. Muestra los registros tal como llegan de Zoho. Tiene datos reales: úsalo solo con registros de prueba.

## Si algo no sale

| Lo que ves | Qué significa |
|---|---|
| «No tienes acceso a este documento» | La clave no coincide con `PDF_ACCESS_KEY` |
| «Falta configurar PDF_ACCESS_KEY» | No se agregó la variable en Vercel, o falta el Redeploy |
| «Todavía no se puede generar el plan…» | El plan no tiene Componente o Empresa |
| «No se encontró el plan en el CRM» | El botón está mandando otro ID. Revisa que `planId` sea el ID de Planes Giz |
| «No se pudo generar el documento» | Error al leer Zoho. El detalle queda en los logs de Vercel |

## Logo de Talento Sin Fronteras

Si se agrega `assets/logos/tsf.png`, el encabezado lo usa. Si no, escribe «TALENTO SIN FRONTERAS» en los colores del programa. El logo de la Fundación ya está incluido.
