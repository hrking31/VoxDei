import { aMinutos, ocurreEl } from "../Cronograma/UtilesCronograma.js";

const textoFecha = (fecha) => fecha.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

// Los próximos servicios del cronograma a partir de hoy (los de hoy que ya
// terminaron no cuentan), como nombres sugeridos: «Culto · domingo, 6 de diciembre».
export function proximosServicios(servicios, ahoraMs, cuantos = 6, dias = 30) {
  const ahora = new Date(ahoraMs);
  const minuto = ahora.getHours() * 60 + ahora.getMinutes();
  const nombres = [];

  for (let d = 0; d <= dias && nombres.length < cuantos; d++) {
    const fecha = new Date(ahoraMs);
    fecha.setDate(fecha.getDate() + d);
    const delDia = (servicios || [])
      .filter((s) => ocurreEl(s, fecha) && (d > 0 || !s.fin || aMinutos(s.fin) > minuto))
      .sort((a, b) => aMinutos(a.inicio) - aMinutos(b.inicio));

    for (const servicio of delDia) {
      const nombre = `${servicio.nombre || "Servicio"} · ${textoFecha(fecha)}`;
      if (nombres.length < cuantos && !nombres.includes(nombre)) nombres.push(nombre);
    }
  }

  return nombres;
}

// Sin servicios en el cronograma, se propone el día de hoy.
export const nombreDeRespaldo = (ahoraMs) => `Servicio · ${textoFecha(new Date(ahoraMs))}`;
