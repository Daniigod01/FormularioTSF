# Autodiagnóstico Talento Sin Fronteras

Formulario en línea del programa Talento Sin Fronteras (GIZ · Fundación Colombia Incluyente). La empresa responde 24 afirmaciones, 6 por cada componente:

- Empleos verdes
- Desmasculinización de cargos
- Economía digital
- Fortalecimiento institucional

Al terminar, ve su resultado y el formulario guarda todo en **Incluyete 4.0** (Zoho CRM).

Está hecho con Next.js 16, React 19 y Tailwind 4, con la misma estructura que `FormularioPsicosocial`.

## Recorrido

1. **Inicio:** explica el proceso y la escala de respuesta, y pide la autorización de datos.
2. **Datos de la empresa:** NIT y DV, sector, dirección, ciudad, número de empleados y datos de contacto.
3. **Componentes:** un paso por componente con sus 6 afirmaciones (escala de 0 a 3). No deja avanzar si falta alguna respuesta.
4. **Resultado:** porcentaje global, puntaje sobre 72, nivel, y una tarjeta por componente.

## Qué guarda en el CRM (`/api/enviar`)

El servidor valida los datos y calcula el puntaje; nunca se usa el cálculo del navegador. Luego:

1. Busca la empresa por **NIT** en **Empresa Giz**.
   - Si existe, solo llena los campos que estén vacíos.
   - Si no existe, la crea.
2. Crea el registro en **Diagnosticos Giz**, ligado a la empresa, con:
   - las 24 respuestas;
   - por componente: puntaje, porcentaje, nivel y brechas;
   - el resultado global.

Las credenciales de Zoho viven solo en el servidor (variables de entorno). La página no tiene ninguna llave a la vista.

### Niveles

| Porcentaje | Nivel |
|---|---|
| 0–25 % | Inicial |
| 26–50 % | En desarrollo |
| 51–75 % | Intermedio |
| 76–100 % | Avanzado |

Cada componente vale 18 puntos y el total es 72. Una respuesta de 0 o 1 genera una brecha. Es el mismo cálculo que hace la función `tsf_calcular_diagnostico` en el CRM.

## Correr en local

```bash
npm install
cp .env.example .env.local   # sin ZOHO_REFRESH_TOKEN corre en modo prueba (no guarda nada)
npm run dev                  # http://localhost:3000
npm run test:puntaje         # verifica el cálculo
npm run test:zoho            # simula Zoho y verifica lo que se envía
```

## Conectar con Zoho (Self Client)

1. Entre a https://api-console.zoho.com y cree un **Self Client**.
2. En **Generate Code**:
   - scope: `ZohoCRM.modules.ALL`
   - duración: 10 minutos
3. Cambie el código por un refresh token. Hágalo desde su equipo:

   ```bash
   curl -X POST "https://accounts.zoho.com/oauth/v2/token" \
     -d "grant_type=authorization_code" -d "client_id=CLIENT_ID" \
     -d "client_secret=CLIENT_SECRET" -d "code=CODIGO"
   ```

4. Guarde `client_id`, `client_secret` y `refresh_token` en las variables de entorno.

## Publicar en Vercel

1. Suba este proyecto a GitHub (por ejemplo `Daniigod01/FormularioTSF`).
2. En Vercel, importe el repositorio.
3. Agregue estas variables de entorno:
   - `ZOHO_CLIENT_ID`
   - `ZOHO_CLIENT_SECRET`
   - `ZOHO_REFRESH_TOKEN`
   - `ZOHO_ACCOUNTS_URL`
   - `ZOHO_API_DOMAIN`
4. Despliegue. Para verificar, haga un envío de prueba y revise que aparezca en **Diagnosticos Giz**.

Mientras prueba, puede poner `MOSTRAR_DETALLE_ERROR=1`: así ve en pantalla el error exacto de Zoho. Quítelo al salir a producción.

## Archivos principales

| Archivo | Qué hace |
|---|---|
| `src/lib/preguntas.ts` | Componentes, afirmaciones, escala, sectores y validaciones. **Aquí se editan los textos.** |
| `src/lib/puntaje.ts` | Cálculo de puntaje, porcentaje, nivel y brechas |
| `src/lib/zoho-campos.ts` | Nombres API del CRM. Si un campo se recrea en Zoho, se actualiza aquí. |
| `src/lib/zoho.ts` | Conexión OAuth y creación de registros |
| `src/app/api/enviar/route.ts` | Endpoint que recibe el formulario |
| `src/app/page.tsx` | Interfaz paso a paso |
| `src/lib/plan-trabajo/` | PDF del plan: campos de Zoho (`config.ts`), armado de datos y documento |
| `src/app/api/pdf/plan/route.tsx` | Ruta que genera el PDF |
| `src/app/globals.css` | Estilo Talento Sin Fronteras: colores, tipografía y botones |

## PDF del plan de trabajo

En cada registro de **Planes Giz**, el botón **Generar plan de trabajo (PDF)** abre el plan con el formato del programa. La ruta es `/api/pdf/plan`. Para configurarlo y probarlo, vea [docs/pdf-plan-de-trabajo.md](docs/pdf-plan-de-trabajo.md).

Necesita una variable más en Vercel: `PDF_ACCESS_KEY`.

```bash
npm run test:plan   # genera /tmp/plan-demo.pdf y /tmp/plan-vacio.pdf con datos de ejemplo
```

## Pendiente

- Validar con el programa el texto de la autorización de datos (Ley 1581 de 2012). Está marcado en `page.tsx`.
- (Opcional) Agregar el logo de TSF en `assets/logos/tsf.png` para el encabezado del PDF.
