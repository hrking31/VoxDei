import { createContext, useContext } from "react";
import { useAppContext } from "../Context/AppContext";

// La ranura de la columna derecha (18-11-2026, pedido del usuario): debajo de la
// guía del templo, en el computador, cada sección puede colocar sus botones,
// como hace Prédica. MarcoPanel guarda aquí el elemento de esa ranura (o null si
// no hay guía: celular, o una sección que no proyecta).
export const AccionesGuiaContext = createContext(null);

export function useRanuraGuia() {
  return useContext(AccionesGuiaContext);
}

// ¿La sección pone sus botones en la columna derecha? Solo en el computador y con
// la ranura montada; entonces no pinta los de su encabezado.
export function useEnGuia() {
  const ranura = useRanuraGuia();
  const { isDesktop } = useAppContext();
  return Boolean(isDesktop && ranura);
}
