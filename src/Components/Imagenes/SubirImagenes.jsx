import { useState } from "react";
import { ArrowUpTrayIcon } from "@heroicons/react/24/solid";
import { REJILLA, tecla } from "./estilosCabina.js";

// Un <label> con forma de tecla que abre el selector de archivos.
function Elegir({ texto, alElegir, ocupado, principal = false, ...entrada }) {
  return (
    <label className={`${tecla(principal)} focus-within:ring-2 focus-within:ring-app-acento ${ocupado ? "pointer-events-none opacity-50" : ""}`}>
      {texto}
      <input
        type="file"
        accept="image/*"
        disabled={ocupado}
        className="sr-only"
        onChange={(e) => {
          alElegir(Array.from(e.target.files || []));
          // Para poder elegir otra vez los mismos archivos
          e.target.value = "";
        }}
        {...entrada}
      />
    </label>
  );
}

// El centro al subir fotos: arrastrarlas, elegirlas, elegir una carpeta
// (computador) o tomar una foto (celular y tableta). Sin ninguna, la zona es
// grande; con fotos elegidas se vuelve una franja y debajo salen ellas,
// numeradas. Se quitan y se suben desde la barra izquierda (PanelSubir).
export default function SubirImagenes({ elegidas, alElegir, ocupado, enComputador }) {
  const [encima, setEncima] = useState(false);
  const hay = elegidas.length > 0;
  const titulo = !enComputador ? "Sube tus fotos" : hay ? "Arrastra más fotos" : "Arrastra aquí tus fotos";

  return (
    <div className="flex flex-col gap-3">
      <div
        data-zona-subir
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => {
          e.preventDefault();
          setEncima(false);
          if (!ocupado) alElegir(Array.from(e.dataTransfer.files || []));
        }}
        className={`flex items-center justify-center gap-4 rounded-3xl border-2 border-dashed text-center ${
          hay ? "flex-row flex-wrap p-3" : "min-h-64 flex-col p-6"
        } ${encima ? "border-app-acento bg-app-acento/10" : "border-app-acento/50 bg-app-cabina-lado"}`}
      >
        <ArrowUpTrayIcon className={`text-app-acento ${hay ? "h-6 w-6" : "h-12 w-12"}`} aria-hidden="true" />
        <h2 className={`m-0 font-bold ${hay ? "text-sm" : "text-lg"}`}>{titulo}</h2>
        <div className="flex flex-wrap justify-center gap-3">
          <Elegir texto={enComputador ? "Elegir fotos" : "Elegir de mi galería"} alElegir={alElegir} ocupado={ocupado} multiple principal={!hay} />
          {enComputador ? (
            <Elegir texto="Elegir una carpeta" alElegir={alElegir} ocupado={ocupado} multiple webkitdirectory="true" />
          ) : (
            <Elegir texto="Tomar una foto" alElegir={alElegir} ocupado={ocupado} capture="environment" />
          )}
        </div>
      </div>

      {hay && (
        <ul className={REJILLA}>
          {elegidas.map((foto, i) => (
            <li key={foto.id} className="relative aspect-video min-w-0 overflow-hidden rounded-xl border-2 border-app-acento bg-app-negro">
              <img src={foto.url} alt={foto.archivo.name} title={foto.archivo.name} className="h-full w-full object-cover" />
              {/* El mismo número que lleva en la barra izquierda */}
              <span data-orden className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-app-acento text-xl font-bold text-app-cabina">
                {i + 1}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
