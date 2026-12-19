import {
  ArrowsPointingOutIcon,
  ComputerDesktopIcon,
  EyeSlashIcon,
  PowerIcon,
  WindowIcon,
} from "@heroicons/react/24/outline";
import { useAppContext } from "../Context/AppContext";
import { TEXTO_ESTADO } from "../PantallaTemplo/presencia.js";

// Un ícono distinto por estado (pedido del usuario el 10 de noviembre de 2026).
const ICONO = {
  apagada: PowerIcon,
  oculta: EyeSlashIcon,
  ventana: WindowIcon,
  maximizada: ComputerDesktopIcon,
  encendida: ArrowsPointingOutIcon,
};

// El texto y, desde el 18-11-2026 (pedido del usuario), también el ícono llevan
// el color del estado: gris apagada, rojo oculta, dorado ventana, azul
// maximizada y verde completa. El borde del chip (cuando hay chip) sigue siendo
// gris (apagada) o verde (abierta en cualquier modo), como lo pidió el usuario
// el 10 de noviembre de 2026, porque en los cuatro modos ya está encendida.
const COLOR_TEXTO = {
  apagada: "text-app-muted",
  oculta: "text-app-error",
  ventana: "text-app-acento",
  maximizada: "text-app-azul",
  encendida: "text-app-success",
};

const EXPLICACION = {
  apagada: "Pantalla del templo apagada",
  oculta: "Pantalla del templo abierta pero oculta: está minimizada, en otra pestaña o tapada",
  ventana: "Pantalla del templo abierta en una ventana pequeña: falta tocar pantalla completa",
  maximizada: "Pantalla del templo abierta y maximizada: falta tocar pantalla completa",
  encendida: "Pantalla del templo encendida en pantalla completa",
};

// Cómo está la pantalla del templo, junto al próximo servicio y en la franja
// del turno. `estado` fija uno a mano (los ejemplos de la Ayuda); sin él, el
// de verdad. `sinChip` (12-11-2026, pedido del usuario): solo el ícono y la
// palabra, sin borde de píldora; lo usa la franja del turno.
export default function EstadoPantalla({ estado, sinChip = false } = {}) {
  const { pantallaTemplo: enVivo } = useAppContext();
  const pantallaTemplo = estado ?? enVivo;
  if (!pantallaTemplo) return null;
  const Icono = ICONO[pantallaTemplo];
  const apagada = pantallaTemplo === "apagada";

  return (
    <span
      role="status"
      title={EXPLICACION[pantallaTemplo]}
      aria-label={EXPLICACION[pantallaTemplo]}
      data-sin-chip={sinChip || undefined}
      className={`inline-flex shrink-0 items-center gap-1.5 text-xs ${
        sinChip ? "" : `rounded-full border px-2.5 py-0.5 ${apagada ? "border-app-border" : "border-app-success/50"}`
      }`}
    >
      <Icono
        data-icono={pantallaTemplo}
        className={`h-4 w-4 ${COLOR_TEXTO[pantallaTemplo]}`}
        aria-hidden="true"
      />
      <span className={COLOR_TEXTO[pantallaTemplo]}>{TEXTO_ESTADO[pantallaTemplo]}</span>
    </span>
  );
}
