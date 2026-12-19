import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";

const oyentes = vi.hoisted(() => ({}));
vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
vi.mock("firebase/database", () => ({ ref: vi.fn((_db, ruta) => ruta), set: vi.fn(), update: vi.fn(), onValue: vi.fn(() => () => {}) }));
vi.mock("firebase/storage", () => ({ ref: vi.fn(), deleteObject: vi.fn() }));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db, ...ruta) => ruta.join("/")),
  doc: vi.fn((_db, ...ruta) => ruta.join("/")),
  addDoc: vi.fn(),
  setDoc: vi.fn(),
  getDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: () => "ahora",
  query: (coleccion) => coleccion,
  where: vi.fn(),
  arrayUnion: (...ids) => ({ sumar: ids }),
  // Varias piezas leen el mismo documento: a todas les llega.
  onSnapshot: vi.fn((ruta, alRecibir) => {
    (oyentes[ruta] ??= []).push(alRecibir);
    return () => {};
  }),
}));
// La columna derecha tiene sus propias pruebas.
vi.mock("../PantallaGuia/BarraDeVista.jsx", async () => {
  const { default: PestanasColumna } = await import("../PantallaGuia/PestanasColumna.jsx");
  return {
    default: ({ pestanas, alPie }) => (
      <aside data-columna>
        <PestanasColumna {...pestanas} />
        {alPie}
      </aside>
    ),
  };
});

import { addDoc, deleteDoc, getDoc, setDoc } from "firebase/firestore";
import { set, update } from "firebase/database";
import ControlCanciones from "../ControlCanciones/ControlCanciones.jsx";
import ControlCancionProyectar from "../ControlCancionProyectar/ControlCancionProyectar.jsx";
import { Route, Routes } from "react-router-dom";
import { AccionesGuiaContext } from "../PantallaGuia/AccionesGuia.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

const cancion = (id, titulo, creadoPor) => ({ id, data: () => ({ titulo, creadoPor, diapositivas: ["a", "b"] }) });
const CATALOGO = [cancion("c1", "Santo", "g1"), cancion("c2", "Digno", "otra")];
const enviar = (ruta, foto) => act(() => oyentes[ruta].forEach((oir) => oir(foto)));

function abrir({ repertorio = {}, listas = [] } = {}) {
  const dibujo = montar(
    <AccionesGuiaContext.Provider value={document.body}>
      <ControlCanciones />
    </AccionesGuiaContext.Provider>,
    { auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { isDesktop: true, estilos: ESTILOS_POR_DEFECTO } }
  );
  enviar("canciones", { docs: CATALOGO });
  enviar("iglesias/g1/repertorio/actual", { data: () => repertorio });
  enviar("iglesias/g1/listas", { docs: listas });
  return dibujo;
}
const pulsar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));
const guardado = () => setDoc.mock.calls.at(-1)[1];

beforeEach(() => {
  vi.clearAllMocks();
  for (const ruta of Object.keys(oyentes)) delete oyentes[ruta];
});

