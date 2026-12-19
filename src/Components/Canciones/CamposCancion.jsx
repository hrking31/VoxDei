// El título y la letra: sueltos, sin recuadro, ocupando lo que quede de alto. Lo
// único que crece es la letra, y esa se desplaza por dentro. `editor`: lo que
// entrega `useEditorCancion`. En el computador (`enCabina`) van sin recuadros y
// abajo solo se avisa que el catálogo es común (las láminas se ven en la barra).
export default function CamposCancion({ editor, enCabina = false }) {
  const { titulo, letra, setTitulo, setLetra, laminas } = editor;

  const recuadro = enCabina
    ? "bg-transparent text-app-texto placeholder:text-app-muted focus:outline-none"
    : "rounded border border-app-border text-app-muted focus:outline-none focus:ring-2 focus:ring-app-acento";

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2 p-2 sm:p-4">
      <input
        type="text"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        placeholder="Título de la canción"
        className={`w-full shrink-0 p-2 text-center md:text-lg ${recuadro}`}
      />

      <textarea
        value={letra}
        onChange={(e) => setLetra(e.target.value)}
        placeholder={"Pega aquí la letra completa.\n\nDeja un renglón en blanco entre estrofa y estrofa:\ncada bloque será una lámina en la pantalla."}
        className={`w-full flex-1 min-h-0 p-2 text-center md:text-base resize-none overflow-y-auto scrollbar-custom ${recuadro}`}
      />

      <p className="shrink-0 text-xs text-app-muted">
        {!enCabina && `${laminas} lámina${laminas === 1 ? "" : "s"} se crearán · `}
        El catálogo es común a todas las iglesias.
      </p>
    </div>
  );
}
