**Español** · [English](README.en.md)

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="src/assets/voxdei-logo-horizontal-fondo-oscuro.svg">
    <img alt="VOXDEI" src="src/assets/voxdei-logo-horizontal-fondo-claro.svg" width="420">
  </picture>
</h1>

<p align="center"><strong>La pantalla de tu iglesia, controlada desde tu celular.</strong></p>

<p align="center">
  <a href="https://voxdei-ec499.web.app/"><strong>Abrir la aplicación →</strong></a>
</p>

VOXDEI es una aplicación web de proyección para iglesias. Desde un celular, una tablet o un computador se maneja la pantalla del templo: versículos, canciones, mensajes, anuncios, imágenes, videos y la prédica. Lo que eliges aparece al instante.

> **Estado:** en desarrollo.

## Funciones

| | |
|---|---|
| 📖 **Biblia** | Buscar y mostrar versículos |
| 🎵 **Canciones** | Mostrar la letra durante la alabanza |
| 💬 **Mensajes y Ticker** | Textos en grande y anuncios que pasan por abajo |
| 🖼️ **Imágenes y Video** | Fotos y videos de YouTube |
| 🎤 **Prédica** | Prepararla, ensayarla y pasarla paso a paso |
| 🗓️ **Orden del culto y Cronograma** | Organizar el servicio y quién sirve |
| 👥 **Equipo** | Cuentas para pastores, líderes y operadores |
| 🎨 **Estilos y colores** | Dar a la pantalla el estilo de cada iglesia |

Cada iglesia tiene su propio espacio: sus prédicas, mensajes e imágenes no se mezclan con los de otras. Solo el catálogo de canciones se comparte.

## Tecnologías

- **Lenguaje:** JavaScript (JSX), con HTML y CSS
- **Interfaz:** React, Vite y Tailwind CSS
- **Servidor y datos:** Firebase (Authentication, Firestore, Realtime Database, Storage, Cloud Functions y Hosting) y Node.js
- **Pruebas:** Vitest y Testing Library

## Cómo funciona

1. En el equipo conectado al proyector, toca **Proyectar**.
2. Desde ese equipo o desde otro, toca **Administrar**.
3. Elige qué mostrar. La iglesia lo ve al momento.

## Probar en local

Necesitas [Node.js](https://nodejs.org/) 24 y un proyecto propio de Firebase.

```bash
git clone https://github.com/hrking31/VoxDei.git
cd VoxDei
npm install
```

Crea el archivo `src/Components/Firebase/FirebaseConfig.js` con los datos de tu proyecto (no se incluye en el repositorio):

```js
export default {
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};
```

Después:

```bash
npm run dev     # abrir en modo de desarrollo
npm run build   # preparar la versión para publicar
```

Las funciones del servidor están en `functions/` y tienen su propia instalación (`cd functions && npm install`).

## Pruebas

| Comando | Para qué sirve |
|---|---|
| `npm test` | Correr las pruebas |
| `npm run lint` | Revisar el código |

## Licencia

© 2026 Hernando Rey. **Todos los derechos reservados.** El código se puede consultar, pero no se permite copiarlo, modificarlo, distribuirlo ni usarlo sin autorización escrita del autor.

---

<p align="center">
  <a href="https://hernandorey-31.web.app/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-es-oscuro.svg">
      <img alt="Hernando Rey, Desarrollador Full Stack e Ingeniero Electrónico" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-es-claro.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portafolio-oscuro.svg"><img alt="Portafolio" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portafolio-claro.svg" height="41"></picture></a>
  <a href="https://www.linkedin.com/in/hernandorey/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-oscuro.svg"><img alt="LinkedIn" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-claro.svg" height="41"></picture></a>
  <a href="https://github.com/hrking31"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-oscuro.svg"><img alt="GitHub" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-claro.svg" height="41"></picture></a>
  <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=hrking31@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-oscuro.svg"><img alt="hrking31@gmail.com" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-claro.svg" height="41"></picture></a>
</p>