describe("Canciones en el computador", () => {
  it("lleva sus opciones a la izquierda y las canciones como cuadros, por orden alfabético", () => {
    abrir();
    const opciones = within(screen.getByRole("group", { name: "Qué quieres hacer" })).getAllByRole("button");
    expect(opciones.map((b) => b.textContent)).toEqual(["Crear servicio", "Agregar canción", "Editar canción", "Eliminar canciones"]);
    expect(screen.getAllByRole("button", { name: /^Abrir / }).map((b) => b.getAttribute("aria-label"))).toEqual(["Abrir Digno", "Abrir Santo"]);
    // Los cuadros ya no llevan lápiz
    expect(screen.queryByRole("button", { name: "Editar Santo" })).toBeNull();
  });

  it("mientras llega el catálogo muestra la carga, como Imágenes", () => {
    montar(
      <AccionesGuiaContext.Provider value={document.body}>
        <ControlCanciones />
      </AccionesGuiaContext.Provider>,
      { auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { isDesktop: true, estilos: ESTILOS_POR_DEFECTO } }
    );
    expect(screen.getByText("Cargando canciones…")).toBeTruthy();
    expect(screen.queryByText(/Aún no hay canciones/)).toBeNull();
    enviar("canciones", { docs: CATALOGO });
    expect(screen.queryByText("Cargando canciones…")).toBeNull();
  });

  it("tocar un cuadro abre la canción", () => {
    abrir();
    pulsar("Abrir Santo");
    expect(screen.getByTestId("ruta").textContent).toBe("/ViewCancion/c1");
  });

  it("el buscador filtra sin tildes ni mayúsculas", () => {
    abrir();
    fireEvent.change(screen.getByPlaceholderText("Buscar canción..."), { target: { value: "SAN" } });
    expect(screen.getAllByRole("button", { name: /^Abrir / })).toHaveLength(1);
  });

  it("cada cuadro lleva solo la estrella, que la pone en favoritas", () => {
    abrir();
    expect(screen.queryByRole("button", { name: /Agregar al servicio/ })).toBeNull();
    pulsar("Hacer favorita: Digno");
    expect(guardado().favoritas).toEqual(["c2"]);
  });

  it("«Favoritas» muestra solo las marcadas", () => {
    abrir({ repertorio: { favoritas: ["c2"] } });
    pulsar("Favoritas");
    expect(screen.getAllByRole("button", { name: /^Abrir / }).map((b) => b.getAttribute("aria-label"))).toEqual(["Abrir Digno"]);
    expect(screen.getByRole("button", { name: "Volver al cancionero" })).toBeTruthy();
  });

  it("la columna derecha lista las del servicio en orden y deja quitarlas", async () => {
    abrir({ repertorio: { canciones: ["c1", "c2"] } });
    const region = screen.getByRole("region", { name: "Canciones del servicio" });
    expect(within(region).getAllByRole("button", { name: /^Abrir del servicio/ }).map((b) => b.textContent)).toEqual(["Santo2 láminas", "Digno2 láminas"]);
    pulsar("Quitar del servicio: Santo");
    expect(guardado().canciones).toEqual(["c2"]);
    pulsar("Vaciar las canciones del servicio");
    await waitFor(() => expect(guardado().canciones).toEqual([]));
  });

  it("al crear un servicio, tocar canciones las anota sin abrirlas", () => {
    abrir();
    pulsar("Crear servicio");
    pulsar("Elegir: Santo");
    expect(guardado().borradorCanciones.elementos).toEqual([{ clase: "cancion", id: "c1", nombre: "Santo", miniatura: "" }]);
    expect(addDoc).not.toHaveBeenCalled();
  });

  it("tocar la tarjeta de un servicio pone sus canciones en la columna", async () => {
    const elementos = [{ clase: "cancion", id: "c2", nombre: "Digno", miniatura: "" }];
    abrir({ listas: [{ id: "s1", data: () => ({ tipo: "servicio", medio: "canciones", nombre: "Domingo", elementos }) }] });
    pulsar("Servicios");
    pulsar("Usar servicio: Domingo");
    await waitFor(() => expect(guardado().canciones).toEqual(["c2"]));
  });

  it("solo se eliminan las propias, preguntando una vez, y salen del servicio y las favoritas", async () => {
    const { app } = abrir({ repertorio: { canciones: ["c1", "c2"], favoritas: ["c1"] } });
    pulsar("Eliminar canciones");
    expect(screen.queryByRole("button", { name: "Elegir: Digno" })).toBeNull();
    pulsar("Elegir: Santo");
    pulsar("Eliminar");
    await waitFor(() => expect(deleteDoc).toHaveBeenCalledWith("canciones/c1"));
    await waitFor(() => expect(guardado()).toMatchObject({ canciones: ["c2"], favoritas: [] }));
    expect(app.confirmAction).toHaveBeenCalledTimes(1);
  });
});

