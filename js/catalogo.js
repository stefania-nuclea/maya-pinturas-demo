/* =========================================================
   MAYA Pinturas · Página de Catálogo
   - Hero: foto a sangre con titular letra por letra (igual que el Inicio).
   - Grilla: agrupada por familia (subtítulos), filtros por familia y por uso
     (provisorio), buscador, orden, quitar filtros y vista rápida.
   - Pedido: carrito para cotizar varios productos juntos por WhatsApp.
     Se guarda en este navegador (localStorage); la card en el pedido se pinta de Sol.
   - ?familia=vinilicas|secado-rapido|secado-normal llega ya filtrado.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var WHATSAPP = '523331606585'; // provisorio: teléfono de planta hasta confirmar el número de ventas
  var PRODUCTOS = window.MAYA_PRODUCTOS || [], FAMILIAS = window.MAYA_FAMILIAS || {}, USOS = window.MAYA_USOS || [];
  var DESC = { 'vinilicas': 'Base agua', 'secado-rapido': 'Base aceite · listos en horas', 'secado-normal': 'Base aceite · máxima resistencia' };
  var porId = {}; PRODUCTOS.forEach(function (p) { porId[p.id] = p; });

  /* ---------- Toast y enlaces "próximamente" ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; 
    clearTimeout(toastT); toastT = setTimeout(function () {  }, 3200);
  }
  $$('[data-pronto]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); toast('Esta sección llega en la siguiente fase del prototipo.'); });
  });

  /* ---------- Menú: transparente sobre el hero, sólido después ---------- */
  var nav = $('#nav'), burger = $('#burger'), hero = $('#catHero');
  function navEstado() { nav.classList.toggle('is-solida', window.scrollY > hero.offsetHeight - nav.offsetHeight - 10); }
  window.addEventListener('scroll', navEstado, { passive: true });
  navEstado();
  burger.addEventListener('click', function () {
    var abierto = nav.classList.toggle('menu-abierto');
    burger.setAttribute('aria-expanded', abierto);
    burger.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });

  /* ---------- Hero: titular letra por letra ---------- */
  $$('[data-split] .hero__linea').forEach(function (linea) {
    var txt = linea.textContent; linea.textContent = ''; linea.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < txt.length; i++) {
      var s = document.createElement('span'); s.className = 'letra'; s.textContent = txt[i];
      s.style.animationDelay = (0.25 + i * 0.045) + 's'; linea.appendChild(s);
    }
  });

  /* ---------- Scroll suave (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = window.mayaLenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function irA(destino) {
    if (lenis) lenis.scrollTo(destino, { offset: -70 });
    else destino.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- Footer: WhatsApp ---------- */
  $('#footerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var tel = ($('#footerTel').value || '').trim();
    if (tel.replace(/\D/g, '').length < 10) { var campo = $('#footerTel'); campo.setCustomValidity('Escribe tu WhatsApp a 10 dígitos.'); campo.reportValidity(); campo.addEventListener('input', function () { campo.setCustomValidity(''); }, { once: true }); return; }
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hola, quiero vender MAYA. Me interesa recibir precios de mayoreo. Mi WhatsApp es ' + tel + '.'), '_blank', 'noopener');
  });

  var normal = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  function nombreCompleto(p) {
    return p.familia === 'vinilicas' ? p.nombre : p.nombre + ' · ' + (p.familia === 'secado-rapido' ? 'Secado rápido' : 'Secado normal');
  }

  /* =========================================================
     PEDIDO (carrito)
     ========================================================= */
  var CLAVE = 'maya-pedido';
  var pedido = {};
  try { pedido = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { pedido = {}; }
  Object.keys(pedido).forEach(function (id) { if (!porId[id] || !(pedido[id] > 0)) delete pedido[id]; });
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(pedido)); } catch (e) { /* sin almacenamiento: vive en la sesión */ } }
  var limpiaCant = function (v) { v = parseInt(v, 10); return isNaN(v) ? 1 : Math.max(1, Math.min(9999, v)); };
  function totalCubetas() { return Object.keys(pedido).reduce(function (s, id) { return s + pedido[id]; }, 0); }

  var pedidoN = $('#pedidoN'), btnPedido = $('#abrirPedido');
  function cambioPedido(animar) {
    guardar();
    var n = Object.keys(pedido).length;
    pedidoN.textContent = n;
    btnPedido.setAttribute('aria-label', 'Mi pedido, ' + n + (n === 1 ? ' producto' : ' productos'));
    if (animar) { btnPedido.classList.remove('late'); void btnPedido.offsetWidth; btnPedido.classList.add('late'); }
    // estado de las cards sin repintar la grilla
    $$('.cprod', grilla).forEach(function (c) { pintarCard(c); });
    pintarPedido();
  }
  function alternar(id) {
    var p = porId[id];
    if (pedido[id]) { delete pedido[id]; toast(nombreCompleto(p) + ' salió de tu pedido.'); }
    else { pedido[id] = 1; toast(nombreCompleto(p) + ' se agregó a tu pedido.'); }
    cambioPedido(true);
  }

  /* =========================================================
     GRILLA: filtros, buscador, orden
     ========================================================= */
  var grilla = $('#grilla'), vacio = $('#vacio'), vivo = $('#catVivo');
  var elFam = $('#filtroFamilia'), elUso = $('#filtroUso'), buscar = $('#buscar'), ordenTxt = $('#ordenTxt'), quitar = $('#quitarFiltros');
  var estado = { familia: 'todos', usos: [], q: '', orden: 'familia' };

  var param = new URLSearchParams(location.search).get('familia');
  if (param && FAMILIAS[param]) estado.familia = param;

  // Pestañas de familia con contador
  [{ id: 'todos', nombre: 'Todos' }].concat(Object.keys(FAMILIAS).map(function (k) {
    return { id: k, nombre: FAMILIAS[k].nombre.replace('Esmaltes ', '') };
  })).forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cat__filtro'; b.setAttribute('role', 'tab'); b.dataset.familia = f.id;
    b.textContent = f.nombre;
    b.addEventListener('click', function () { estado.familia = f.id; actualizarURL(); pintar(); });
    elFam.appendChild(b);
  });

  // Filtro de uso (provisorio) en botones
  USOS.forEach(function (u) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cat__uso'; b.textContent = u; b.dataset.uso = u; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var i = estado.usos.indexOf(u);
      if (i === -1) estado.usos.push(u); else estado.usos.splice(i, 1);
      pintar();
    });
    elUso.appendChild(b);
  });

  buscar.addEventListener('input', function () { estado.q = buscar.value; pintar(); });
  $('#orden').addEventListener('click', function () {
    estado.orden = estado.orden === 'familia' ? 'az' : 'familia';
    ordenTxt.textContent = estado.orden === 'familia' ? 'Por familia' : 'A–Z';
    pintar();
  });
  function limpiarFiltros() {
    estado = { familia: 'todos', usos: [], q: '', orden: estado.orden }; buscar.value = ''; actualizarURL(); pintar();
  }
  $('#limpiar').addEventListener('click', limpiarFiltros);
  quitar.addEventListener('click', function () { limpiarFiltros(); toast('Filtros quitados: ves los 16 productos.'); });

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

  function card(p, i, conFamilia) {
    var fam = conFamilia ? '<span class="cprod__fam">' + FAMILIAS[p.familia].nombre + '</span>' : '';
    return '<article class="cprod" data-id="' + p.id + '" style="animation-delay:' + Math.min(i, 8) * 40 + 'ms">' +
      '<button class="cprod__abrir" type="button" aria-label="Ver detalle de ' + nombreCompleto(p) + '">' +
        '<span class="cprod__img"><img src="assets/img/cat/' + p.id + '-frontal.jpg" alt="" loading="lazy"></span>' +
        fam + '<span class="cprod__nombre">' + p.nombre + '</span>' +
        '<span class="cprod__sub">' + p.sub + '</span>' +
      '</button>' +
      '<button class="cprod__agregar" type="button" aria-pressed="false"></button>' +
    '</article>';
  }
  function pintarCard(c) {
    var p = porId[c.dataset.id], en = !!pedido[p.id], b = $('.cprod__agregar', c);
    c.classList.toggle('en-pedido', en);
    b.setAttribute('aria-pressed', en ? 'true' : 'false');
    b.setAttribute('aria-label', (en ? 'Quitar ' : 'Agregar ') + nombreCompleto(p) + (en ? ' del pedido' : ' al pedido'));
    b.innerHTML = en ? '<span aria-hidden="true">✓</span> En tu pedido' : '<span aria-hidden="true">+</span> Agregar al pedido';
  }

  function pintar() {
    $$('.cat__filtro', elFam).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.familia === estado.familia ? 'true' : 'false'); });
    $$('.cat__uso', elUso).forEach(function (b) { b.setAttribute('aria-pressed', estado.usos.indexOf(b.dataset.uso) !== -1 ? 'true' : 'false'); });
    var activos = (estado.familia !== 'todos' ? 1 : 0) + estado.usos.length + (estado.q.trim() ? 1 : 0);
    quitar.disabled = !activos;
    quitar.innerHTML = 'Quitar filtros' + (activos ? ' (' + activos + ')' : '') + ' <span aria-hidden="true">×</span>';

    var lista = filtrados(), html = '';
    if (estado.orden === 'familia') {
      var i = 0;
      Object.keys(FAMILIAS).forEach(function (k) {
        var grupo = lista.filter(function (p) { return p.familia === k; });
        if (!grupo.length) return;
        html += '<section class="cat__grupo" aria-labelledby="grupo-' + k + '">' +
          '<header class="cat__grupo-cab"><h3 class="cat__grupo-tit" id="grupo-' + k + '">' + FAMILIAS[k].nombre + '</h3>' +
          '<span class="cat__grupo-desc"><b>' + DESC[k] + '</b> · ' + grupo.length + (grupo.length === 1 ? ' producto' : ' productos') + '</span></header>' +
          '<div class="cat__grilla">' + grupo.map(function (p) { return card(p, i++, false); }).join('') + '</div></section>';
      });
    } else {
      html = '<div class="cat__grilla">' + lista.map(function (p, i) { return card(p, i, true); }).join('') + '</div>';
    }
    grilla.innerHTML = html;
    $$('.cprod', grilla).forEach(pintarCard);
    vacio.hidden = lista.length > 0;
    vivo.textContent = lista.length + (lista.length === 1 ? ' producto' : ' productos');
  }
  grilla.addEventListener('click', function (e) {
    var c = e.target.closest('.cprod'); if (!c) return;
    if (e.target.closest('.cprod__agregar')) alternar(c.dataset.id);
    else if (e.target.closest('.cprod__abrir')) abrirVista(c.dataset.id, $('.cprod__abrir', c));
  });

  /* =========================================================
     Diálogos (vista rápida y pedido): foco atrapado, Esc, scroll bloqueado
     ========================================================= */
  var abierto = null, origen = null;
  function abrirDialogo(el, foco, desde) {
    if (abierto) cerrarDialogo(true);
    abierto = el; origen = desde || document.activeElement;
    el.hidden = false; document.body.classList.add('con-vista'); if (lenis) lenis.stop();
    foco.focus();
  }
  function cerrarDialogo(sinFoco) {
    if (!abierto) return;
    abierto.hidden = true; abierto = null;
    document.body.classList.remove('con-vista'); if (lenis) lenis.start();
    if (!sinFoco && origen && document.contains(origen)) origen.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (!abierto) return;
    if (e.key === 'Escape') cerrarDialogo();
    if (e.key === 'Tab') {
      var f = $$('button:not([disabled]), a[href], input', abierto).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Vista rápida ---------- */
  var vista = $('#vista'), vImg = $('#vistaImg'), vMinis = $('#vistaMinis'), vCant = $('#vistaCant'), vAgregar = $('#vistaAgregar'), actual = null;
  var VISTAS = [['frontal', 'Frente'], ['izq', 'Lateral izquierdo'], ['der', 'Lateral derecho']];

  function abrirVista(id, desde) {
    var p = porId[id]; if (!p) return;
    actual = p;
    $('#vistaFamilia').textContent = FAMILIAS[p.familia].tag;
    $('#vistaNombre').textContent = nombreCompleto(p);
    $('#vistaSub').textContent = p.sub;
    $('#vistaBen').innerHTML = p.ben.map(function (b) { return '<li>' + b + '</li>'; }).join('');
    $('#vistaUsos').textContent = p.usos.join(', ') + ' (provisorio)';
    var msg = 'Hola, quiero cotizar ' + nombreCompleto(p) + ' (' + FAMILIAS[p.familia].nombre + ') en cubeta de 19 L.';
    $('#vistaCotizar').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
    vCant.value = pedido[id] || 1;
    vAgregar.textContent = pedido[id] ? 'Actualizar pedido' : 'Agregar al pedido';
    vMinis.innerHTML = VISTAS.map(function (v, i) {
      return '<button type="button" data-v="' + v[0] + '" aria-pressed="' + (i === 0) + '" aria-label="' + v[1] + '">' +
        '<img src="assets/img/cat/' + p.id + '-' + v[0] + '.jpg" alt=""></button>';
    }).join('');
    vImg.src = 'assets/img/cat/' + p.id + '-frontal.jpg';
    vImg.alt = 'Cubeta de 19 L de ' + nombreCompleto(p) + ', frente';
    abrirDialogo(vista, $('.vista__cerrar', vista), desde);
  }
  function mostrarFoto(b) {
    $$('button', vMinis).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    vImg.src = 'assets/img/cat/' + actual.id + '-' + b.dataset.v + '.jpg';
    vImg.alt = 'Cubeta de 19 L de ' + nombreCompleto(actual) + ', ' + b.getAttribute('aria-label').toLowerCase();
  }
  // Flechas (y ← → del teclado): pasan a la foto anterior/siguiente, en bucle
  function pasarFoto(dir) {
    var bs = $$('button', vMinis), i = bs.indexOf($('[aria-pressed="true"]', vMinis));
    mostrarFoto(bs[(i + dir + bs.length) % bs.length]);
  }
  vMinis.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (b && actual) mostrarFoto(b);
  });
  document.addEventListener('keydown', function (e) {
    if (abierto !== vista || e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowLeft') pasarFoto(-1);
    if (e.key === 'ArrowRight') pasarFoto(1);
  });
  vista.addEventListener('click', function (e) {
    if (e.target.closest('[data-cerrar]')) { cerrarDialogo(); return; }
    var flecha = e.target.closest('[data-foto]');
    if (flecha) { pasarFoto(+flecha.dataset.foto); return; }
    var paso = e.target.closest('[data-paso]');
    if (paso) vCant.value = limpiaCant(+vCant.value + +paso.dataset.paso);
  });
  vCant.addEventListener('change', function () { vCant.value = limpiaCant(vCant.value); });
  vAgregar.addEventListener('click', function () {
    var n = limpiaCant(vCant.value), habia = !!pedido[actual.id];
    pedido[actual.id] = n;
    cambioPedido(true);
    toast(n + (n === 1 ? ' cubeta' : ' cubetas') + ' de ' + nombreCompleto(actual) + (habia ? ' en tu pedido.' : ' agregadas a tu pedido.'));
    cerrarDialogo();
  });

  /* ---------- Panel del pedido ---------- */
  var elPedido = $('#pedido'), pLista = $('#pedidoLista'), pVacio = $('#pedidoVacio'), pPie = $('#pedidoPie');
  function pintarPedido() {
    var ids = Object.keys(pedido).sort();
    pVacio.hidden = ids.length > 0; pPie.hidden = !ids.length; pLista.hidden = !ids.length;
    pLista.innerHTML = ids.map(function (id) {
      var p = porId[id];
      return '<li class="pedido__item" data-id="' + id + '">' +
        '<img src="assets/img/cat/' + id + '-frontal.jpg" alt="">' +
        '<div><p class="pedido__nombre">' + p.nombre + '</p><p class="pedido__fam">' + FAMILIAS[p.familia].nombre + ' · 19 L</p>' +
        '<button class="pedido__quitar" type="button" data-quitar aria-label="Quitar ' + nombreCompleto(p) + ' del pedido">Quitar</button></div>' +
        '<div class="cantidad cantidad--chica" role="group" aria-label="Cubetas de ' + nombreCompleto(p) + '">' +
          '<button type="button" data-paso="-1" aria-label="Una cubeta menos">−</button>' +
          '<input type="number" inputmode="numeric" min="1" max="9999" value="' + pedido[id] + '" aria-label="Cubetas">' +
          '<button type="button" data-paso="1" aria-label="Una cubeta más">+</button></div>' +
      '</li>';
    }).join('');
    var t = totalCubetas();
    $('#pedidoTotal').textContent = t + (t === 1 ? ' cubeta' : ' cubetas') + ' de 19 L';
    var lineas = ids.map(function (id) { var p = porId[id]; return '• ' + pedido[id] + ' × ' + nombreCompleto(p) + ' (' + FAMILIAS[p.familia].nombre + '), cubeta 19 L'; });
    var msg = 'Hola, quiero cotizar este pedido de MAYA Pinturas:\n' + lineas.join('\n') + '\nTotal: ' + t + ' cubetas.';
    $('#pedidoEnviar').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }
  btnPedido.addEventListener('click', function () {
    nav.classList.remove('menu-abierto');
    abrirDialogo(elPedido, $('.pedido__cerrar', elPedido), btnPedido);
  });
  elPedido.addEventListener('click', function (e) {
    if (e.target.closest('[data-cerrar-pedido]')) {
      var irAProductos = e.target.closest('.btn');
      cerrarDialogo(); if (irAProductos) irA($('#productos'));
      return;
    }
    var item = e.target.closest('.pedido__item'); if (!item) return;
    var id = item.dataset.id;
    if (e.target.closest('[data-quitar]')) { delete pedido[id]; cambioPedido(); $('.pedido__cerrar', elPedido).focus(); return; }
    var paso = e.target.closest('[data-paso]');
    if (paso) {
      var n = pedido[id] + +paso.dataset.paso;
      if (n < 1) return;
      pedido[id] = limpiaCant(n); cambioPedido();
      var b = $('.pedido__item[data-id="' + id + '"] [data-paso="' + paso.dataset.paso + '"]', elPedido); if (b) b.focus();
    }
  });
  elPedido.addEventListener('change', function (e) {
    var item = e.target.closest('.pedido__item'); if (!item || e.target.tagName !== 'INPUT') return;
    pedido[item.dataset.id] = limpiaCant(e.target.value); cambioPedido();
  });
  $('#pedidoVaciar').addEventListener('click', function () {
    pedido = {}; cambioPedido(); toast('Vaciaste tu pedido.'); $('.pedido__cerrar', elPedido).focus();
  });

  pintar();
  cambioPedido(false);
})();
