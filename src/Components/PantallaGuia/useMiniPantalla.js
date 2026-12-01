import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { useAppContext } from "../Context/AppContext";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";
import { useEspejoTemplo, useMedidasTemplo } from "./useEspejoTemplo.js";
import { useFondoTemplo } from "../Fondos/useFondoTemplo.js";
import { videoAlAire } from "../Fondos/utilesFondo.js";
import { fondoDePieza, imagenDeFondo, piezaDelCentro, seVeAlgo } from "./utilesGuia.js";

// Lo que hay que saber para dibujar la mini pantalla del templo en cualquier
// sección (la guía del computador y la vista del celular de Biblia): lo último
// que se envió (leído de RTDB), qué capas están visibles, qué ocupa el centro y
// si nada se ve. Devuelve también los estilos y las medidas reales de la pantalla del
// templo, con los que la mini pantalla dibuja el texto a tamaño real (20-11-2026).
// Solo lee.
export function useMiniPantalla() {
  const { userData } = useAuth();
  const { estilos: delContexto, visibleTitulo, visibleTexto, visibleTicker, visibleImagen, visibleVideo, visibleEspera, pantallaTemplo } = useAppContext();
  const espejo = useEspejoTemplo(userData?.groupId);
  const medidas = useMedidasTemplo(userData?.groupId);
  const fondoTemplo = useFondoTemplo(userData?.groupId);
  const estilos = delContexto || ESTILOS_POR_DEFECTO;
  const [indice, setIndice] = useState(0);

  const visibles = {
    titulo: Boolean(visibleTitulo),
    texto: Boolean(visibleTexto),
    ticker: Boolean(visibleTicker),
    imagen: Boolean(visibleImagen),
    video: Boolean(visibleVideo),
    espera: Boolean(visibleEspera),
  };

  // El carrusel rota como en el templo.
  const total = espejo.imagenes.length;
  useEffect(() => {
    setIndice(0);
  }, [espejo.imagenes]);
  useEffect(() => {
    if (!visibles.imagen || total <= 1) return undefined;
    const rotar = setInterval(() => setIndice((i) => (i + 1) % total), espejo.intervalo);
    return () => clearInterval(rotar);
  }, [visibles.imagen, total, espejo.intervalo]);

  const centro = piezaDelCentro(espejo, visibles, indice);
  // Las capas de fondo: el video de hoy y una imagen de fondo. Con la espera o el
  // video de YouTube, que ocupan la pantalla, el templo no las pinta.
  const ocupada = visibles.espera || (visibles.video && Boolean(espejo.video?.videoId));
  const fondo = ocupada ? null : videoAlAire(fondoTemplo);
  const imagenDeLosBotones = imagenDeFondo(espejo, visibles, indice);
  // La imagen que la prédica puso detrás de esta pantalla va más al fondo todavía: se ve sola si
  // no hay video ni imagen de los botones, y con su propia sombra.
  const deLaPieza = fondoDePieza(espejo, visibles);
  const hayCapaDeBotones = Boolean(fondo) || Boolean(imagenDeLosBotones);
  const imagenFondo = imagenDeLosBotones ?? deLaPieza?.url ?? null;
  const oscuro = !hayCapaDeBotones && deLaPieza ? deLaPieza.oscuro : fondoTemplo.oscuro;
  // Un fondo solo se ve aunque el texto esté apagado.
  const noSeVe = !seVeAlgo(centro, espejo, visibles) && !fondo;

  return { espejo, visibles, centro, noSeVe, pantallaTemplo, estilos, medidas, fondo, imagenFondo, oscuro };
}
