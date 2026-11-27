/* Todo lo que se cambia está acá: textos de arriba, video, precios, links, cupos y catálogo.
   Lo marcado con PENDIENTE es provisorio hasta tener el precio definitivo. */
const CONFIG = {
  titulo: "Todo para tu carrera, <em>con una sola decisión.</em>",
  bajada: "Mira este video antes de comprar tu próximo curso: te muestro por qué un curso aislado nunca alcanza y cómo tenerlo todo, para siempre.",
  portada: "assets/img/lifetime-portada.webp",

  /* Video de venta en YouTube (oculto): "LIFETIME by Coach Estético", 11:18. */
  video: {
    youtube: "1lUDrd1hGZU",
    ofertaSegundo: 600        // 10:00, cuando dice "mira para abajo"; 0 = la oferta aparece al terminar el video
  },

  /* Cupos a este precio: arrancan cada lunes en "total" y bajan durante la semana hasta "minimo". */
  cupos: { total: 30, minimo: 4 },

  /* WhatsApp de Lifetime (+54 351 770-2324), cada uno con su mensaje ya escrito.
     general = dudas (botón flotante y cierre, para todos los países)
     AR = 6 cuotas por WhatsApp (sin uso: el botón de Argentina va directo a Mercado Pago) · VE = bolívares */
  whatsapp: {
    general: "https://wa.link/n2fzz1",
    AR: "https://wa.link/ffmm14",
    VE: "https://wa.link/hzxp8q"
  },

  /* Píxel de Meta: el número del píxel (no es una clave). Vacío = no se carga. */
  metaPixel: "",

  /* Precio según el país que elige en el formulario: Argentina = AR, Venezuela = VE, España = EUR, el resto = USD.
     Cada plan es un botón. Si una región queda sin precio o sin planes, ve la de dólares. */
  regiones: {
    USD: {
      lista: "USD 1.850", precio: "USD 1.228", descuento: "34% OFF",
      planes: [
        { boton: "Quiero Lifetime · USD 1.228", pago: "https://pay.hotmart.com/T104307778F?off=yji6v19j&checkoutMode=10" },
        { boton: "💬 Tengo una duda · WhatsApp", pago: "https://wa.link/n2fzz1" }
      ],
      nota: "Pago seguro por Hotmart. Puedes pagar con tarjeta en cuotas según tu país. El acceso te llega al correo.",
      /* Recuadro "Si compraras el catálogo curso por curso" (las regiones sin "ahorro" usan este) */
      ahorro: { valor: "USD 5.505", pie: "Con la oferta, cada formación te sale menos de USD 16. Y todo lo nuevo entra sin costo." }
    },
    EUR: {
      lista: "USD 1.850", precio: "USD 1.228", descuento: "34% OFF", detalle: "Hotmart te muestra el importe en euros de tu país",
      planes: [
        { boton: "Quiero Lifetime", pago: "https://pay.hotmart.com/T104307778F?off=yji6v19j&checkoutMode=10" },
        { boton: "💬 Tengo una duda · WhatsApp", pago: "https://wa.link/n2fzz1" }
      ],
      nota: "Pago seguro por Hotmart: ves el importe final en euros antes de pagar. El acceso te llega al correo."
    },
    AR: {
      /* Todo en pesos: sin dólares en ningún lado (sinDolares oculta "Ver el precio en dólares").
         Precio regular y catálogo = los valores en USD del video pasados al mismo cambio que el link (1.960.000 / 1.228). */
      destacado: "12 cuotas sin interés",
      lista: "$ 2.950.000", precio: "12 × $ 163.333", descuento: "34% OFF", detalle: "SIN INTERÉS · Total $ 1.960.000",
      barra: "12 × $ 163.333",
      planes: [
        { boton: "12 cuotas sin interés · Mercado Pago", pago: "https://mpago.li/19Eg95Z" },
        { boton: "💬 Tengo una duda · WhatsApp", pago: "https://wa.link/n2fzz1" }
      ],
      nota: "Pagas en pesos con Mercado Pago: 12 cuotas sin interés con tu tarjeta.",
      sinDolares: true,
      ahorro: { valor: "$ 8.786.000", pie: "Con la oferta, cada formación te sale menos de $ 25.000. Y todo lo nuevo entra sin costo." }
    },
    VE: {
      lista: "USD 1.850", precio: "USD 1.228", descuento: "34% OFF", detalle: "o en bolívares: te atendemos por WhatsApp",
      planes: [
        { boton: "Pagar en bolívares · WhatsApp", pago: "https://wa.link/hzxp8q" },
        { boton: "Pagar en dólares con tarjeta", pago: "https://pay.hotmart.com/T104307778F?off=yji6v19j&checkoutMode=10" }
      ],
      nota: "En bolívares te pasamos el monto y cómo pagar por WhatsApp."
    }
  },

  /* Catálogo (de accesolifetime.coachestetico.com). */
  catalogo: [
    { nombre: "Diplomados", detalle: "Programas internacionales de formación avanzada", cursos: [
      "Diplomado Internacional en Peeling Químico", "Diplomado Internacional en Aparatología",
      "Diplomado Internacional en Dermatocosmiatría", "Diplomado Dermatocosmiatría Internacional · Edición 2026",
      "Diplomado Internacional Crecimiento para Emprendedores Estéticos"] },
    { nombre: "Premium", detalle: "Formaciones intensivas y especializadas", cursos: [
      "Acné Expert Training", "Actualización de Anatomía del HIFU", "Envejecimiento Expert Training",
      "Formación en Cosmetología", "Actualización de Especialización en Cosmiatría", "Formación Profesional en Peeling Químico",
      "Master Training en Diagnóstico Estético Facial", "Melanosis Expert Training",
      "Actualización de Expert Training Microneedling PRO", "Consultor(a) Skin Care", "Formación Método Nutriskin"] },
    { nombre: "Esenciales", detalle: "Fundamentos y técnicas esenciales", cursos: [
      "Abordaje Inteligente Estrías", "Acné Activo con Dermapen", "Actualización en Despigmentación",
      "Actualización en Peeling Químico y Ácidos", "Electroestética Facial", "Hidrafacial", "Entrenamiento Lámpara Wood PRO",
      "Limpiezas Faciales", "Perfeccionamiento en Dermapen", "Plasma Pen", "Quimioexfoliación PRO", "Radiofrecuencias",
      "Tecnologías Corporales", "Tratamientos Domiciliares"] },
    { nombre: "Express", detalle: "Cursos rápidos y prácticos", cursos: [
      "Altafrecuencia", "Dermaplaning", "Fototerapia LED", "Hidrafacial en Acné Inflamatorio", "IPL - Luz Pulsada Intensa",
      "Microdermoabrasión", "Microneedling en Cuero Cabelludo", "Peeling Ultrasónico", "Ultrasonido 3 MHz"] },
    { nombre: "Masterclasses", detalle: "Sesiones magistrales especializadas", cursos: [
      "Inmersión en Secuelas Post Acné", "Manejo de la Pigmentación con Peeling Químico", "Rosácea y Acné",
      "Principios Activos con Dermapen", "Protocolos en Fototipos Altos", "Química Cosmética", "Rebrote Acneico",
      "Reestructuración en Pieles", "Diagnóstico 0 - Pre Peeling", "Técnicas de Aplicación del Peeling Químico + Ácido Glicólico"] },
    { nombre: "Clases Bonus", detalle: "Contenido exclusivo adicional", cursos: [
      "ABC Peeling Químico", "Complicaciones Acneicas", "Control Total de Acné Activo", "Esteticismo Facial",
      "Estrategia de Planificación en Casos de Acné", "Estrategia de Planificación en Casos de Manchas",
      "Estrategia Ortomolecular para Acné y Rosácea", "Hands On Ácidos y Peeling", "Inmersión en Biotipo Graso",
      "Lectura de Resultados Hormonales y Laboratorio", "Mapeo Facial para Acné y Melanosis", "Potenciales en Nasogenianos",
      "Soluciones para Cicatrices Post Acné", "Técnicas Despigmentantes", "Técnicas en Aparatologías", "Técnicas Lumínicas",
      "Técnicas en Peeling Químico", "Técnicas en Pieles Acneicas", "Técnicas en Rejuvenecimiento", "Domina Top 7 Ácidos"] }
  ],

  /* Planilla "Leads VSL Lifetime" (Apps Script en ventascoach5). Vacía = no guarda nada. */
  registroUrl: "https://script.google.com/macros/s/AKfycbw2YV3B5ylL2mjio0BV6__9CazHQChCDpN0Fzcnbt2N9u4Uo6w_Qg-kcXdHTltk9QiPHw/exec"
};
