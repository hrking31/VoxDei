// El ambiente navideño va del 1 de diciembre al 6 de enero (Reyes), ambos
// incluidos. Usa la fecha del dispositivo; se repite solo cada año.
export function navidadActiva(fecha = new Date()) {
  const mes = fecha.getMonth();
  return mes === 11 || (mes === 0 && fecha.getDate() <= 6);
}
