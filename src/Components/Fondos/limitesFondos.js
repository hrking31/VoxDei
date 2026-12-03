// Límites de los fondos de la pantalla (1-12-2026, versión gratis).
//
// Videos guardados por iglesia: el mismo número está en functions/pixabay.js
// (MAXIMO_FONDOS), que es quien lo exige; una prueba compara los dos.
export const MAXIMO_FONDOS = 10;

// Cuánto se puede oscurecer un fondo (por ciento). Más allá de esto, el fondo ya
// no se distingue y la letra no gana nada.
export const OSCURO_MAXIMO = 80;

// Con el que arranca un fondo nuevo: casi cualquier video necesita algo de
// sombra para que la letra se lea.
export const OSCURO_INICIAL = 40;
