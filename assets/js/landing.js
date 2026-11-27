/* Landing de venta Lifetime: formulario antes del video, video sin adelantar, oferta al terminar
   y seguimiento de TODO en la planilla: desde la primera visita (antes de registrarse) hasta cada botón. */
(function () {
  const $ = id => document.getElementById(id);
  const CLAVE = "lifetime:datos";          // la persona registrada
  const CLAVE_VISITA = "lifetime:visitante"; // el navegador, desde la primera visita
  const PRUEBA = new URLSearchParams(location.search).get("prueba"); // ?prueba no guarda nada; ?prueba=oferta abre la oferta
  const INICIO = Date.now();

  const PAISES = [
    ["AR", "Argentina", "+54"], ["UY", "Uruguay", "+598"], ["CL", "Chile", "+56"], ["PY", "Paraguay", "+595"],
    ["BO", "Bolivia", "+591"], ["PE", "Perú", "+51"], ["EC", "Ecuador", "+593"], ["CO", "Colombia", "+57"],
    ["VE", "Venezuela", "+58"], ["PA", "Panamá", "+507"], ["CR", "Costa Rica", "+506"], ["NI", "Nicaragua", "+505"],
    ["HN", "Honduras", "+504"], ["SV", "El Salvador", "+503"], ["GT", "Guatemala", "+502"], ["MX", "México", "+52"],
    ["DO", "Rep. Dominicana", "+1"], ["PR", "Puerto Rico", "+1"], ["CU", "Cuba", "+53"], ["US", "Estados Unidos", "+1"],
    ["ES", "España", "+34"], ["IT", "Italia", "+39"], ["BR", "Brasil", "+55"], ["XX", "Otro país", "+"]
  ];
  const ZONAS = {
    "America/Montevideo": "UY", "America/Santiago": "CL", "America/Asuncion": "PY", "America/La_Paz": "BO",
    "America/Lima": "PE", "America/Guayaquil": "EC", "America/Bogota": "CO", "America/Caracas": "VE",
    "America/Panama": "PA", "America/Costa_Rica": "CR", "America/Managua": "NI", "America/Tegucigalpa": "HN",
    "America/El_Salvador": "SV", "America/Guatemala": "GT", "America/Santo_Domingo": "DO", "America/Puerto_Rico": "PR",
    "America/Havana": "CU", "Europe/Madrid": "ES", "Atlantic/Canary": "ES", "Europe/Rome": "IT", "America/Sao_Paulo": "BR"
  };
  function zonaHoraria() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } }
  function paisPorZona() {
    const z = zonaHoraria();
    if (z.startsWith("America/Argentina") || z === "America/Buenos_Aires") return "AR";
    if (ZONAS[z]) return ZONAS[z];
    if (/^America\/(Mexico_City|Cancun|Merida|Monterrey|Chihuahua|Hermosillo|Mazatlan|Tijuana|Bahia_Banderas)$/.test(z)) return "MX";
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit)$/.test(z)) return "US";
    return "";
  }

  /* ---------- Quién es ---------- */
  function leer(clave) { try { return JSON.parse(localStorage.getItem(clave)) || null; } catch (e) { return null; } }
  function escribir(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ } }
  function nuevoId() {
    const azar = window.crypto && crypto.getRandomValues
      ? Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join("")
      : String(Math.random()).slice(2) + Date.now().toString(36);
    return azar.slice(0, 12);
  }
  let datos = leer(CLAVE);
  function guardar() { escribir(CLAVE, datos); }

  /* El mismo id desde la primera visita: así se ve qué hizo antes de registrarse. */
  let visitante = leer(CLAVE_VISITA);
  if (!visitante || !visitante.id) visitante = { id: (datos && datos.id) || nuevoId(), primera: Date.now(), visitas: 0 };
  visitante.visitas = (visitante.visitas || 0) + 1;

  const ua = navigator.userAgent || "";
  const dispositivo = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "celular" : "computadora";
  const navegador = /Instagram/i.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(ua) ? "Facebook"
    : /WhatsApp/i.test(ua) ? "WhatsApp" : /TikTok|musical_ly|BytedanceWebview/i.test(ua) ? "TikTok" : "Navegador";

  function origenActual() {
    const p = new URLSearchParams(location.search);
    const o = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "src", "ref"].forEach(k => { if (p.get(k)) o[k] = p.get(k).slice(0, 100); });
    if (p.get("fbclid")) o.fbclid = "sí";
    if (p.get("gclid")) o.gclid = "sí";
    if (document.referrer && !document.referrer.startsWith(location.origin)) o.referrer = document.referrer.slice(0, 120);
    return o;
  }
  const ORIGEN = origenActual();
  if (!visitante.origen && Object.keys(ORIGEN).length) visitante.origen = ORIGEN; // de dónde vino la primera vez
  escribir(CLAVE_VISITA, visitante);

  /* ---------- Envío a la planilla ---------- */
  function enviar(cuerpo, alSalir) {
    if (!CONFIG.registroUrl || PRUEBA) { console.info("[planilla]", cuerpo); return; }
    const texto = JSON.stringify(cuerpo);
    if (alSalir && navigator.sendBeacon) {
      navigator.sendBeacon(CONFIG.registroUrl, new Blob([texto], { type: "text/plain;charset=utf-8" }));
      return;
    }
    fetch(CONFIG.registroUrl, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: texto })
      .catch(() => { /* sin conexión: no frena la página */ });
  }
  function idActual() { return (datos && datos.id) || visitante.id; }
  function evento(nombre, extra = {}, alSalir = false) {
    enviar({
      tipo: "evento", id: idActual(), evento: nombre, segundo: Math.round(maxVisto), porcentaje: porcentaje(), region,
      registrado: Boolean(datos && datos.id), ...extra
    }, alSalir);
    pixel(nombre, extra);
  }

  /* ---------- Píxel de Meta (se activa poniendo el número en CONFIG.metaPixel) ---------- */
  const PIXEL = {
    registro: ["track", "Lead"], vio_oferta: ["track", "ViewContent"], clic_pago: ["track", "InitiateCheckout"],
    clic_whatsapp: ["track", "Contact"], vio_completo: ["trackCustom", "VioElVideo"], empezo_video: ["trackCustom", "EmpezoElVideo"]
  };
  function cargarPixel() {
    if (!CONFIG.metaPixel || PRUEBA) return;
    /* Código estándar de Meta */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", CONFIG.metaPixel);
    window.fbq("track", "PageView");
  }
  function pixel(nombre, extra) {
    if (!window.fbq || !PIXEL[nombre]) return;
    const [modo, evMeta] = PIXEL[nombre];
    const valor = { content_name: "Lifetime", content_category: "membresia" };
    if (nombre === "clic_pago" && extra && extra.plan) valor.content_ids = [extra.plan];
    window.fbq(modo, evMeta, valor, { eventID: idActual() + "-" + nombre });
  }

  /* ---------- Textos de arriba ---------- */
  $("titulo").innerHTML = CONFIG.titulo;
  $("bajada").textContent = CONFIG.bajada;
  $("puerta-fondo").src = CONFIG.portada;

  /* ---------- Región y precio ---------- */
  const regiones = CONFIG.regiones;
  const completa = r => Boolean(regiones[r] && regiones[r].precio && regiones[r].planes && regiones[r].planes.length);
  const regionDe = p => ({ AR: "AR", VE: "VE", ES: "EUR" })[p] || "USD";
  let regionPropia = "USD";
  let region = "USD";

  function fijarPais(pais) {
    const r = regionDe(pais);
    regionPropia = completa(r) ? r : "USD";
    region = regionPropia;
    pintarPrecio();
  }

  function pintarPrecio() {
    const r = regiones[region];
    $("lista").textContent = r.lista || "";
    $("lista").parentElement.hidden = !r.lista;
    $("precio-valor").textContent = r.precio;
    $("descuento").textContent = r.descuento || "";
    $("descuento").hidden = !r.descuento;
    $("precio-detalle").textContent = r.detalle || "";
    $("precio-detalle").hidden = !r.detalle;
    $("nota").textContent = r.nota || "";
    $("barra-fija-precio").textContent = r.barra || r.precio;
    $("precio-destacado").textContent = r.destacado || "";
    $("precio-destacado").hidden = !r.destacado;
    $("precio-detalle").classList.toggle("fuerte", Boolean(r.destacado));
    const ahorro = Object.assign({}, regiones.USD.ahorro, r.ahorro);
    $("ahorro-valor").textContent = ahorro.valor || "";
    $("ahorro-pie").textContent = ahorro.pie || "";

    const planes = $("planes");
    planes.innerHTML = "";
    r.planes.forEach((plan, i) => {
      const a = document.createElement("a");
      a.className = "boton boton-grande" + (i ? " borde" : "");
      a.href = plan.pago;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = plan.boton;
      a.addEventListener("click", () => {
        const esWsp = /wa\.link|wa\.me|whatsapp/.test(plan.pago);
        evento(esWsp ? "clic_whatsapp" : "clic_pago", { plan: plan.boton, lugar: "oferta" }, true);
      });
      planes.appendChild(a);
    });

    $("otro-pais").hidden = regionPropia === "USD" || regiones[regionPropia].sinDolares || regiones[regionPropia].precio === regiones.USD.precio && regionPropia === "EUR";
    $("otro-pais").textContent = region === "USD" ? `Volver a mi precio (${regiones[regionPropia].precio})` : "¿Pagas desde otro país? Ver el precio en dólares";

    /* Dudas: el mismo WhatsApp para todos. Los de pago (cuotas, bolívares) van en los botones de cada país. */
    $("wsp").href = CONFIG.whatsapp.general;
    $("wsp-cierre").href = CONFIG.whatsapp.general;
  }
  $("otro-pais").addEventListener("click", () => {
    region = region === "USD" ? regionPropia : "USD";
    pintarPrecio();
    evento("cambio_de_precio", { a: region });
  });
  [["wsp", "flotante"], ["wsp-cierre", "cierre"]].forEach(([id, lugar]) =>
    $(id).addEventListener("click", () => evento("clic_whatsapp", { lugar }, true)));
  /* Botones que llevan al precio */
  [["ver-oferta", "botón ver la oferta"], ["barra-fija-boton", "barra fija"], ["cierre-boton", "cierre"]].forEach(([id, lugar]) => {
    const b = $(id);
    if (b) b.addEventListener("click", () => evento("clic_quiero_lifetime", { lugar }));
  });

  /* ---------- Cupos: arrancan el lunes (hora Argentina) y bajan durante la semana ---------- */
  function pintarCupos() {
    const { total, minimo } = CONFIG.cupos;
    const ar = new Date(Date.now() - 3 * 3600e3);
    const horas = ((ar.getUTCDay() + 6) % 7) * 24 + ar.getUTCHours();
    const quedan = Math.max(minimo, Math.round(total - (total - minimo) * horas / 168));
    $("cupos-quedan").textContent = quedan;
    $("cupos-total").textContent = total;
    $("cupos-barra").style.width = `${Math.round(quedan / total * 100)}%`;
  }

  /* ---------- Catálogo ---------- */
  function pintarCatalogo() {
    const caja = $("categorias");
    const lista = $("cursos");
    CONFIG.catalogo.forEach(cat => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "categoria";
      b.setAttribute("aria-expanded", "false");
      b.innerHTML = `<span class="num">${cat.cursos.length}</span><b></b><small></small>`;
      b.querySelector("b").textContent = cat.nombre;
      b.querySelector("small").textContent = cat.detalle;
      b.addEventListener("click", () => {
        const abierta = b.getAttribute("aria-expanded") === "true";
        caja.querySelectorAll(".categoria").forEach(x => x.setAttribute("aria-expanded", "false"));
        if (abierta) { lista.hidden = true; return; }
        b.setAttribute("aria-expanded", "true");
        lista.innerHTML = "<ul></ul>";
        cat.cursos.forEach(c => { const li = document.createElement("li"); li.textContent = c; lista.firstChild.appendChild(li); });
        lista.hidden = false;
        if (window.innerWidth < 820) lista.scrollIntoView({ behavior: "smooth", block: "nearest" });
        evento("abrio_categoria", { categoria: cat.nombre });
      });
      caja.appendChild(b);
    });
  }

  /* Preguntas frecuentes: cuál abre cada uno */
  document.querySelectorAll(".faq details").forEach(d => d.addEventListener("toggle", () => {
    if (d.open) evento("abrio_pregunta", { pregunta: d.querySelector("summary").textContent.trim() });
  }));

  /* ---------- Mostrar la oferta ---------- */
  function abrirOferta(porVideo) {
    const yaEstaba = !$("oferta").hidden;
    $("oferta").hidden = false;
    $("ver-oferta").hidden = false;
    $("barra-fija").hidden = false;
    document.body.classList.add("con-barra");
    if (yaEstaba) return;
    if (datos && !datos.oferta) { datos.oferta = true; guardar(); evento("vio_oferta", { como: porVideo ? "al terminar el video" : "al volver" }); }
    if (porVideo) setTimeout(() => $("precio").scrollIntoView({ behavior: "smooth" }), 400);
    observar();
  }

  /* Hasta dónde baja: cada sección se avisa una sola vez */
  let observado = false;
  function observar() {
    if (observado || !("IntersectionObserver" in window)) return;
    observado = true;
    const nombres = { precio: "bajo_a_la_oferta", catalogo: "bajo_al_catalogo", testimonios: "vio_testimonios", garantia: "vio_garantia", preguntas: "vio_preguntas", cierre: "llego_al_final" };
    const vistos = new Set();
    const io = new IntersectionObserver(entradas => entradas.forEach(e => {
      if (!e.isIntersecting || vistos.has(e.target.id)) return;
      vistos.add(e.target.id);
      evento(nombres[e.target.id]);
    }), { threshold: 0.35 });
    Object.keys(nombres).forEach(id => { if ($(id)) io.observe($(id)); });
  }

  /* Cuánto bajó en la página (máximo, en %) */
  let scrollMax = 0;
  window.addEventListener("scroll", () => {
    const alto = document.documentElement.scrollHeight - innerHeight;
    if (alto > 0) scrollMax = Math.max(scrollMax, Math.min(100, Math.round(scrollY / alto * 100)));
  }, { passive: true });

  /* ---------- Video de YouTube sin adelantar ---------- */
  let reproductor = null;
  let listo = false;
  let duracion = 0;
  let maxVisto = 0;
  let hitos = new Set();
  let ultimoGuardado = 0;
  let quierePlay = false;
  let pausadoPorPersona = false;

  function porcentaje() { return duracion ? Math.min(100, Math.round(maxVisto / duracion * 100)) : 0; }

  function cargarYoutube() {
    window.onYouTubeIframeAPIReady = () => {
      reproductor = new YT.Player("reproductor", {
        videoId: CONFIG.video.youtube,
        playerVars: { controls: 0, disablekb: 1, rel: 0, modestbranding: 1, playsinline: 1, fs: 0, iv_load_policy: 3, cc_load_policy: 0 },
        events: {
          onReady: () => {
            listo = true;
            duracion = reproductor.getDuration() || 0;
            if (quierePlay) reproducir();
          },
          onStateChange: e => {
            const jugando = e.data === YT.PlayerState.PLAYING;
            $("icono-play").hidden = jugando || e.data === YT.PlayerState.BUFFERING || e.data === -1;
            if (jugando && !duracion) duracion = reproductor.getDuration() || 0;
            if (jugando && pausadoPorPersona) { pausadoPorPersona = false; evento("reanudo"); }
            if (e.data === YT.PlayerState.ENDED) terminar();
          },
          onError: e => { evento("error_video", { detalle: "YouTube: error " + e.data }); $("aviso-video").hidden = false; }
        }
      });
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  }

  function reproducir() {
    quierePlay = true;
    $("capa-video").hidden = false;
    $("progreso").hidden = false;
    if (!listo) {
      /* Si YouTube no carga (pasa en algunos navegadores de Instagram/Facebook), avisa y lo registra */
      setTimeout(() => {
        if (listo) return;
        $("aviso-video").hidden = false;
        evento("error_video", { detalle: "YouTube no cargó en 20 s" });
      }, 20000);
      return;
    }
    $("aviso-video").hidden = true;
    const desde = datos && datos.segundo && datos.segundo < duracion - 5 ? datos.segundo : 0;
    if (desde) reproductor.seekTo(desde, true);
    reproductor.unMute();
    reproductor.playVideo();
    if (!datos.empezo) { datos.empezo = true; guardar(); setTimeout(() => evento("empezo_video"), 3000); } // después del registro
    // Si el navegador no deja arrancar con sonido, arranca mudo y pide un toque.
    setTimeout(() => {
      if (reproductor.getPlayerState() !== YT.PlayerState.PLAYING) { reproductor.mute(); reproductor.playVideo(); }
      if (reproductor.isMuted()) { $("sonido").hidden = false; evento("arranco_sin_sonido"); }
    }, 1500);
  }

  $("sonido").addEventListener("click", () => {
    reproductor.unMute(); reproductor.setVolume(100); reproductor.playVideo(); $("sonido").hidden = true;
    evento("activo_sonido");
  });
  $("capa-video").addEventListener("click", () => {
    if (!listo) return;
    if (reproductor.isMuted()) { reproductor.unMute(); $("sonido").hidden = true; evento("activo_sonido"); return; }
    if (reproductor.getPlayerState() === YT.PlayerState.PLAYING) { reproductor.pauseVideo(); pausadoPorPersona = true; evento("pauso"); }
    else reproductor.playVideo();
  });
  $("aviso-video-boton").addEventListener("click", () => { evento("recargo_por_video"); location.reload(); });

  function terminar() {
    maxVisto = duracion || maxVisto;
    if (!datos.completo) { datos.completo = true; guardar(); evento("vio_completo"); }
    abrirOferta(true);
  }

  const HITOS = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  setInterval(() => {
    if (!listo || !reproductor.getCurrentTime) return;
    const t = reproductor.getCurrentTime() || 0;
    if (!duracion) duracion = reproductor.getDuration() || 0;
    if (t > maxVisto) maxVisto = t;
    if (duracion) $("progreso-barra").style.width = `${Math.min(100, t / duracion * 100)}%`;
    if (!datos) return;

    const p = porcentaje();
    HITOS.forEach(h => {
      if (p >= h && !hitos.has(h)) { hitos.add(h); if (!(datos.hitos || []).includes(h)) evento("progreso", { hito: h }); }
    });
    datos.hitos = Array.from(new Set([...(datos.hitos || []), ...hitos]));

    if (CONFIG.video.ofertaSegundo && t >= CONFIG.video.ofertaSegundo) abrirOferta(false);
    if (Date.now() - ultimoGuardado > 4000) { datos.segundo = Math.floor(t); datos.max = Math.max(datos.max || 0, Math.floor(maxVisto)); ultimoGuardado = Date.now(); guardar(); }
  }, 1000);

  // Al salir o cambiar de app: cuánto vio, cuánto tiempo estuvo y hasta dónde bajó.
  let ultimaSalida = { visto: -1, tiempo: 0 };
  function alSalir() {
    const tiempo = Math.round((Date.now() - INICIO) / 1000);
    if (Math.round(maxVisto) === ultimaSalida.visto && tiempo - ultimaSalida.tiempo < 10) return;
    ultimaSalida = { visto: Math.round(maxVisto), tiempo };
    evento("salio", { segundosEnPagina: tiempo, scrollMax }, true);
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") alSalir(); });
  window.addEventListener("pagehide", alSalir);

  /* ---------- Formulario ---------- */
  const select = $("pais");
  PAISES.forEach(([cod, nombre, tel]) => {
    const o = document.createElement("option");
    o.value = cod;
    o.textContent = tel === "+" ? nombre : `${nombre} (${tel})`;
    select.appendChild(o);
  });
  function pintarCodigo() {
    const tel = (PAISES.find(p => p[0] === select.value) || [])[2] || "+";
    $("tel-codigo").textContent = tel;
    $("telefono").placeholder = tel === "+" ? "Código de país y número" : "Número de celular";
  }
  select.value = paisPorZona() || "AR";
  pintarCodigo();
  select.addEventListener("change", () => { pintarCodigo(); fijarPais(select.value); evento("cambio_pais_formulario", { pais: select.value }); });

  let empezoFormulario = false;
  ["nombre", "pais", "telefono"].forEach(id => $(id).addEventListener("focus", () => {
    if (empezoFormulario) return;
    empezoFormulario = true;
    evento("empezo_formulario", { campo: id });
  }));

  $("puerta").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    const nombre = f.nombre.value.trim();
    const telefono = f.telefono.value.replace(/[^\d]/g, "");
    const error = $("error");
    if (nombre.length < 2) { error.textContent = "Escribe tu nombre."; error.hidden = false; f.nombre.focus(); evento("error_formulario", { campo: "nombre" }); return; }
    if (telefono.length < 6) { error.textContent = "Escribe tu WhatsApp con código de área."; error.hidden = false; f.telefono.focus(); evento("error_formulario", { campo: "telefono" }); return; }
    error.hidden = true;
    if (f.web.value) return; // robot

    const pais = select.value;
    const codigo = (PAISES.find(p => p[0] === pais) || [])[2] || "";
    datos = {
      id: visitante.id, nombre, pais, codigo: codigo === "+" ? "" : codigo, telefono,
      origen: Object.keys(ORIGEN).length ? ORIGEN : (visitante.origen || {}), registro: Date.now()
    };
    guardar();
    fijarPais(pais);
    enviar({
      tipo: "registro", ...datos, region, zona: zonaHoraria(), dispositivo, navegador,
      primeraVisita: visitante.primera, visitas: visitante.visitas, origenPrimero: visitante.origen || {},
      segundosHastaRegistro: Math.round((Date.now() - INICIO) / 1000)
    });
    pixel("registro", {});
    $("puerta").hidden = true;
    reproducir();
  });

  /* ---------- Arranque ---------- */
  pintarCupos();
  pintarCatalogo();
  cargarYoutube();
  cargarPixel();

  if (datos && datos.id) {
    // Ya se registró antes: no vuelve a pedir datos.
    fijarPais(datos.pais);
    maxVisto = datos.max || 0;
    hitos = new Set(datos.hitos || []);
    $("puerta").hidden = true;
    $("continuar").hidden = false;
    $("continuar-titulo").textContent = `Hola de nuevo, ${datos.nombre.split(" ")[0]}`;
    $("continuar-boton").textContent = datos.completo ? "Ver el video de nuevo ▶" : "Seguir viendo ▶";
    $("continuar-boton").addEventListener("click", () => {
      if (datos.completo) datos.segundo = 0;
      $("continuar").hidden = true;
      evento("siguio_viendo");
      reproducir();
    });
    evento("volvio", { visitas: visitante.visitas, dispositivo, navegador, origen: ORIGEN });
    if (datos.oferta || datos.completo) abrirOferta(false);
  } else {
    fijarPais(select.value);
    evento("visita", { visitas: visitante.visitas, dispositivo, navegador, origen: ORIGEN, zona: zonaHoraria() });
  }
  // Prueba de precios por país: ?prueba=oferta&pais=AR (o VE, ES, MX...)
  const paisPrueba = new URLSearchParams(location.search).get("pais");
  if (PRUEBA && paisPrueba) fijarPais(paisPrueba.toUpperCase());
  if (PRUEBA === "oferta") abrirOferta(false);
})();
