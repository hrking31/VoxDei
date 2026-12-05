[Español](README.md) · **English**

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-oscuro.svg">
    <img alt="VOXDEI" src="docs/logo/logo-claro.svg" width="420">
  </picture>
</h1>

<p align="center"><strong>Your church screen, controlled from your phone.</strong></p>

<p align="center">
  <a href="https://voxdei-ec499.web.app/"><strong>Open the app →</strong></a>
</p>

VOXDEI is a web projection app for churches: the sanctuary screen is run from a phone, a tablet or a computer. Verses, songs, announcements, images, videos and the sermon show up instantly (the app itself is in Spanish).

> **Status:** in development.

## Features

| | |
|---|---|
| 📖 **Bible** | Find and show verses |
| 🎵 **Songs** | Show lyrics during worship |
| 💬 **Messages and Ticker** | Large text and announcements scrolling along the bottom |
| 🖼️ **Images and Video** | Photos, carousels, YouTube and background videos, with online search |
| 🎤 **Sermon** | Prepare it, rehearse it and step through it |
| 🗓️ **Service order and Schedule** | Organize the service and who serves |
| 👥 **Team** | Accounts for pastors, leaders and operators |
| 🎨 **Styles and colors** | Give the screen each church's own look |

Each church has its own space: its sermons, messages and images are never mixed with those of others. Only the song catalog is shared.

Coming soon: Android app.

## Technologies

JavaScript · React · Vite · Tailwind CSS · Firebase (Authentication, Firestore, Realtime Database, Storage, Cloud Functions and Hosting) · Node.js · Vitest · Testing Library

## How it works

1. On the device connected to the projector, tap **Proyectar** (Project).
2. On that device or another one, tap **Administrar** (Manage).
3. Choose what to show. The church sees it right away.

## Run locally

You need [Node.js](https://nodejs.org/) 24 and a Firebase project of your own.

```bash
git clone https://github.com/hrking31/VoxDei.git
cd VoxDei
npm install
```

Create the file `src/Components/Firebase/FirebaseConfig.js` with your project's settings (it is not included in the repository):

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

Then:

```bash
npm run dev     # start in development mode
npm run build   # build the version to publish
```

The server functions live in `functions/` and are installed separately (`cd functions && npm install`).

## Environment variables

The app does not use a `.env` file. The server functions need a Firebase secret to search images and videos on Pixabay:

| Name | How to set it |
|---|---|
| `PIXABAY_KEY` | `firebase functions:secrets:set PIXABAY_KEY` |

## Tests

| Command | What it does |
|---|---|
| `npm test` | Run the tests |
| `npm run lint` | Check the code |

## License

The code is released under the [MIT](LICENSE) license. © 2026 Hernando Rey.

The license does not cover Bible texts, song lyrics or other third-party content. The snow effect keeps [its own license](src/Components/Navidad/Nieve/LICENCIA.txt).

---

<p align="center">
  <a href="https://hernandorey-31.web.app/en">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-en-oscuro.svg">
      <img alt="Hernando Rey, Full Stack Developer and Electronics Engineer" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-en-claro.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/en"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portfolio-oscuro.svg"><img alt="Portfolio" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portfolio-claro.svg" height="41"></picture></a>
  <a href="https://www.linkedin.com/in/hernandorey/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-oscuro.svg"><img alt="LinkedIn" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-claro.svg" height="41"></picture></a>
  <a href="https://github.com/hrking31"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-oscuro.svg"><img alt="GitHub" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-claro.svg" height="41"></picture></a>
  <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=hrking31@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-oscuro.svg"><img alt="hrking31@gmail.com" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-claro.svg" height="41"></picture></a>
</p>
