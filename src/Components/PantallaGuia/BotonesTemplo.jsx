import { useRef } from "react";
import { BookmarkIcon, ChatBubbleLeftRightIcon, EyeIcon, EyeSlashIcon, PhotoIcon, TagIcon, VideoCameraIcon } from "@heroicons/react/24/solid";
import { useAuth } from "../Context/AuthContext";
import { useAppContext } from "../Context/AppContext";
import { useTurno } from "../Hooks/useTurno.js";
import { apagarImagen, cambiarVisible } from "../Predica/accionesPredica.js";
import { useVideoTemplo } from "../Fondos/useVideoTemplo.js";
import { mostrarVideo, ocultarVideo } from "../Fondos/accionesFondo.js";

// Qué se ve en el templo: Título, Texto, Imagen, Video, Ticker y Ocultar / Mostrar.
// Nacieron en Biblia (18-11-2026) y desde el 30-11-2026 son los mismos en todas
// las vistas con columna derecha (pedido del usuario). «Video» (1-12-2026) muestra
// o esconde el video puesto (de YouTube o de fondo), sin olvidar cuál era; va en una segunda
// fila porque seis no caben en una. Cada botón es una capa: Video e Imagen van al
// fondo (se excluyen entre sí) y Texto, Título y Ticker, encima.
//
// Ocultar apaga todos y recuerda qué estaba encendido; Mostrar lo vuelve a
// encender (sin nada que recordar, enciende el texto). El recuerdo vive en el
// contexto, así que sirve aunque se cambie de sección.
export default function BotonesTemplo() {
  const { userData } = useAuth();
  const { exigirTurno } = useTurno();
  const video = useVideoTemplo(userData.groupId);
  const {
    showNotif,
    visibleTitulo,
    setVisibleTitulo,
    visibleTexto,
    setVisibleTexto,
    visibleImagen,
    setVisibleImagen,
    visibleTicker,
    setVisibleTicker,
    visibleVideo,
    setVisibleVideo,
    antesDeOcultar,
  } = useAppContext();
  const recuerdoLocal = useRef(null);
  const recuerdo = antesDeOcultar || recuerdoLocal;

  // Hay un video elegido (visible u oculto) al que se puede volver.
  const hayVideoElegido = video.tipo !== "ninguno";

  // En los mismos colores que los interruptores de Predicar.
  const botones = [
    { clave: "titulo", nombre: "Título", valor: visibleTitulo, poner: setVisibleTitulo, Icono: BookmarkIcon, encendido: "border-app-coral bg-app-coral/10 text-app-coral" },
    { clave: "texto", nombre: "Texto", valor: visibleTexto, poner: setVisibleTexto, Icono: ChatBubbleLeftRightIcon, encendido: "border-app-acento bg-app-acento/10 text-app-acento" },
    { clave: "imagen", nombre: "Imagen", valor: visibleImagen, poner: setVisibleImagen, Icono: PhotoIcon, encendido: "border-app-azul bg-app-azul/10 text-app-azul" },
    { clave: "video", nombre: "Video", valor: Boolean(visibleVideo) && hayVideoElegido, Icono: VideoCameraIcon, encendido: "border-app-agua bg-app-agua/10 text-app-agua" },
    { clave: "ticker", nombre: "Ticker", valor: visibleTicker, poner: setVisibleTicker, Icono: TagIcon, encendido: "border-app-success bg-app-success/10 text-app-success" },
  ];
  const enNegro = botones.every((boton) => !boton.valor);

  const cambiar = (boton, valor) => {
    if (boton.clave === "video") {
      if (!valor) {
        if (!boton.valor) return undefined;
        setVisibleVideo(false);
        return ocultarVideo(userData.groupId);
      }
      // Imagen y Video se excluyen: al mostrar el video se apaga la imagen.
      setVisibleImagen(false);
      apagarImagen(userData.groupId);
      setVisibleVideo(true);
      return mostrarVideo(userData.groupId);
    }
    boton.poner(valor);
    return cambiarVisible(userData.groupId, boton.clave, valor);
  };

  const alternar = (boton) => {
    if (!exigirTurno({ ticker: boton.clave === "ticker" })) return;
    if (boton.clave === "video" && !boton.valor && !hayVideoElegido) {
      showNotif("info", "Toca un video del servicio para proyectarlo");
      return;
    }
    cambiar(boton, !boton.valor);
  };

  const alternarOculto = () => {
    if (!exigirTurno()) return;
    if (!enNegro) {
      recuerdo.current = Object.fromEntries(botones.map((boton) => [boton.clave, Boolean(boton.valor)]));
      botones.forEach((boton) => cambiar(boton, false));
      return;
    }
    const antes = recuerdo.current || { texto: true };
    recuerdo.current = null;
    // Si estaban encendidos la imagen y el video (no debería), solo vuelve uno: el último que se toca manda.
    botones.filter((boton) => antes[boton.clave] && !(boton.clave === "video" && antes.imagen)).forEach((boton) => cambiar(boton, true));
  };

  const forma = "flex h-10 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 text-xs font-semibold transition";

  return (
    // Tres columnas iguales en dos filas: caben en la columna sin desplazamiento horizontal.
    <div role="group" aria-label="Qué se ve en el templo" className="grid grid-cols-3 gap-1.5">
      {botones.map((boton) => (
        <button
          key={boton.clave}
          type="button"
          aria-pressed={Boolean(boton.valor)}
          data-visible={boton.clave}
          onClick={() => alternar(boton)}
          className={`${forma} ${boton.valor ? boton.encendido : "border-app-border text-app-muted"}`}
        >
          <boton.Icono className="h-4 w-4 shrink-0" aria-hidden="true" />
          {boton.nombre}
        </button>
      ))}
      <button
        type="button"
        onClick={alternarOculto}
        data-ocultar={enNegro ? "mostrar" : "ocultar"}
        className={`${forma} ${
          enNegro
            ? "border-app-error bg-app-error/15 font-bold text-app-error motion-safe:animate-palpita"
            : "border-app-border bg-app-aviso text-app-texto"
        }`}
      >
        {/* El ojo tachado para ocultar; abierto para mostrar (en rojo y palpitando:
            la pantalla no se ve), como en Prédica. */}
        {enNegro ? <EyeIcon className="h-4 w-4 shrink-0" aria-hidden="true" /> : <EyeSlashIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
        {enNegro ? "Mostrar" : "Ocultar"}
      </button>
    </div>
  );
}
