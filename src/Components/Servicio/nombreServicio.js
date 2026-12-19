const textoFecha = (fecha) => fecha.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

// El nombre que se propone para un servicio nuevo: el día de hoy, «Servicio · domingo, 6 de diciembre».
export const nombreDeRespaldo = (ahoraMs) => `Servicio · ${textoFecha(new Date(ahoraMs))}`;