describe("Escribir canciones en el centro", () => {
  const titulo = () => screen.getByPlaceholderText("Título de la canción");
  const letra = () => screen.getByPlaceholderText(/Pega aquí la letra completa/);

  it("«Agregar canción» abre el formulario sin salir de la sección, y «Guardar» la crea", async () => {
    abrir();
    pulsar("Agregar canción");
    expect(screen.getByTestId("ruta").textContent).not.toContain("ViewCancionEditar");
    fireEvent.change(titulo(), { target: { value: "Nueva" } });
    fireEvent.change(letra(), { target: { value: "uno\n\ndos" } });
    // La barra muestra cómo se verá cada lámina; los campos van sin recuadro
    expect(screen.getByRole("heading", { name: "Láminas" })).toBeTruthy();
    expect(titulo().className).not.toContain("border");
    expect(letra().className).not.toContain("border");
    expect(screen.getByText("El catálogo es común a todas las iglesias.")).toBeTruthy();
    const vista = screen.getByRole("list", { name: "Cómo quedará la canción" });
    expect(vista.querySelectorAll("[data-miniatura]")).toHaveLength(2);
    expect(vista.textContent).toContain("dos");
    expect(screen.queryByText(/entre estrofa y estrofa\./)).toBeNull();
    pulsar("Guardar");
    await waitFor(() => expect(addDoc.mock.calls[0][1]).toMatchObject({ titulo: "Nueva", diapositivas: ["uno", "dos"], creadoPor: "g1" }));
    await waitFor(() => expect(screen.queryByPlaceholderText("Título de la canción")).toBeNull());
  });

  it("«Editar canción» muestra solo las propias; al tocar una se corrige y se guarda", async () => {
    getDoc.mockResolvedValue({ exists: () => true, data: () => ({ titulo: "Santo", creadoPor: "g1", diapositivas: ["a", "b"] }) });
    abrir();
    pulsar("Editar canción");
    expect(screen.queryByRole("button", { name: "Editar Digno" })).toBeNull();
    expect(screen.queryByRole("button", { name: /favorita/ })).toBeNull();
    pulsar("Editar Santo");
    await waitFor(() => expect(titulo().value).toBe("Santo"));
    expect(letra().value).toBe("a\n\nb");
    fireEvent.change(titulo(), { target: { value: "Santo, santo" } });
    pulsar("Guardar");
    await waitFor(() => expect(setDoc).toHaveBeenCalledWith("canciones/c1", expect.objectContaining({ titulo: "Santo, santo" }), { merge: true }));
  });

  it("«Cancelar» pregunta solo si hay algo escrito", async () => {
    const { app } = abrir();
    pulsar("Agregar canción");
    pulsar("Cancelar");
    await waitFor(() => expect(screen.queryByPlaceholderText("Título de la canción")).toBeNull());
    expect(app.confirmAction).not.toHaveBeenCalled();
    pulsar("Agregar canción");
    fireEvent.change(titulo(), { target: { value: "A medias" } });
    pulsar("Cancelar");
    await waitFor(() => expect(screen.queryByPlaceholderText("Título de la canción")).toBeNull());
    expect(app.confirmAction).toHaveBeenCalledTimes(1);
    expect(addDoc).not.toHaveBeenCalled();
  });
});

