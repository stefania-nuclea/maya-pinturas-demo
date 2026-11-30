/* =========================================================
   MAYA Pinturas · Página de Catálogo
   - Hero: 3 cubetas 3D (una por familia) agrupadas al centro que se separan
     hacia la derecha, flotando, mientras aparece el texto (ref. Aesop).
   - Grilla: filtros por familia (con contador) y por uso (provisorio),
     buscador, orden y vista rápida con "Cotizar por WhatsApp".
   - ?familia=vinilicas|secado-rapido|secado-normal llega ya filtrado.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var WHATSAPP = '523331606585'; // provisorio: teléfono de planta hasta confirmar el número de ventas
  var PRODUCTOS = window.MAYA_PRODUCTOS || [], FAMILIAS = window.MAYA_FAMILIAS || {}, USOS = window.MAYA_USOS || [];

  /* ---------- Toast y enlaces "próximamente" ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('visible');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('visible'); }, 3200);
  }
  $$('[data-pronto]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); toast('Esta sección llega en la siguiente fase del prototipo.'); });
  });

  /* ---------- Menú (en esta página siempre sólido) ---------- */
  var nav = $('#nav'), burger = $('#burger');
  burger.addEventListener('click', function () {
    var abierto = nav.classList.toggle('menu-abierto');
    burger.setAttribute('aria-expanded', abierto);
    burger.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });

  /* ---------- Scroll suave (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function irA(destino) {
    if (lenis) lenis.scrollTo(destino, { offset: -70 });
    else destino.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  $('#catVer').addEventListener('click', function (e) { e.preventDefault(); irA($('#productos')); });

  /* ---------- Footer: WhatsApp ---------- */
  $('#footerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var tel = ($('#footerTel').value || '').trim();
    if (tel.replace(/\D/g, '').length < 10) { toast('Escribe tu WhatsApp a 10 dígitos.'); return; }
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hola, quiero vender MAYA. Me interesa recibir precios de mayoreo. Mi WhatsApp es ' + tel + '.'), '_blank', 'noopener');
  });

  /* =========================================================
     GRILLA: filtros, buscador, orden
     ========================================================= */
  var grilla = $('#grilla'), vacio = $('#vacio'), vivo = $('#catVivo');
  var elFam = $('#filtroFamilia'), elUso = $('#filtroUso'), buscar = $('#buscar'), ordenBtn = $('#orden'), ordenTxt = $('#ordenTxt');
  var estado = { familia: 'todos', usos: [], q: '', orden: 'familia' };

  var param = new URLSearchParams(location.search).get('familia');
  if (param && FAMILIAS[param]) estado.familia = param;

  var normal = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  function nombreCompleto(p) {
    return p.familia === 'vinilicas' ? p.nombre : p.nombre + ' · ' + (p.familia === 'secado-rapido' ? 'Secado rápido' : 'Secado normal');
  }

  // Pestañas de familia con contador (como "SHOW ALL ⁷⁶" de la referencia)
  var pestanas = [{ id: 'todos', nombre: 'Todos' }].concat(Object.keys(FAMILIAS).map(function (k) {
    return { id: k, nombre: FAMILIAS[k].nombre.replace('Esmaltes ', '') };
  }));
  pestanas.forEach(function (f) {
    var n = f.id === 'todos' ? PRODUCTOS.length : PRODUCTOS.filter(function (p) { return p.familia === f.id; }).length;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cat__filtro'; b.setAttribute('role', 'tab'); b.dataset.familia = f.id;
    b.innerHTML = f.nombre + '<sup>' + n + '</sup>';
    b.addEventListener('click', function () { estado.familia = f.id; actualizarURL(); pintar(); });
    elFam.appendChild(b);
  });

  // Filtro de uso (provisorio), escrito con barra: /Interior /Exterior…
  USOS.forEach(function (u) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cat__uso'; b.textContent = '/' + u; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var i = estado.usos.indexOf(u);
      if (i === -1) estado.usos.push(u); else estado.usos.splice(i, 1);
      pintar();
    });
    elUso.appendChild(b);
  });

  buscar.addEventListener('input', function () { estado.q = buscar.value; pintar(); });
  ordenBtn.addEventListener('click', function () {
    estado.orden = estado.orden === 'familia' ? 'az' : 'familia';
    ordenTxt.textContent = estado.orden === 'familia' ? 'Por familia' : 'A–Z';
    pintar();
  });
  $('#limpiar').addEventListener('click', function () {
    estado = { familia: 'todos', usos: [], q: '', orden: estado.orden }; buscar.value = ''; actualizarURL(); pintar();
  });

  function actualizarURL() {
    var url = estado.familia === 'todos' ? location.pathname : location.pathname + '?familia=' + estado.familia;
    history.replaceState(null, '', url + location.hash);
  }

  function filtrados() {
    var q = normal(estado.q).trim();
    var lista = PRODUCTOS.filter(function (p) {
      if (estado.familia !== 'todos' && p.familia !== estado.familia) return false;
      if (estado.usos.length && !estado.usos.every(function (u) { return p.usos.indexOf(u) !== -1; })) return false;
      if (q) {
        var texto = normal([p.nombre, FAMILIAS[p.familia].nombre, FAMILIAS[p.familia].tag, p.sub, p.usos.join(' '), p.ben.join(' ')].join(' '));
        return q.split(/\s+/).every(function (t) { return texto.indexOf(t) !== -1; });
      }
      return true;
    });
    if (estado.orden === 'az') lista = lista.slice().sort(function (a, b) { return nombreCompleto(a).localeCompare(nombreCompleto(b), 'es'); });
    return lista;
  }

  function pintar() {
    $$('.cat__filtro', elFam).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.familia === estado.familia ? 'true' : 'false'); });
    $$('.cat__uso', elUso).forEach(function (b) { b.setAttribute('aria-pressed', estado.usos.indexOf(b.textContent.slice(1)) !== -1 ? 'true' : 'false'); });
    var lista = filtrados();
    grilla.innerHTML = lista.map(function (p, i) {
      return '<button class="cprod" type="button" data-id="' + p.id + '" style="animation-delay:' + Math.min(i, 8) * 40 + 'ms">' +
        '<span class="cprod__tag">' + FAMILIAS[p.familia].tag + '</span>' +
        '<span class="cprod__img"><img src="assets/img/cat/' + p.id + '-frontal.jpg" alt="Cubeta de 19 L de ' + nombreCompleto(p) + '" loading="lazy"></span>' +
        '<span class="cprod__pie"><span class="cprod__nombre">' + p.nombre + '</span>' +
        '<span class="cprod__dato"><span class="l19">19 L</span><span class="ver" aria-hidden="true">Ver detalle →</span></span></span>' +
        '</button>';
    }).join('');
    vacio.hidden = lista.length > 0;
    vivo.textContent = lista.length + (lista.length === 1 ? ' producto' : ' productos');
  }
  grilla.addEventListener('click', function (e) {
    var card = e.target.closest('.cprod');
    if (card) abrirVista(card.dataset.id, card);
  });
  pintar();

  // Si llega filtrado desde el Inicio, el botón del hero lo dice
  if (estado.familia !== 'todos') {
    $('#catVer').innerHTML = 'Ver ' + FAMILIAS[estado.familia].nombre.toLowerCase() + ' <span aria-hidden="true">↓</span>';
  }

  /* =========================================================
     VISTA RÁPIDA
     ========================================================= */
  var vista = $('#vista'), vImg = $('#vistaImg'), vMinis = $('#vistaMinis'), origen = null;
  var VISTAS = [['frontal', 'Frente'], ['izq', 'Lateral izquierdo'], ['der', 'Lateral derecho']];

  function abrirVista(id, desde) {
    var p = PRODUCTOS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    origen = desde || null;
    $('#vistaFamilia').textContent = FAMILIAS[p.familia].tag;
    $('#vistaNombre').textContent = nombreCompleto(p);
    $('#vistaSub').textContent = p.sub;
    $('#vistaBen').innerHTML = p.ben.map(function (b) { return '<li>' + b + '</li>'; }).join('');
    $('#vistaUsos').textContent = p.usos.join(', ') + ' (provisorio)';
    var msg = 'Hola, quiero cotizar ' + nombreCompleto(p) + ' (' + FAMILIAS[p.familia].nombre + ') en cubeta de 19 L.';
    $('#vistaCotizar').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
    vMinis.innerHTML = VISTAS.map(function (v, i) {
      return '<button type="button" data-v="' + v[0] + '" aria-pressed="' + (i === 0) + '" aria-label="' + v[1] + '">' +
        '<img src="assets/img/cat/' + p.id + '-' + v[0] + '.jpg" alt=""></button>';
    }).join('');
    vImg.src = 'assets/img/cat/' + p.id + '-frontal.jpg';
    vImg.alt = 'Cubeta de 19 L de ' + nombreCompleto(p) + ', frente';
    vMinis.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', vMinis).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      vImg.src = 'assets/img/cat/' + p.id + '-' + b.dataset.v + '.jpg';
      vImg.alt = 'Cubeta de 19 L de ' + nombreCompleto(p) + ', ' + b.getAttribute('aria-label').toLowerCase();
    };
    vista.hidden = false;
    document.body.classList.add('con-vista');
    if (lenis) lenis.stop();
    $('.vista__cerrar', vista).focus();
  }
  function cerrarVista() {
    if (vista.hidden) return;
    vista.hidden = true;
    document.body.classList.remove('con-vista');
    if (lenis) lenis.start();
    if (origen) origen.focus();
  }
  vista.addEventListener('click', function (e) { if (e.target.closest('[data-cerrar]')) cerrarVista(); });
  document.addEventListener('keydown', function (e) {
    if (vista.hidden) return;
    if (e.key === 'Escape') cerrarVista();
    if (e.key === 'Tab') { // foco dentro de la vista
      var f = $$('button, a[href]', vista).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* =========================================================
     HERO 3D: tres cubetas (MAYAVIN, BRILLANTE secado rápido, BARNIZ secado normal)
     Arrancan agrupadas al centro y se separan hacia la derecha flotando;
     el texto aparece a la izquierda. Después quedan flotando suavemente.
     ========================================================= */
  (function () {
    var hero = $('#catHero'), canvas = $('#catCanvas');
    var mostrarTexto = function () { hero.classList.add('entra'); };
    var ok = !!(window.THREE && window.MAYA_LABELS_CAT);
    if (ok) { try { var c = document.createElement('canvas'); ok = !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { ok = false; } }
    if (!ok) { hero.classList.add('sin-3d'); mostrarTexto(); return; }

    var T = window.THREE;
    var renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputEncoding = T.sRGBEncoding;
    var scene = new T.Scene();
    var camara = new T.PerspectiveCamera(28, 1, 0.1, 100);
    scene.add(new T.HemisphereLight(0xffffff, 0x8a8478, 0.95));
    var key = new T.DirectionalLight(0xffffff, 0.85); key.position.set(-4, 5, 6); scene.add(key);
    var rim = new T.DirectionalLight(0xffffff, 0.4); rim.position.set(5, 2, -4); scene.add(rim);

    var H = 2.3, R_TOP = 1.0, R_BOT = 0.88, Y0 = -H / 2;
    function radio(y) { return R_BOT + ((y - Y0) / H) * (R_TOP - R_BOT); }
    var plastico = new T.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.42, metalness: 0, side: T.DoubleSide });
    var metal = new T.MeshStandardMaterial({ color: 0xc9c9c9, roughness: 0.3, metalness: 0.55 });
    var FRENTE = 0.47;

    // Misma cubeta que la sección de Vinílicas del Inicio
    function crearCubeta(etiqueta, colorTapa) {
      var g = new T.Group();
      var tapaMat = new T.MeshStandardMaterial({ color: new T.Color(colorTapa).convertSRGBToLinear(), roughness: 0.4 });
      g.add(new T.Mesh(new T.CylinderGeometry(R_TOP, R_BOT, H, 96, 1, true), plastico));
      var fondo = new T.Mesh(new T.CircleGeometry(R_BOT, 64), plastico); fondo.rotation.x = Math.PI / 2; fondo.position.y = Y0; g.add(fondo);
      [[H / 2 - 0.02, 0.05], [0.9, 0.035], [0.72, 0.035]].forEach(function (a) {
        var t = new T.Mesh(new T.TorusGeometry(radio(a[0]) + 0.005, a[1], 12, 120), plastico); t.rotation.x = Math.PI / 2; t.position.y = a[0]; g.add(t);
      });
      var tapa = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 0.16, 96), tapaMat); tapa.position.y = H / 2 + 0.07; g.add(tapa);
      var borde = new T.Mesh(new T.TorusGeometry(1.05, 0.04, 10, 120), tapaMat); borde.rotation.x = Math.PI / 2; borde.position.y = H / 2; g.add(borde);
      var pts = [];
      for (var i = 0; i <= 40; i++) { var a = Math.PI * i / 40; pts.push(new T.Vector3(Math.cos(a) * 1.08, 0.84 + Math.sin(a) * 1.12, 0)); }
      g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, 0.022, 8), metal));
      var agarre = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.6, 24), tapaMat); agarre.rotation.z = Math.PI / 2; agarre.position.y = 0.84 + 1.12; g.add(agarre);
      [-1, 1].forEach(function (l) { var o = new T.Mesh(new T.BoxGeometry(0.06, 0.22, 0.16), plastico); o.position.set(l * 1.0, 0.84, 0); g.add(o); });
      var img = new Image(), tex = new T.Texture(img);
      tex.wrapS = T.RepeatWrapping; tex.offset.x = FRENTE; tex.encoding = T.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      img.onload = function () { tex.needsUpdate = true; };
      img.src = window.MAYA_LABELS_CAT[etiqueta];
      var etq = new T.Mesh(new T.CylinderGeometry(radio(0.55) + 0.006, radio(-1.0) + 0.006, 1.55, 160, 1, true), new T.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
      etq.position.y = (0.55 - 1.0) / 2; g.add(etq);
      return g;
    }

    // Orden y pose final de cada cubeta (x, y, z, giro, escala): composición tipo bodegón
    var DEF = [
      { etq: 'mayavin',      tapa: '#12643C', fin: [-1.55, -0.12, 0.35, -0.38, 0.96] },
      { etq: 'brillante-sr', tapa: '#962338', fin: [0.15, 0.28, -0.75, 0.12, 1.04] },
      { etq: 'barniz-sn',    tapa: '#3E2C17', fin: [1.75, -0.18, 0.15, 0.42, 0.9] }
    ];
    var conjunto = new T.Group(); scene.add(conjunto);
    var cubetas = DEF.map(function (d) { var c = crearCubeta(d.etq, d.tapa); conjunto.add(c); return c; });

    var movil = false, base = { x: 2.35, y: -0.05, s: 0.78 };
    function medir() {
      var w = hero.clientWidth, h = hero.clientHeight;
      renderer.setSize(w, h, false);
      camara.aspect = w / h;
      movil = w < 860;
      var mitad = Math.tan(T.MathUtils.degToRad(camara.fov / 2));
      var visH = movil ? 7.2 : 6.2;
      camara.position.set(0, 0.6, visH / (2 * mitad));
      camara.lookAt(0, 0.25, 0);
      camara.updateProjectionMatrix();
      // escritorio: a la derecha; mobile: arriba, centradas y más chicas
      base = movil ? { x: 0, y: 1.05, s: 0.52 } : { x: Math.min(2.1, 1.95 * camara.aspect / 1.6), y: -0.05, s: 0.74 };
    }
    medir();
    window.addEventListener('resize', medir);

    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var t0 = performance.now(), textoMostrado = false, visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }).observe(hero);

    function frame(ahora) {
      var t = (ahora - t0) / 1000;
      // 0–0.5 s: agrupadas al centro; 0.5–2.1 s: se separan hacia su lugar
      var p = reduce ? 1 : ease(clamp((t - 0.5) / 1.6, 0, 1));
      if (!textoMostrado && (reduce || t > 1.1)) { textoMostrado = true; mostrarTexto(); }
      var entrada = reduce ? 1 : ease(clamp(t / 0.7, 0, 1)); // subida inicial
      conjunto.position.set(base.x * p, base.y + (1 - entrada) * -0.6, 0);
      conjunto.scale.setScalar(base.s * (0.92 + 0.08 * p));
      cubetas.forEach(function (c, i) {
        var f = DEF[i].fin;
        var flota = reduce ? 0 : Math.sin(t * 0.9 + i * 1.7) * 0.06;
        c.position.set(f[0] * (0.45 + 0.55 * p), f[1] * p + flota, f[2]);
        c.rotation.y = f[3] * p + (reduce ? 0 : Math.sin(t * 0.35 + i) * 0.06);
        c.scale.setScalar(f[4]);
      });
      renderer.render(scene, camara);
    }
    var corriendo = false;
    function loop() {
      if (corriendo) return; corriendo = true;
      (function tick(ahora) {
        if (!visible) { corriendo = false; return; }
        frame(ahora || performance.now());
        if (reduce && textoMostrado) { corriendo = false; return; }
        requestAnimationFrame(tick);
      })(performance.now());
    }
    loop();
  })();
})();
