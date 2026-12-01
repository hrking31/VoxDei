// Los mensajes que se repiten en el culto (forma: TextoProyectable/plantillas.js):
// lo que toda la iglesia debe mirar en ese momento. Los avisos que le importan a
// una sola persona van en el Ticker, para no tapar el versículo ni la letra.
const p = (id, icono, nombre, texto, campos = {}) => ({ id, icono, nombre, texto, campos });

export const CATEGORIAS = [
  {
    id: "culto",
    color: "violeta",
    nombre: "Culto",
    plantillas: [
      p("bienvenida", "👋", "Bienvenida", "Bienvenidos a {lugar}. Nos alegra tenerte aquí.", { lugar: "la casa del Señor" }),
      p("visitantes", "🤝", "Visitantes", "Damos la bienvenida a quienes nos visitan hoy. ¡Esta es su casa!"),
      p("comenzamos", "⏳", "Ya comenzamos", "En unos minutos comenzamos. Prepara tu corazón."),
      p("celular", "📵", "Silenciar celular", "Por favor, silencia tu celular."),
      p("reverencia", "🤫", "Reverencia", "Guardemos silencio y reverencia."),
      p("depie", "🙌", "Ponerse de pie", "Pongámonos de pie para adorar al Señor."),
      p("clases", "🏫", "A sus clases", "Los niños pueden pasar a sus clases."),
      p("despedida", "🕊️", "Despedida", "Gracias por acompañarnos. ¡Dios te bendiga! Te esperamos {cuándo}.", { cuándo: "el próximo domingo" }),
    ],
  },
  {
    id: "ofrendas",
    color: "agua",
    nombre: "Ofrendas",
    plantillas: [
      p("ofrenda", "🤲", "Ofrenda", "Es tiempo de ofrendar. «{frase}»", { frase: "Dios ama al dador alegre" }),
      p("diezmos", "💛", "Diezmos", "Es tiempo de entregar nuestros diezmos y ofrendas."),
      p("especial", "🏗️", "Ofrenda especial", "Ofrenda especial para {proyecto}."),
    ],
  },
  {
    id: "oraciones",
    color: "azul",
    nombre: "Oraciones",
    plantillas: [
      p("oracion", "🙏", "Oración", "Oremos por {motivo}."),
      p("salud", "🩺", "Salud", "Oremos por la salud de {nombre}."),
      p("familia", "👪", "Familia", "Oremos por la familia {apellido}."),
      p("condolencias", "🕯️", "Condolencias", "Acompañamos en oración a la familia {apellido} en este momento de dolor."),
      p("altar", "🛐", "En el altar", "Si necesitas oración, acércate al altar al terminar."),
      p("llamado", "✝️", "Llamado", "¿Quieres entregar tu vida a Jesús? Hoy es el día. Pasa al frente."),
    ],
  },
  {
    id: "celebraciones",
    color: "rosa",
    nombre: "Celebraciones",
    plantillas: [
      p("cumple", "🎉", "Cumpleaños", "¡Feliz cumpleaños, {nombre}! Dios te bendiga."),
      p("aniversario", "💞", "Aniversario", "¡Feliz aniversario, {nombres}! Dios bendiga su hogar."),
      p("bautismo", "💧", "Bautismo", "Hoy celebramos el bautismo de {nombre}. ¡Gloria a Dios!"),
      p("presentacion", "👶", "Presentación", "Hoy presentamos ante Dios a {nombre}."),
      p("boda", "💍", "Boda", "Felicitamos a {nombres} por su matrimonio."),
      p("cena", "🍞", "Santa Cena", "Preparemos el corazón para la Santa Cena."),
    ],
  },
  {
    id: "fechas",
    color: "naranja",
    nombre: "Fechas",
    plantillas: [
      p("madre", "💐", "Día de la madre", "¡Feliz día, mamá! Dios te bendiga."),
      p("padre", "👔", "Día del padre", "¡Feliz día, papá! Dios te bendiga."),
      p("infancia", "🎈", "Día del niño", "¡Feliz día a nuestros niños! Jesús los ama."),
      p("semanasanta", "🌅", "Semana Santa", "Cristo murió y resucitó. ¡Él vive!"),
      p("navidad", "🎄", "Navidad", "¡Feliz Navidad! Hoy celebramos que nació el Salvador."),
      p("anionuevo", "🎆", "Año nuevo", "¡Feliz año nuevo! Que Dios guíe tus pasos."),
    ],
  },
];
