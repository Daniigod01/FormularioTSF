import fs from "node:fs";
import path from "node:path";
import { Font } from "@react-pdf/renderer";

/** Medidas y paleta de los PDF (paleta del sitio Talento Sin Fronteras). */
export const CM = 28.3465;
export const MARGEN = 1.7 * CM;
export const ANCHO = 612 - 2 * MARGEN; // hoja carta

export const COLOR = {
  PETROLEO: "#073E48",
  TEAL: "#0B7285",
  TERRACOTA: "#B24A34",
  AMARILLO: "#F8CA2E",
  AMARILLO_SUAVE: "#FDF3D0",
  CREMA: "#FAF6EE",
  ARENA: "#EFE6D4",
  TEXTO: "#262523",
  GRIS: "#57534D",
  LINEA: "#D9D2C3",
};

const ASSETS = path.join(process.cwd(), "assets");
export const LOGO_FCI = path.join(ASSETS, "logos", "fci.png");
/** Si se agrega assets/logos/tsf.png (logo de Talento Sin Fronteras), el encabezado lo usa; si no, escribe el nombre. */
const RUTA_TSF = path.join(ASSETS, "logos", "tsf.png");
export const LOGO_TSF = fs.existsSync(RUTA_TSF) ? RUTA_TSF : null;

const fuente = (archivo: string) => path.join(ASSETS, "fonts", archivo);
Font.register({
  family: "Montserrat",
  fonts: [
    { src: fuente("montserrat-latin-400-normal.woff"), fontWeight: 400 },
    { src: fuente("montserrat-latin-400-italic.woff"), fontWeight: 400, fontStyle: "italic" },
    { src: fuente("montserrat-latin-600-normal.woff"), fontWeight: 600 },
    { src: fuente("montserrat-latin-700-normal.woff"), fontWeight: 700 },
    { src: fuente("montserrat-latin-800-normal.woff"), fontWeight: 800 },
  ],
});
Font.registerHyphenationCallback((palabra) => [palabra]); // sin cortes de palabra
