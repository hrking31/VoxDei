import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { TemaContext } from "./TemaContext.js";
import {
  ASPECTO_FABRICA,
  TEMA_CLARO,
  TEMA_OSCURO,
  aplicarAspecto,
  esAcentoValido,
  guardarAspecto,
  leerAspecto,
  rutaConTema,
} from "./temaAcento.js";

// Va dentro de AuthProvider y de BrowserRouter. Aplica el aspecto elegido por
// quien tiene la sesión abierta; sin sesión, en el login o en la ventana del
// proyector (/VOXDEI) todo queda en oscuro y dorado, sin tocar lo guardado.
export function TemaProvider({ children }) {
  const { user } = useAuth() ?? {};
  const { pathname } = useLocation();
  const uid = user?.uid ?? null;

  // Lo que se cambió en esta sesión; si es de otro usuario, se ignora y se lee lo guardado.
  const [cambio, setCambio] = useState(null);
  const aspecto = cambio && cambio.uid === uid ? cambio.aspecto : leerAspecto(uid);

  const activo = Boolean(uid) && rutaConTema(pathname);
  const { tema, acento } = aspecto;

  useEffect(() => {
    aplicarAspecto(document.documentElement, activo ? { tema, acento } : null);
    return () => aplicarAspecto(document.documentElement, null);
  }, [activo, tema, acento]);

  const valor = useMemo(() => {
    const poner = (parcial) => {
      const nuevo = { ...aspecto, ...parcial };
      guardarAspecto(uid, nuevo);
      setCambio({ uid, aspecto: nuevo });
    };
    return {
      tema,
      acento,
      cambiarTema: (t) => poner({ tema: t === TEMA_CLARO ? TEMA_CLARO : TEMA_OSCURO }),
      cambiarAcento: (c) => poner({ acento: esAcentoValido(c) ? c.toLowerCase() : ASPECTO_FABRICA.acento }),
    };
  }, [aspecto, tema, acento, uid]);

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}
