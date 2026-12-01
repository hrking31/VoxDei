// Tamaños base de la pantalla del templo según el tipo de pantalla, como valores
// CSS: los ajustes de Estilos y colores los multiplican por su porcentaje (ver
// `escalar` en EstilosProyeccion.js). Los usan la pantalla real (ControlDisplay)
// y la guía (PantallaGuia/EscenaGuia): una sola tabla para que nunca se
// desajusten. Sacada de ControlDisplay el 18-11-2026, sin cambiar los números.
export const TAMANOS_PANTALLA = {
  proyector: {
    text: "clamp(2.5rem,4vw,4rem)",
    title: "clamp(3rem,5vw,5rem)",
    verseTitle: "clamp(1.8rem,3vw,2.3rem)",
    verseCite: "clamp(1.4rem,2.5vw,1.8rem)",
    tickerText: "clamp(1.8rem,3vw,2.3rem)",
    tickerHeight: "clamp(3.5rem,6vw,4rem)",
  },
  desktop: {
    text: "clamp(1.5rem,3vw,2.5rem)",
    title: "clamp(2rem,4vw,3rem)",
    verseTitle: "clamp(1.2rem,2.5vw,1.6rem)",
    verseCite: "clamp(1rem,2vw,1.3rem)",
    tickerText: "clamp(1.2rem,2.5vw,1.6rem)",
    tickerHeight: "clamp(2.5rem,4vw,3rem)",
  },
  movil: {
    text: "clamp(1rem,2.5vw,1.25rem)",
    title: "clamp(1.2rem,3vw,1.5rem)",
    verseTitle: "1rem",
    verseCite: "0.875rem",
    tickerText: "1rem",
    tickerHeight: "2.5rem",
  },
};

// Un tamaño de la tabla («clamp(2.5rem,4vw,4rem)» o «1rem») en píxeles, para una
// pantalla de ese ancho: así el panel calcula, desde otro equipo, las medidas
// que tendrá la letra en el templo (30-11-2026).
export function aPx(valor, ancho) {
  const unidad = (texto) => {
    const numero = parseFloat(texto);
    if (texto.trim().endsWith("rem")) return numero * 16;
    if (texto.trim().endsWith("vw")) return (numero * ancho) / 100;
    return numero;
  };
  const partes = String(valor).match(/^clamp\(([^,]+),([^,]+),([^)]+)\)$/);
  if (!partes) return unidad(String(valor));
  const [minimo, ideal, maximo] = partes.slice(1).map(unidad);
  return Math.min(Math.max(ideal, minimo), maximo);
}

// El tipo de pantalla, con la misma regla de useScreenType pero desde los datos
// que la ventana del templo anota en su presencia (ancho, alto y clase de
// equipo), para poder calcularlo desde otro dispositivo.
export function tipoDePantalla({ ancho, alto, dispositivo = "computador" }) {
  const ladoCorto = Math.min(ancho, alto);
  if (dispositivo === "computador" && ladoCorto >= 900 && ancho >= 1280) return "proyector";
  if (dispositivo !== "computador" && ladoCorto < 820) return "movil";
  return "desktop";
}
