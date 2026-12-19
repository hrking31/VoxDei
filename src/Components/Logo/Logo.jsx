import simbolo from "../../assets/voxdei-simbolo.svg";
import simboloAnimado from "../../assets/voxdei-simbolo-animado.svg";
import horizontalOscuro from "../../assets/voxdei-logo-animado-fondo-oscuro.svg";
import horizontalClaro from "../../assets/voxdei-logo-animado-fondo-claro.svg";
import { useTema } from "../Tema/TemaContext.js";
import { TEMA_CLARO } from "../Tema/temaAcento.js";
import haz from "../../assets/voxdei-marca-agua-haz.svg";
import polvo from "../../assets/voxdei-marca-agua-haz-polvo.svg";

// Logos de VOXDEI. Desde el 19 de diciembre de 2026 el logo de la app es el
// animado del README (el haz parpadea y flota polvo; con «reducir movimiento»
// queda quieto): `SimboloAnimado` y `LogoHorizontal`, este último con su versión
// de fondo oscuro o claro según el tema. `Simbolo` es el símbolo quieto y se
// queda donde no debe moverse: la marca de agua del proyector y su vista previa,
// y las pantallas de error. Si el logo acompaña un texto que ya dice «VOXDEI»,
// pásale alt="" para que el lector de pantalla no lo repita. Cualquier otra
// propiedad (`style`, `data-*`…) pasa tal cual a la imagen.

export function Simbolo({ alt = "VOXDEI", ...resto }) {
  return <img src={simbolo} alt={alt} {...resto} />;
}

export function SimboloAnimado({ alt = "VOXDEI", ...resto }) {
  return <img src={simboloAnimado} alt={alt} {...resto} />;
}

export function LogoHorizontal({ alt = "VOXDEI", ...resto }) {
  const { tema } = useTema();
  return <img src={tema === TEMA_CLARO ? horizontalClaro : horizontalOscuro} alt={alt} {...resto} />;
}

// Marca de agua «haz del proyector» detrás de toda la pantalla (diseñada con el
// usuario el 10 de noviembre de 2026 sobre
// https://claude.ai/artifact/XirrN72rgnKGVbisSdmQyU): el foco en la esquina de
// abajo a la derecha, los rayos cruzando en diagonal hasta arriba, polvo
// flotando en la luz y un parpadeo de proyector. Sin pantalla dorada ni cruz
// (pedido del usuario). La usan el registro y recuperar contraseña, en vez de
// un logo que ocupe alto. Es solo adorno: no se puede tocar. Quien la monta
// lleva `isolate`. Con «reducir movimiento», sin polvo y los rayos quietos.
// Los dos SVG se generaron con posiciones fijas; el del polvo anima con SMIL.
export function MarcaAguaHaz() {
  return (
    <div className="marca-haz" aria-hidden="true" data-marca-agua>
      <img src={haz} alt="" className="haz-esquina opacity-17 motion-safe:animate-marca-haz" />
      <img src={polvo} alt="" className="haz-esquina opacity-50 motion-reduce:hidden" />
    </div>
  );
}
