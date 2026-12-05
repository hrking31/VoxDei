**Español** · [English](README.en.md)

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-oscuro.svg">
    <img alt="VOXDEI" src="docs/logo/logo-claro.svg" width="420">
  </picture>
</h1>

<p align="center"><strong>La pantalla de tu iglesia, controlada desde tu celular.</strong></p>

<p align="center">
  <a href="https://voxdei-ec499.web.app/"><strong>Abrir la aplicación →</strong></a>
</p>

VOXDEI es una aplicación web de proyección para iglesias: desde un celular, una tablet o un computador se maneja la pantalla del templo. Los versículos, canciones, anuncios, imágenes, videos y la prédica aparecen al instante.

> **Estado:** en desarrollo.

## Funciones

| | |
|---|---|
| 📖 **Biblia** | Buscar y mostrar versículos |
| 🎵 **Canciones** | Mostrar la letra durante la alabanza |
| 💬 **Mensajes y Ticker** | Textos en grande y anuncios que pasan por abajo |
| 🖼️ **Imágenes y Video** | Fotos, carruseles, videos de YouTube y de fondo, con búsqueda en internet |
| 🎤 **Prédica** | Prepararla, ensayarla y pasarla paso a paso |
| 🗓️ **Orden del culto y Cronograma** | Organizar el servicio y quién sirve |
| 👥 **Equipo** | Cuentas para pastores, líderes y operadores |
| 🎨 **Estilos y colores** | Dar a la pantalla el estilo de cada iglesia |

Cada iglesia tiene su propio espacio: sus prédicas, mensajes e imágenes no se mezclan con los de otras. Solo el catálogo de canciones se comparte.

Próximamente: aplicación para Android.

## Tecnologías

JavaScript · React · Vite · Tailwind CSS · Firebase (Authentication, Firestore, Realtime Database, Storage, Cloud Functions y Hosting) · Node.js · Vitest · Testing Library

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

## Variables de entorno

La aplicación no usa archivo `.env`. Las funciones del servidor necesitan un secreto de Firebase para buscar imágenes y videos en Pixabay:

| Nombre | Cómo se configura |
|---|---|
| `PIXABAY_KEY` | `firebase functions:secrets:set PIXABAY_KEY` |

## Pruebas

| Comando | Para qué sirve |
|---|---|
| `npm test` | Correr las pruebas |
| `npm run lint` | Revisar el código |

## Licencia

El código se publica bajo la licencia [MIT](LICENSE). © 2026 Hernando Rey.

La licencia no cubre los textos bíblicos, las letras de canciones ni otro contenido de terceros. El efecto de nieve conserva [su propia licencia](src/Components/Navidad/Nieve/LICENCIA.txt).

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
