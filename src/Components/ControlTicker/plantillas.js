// Los anuncios de siempre (forma: TextoProyectable/plantillas.js). La de
// «Qué · Cuándo · Dónde» es la general (ver anuncio.js): solo pide el «Qué».
const p = (id, icono, nombre, texto, campos = {}) => ({ id, icono, nombre, texto, campos });
// Un aviso para una persona: llega con «urgente» marcado.
const aviso = (...datos) => ({ ...p(...datos), urgente: true });

export const GENERAL = "general";

export const CATEGORIAS = [
  {
    id: GENERAL,
    color: "plata",
    nombre: "General",
    plantillas: [p(GENERAL, "📝", "Qué · Cuándo · Dónde", "{Qué} · {Cuándo} · {Dónde}")],
  },
  {
    id: "reuniones",
    color: "violeta",
    nombre: "Reuniones",
    plantillas: [
      p("culto", "⛪", "Culto", "Te esperamos en el culto este {día} a las {hora}", { día: "domingo" }),
      p("jovenes", "🔥", "Jóvenes", "Reunión de jóvenes · {día} {hora}"),
      p("mujeres", "🌷", "Mujeres", "Reunión de mujeres · {día} {hora}"),
      p("hombres", "🛡️", "Hombres", "Reunión de hombres · {día} {hora}"),
      p("escuela", "📚", "Escuela dominical", "Escuela dominical · domingo {hora}"),
      p("oracion", "🙏", "Oración", "Reunión de oración · {día} {hora}"),
      p("ayuno", "🕊️", "Ayuno", "Ayuno congregacional · {día} {hora}"),
      p("vigilia", "🌙", "Vigilia", "Vigilia de oración · {día} desde las {hora}"),
      p("estudio", "📖", "Estudio bíblico", "Estudio bíblico · {día} {hora}"),
      p("grupos", "🏠", "Grupos en casas", "Grupos en casas · {día} {hora} · Informes con {nombre}"),
    ],
  },
  {
    id: "actividades",
    color: "agua",
    nombre: "Actividades",
    plantillas: [
      p("retiro", "⛺", "Retiro", "Retiro espiritual · {fecha} · Inscripciones con {nombre}"),
      p("alimentos", "🛒", "Campaña de alimentos", "Campaña de alimentos · trae tu mercado el {día}"),
      p("venta", "🍲", "Venta pro-fondos", "Venta pro-fondos · {día} después del culto · Apoya {proyecto}"),
      p("ensayo", "🎵", "Ensayo", "Ensayo de {grupo} · {día} {hora}"),
      p("bautismos", "💧", "Bautismos", "Bautismos el {fecha} · Inscríbete con {nombre}"),
      p("aniversario", "🎉", "Aniversario", "Aniversario de la iglesia · {fecha} {hora} · ¡Te esperamos!"),
    ],
  },
  {
    id: "contacto",
    color: "azul",
    nombre: "Contacto",
    plantillas: [
      p("whatsapp", "📱", "WhatsApp", "Escríbenos por WhatsApp al {número}"),
      p("redes", "🌐", "Redes sociales", "Síguenos en {red}: {usuario}"),
      p("ofrendas", "💛", "Ofrendas en línea", "Ofrenda en línea por {medio} al {número}"),
      p("peticiones", "✉️", "Pedidos de oración", "Envíanos tu petición de oración al {número}"),
    ],
  },
  {
    id: "avisos",
    color: "naranja",
    nombre: "Avisos",
    plantillas: [
      aviso("vehiculo", "🚗", "Vehículo", "Vehículo de placa {placa}, favor acercarse a la entrada"),
      aviso("mover", "🚙", "Mover vehículo", "Favor mover el vehículo de placa {placa}"),
      aviso("luces", "💡", "Luces encendidas", "El vehículo de placa {placa} tiene las luces encendidas"),
      aviso("ninos", "🧒", "Niños", "Se solicita al acudiente de {nombre} en el salón infantil"),
      aviso("buscan", "📣", "Buscan a alguien", "{nombre}, te buscan en {lugar}", { lugar: "la entrada" }),
      aviso("objeto", "🔑", "Objeto encontrado", "Se encontró {objeto} · Puedes reclamarlo en {lugar}", { lugar: "la entrada" }),
      p("visitantes", "👋", "Visitantes", "¡Bienvenidos quienes nos visitan hoy! Esta es su casa"),
      p("celular", "📵", "Silenciar celular", "Por favor, silencia tu celular"),
      p("parqueadero", "🅿️", "Parqueadero", "Parqueadero disponible en {lugar}"),
      p("horario", "🕘", "Cambio de horario", "Cambio de horario: {actividad} será a las {hora}"),
    ],
  },
];