describe("Proyectar una canción en el centro", () => {
  const LAMINAS = { c1: ["santo uno", "santo dos"], c2: ["digno uno"] };
  const llega = (id, titulo) => enviar(`canciones/${id}`, { exists: () => true, id, data: () => ({ titulo, diapositivas: LAMINAS[id] }) });
  const enviados = () => set.mock.calls.filter(([ruta]) => ruta === "displayMessage/g1").map(([, datos]) => datos.text);

  function proyectar() {
    montar(
      <AccionesGuiaContext.Provider value={document.body}>
        <Routes>
          <Route path="/ViewCancion/:id" element={<ControlCancionProyectar />} />
        </Routes>
      </AccionesGuiaContext.Provider>,
      { ruta: "/ViewCancion/c1", auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { isDesktop: true, estilos: ESTILOS_POR_DEFECTO, setVisibleTitulo: vi.fn(), setVisibleTexto: vi.fn(), setVisibleTicker: vi.fn() } }
    );
    llega("c1", "Santo");
    enviar("canciones", { docs: CATALOGO });
    enviar("iglesias/g1/repertorio/actual", { data: () => ({ canciones: ["c1", "c2"] }) });
  }

  it("lleva las opciones a la izquierda, las láminas en el centro y la lista con la abierta resaltada", () => {
    proyectar();
    expect(screen.getByRole("group", { name: "Qué quieres hacer" })).toBeTruthy();
    expect(screen.getByText("santo dos")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Abrir del servicio: Santo" }).getAttribute("aria-current")).toBe("true");
    expect(screen.queryByRole("button", { name: "Ver lista" })).toBeNull();
  });

  it("cambiar de canción desde la columna no proyecta nada hasta tocar una lámina", () => {
    proyectar();
    fireEvent.click(screen.getByText("santo dos"));
    expect(enviados()).toEqual(["santo dos"]);
    pulsar("Abrir del servicio: Digno");
    llega("c2", "Digno");
    expect(screen.queryByText("santo dos")).toBeNull();
    expect(screen.queryByText(/en pantalla/)).toBeNull();
    expect(enviados()).toEqual(["santo dos"]);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(enviados()).toEqual(["santo dos", "digno uno"]);
  });

  it("«Volver al cancionero» cierra la canción sin escribir nada en el templo", () => {
    montar(
      <AccionesGuiaContext.Provider value={document.body}>
        <Routes>
          <Route path="/ViewCancion/:id" element={<ControlCancionProyectar />} />
          <Route path="/ViewCanciones" element={<p>galería</p>} />
        </Routes>
      </AccionesGuiaContext.Provider>,
      { ruta: "/ViewCancion/c1", auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { isDesktop: true, estilos: ESTILOS_POR_DEFECTO, setVisibleTitulo: vi.fn(), setVisibleTexto: vi.fn(), setVisibleTicker: vi.fn() } }
    );
    llega("c1", "Santo");
    set.mockClear();
    pulsar("Volver al cancionero");
    expect(screen.getByText("galería")).toBeTruthy();
    expect(set).not.toHaveBeenCalled();
  });

  it("abajo lleva «Empezar», «Siguiente» y «Anterior», y sirve un control de presentaciones", () => {
    proyectar();
    const boton = (nombre) => screen.getByRole("button", { name: nombre });
    expect(screen.getByText(/sirve un control de presentaciones/)).toBeTruthy();
    expect(boton("Anterior").disabled).toBe(true);
    pulsar("Empezar");
    expect(boton("Anterior").disabled).toBe(true);
    pulsar("Siguiente");
    expect(boton("Siguiente").disabled).toBe(true);
    pulsar("Anterior");
    fireEvent.keyDown(window, { key: "PageDown" });
    fireEvent.keyDown(window, { key: "PageUp" });
    fireEvent.keyDown(window, { key: " " });
    expect(enviados()).toEqual(["santo uno", "santo dos", "santo uno", "santo dos", "santo uno", "santo dos"]);
  });

  it("con otra opción abierta, las flechas no proyectan", () => {
    proyectar();
    pulsar("Crear servicio");
    expect(screen.queryByText("santo dos")).toBeNull();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(enviados()).toEqual([]);
  });
});

describe("Las ya proyectadas se oscurecen en la lista", () => {
  const fila = (titulo) => screen.getByRole("button", { name: `Abrir del servicio: ${titulo}` }).closest("li");

  it("se ven apagadas", () => {
    abrir({ repertorio: { canciones: ["c1", "c2"], proyectadas: ["c1"] } });
    expect(fila("Santo").className).toContain("opacity-50");
    expect(fila("Digno").className).not.toContain("opacity-50");
  });

  it("quitar una olvida su marca y poner un servicio las reinicia", async () => {
    const elementos = [{ clase: "cancion", id: "c1", nombre: "Santo", miniatura: "" }];
    abrir({
      repertorio: { canciones: ["c1", "c2"], proyectadas: ["c1", "c2"] },
      listas: [{ id: "s1", data: () => ({ tipo: "servicio", medio: "canciones", nombre: "Domingo", elementos }) }],
    });
    pulsar("Quitar del servicio: Santo");
    expect(guardado()).toMatchObject({ canciones: ["c2"], proyectadas: ["c2"] });
    pulsar("Servicios");
    pulsar("Usar servicio: Domingo");
    await waitFor(() => expect(guardado()).toMatchObject({ canciones: ["c1"], proyectadas: [] }));
  });

  it("se anota al enviar la primera lámina, no al abrirla", () => {
    montar(
      <AccionesGuiaContext.Provider value={document.body}>
        <Routes>
          <Route path="/ViewCancion/:id" element={<ControlCancionProyectar />} />
        </Routes>
      </AccionesGuiaContext.Provider>,
      { ruta: "/ViewCancion/c1", auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { isDesktop: true, estilos: ESTILOS_POR_DEFECTO, setVisibleTitulo: vi.fn(), setVisibleTexto: vi.fn(), setVisibleTicker: vi.fn() } }
    );
    enviar("canciones/c1", { exists: () => true, data: () => ({ titulo: "Santo", diapositivas: ["uno", "dos"] }) });
    const anotadas = () => setDoc.mock.calls.filter(([, datos]) => datos.proyectadas);
    expect(anotadas()).toHaveLength(0);
    fireEvent.click(screen.getByText("uno"));
    fireEvent.click(screen.getByText("dos"));
    expect(anotadas()).toHaveLength(1);
    expect(anotadas()[0][1].proyectadas).toEqual({ sumar: ["c1"] });
  });
});

describe("El fondo de cada canción del servicio", () => {
  const FOTO = { clase: "imagen", url: "https://fotos/cruz.jpg", miniatura: "https://fotos/cruz.jpg" };
  const VIDEO = { clase: "video", url: "https://videos/mar.mp4", miniatura: "https://videos/mar.jpg" };
  const santo = { clase: "cancion", id: "c1", nombre: "Santo", miniatura: "" };
  const prepararSanto = (elemento = santo) => {
    abrir({ repertorio: { borradorCanciones: { elementos: [elemento], editando: null } } });
    pulsar("Crear servicio");
    pulsar("Fondo de Santo");
    enviar("imagenes", { forEach: (cada) => cada({ id: "i1", data: () => ({ url: FOTO.url, name: "cruz" }) }) });
    enviar("iglesias/g1/fondos", { docs: [{ id: "v1", data: () => ({ url: VIDEO.url, miniatura: VIDEO.miniatura, name: "mar" }) }] });
  };

  it("se escoge una imagen o un video al preparar el servicio", () => {
    prepararSanto();
    pulsar("Poner de fondo: cruz");
    expect(guardado().borradorCanciones.elementos).toEqual([{ ...santo, fondo: FOTO }]);
    expect(screen.queryByRole("dialog")).toBeNull();
    pulsar("Fondo de Santo");
    enviar("iglesias/g1/fondos", { docs: [{ id: "v1", data: () => ({ url: VIDEO.url, miniatura: VIDEO.miniatura, name: "mar" }) }] });
    pulsar("Poner de fondo: mar");
    expect(guardado().borradorCanciones.elementos).toEqual([{ ...santo, fondo: VIDEO }]);
    // Escoger no toca el templo
    expect(set).not.toHaveBeenCalled();
  });

  it("«Sin fondo» lo quita", () => {
    prepararSanto({ ...santo, fondo: FOTO });
    pulsar("Sin fondo");
    expect(guardado().borradorCanciones.elementos).toEqual([santo]);
  });

  it("al poner el servicio van sus fondos, y quitar la canción se lleva el suyo", async () => {
    const elementos = [{ ...santo, fondo: FOTO }];
    abrir({ listas: [{ id: "s1", data: () => ({ tipo: "servicio", medio: "canciones", nombre: "Domingo", elementos }) }] });
    pulsar("Servicios");
    pulsar("Usar servicio: Domingo");
    await waitFor(() => expect(guardado().fondosCanciones).toEqual([{ id: "c1", ...FOTO }]));
    enviar("iglesias/g1/repertorio/actual", { data: () => ({ canciones: ["c1"], fondosCanciones: [{ id: "c1", ...FOTO }] }) });
    expect(screen.getByRole("img", { name: "Con fondo" }).getAttribute("src")).toBe(FOTO.miniatura);
    pulsar("Quitar del servicio: Santo");
    expect(guardado().fondosCanciones).toEqual([]);
  });

  function proyectar(fondosCanciones) {
    montar(
      <AccionesGuiaContext.Provider value={document.body}>
        <Routes>
          <Route path="/ViewCancion/:id" element={<ControlCancionProyectar />} />
        </Routes>
      </AccionesGuiaContext.Provider>,
      { ruta: "/ViewCancion/c1", auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { isDesktop: true, estilos: ESTILOS_POR_DEFECTO, setVisibleTitulo: vi.fn(), setVisibleTexto: vi.fn(), setVisibleTicker: vi.fn() } }
    );
    enviar("canciones/c1", { exists: () => true, data: () => ({ titulo: "Santo", diapositivas: ["uno", "dos"] }) });
    enviar("iglesias/g1/repertorio/actual", { data: () => ({ canciones: ["c1"], fondosCanciones }) });
    set.mockClear();
    update.mockClear();
  }
  const escrito = (ruta) => set.mock.calls.filter(([r]) => r === ruta).map(([, datos]) => datos);

  it("la imagen entra con la primera lámina, como fondo, y no se repite", async () => {
    proyectar([{ id: "c1", ...FOTO }]);
    expect(escrito("displayImage/g1")).toHaveLength(0);
    fireEvent.click(screen.getByText("uno"));
    await waitFor(() => expect(escrito("displayVisibleImagen/g1").map((d) => d.visibleImagen)).toEqual([true]));
    expect(escrito("displayImage/g1")).toEqual([expect.objectContaining({ image: FOTO.url, modo: "fondo" })]);
    fireEvent.click(screen.getByText("dos"));
    expect(escrito("displayImage/g1")).toHaveLength(1);
  });

  it("el video entra con la primera lámina y apaga la imagen", () => {
    proyectar([{ id: "c1", ...VIDEO }]);
    fireEvent.click(screen.getByText("uno"));
    expect(update).toHaveBeenCalledWith("displayVideo/g1", expect.objectContaining({ tipo: "fondo", url: VIDEO.url }));
    expect(escrito("displayVisibleVideo/g1").map((d) => d.visibleVideo)).toEqual([true]);
    expect(escrito("displayVisibleImagen/g1").map((d) => d.visibleImagen)).toEqual([false]);
  });

  it("sin fondo, se queda lo que esté en el templo", () => {
    proyectar([]);
    fireEvent.click(screen.getByText("uno"));
    expect(set.mock.calls.map(([ruta]) => ruta).filter((ruta) => /Imag|Video/.test(ruta))).toEqual([]);
  });
});

describe("El selector de la columna derecha", () => {
  const pestanas = () => [...screen.getByRole("group", { name: "Qué muestra la columna" }).querySelectorAll("button")];

  it("abre en Canciones y cambia a imágenes y videos", () => {
    abrir({ repertorio: { canciones: ["c1"] } });
    expect(pestanas().map((b) => b.textContent)).toEqual(["Canciones", "Imágenes", "Videos"]);
    expect(pestanas()[0].getAttribute("aria-pressed")).toBe("true");
    pulsar("Videos");
    expect(screen.getByText("No hay videos en el servicio.")).toBeTruthy();
    pulsar("Imágenes");
    expect(screen.getByText("No hay imágenes en el servicio.")).toBeTruthy();
  });

  it("sin canciones en el servicio lo dice", () => {
    abrir();
    expect(screen.getByText("No hay canciones en el servicio.")).toBeTruthy();
  });
});
