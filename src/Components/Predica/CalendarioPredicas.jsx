import { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { NOMBRES_MES, diasDelMes, estadoDelDia, fechaLarga, hoyLocal, predicasPorFecha } from "./utilesPredica.js";
import { tonoDe } from "./tonosPredica.js";

const SEMANA = ["D", "L", "M", "M", "J", "V", "S"];

const mesDe = (fecha) => {
  const [anio, m] = fecha.split("-").map(Number);
  return { anio, mes: m - 1 };
};

// Calendario de Mis prédicas (pedido del usuario, tomado de una referencia):
// los domingos resaltados, un círculo punteado en los días con prédica con el
// color de su estado (tonosPredica: dorado borrador, azul terminada, verde
// predicada, rojo sin predicar), la abierta en dorado y hoy en violeta.
//
// Tocar un día no crea nada (12-11-2026, pedido del usuario: antes un día
// libre creaba un borrador al instante, y mirar el mes siguiente se prestaba
// a crearlos por error). Quien lo monta decide con `onTocarDia(fecha,
// prédicasDelDia)`; `marcada` es el día libre elegido (aro dorado punteado).
// Un día gris del mes vecino solo pasa a ese mes, y «Hoy» vuelve al actual.
//
// `compacto` (celular, 13-11-2026, pedido del usuario): días de 24 px en vez de
// 28, menos relleno y el encabezado más bajo, para que ocupe menos alto.
export default function CalendarioPredicas({ predicas, abiertaFecha, marcada, onTocarDia, hoy = hoyLocal(), compacto = false }) {
  const [mes, setMes] = useState(() => mesDe(abiertaFecha || hoy));
  const dias = useMemo(() => diasDelMes(mes.anio, mes.mes), [mes]);
  const porFecha = useMemo(() => predicasPorFecha(predicas), [predicas]);
  const actual = mesDe(hoy);
  const enMesActual = mes.anio === actual.anio && mes.mes === actual.mes;

  const cambiarMes = (paso) =>
    setMes(({ anio, mes: m }) => {
      const fecha = new Date(anio, m + paso, 1);
      return { anio: fecha.getFullYear(), mes: fecha.getMonth() };
    });

  return (
    <section aria-label="Calendario de prédicas" className={`flex flex-col rounded-2xl border border-app-border bg-app-aviso ${compacto ? "gap-0.5 p-1.5" : "gap-1.5 p-2.5"}`}>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => cambiarMes(-1)} aria-label="Mes anterior" className={`grid place-items-center rounded-full text-app-muted hover:text-app-acento ${compacto ? "h-7 w-7" : "h-8 w-8"}`}>
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
        </button>
        <b className="flex-1 text-center text-sm text-app-acento">
          {NOMBRES_MES[mes.mes]} {mes.anio}
        </b>
        {!enMesActual && (
          <button
            type="button"
            onClick={() => setMes(actual)}
            className="h-6 rounded-full border border-app-border px-2.5 text-diminuto font-semibold text-app-muted hover:border-app-acento hover:text-app-acento"
          >
            Hoy
          </button>
        )}
        <button type="button" onClick={() => cambiarMes(1)} aria-label="Mes siguiente" className={`grid place-items-center rounded-full text-app-muted hover:text-app-acento ${compacto ? "h-7 w-7" : "h-8 w-8"}`}>
          <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px text-center">
        {SEMANA.map((letra, i) => (
          <span key={i} aria-hidden="true" className={`${compacto ? "py-0" : "py-0.5"} text-diminuto font-semibold ${i === 0 ? "text-app-acento" : "text-app-muted"}`}>
            {letra}
          </span>
        ))}
        {dias.map(({ fecha, dia, delMes, domingo }) => {
          const delDia = porFecha[fecha] || [];
          const abierta = fecha === abiertaFecha;
          const conPredica = delDia.length > 0;
          const esMarcada = delMes && !abierta && !conPredica && fecha === marcada;
          const esHoy = fecha === hoy && !abierta;
          // Cada día es un círculo (12-11-2026, pedido del usuario):
          //   con prédica: borde punteado del color del estado que más pide
          //     atención ese día (antes, un puntito debajo);
          //   libre elegido: borde dorado continuo;
          //   hoy: fondo violeta suave (antes, un aro gris), que se ve también
          //     si hoy tiene prédica, porque esa va en el borde;
          //   abierta: relleno dorado.
          const estado = conPredica ? estadoDelDia(delDia, hoy) : null;
          const borde = abierta
            ? ""
            : conPredica
              ? `border border-dashed ${tonoDe(estado).borde}` // fino: 1 px (pedido del usuario)
              : esMarcada
                ? "border-2 border-app-acento"
                : "";
          const fondo = abierta
            ? "bg-app-acento font-bold text-app-sobre-color"
            : esHoy
              ? "bg-app-violeta/20 font-bold text-app-violeta"
              : esMarcada
                ? "font-bold text-app-acento"
                : !delMes
                  ? "text-app-border hover:text-app-muted"
                  : domingo
                    ? "font-semibold text-app-texto hover:bg-app-light"
                    : "text-app-muted hover:bg-app-light";
          return (
            <button
              key={fecha}
              type="button"
              data-fecha={fecha}
              data-estado-dia={estado || undefined}
              data-marcada={esMarcada || undefined}
              data-hoy={esHoy || undefined}
              aria-label={`${fechaLarga(fecha)}${conPredica ? `: ${delDia.map((p) => p.titulo).join(", ")}` : ""}`}
              aria-current={abierta ? "date" : undefined}
              aria-pressed={esMarcada || undefined}
              onClick={() => (delMes ? onTocarDia(fecha, delDia) : setMes(mesDe(fecha)))}
              className={`mx-auto grid place-items-center rounded-full text-xs transition ${compacto ? "h-6 w-6" : "h-7 w-7"} ${fondo} ${borde}`}
            >
              {dia}
            </button>
          );
        })}
      </div>
    </section>
  );
}
