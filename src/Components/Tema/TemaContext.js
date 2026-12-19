import { createContext, useContext } from "react";
import { ASPECTO_FABRICA } from "./temaAcento.js";

// El contexto y su hook viven aparte del proveedor (`TemaProvider.jsx`), igual
// que los demás, por el refresco en caliente de Vite. El valor de fábrica deja
// montar un componente suelto (pruebas) sin proveedor.
export const TemaContext = createContext({
  ...ASPECTO_FABRICA,
  cambiarTema: () => {},
  cambiarAcento: () => {},
});

export const useTema = () => useContext(TemaContext);
