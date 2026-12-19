// Tema (oscuro o claro) y color de acento del panel (19 de diciembre de 2026).
// Lógica pura, sin React: se prueba sin navegador.
//
// - El tema cambia los VALORES de las variables de `index.css`
//   (`:root[data-tema="claro"]`); el acento cambia solo `--acento-elegido`,
//   que es lo que hoy se ve dorado. Los demás colores no se tocan.
// - De fábrica y sin sesión: oscuro con dorado. Cada persona elige el suyo,
//   que se guarda en este dispositivo (no en la iglesia), por usuario: así una
//   cuenta nueva siempre empieza en oscuro.
// - Los colores de abajo son DATOS (las opciones que se ofrecen), no estilos
//   de un componente.

export const TEMA_OSCURO = "oscuro";
export const TEMA_CLARO = "claro";
export const TEMAS = [TEMA_OSCURO, TEMA_CLARO];

export const ACENTO_FABRICA = "#f2be55"; // el dorado del logo

export const ACENTOS = [
  { id: "dorado", nombre: "Dorado", color: ACENTO_FABRICA },
  { id: "naranja", nombre: "Naranja", color: "#fb923c" },
  { id: "rosa", nombre: "Rosa", color: "#f472b6" },
  { id: "violeta", nombre: "Violeta", color: "#a78bfa" },
  { id: "azul", nombre: "Azul", color: "#60a5fa" },
  { id: "agua", nombre: "Aguamarina", color: "#2dd4bf" },
  { id: "verde", nombre: "Verde", color: "#4ade80" },
];

export const ASPECTO_FABRICA = { tema: TEMA_OSCURO, acento: ACENTO_FABRICA };

export const esAcentoValido = (color) => /^#[0-9a-f]{6}$/i.test(String(color ?? ""));

const clave = (uid) => `voxdei-aspecto-${uid}`;

// Lo guardado nunca rompe la app: lo que no se entienda vuelve a lo de fábrica.
export function leerAspecto(uid, almacen = globalThis.localStorage) {
  if (!uid) return ASPECTO_FABRICA;
  try {
    const guardado = JSON.parse(almacen?.getItem(clave(uid)) ?? "null");
    return {
      tema: TEMAS.includes(guardado?.tema) ? guardado.tema : ASPECTO_FABRICA.tema,
      acento: esAcentoValido(guardado?.acento) ? guardado.acento.toLowerCase() : ASPECTO_FABRICA.acento,
    };
  } catch {
    return ASPECTO_FABRICA;
  }
}

export function guardarAspecto(uid, aspecto, almacen = globalThis.localStorage) {
  if (!uid) return;
  try {
    almacen?.setItem(clave(uid), JSON.stringify(aspecto));
  } catch {
    // Sin almacenamiento (modo privado): el cambio vale mientras la página siga abierta.
  }
}

// Pone el aspecto en <html>. `null` lo deja como de fábrica (oscuro y dorado).
export function aplicarAspecto(raiz, aspecto) {
  if (aspecto && aspecto.tema === TEMA_CLARO) raiz.dataset.tema = TEMA_CLARO;
  else delete raiz.dataset.tema;
  if (aspecto && aspecto.acento !== ACENTO_FABRICA) raiz.style.setProperty("--acento-elegido", aspecto.acento);
  else raiz.style.removeProperty("--acento-elegido");
}

// La ventana del proyector (/VOXDEI) nunca cambia de tema.
export const rutaConTema = (pathname) => !String(pathname).toLowerCase().startsWith("/voxdei");
