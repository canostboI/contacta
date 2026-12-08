/* =====================================================================
   Contacta — app de proveedores de Bosch Pascual, RECOP, Munné y Conscat
   Vanilla JS + Supabase. Un solo archivo para que sea fácil de mantener
   desde la web de GitHub.
   ===================================================================== */
(function () {
  'use strict';

  const CFG = window.CONTACTA_CONFIG;
  const IMG = window.IMG;
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const APP_URL = location.origin + location.pathname.replace(/index\.html$/, '');
  const CLAVE_DATOS = 'contacta-datos-v1';
  const CLAVE_VISTA = 'contacta-vista-en';
  const UNA_HORA = 60 * 60 * 1000;
  const DIAS_PAPELERA = 30;
  const $app = document.getElementById('app');

  /* ---------------- Utilidades ---------------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().replace(/l·l/g, 'll').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ@.+]+/g, ' ').replace(/\s+/g, ' ').trim();
  const partes = (s) => String(s || '').split(/;/).map((x) => x.trim()).filter(Boolean);
  const digitos = (s) => String(s || '').replace(/\D/g, '');
  const tel9 = (s) => { let d = digitos(s); if (d.startsWith('0034')) d = d.slice(4); else if (d.startsWith('34') && d.length === 11) d = d.slice(2); return d; };
  const telBonito = (s) => { const d = tel9(s); return d.length === 9 ? `+34 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : String(s || '').trim(); };
  const telLink = (s) => { const d = tel9(s); return d.length === 9 ? '+34' + d : digitos(s); };
  // v1.21.0 — idioma (i18n.js): CA = catalán; T() traduce los textos que no se pintan en pantalla
  const I18 = window.I18N || { lang: 'es', T: (x) => x, boton: () => '', locale: 'es-ES' };
  const CA = I18.lang === 'ca', T = I18.T;
  const hace = (iso) => {
    const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (m < 1) return CA ? 'ara' : 'ahora'; if (m < 60) return CA ? `fa ${m} min` : `hace ${m} min`;
    const h = Math.round(m / 60); if (h < 24) return CA ? `fa ${h} h` : `hace ${h} h`;
    const d = Math.round(h / 24); if (d < 31) return CA ? `fa ${d} ${d === 1 ? 'dia' : 'dies'}` : `hace ${d} día${d === 1 ? '' : 's'}`;
    return new Date(iso).toLocaleDateString(I18.locale, { month: 'short', year: 'numeric' });
  };
  const fecha = (iso) => new Date(iso).toLocaleDateString(I18.locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const ancho = () => window.matchMedia('(min-width: 960px)').matches;
  const escritorio = () => window.matchMedia('(min-width: 1024px)').matches; // menú lateral fijo
  const enLinea = () => navigator.onLine !== false;

  /* ---------------- Iconos ---------------- */
  const P = {
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    atras: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>',
    copiar: '<path d="M9 9h11v11H9zM5 15V5a2 2 0 012-2h10"/>',
    copiar2: '<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M15 9V6a3 3 0 00-3-3H6a3 3 0 00-3 3v6a3 3 0 003 3h3"/>',
    ok: '<path d="M5 12l5 5 9-10"/>',
    wa: '<path d="M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-4.1-1.1z"/>',
    correo: '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
    contacto: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0M19 3v6M16 6h6"/>',
    compartir: '<path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/>',
    papelera: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
    salir: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    pegar: '<path d="M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5"/>',
    camara: '<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',
    importar: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    restaurar: '<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7M4 4v4h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    casa: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    nota: '<path d="M5 4h14v12h-9l-5 4z"/><path d="M9 8.5h6M9 11.5h4"/>'
  };
  const ico = (n, sz = 20, color = 'currentColor', w = 2) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const estrella = (fill, sz = 13) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="${fill}" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>`;
  const estrellas = (n, sz = 13) => `<span class="estrellas" aria-label="${n} de 5 estrellas">${[1, 2, 3, 4, 5].map((k) => estrella(k <= n ? '#E8A317' : '#E6E1DC', sz)).join('')}</span>`;
  const ICO_FAM = {
    'Demoliciones y movimiento de tierras': 'M14 6l4 4M4 20l10-10M12 4l8 8',
    'Cimentaciones y contenciones': 'M3 20h18M6 20V10M12 20V6M18 20V12M4 10h4M10 6h4M16 12h4',
    'Estructuras': 'M4 21V8l8-5 8 5v13M4 13h16M9 21v-8M15 21v-8',
    'Cubiertas e impermeabilización': 'M3 12a9 9 0 0118 0zM12 12v7a2 2 0 01-4 0',
    'Fachadas': 'M4 21V3h16v18M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2',
    'Carpinterías y cerrajería': 'M4 3h16v18H4zM12 3v18M4 12h16',
    'Vidrio, lucernarios y protección solar': 'M5 3h14v18H5zM9 7l-2 2M14 7l-5 5',
    'Albañilería, tabiquería y revocos': 'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6',
    'Pavimentos y revestimientos': 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
    'Instalaciones': 'M13 2L4 14h7l-1 8 9-12h-7z',
    'Equipamiento y mobiliario': 'M4 10h16v6H4zM6 16v4M18 16v4M6 10V6h12v4',
    'Urbanización, jardinería y exteriores': 'M12 22V12M12 12c-4 0-7-3-7-7 4 0 7 3 7 7zM12 12c0-4 3-7 7-7 0 4-3 7-7 7',
    'Medios auxiliares y alquileres': 'M6 21V3M6 3h12l-4 4M6 9h8M4 21h8',
    'Materiales y suministros': 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
    'Servicios técnicos y control': 'M4 20h16M7 20V10l5-6 5 6v10M10 14h4',
    'Seguridad, limpieza y residuos': 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'
  };
  const FAM_ES = {}; // v1.21.0 — nombre en catalán → nombre en castellano (para el icono)
  const icoFam = (famNombre, sz = 20, color = 'currentColor') => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICO_FAM[famNombre] || ICO_FAM[FAM_ES[famNombre]] || 'M4 4h16v16H4z'}"/></svg>`;

  /* ---------------- Avisos y hojas ---------------- */
  let tAviso;
  function aviso(txt, conOk = true) {
    const el = document.getElementById('aviso');
    el.innerHTML = (conOk ? ico('ok', 16, '#fff', 2.6) : '') + `<span>${esc(txt)}</span>`;
    el.hidden = false; clearTimeout(tAviso);
    tAviso = setTimeout(() => { el.hidden = true; }, 2200);
  }
  const capa = document.getElementById('hoja-capa');
  function abrirHoja(html, alMontar) {
    capa.innerHTML = `<div class="hoja" role="dialog" aria-modal="true">${html}</div>`;
    capa.hidden = false;
    capa.onclick = (e) => { if (e.target === capa) cerrarHoja(); };
    if (alMontar) alMontar(capa.firstElementChild);
    const f = capa.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 50);
  }
  function cerrarHoja() { capa.hidden = true; capa.innerHTML = ''; }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !capa.hidden) cerrarHoja(); });
  // v1.12.19: arrastrar un proveedor (por su avatar) a otra ventana, p. ej. la hoja del gremio en Excel
  document.addEventListener('dragstart', (e) => {
    const a = e.target.closest && e.target.closest('[data-arrastrar]');
    if (!a) return;
    e.dataTransfer.clearData();
    e.dataTransfer.setData('text/plain', a.dataset.arrastrar);
    e.dataTransfer.effectAllowed = 'copy';
  });
  function confirmar(titulo, texto, botonTxt, peligro) {
    return new Promise((res) => {
      abrirHoja(`<div class="hoja-asa"></div>
        <div style="padding:8px 20px 0"><div class="hoja-titulo" style="text-align:left;font-size:20px">${esc(titulo)}</div></div>
        <p>${texto}</p>
        <div style="display:flex;gap:8px;padding:8px 20px 0">
          <button class="btn-blanco" data-r="0">Cancelar</button>
          <button class="btn-lleno ancho" data-r="1" style="${peligro ? 'background:#B4151B' : ''}">${esc(botonTxt)}</button>
        </div>`, (h) => {
        h.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => { cerrarHoja(); res(b.dataset.r === '1'); });
      });
      capa.onclick = (e) => { if (e.target === capa) { cerrarHoja(); res(false); } };
    });
  }

  /* ---------------- Portapapeles ---------------- */
  async function copiarTexto(txt, html) {
    try {
      if (html && window.ClipboardItem && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/plain': new Blob([txt], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' })
        })]);
      } else {
        await navigator.clipboard.writeText(txt);
      }
      return true;
    } catch (e) {
      const t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
      t.remove(); return ok;
    }
  }
  function marcarCopiado(btn, conTexto) {
    if (!btn) return;
    btn.classList.add('ok');
    const antes = btn.innerHTML;
    btn.innerHTML = ico('ok', 16, '#2F6B3C', 2.4) + (conTexto ? '<span>Copiado</span>' : '');
    setTimeout(() => { btn.classList.remove('ok'); btn.innerHTML = antes; }, 1500);
  }
  // Hoja del gremio de la Estrategia de compras: solo se escribe la EMPRESA (columna A);
  // el resto lo rellenan las fórmulas desde INDUSTRIALS. Un nombre por línea, en el orden de la lista.
  function copiarProveedores(lista) {
    const nombres = lista.map((p) => String(p.nombre || '').replace(/[\t\n]/g, ' ').trim());
    return copiarTexto(nombres.join('\n'));
  }

  /* ---------------- Datos ---------------- */
  const D = { familias: [], oficios: [], prov: [], links: [], vals: [], usuarios: [], munis: [], alias: [], cargado: false, desde: null };
  let IDX = null; // índices derivados
  let yo = null; // fila de usuarios del usuario actual

  async function leerTodo(tabla, columnas = '*', orden = 'id') {
    const out = []; const N = 1000;
    for (let i = 0; ; i += N) {
      const { data, error } = await sb.from(tabla).select(columnas).order(orden, { ascending: true }).range(i, i + N - 1);
      if (error) throw error;
      out.push(...data); if (data.length < N) break;
    }
    return out;
  }
  async function cargarDatos() {
    const [familias, oficios, prov, links, vals, usuarios, munis, alias] = await Promise.all([
      leerTodo('familias'), leerTodo('oficios'), leerTodo('proveedores'),
      leerTodo('proveedor_oficios', 'proveedor_id,oficio_id', 'proveedor_id'),
      leerTodo('valoraciones'), leerTodo('usuarios', 'id,email,nombre,empresa,rol,bloqueado,created_at'),
      leerTodo('municipios', 'ine,nombre,lat,lon', 'ine').catch(() => []),
      leerTodo('poblaciones_alias', 'texto,ine', 'texto').catch(() => [])
    ]);
    Object.assign(D, { familias, oficios, prov, links, vals, usuarios, munis, alias, cargado: true, desde: new Date().toISOString() });
    try { localStorage.setItem(CLAVE_DATOS, JSON.stringify(D)); } catch (_) {}
    indexar();
  }
  function cargarCache() {
    try {
      const c = JSON.parse(localStorage.getItem(CLAVE_DATOS) || 'null');
      if (c && c.prov) { Object.assign(D, c); indexar(); return true; }
    } catch (_) {}
    return false;
  }
  const refrescar = debounce(async () => {
    try { await cargarDatos(); pintar(); } catch (e) { console.warn(e); }
  }, 150);

  const VACIAS = new Set(['sl', 's', 'l', 'sa', 'slu', 'sau', 'scp', 'cb', 'sll', 'y', 'i', 'de', 'del', 'la', 'el', 'les', 'los', 'las', 'd', 'e']);
  const palabras = (s) => norm(s).split(' ').filter((w) => w && !VACIAS.has(w));

  // v1.21.0 — Oficios y familias: se muestran en el idioma elegido (nombre_ca), pero se buscan siempre
  // por el nombre en castellano, el nombre en catalán y los sinónimos (jerga incluida).
  const txtOf = (o) => [o.nombre_es || o.nombre, o.nombre_ca, ...(o.sinonimos || [])].filter(Boolean).join(' ');
  const txtFam = (f) => [f.nombre_es || f.nombre, f.nombre_ca].filter(Boolean).join(' ');
  function nombresIdioma() {
    [...D.familias, ...D.oficios].forEach((x) => {
      if (x.nombre_es == null) x.nombre_es = x.nombre;
      x.nombre = CA && x.nombre_ca ? x.nombre_ca : x.nombre_es;
    });
    D.familias.forEach((f) => { FAM_ES[f.nombre] = f.nombre_es; });
  }
  function indexar() {
    nombresIdioma();
    const fam = new Map(D.familias.map((f) => [f.id, f]));
    const of = new Map(D.oficios.map((o) => [o.id, o]));
    const usu = new Map(D.usuarios.map((u) => [u.id, u]));
    const ofsDe = new Map(); D.links.forEach((l) => { if (!ofsDe.has(l.proveedor_id)) ofsDe.set(l.proveedor_id, []); ofsDe.get(l.proveedor_id).push(l.oficio_id); });
    const valsDe = new Map(); D.vals.forEach((v) => { if (!valsDe.has(v.proveedor_id)) valsDe.set(v.proveedor_id, []); valsDe.get(v.proveedor_id).push(v); });
    const porId = new Map();
    // v1.12.0 — Coordenadas de cada proveedor según su población (tablas municipios y poblaciones_alias)
    const geoClave = (t) => String(t || '').trim().replace(/\s+/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const muniIne = new Map((D.munis || []).map((m) => [m.ine, m]));
    const geo = new Map();
    (D.munis || []).forEach((m) => geo.set(geoClave(m.nombre), m));
    (D.alias || []).forEach((a) => { const m = muniIne.get(a.ine); if (m) geo.set(a.texto, m); });
    D.prov.forEach((p) => {
      const g = p.poblacion ? geo.get(geoClave(p.poblacion)) : null;
      p._lat = g ? g.lat : null; p._lon = g ? g.lon : null; p._muni = g ? g.nombre : '';
      const ofs = (ofsDe.get(p.id) || []).map((id) => of.get(id)).filter(Boolean);
      const vs = (valsDe.get(p.id) || []).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
      const conE = vs.filter((v) => v.estrellas); // v1.17.0 — los comentarios sin estrellas no cuentan para la nota ni para «Trabajado»
      const media = conE.length ? conE.reduce((s, v) => s + v.estrellas, 0) / conE.length : 0;
      const famP = ofs.length ? fam.get(ofs[0].familia_id) : null;
      p._ofs = ofs; p._vals = vs; p._media = media; p._n = conE.length; p._ncom = vs.length - conE.length; p._trab = conE.length > 0;
      p._fam = famP ? famP.nombre : '';
      p._wNombre = palabras(p.nombre);
      p._wOf = palabras(ofs.map(txtOf).join(' '));
      p._wResto = palabras([p.personas, p.emails, p.web, p.poblacion, p.provincia, p.notas, p.cif, p.recomendado_por, vs.map((v) => v.obra || '').join(' ')].join(' '));
      p._tels = [...partes(p.moviles), ...partes(p.fijos)].map(tel9);
      porId.set(p.id, p);
    });
    IDX = { fam, of, usu, porId, geo };
    yo = sesion ? usu.get(sesion.user.id) || yo : null;
  }
  const esAdmin = () => yo && yo.rol === 'admin' && !yo.bloqueado;
  const nombreUsuario = (id, texto) => (id && IDX && IDX.usu.get(id) ? IDX.usu.get(id).nombre : (texto || 'alguien'));
  const vivos = () => D.prov.filter((p) => !p.eliminado_en);
  const oficiosVivos = () => D.oficios.filter((o) => !o.redirige_a);

  /* ---------------- Búsqueda tolerante ---------------- */
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let minFila = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < minFila) minFila = cur[j];
      }
      if (minFila > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function puntuaToken(t, ws) {
    let best = 0;
    const max = t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
    for (const w of ws) {
      if (w === t) return 4;
      if (w.startsWith(t)) { best = Math.max(best, 3); continue; }
      if (t.length >= 3 && w.includes(t)) { best = Math.max(best, 2); continue; }
      if (max && w[0] === t[0]) {
        const d = Math.min(lev(t, w, max), w.length > t.length ? lev(t, w.slice(0, t.length), max) : max + 1);
        if (d <= max) best = Math.max(best, 1.5);
      }
    }
    return best;
  }
  function buscar(q, lista) {
    const toks = palabras(q); const dq = digitos(q);
    if (!toks.length && dq.length < 3) return [];
    const out = [];
    for (const p of lista) {
      let total = 0; let ok = true;
      if (dq.length >= 3 && toks.every((t) => /^\d+$/.test(t))) {
        if (p._tels.some((t) => t.includes(dq))) out.push({ p, s: 10 });
        continue;
      }
      for (const t of toks) {
        const s = Math.max(puntuaToken(t, p._wNombre) * 3, puntuaToken(t, p._wOf) * 2, puntuaToken(t, p._wResto));
        if (!s) { ok = false; break; }
        total += s;
      }
      if (ok) out.push({ p, s: total + (p._trab ? 0.5 : 0) + p._media * 0.05 });
    }
    return out.sort((a, b) => b.s - a.s || a.p.nombre.localeCompare(b.p.nombre)).map((x) => x.p);
  }

  /* ---------------- Sesión ---------------- */
  let sesion = null;
  async function iniciar() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    portadaSiToca();
    const { data } = await sb.auth.getSession();
    sesion = data.session;
    sb.auth.onAuthStateChange((ev, s) => {
      sesion = s;
      if (ev === 'PASSWORD_RECOVERY') { hojaNuevaContrasena(); return; }
      if (ev === 'SIGNED_OUT') { D.cargado = false; try { localStorage.removeItem(CLAVE_DATOS); } catch (_) {} pintar(); }
      if (ev === 'SIGNED_IN' && !D.cargado) arrancarDatos();
    });
    if (sesion) arrancarDatos(); else pintar();
    window.addEventListener('hashchange', pintar);
    programarSaludo();
    window.addEventListener('online', () => { pintar(); refrescar(); });
    window.addEventListener('offline', pintar);
    let anchoPrev = ancho();
    window.addEventListener('resize', debounce(() => { if (ancho() !== anchoPrev) { anchoPrev = ancho(); } }, 200));
  }
  async function arrancarDatos() {
    const conCache = cargarCache();
    if (conCache) pintar(); else $app.innerHTML = `<div class="vacio" style="min-height:60vh;justify-content:center"><p>Cargando proveedores…</p></div>`;
    if (!enLinea()) { if (!conCache) $app.innerHTML = `<div class="vacio"><h2>Sin conexión</h2><p>La primera vez hace falta conexión para descargar los proveedores.</p></div>`; return; }
    try { await cargarDatos(); } catch (e) {
      console.warn(e);
      if (!conCache) { $app.innerHTML = `<div class="vacio"><h2>No se han podido cargar los datos</h2><p>${esc(e.message || e)}</p><button class="btn-lleno" onclick="location.reload()">Reintentar</button></div>`; return; }
    }
    if (yo && yo.bloqueado) { await sb.auth.signOut(); aviso('Tu cuenta está bloqueada. Habla con el administrador.', false); return; }
    pintar();
  }

  /* ---------------- Saludo de los logos (cada 2-3 minutos) ---------------- */
  // Un pequeño gesto de los logos de la cabecera para que la herramienta se sienta viva
  // Cada 30 s, uno de los logos (uno de los cuatro de empresa o el de Contacta, al azar y sin repetir
  // el anterior) hace un gesto amigable: salto, balanceo, latido o saludo.
  function programarSaludo() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setTimeout(() => { if (document.visibilityState === 'visible' && !miniEnCurso) saludarLogos(); programarSaludo(); }, 30000);
  }
  let ultimoSaludo = -1;
  function saludarLogos() {
    const tipos = ['salto', 'balanceo', 'latido', 'hola'];
    const tipo = tipos[Math.floor(Math.random() * tipos.length)];
    const els = [...document.querySelectorAll('.logos-mini img, .logo-cab')].filter((x) => x.getBoundingClientRect().width && !(x.closest('#menu') && !escritorio()));
    if (!els.length) return;
    let i = Math.floor(Math.random() * els.length);
    if (els.length > 1 && i === ultimoSaludo) i = (i + 1) % els.length;
    ultimoSaludo = i;
    const el = els[i];
    el.classList.remove('saludo-salto', 'saludo-balanceo', 'saludo-latido', 'saludo-hola');
    void el.offsetWidth; // reinicia la animación
    el.classList.add('saludo-' + tipo);
    el.addEventListener('animationend', () => el.classList.remove('saludo-' + tipo), { once: true });
  }
  window.contactaSaludo = saludarLogos; // para probarlo desde la consola

  /* ---------------- Portada animada ---------------- */
  function portadaSiToca() {
    let ultima = 0;
    try { ultima = parseInt(localStorage.getItem(CLAVE_VISTA) || '0', 10) || 0; localStorage.setItem(CLAVE_VISTA + '-t', '1'); } catch (_) { return; }
    const apuntar = () => { try { localStorage.setItem(CLAVE_VISTA, String(Date.now())); } catch (_) {} };
    if (!ultima || Date.now() - ultima > UNA_HORA) mostrarPortada(apuntar); else apuntar();
    let oculta = null;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { oculta = Date.now(); apuntar(); }
      else if (oculta && Date.now() - oculta > UNA_HORA) { oculta = null; mostrarPortada(apuntar); }
    });
    setInterval(() => { if (document.visibilityState === 'visible') apuntar(); }, 5 * 60 * 1000);
  }
  // Al tocar el logo de Contacta: los logos de empresa y el propio logo de Contacta se deshacen
  // en puntos, giran en remolino alrededor del logo, se mezclan y vuelven a formar el logo completo
  // (globo, «C» y letras); después reaparecen los logos de empresa.
  let miniEnCurso = false;
  function puntosDe(im, paso, umbral) {
    const conBlancos = !!im.closest('#menu'); // en el menú oscuro las letras del logo son blancas
    const r = im.getBoundingClientRect(); if (!r.width) return [];
    const W = Math.round(r.width), H = Math.round(r.height);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, W, H);
    const px = cx.getImageData(0, 0, W, H).data; const out = [];
    for (let y = 0; y < H; y += paso) for (let x = 0; x < W; x += paso) {
      const i = (y * W + x) * 4;
      if (px[i + 3] > umbral && (conBlancos || !(px[i] > 235 && px[i + 1] > 235 && px[i + 2] > 235))) out.push([r.left + x, r.top + y, `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`]);
    }
    return out;
  }
  const barajar = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function miniPortada(ruedaAntes) {
    if (miniEnCurso) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const logo = document.querySelector(escritorio() ? '#menu .logo-cab' : '#barra .logo-cab');
    const imgs = [...document.querySelectorAll('#barra .logos-mini img')];
    if (!logo || !logo.getBoundingClientRect().width) return;
    miniEnCurso = true;
    const capa = document.createElement('div'); capa.className = 'mini-capa';
    const acabar = () => { capa.remove(); logo.classList.remove('mini-fuera', 'mini-vuelve'); imgs.forEach((im) => im.classList.remove('mini-fuera', 'mini-vuelve')); miniEnCurso = false; };
    try {
      const L = logo.getBoundingClientRect();
      const cx = L.left + L.width / 2, cy = L.top + L.height / 2;
      // Destinos: los píxeles del propio logo de Contacta (globo, «C», punto y letras) con su color
      const destinos = barajar(puntosDe(logo, 2, 150));
      // Orígenes: los logos de empresa y el propio logo de Contacta
      let origen = [];
      imgs.forEach((im) => { origen = origen.concat(barajar(puntosDe(im, 2, 140)).slice(0, 170)); });
      origen = origen.concat(destinos.slice(0, 260));
      const N = Math.min(640, destinos.length);
      if (!N) { acabar(); return; }
      const DUR = 1900;
      // Si la rueda de familias está a la vista, gira como una tragaperras hasta «Todas las familias»
      // mientras los puntos explotan y se recogen en el logo.
      const ruedaEl = document.querySelector('#rueda');
      const W = ruedaEl && ruedaEl.getBoundingClientRect();
      const conRueda = !!(W && W.width && W.top < window.innerHeight - 40 && W.bottom > 40);
      if (conRueda) {
        const lista = ruedaEl.querySelector('.rueda-lista');
        const n = Math.round(ruedaEl.querySelectorAll('.rueda-item').length / 3);
        const Hi = 46;
        if (lista && n) {
          // La ruleta empieza donde estaba (en la 3.ª copia de la lista), da una vuelta entera
          // frenando como una tragaperras y se para en «Todas las familias» (1.ª opción de la copia central).
          const desde = (2 * n + (ruedaAntes || 0)) * Hi, hasta = n * Hi;
          lista.style.scrollSnapType = 'none';
          lista.scrollTop = desde;
          setTimeout(() => {
            const t0 = performance.now(), dur = 1300;
            const paso = (ahora) => {
              const v = Math.min(1, (ahora - t0) / dur);
              const ev = 1 - Math.pow(1 - v, 3); // frena al final
              lista.scrollTop = desde + (hasta - desde) * ev;
              if (v < 1) requestAnimationFrame(paso);
              else { lista.scrollTop = hasta; lista.style.scrollSnapType = ''; lista.dispatchEvent(new Event('scroll')); }
            };
            requestAnimationFrame(paso);
          }, 120);
        }
      }
      for (let i = 0; i < N; i++) {
        const o = origen[i % origen.length]; const d = destinos[i];
        const el = document.createElement('i'); el.className = 'mini-part';
        Object.assign(el.style, { left: o[0] + 'px', top: o[1] + 'px', background: o[2] });
        if (i % 7 === 0) { el.style.width = el.style.height = '4px'; }
        capa.appendChild(el);
        // Trayectoria: explosión hacia fuera desde el logo → breve flotación → se recogen en su sitio
        const ang = Math.atan2(o[1] - cy, o[0] - cx) + (Math.random() - 0.5) * 1.2;
        const dist = 50 + Math.pow(Math.random(), 0.7) * Math.min(260, window.innerWidth * 0.3);
        const ex = o[0] + Math.cos(ang) * dist, ey = o[1] + Math.sin(ang) * dist * 0.7;
        const deriva = (Math.random() - 0.5) * 16;
        const pasos = 14, kf = [];
        for (let s = 0; s <= pasos; s++) {
          const u = s / pasos;
          let x, y, col = o[2], esc = 1;
          if (u <= 0.38) { const v = u / 0.38, ev = 1 - Math.pow(1 - v, 3); x = o[0] + (ex - o[0]) * ev; y = o[1] + (ey - o[1]) * ev; esc = 1 + v * 0.4; }
          else if (u <= 0.48) { const v = (u - 0.38) / 0.1; x = ex + deriva * v; y = ey + 4 * v; esc = 1.4; col = v > 0.5 ? d[2] : o[2]; }
          else { const v = (u - 0.48) / 0.52, ev = v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; x = ex + deriva + (d[0] - ex - deriva) * ev; y = ey + 4 + (d[1] - ey - 4) * ev; esc = 1.4 - 0.4 * ev; col = d[2]; }
          kf.push({ offset: u, transform: `translate(${(x - o[0]).toFixed(1)}px,${(y - o[1]).toFixed(1)}px) scale(${esc.toFixed(2)})`, background: col, opacity: 1 });
        }
        kf.push({ offset: 1, transform: kf[pasos].transform, background: d[2], opacity: 0 });
        kf[pasos].offset = 0.96;
        el.animate(kf, { duration: DUR, delay: Math.random() * 120, easing: 'linear', fill: 'both' });
      }
      document.body.appendChild(capa);
      logo.classList.add('mini-fuera');
      imgs.forEach((im) => im.classList.add('mini-fuera'));
      setTimeout(() => { logo.classList.remove('mini-fuera'); logo.classList.add('mini-vuelve'); }, DUR - 180);
      setTimeout(() => imgs.forEach((im) => { im.classList.remove('mini-fuera'); im.classList.add('mini-vuelve'); }), DUR + 50);
      setTimeout(acabar, DUR + 800);
    } catch (e) { console.warn(e); acabar(); }
  }
  const lanzarMini = (antes) => setTimeout(() => miniPortada(antes || 0), 60);
  function mostrarPortada(apuntar) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = document.getElementById('portada');
    let fin = false;
    const terminar = () => { if (fin) return; fin = true; apuntar(); el.classList.add('fuera'); setTimeout(() => { el.hidden = true; el.innerHTML = ''; }, 400); };
    el.className = ''; el.hidden = false; el.innerHTML = '<div class="p-escena"></div>';
    el.onclick = terminar;
    const cargar = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
    Promise.all([cargar(IMG.bp), cargar(IMG.munne), cargar(IMG.recop), cargar(IMG.conscat)]).then((ims) => {
      if (fin) return;
      let html = '';
      try { html = escenaPortada(ims); } catch (e) { console.warn(e); html = ''; }
      if (!html) { terminar(); return; }
      el.querySelector('.p-escena').innerHTML = html;
      el.querySelectorAll('canvas.p-logo').forEach((c, i) => { c.getContext('2d').drawImage(ims[i], 0, 0, c.width, c.height); });
      setTimeout(terminar, 3700);
    });
    setTimeout(() => { if (!fin) terminar(); }, 6000);
  }
  // Los cuatro logos se deshacen en partículas y se recomponen en la «C» del icono de Contacta.
  function escenaPortada(ims) {
    if (ims.some((im) => !im)) return '';
    const AN = 160, HUECO = 18, CX = 195, CY = 270, ESC = 180 / 108;
    let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const altos = ims.map((im) => Math.round(im.naturalHeight * AN / im.naturalWidth));
    let y = Math.round(290 - (altos.reduce((a, b) => a + b, 0) + HUECO * 2) / 2);
    const logos = [], fuente = { bp: [], muR: [], muG: [], rc: [], csR: [], csN: [] };
    ['bp', 'mu', 'rc', 'cs'].forEach((k, i) => {
      const h = altos[i], x = CX - AN / 2, paso = (k === 'mu' || k === 'cs') ? 3 : 4;
      logos.push({ x, y, h });
      const c = document.createElement('canvas'); c.width = AN; c.height = h;
      const cx = c.getContext('2d'); cx.drawImage(ims[i], 0, 0, AN, h);
      const d = cx.getImageData(0, 0, AN, h).data;
      for (let yy = 1; yy < h; yy += paso) for (let xx = 1; xx < AN; xx += paso) {
        const j = (yy * AN + xx) * 4; if (d[j + 3] < 150) continue;
        const p = [x + xx - 2, y + yy - 2, `rgb(${d[j]},${d[j + 1]},${d[j + 2]})`];
        const rojo = d[j] > 150 && d[j + 1] < 110;
        if (k === 'mu') (rojo ? fuente.muR : fuente.muG).push(p);
        else if (k === 'cs') (rojo ? fuente.csR : fuente.csN).push(p);
        else fuente[k].push(p);
      }
      y += h + HUECO;
    });
    Object.values(fuente).forEach((l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } });
    // Puntos de destino dentro del icono (anillo de radio 22–36 centrado en 52,52 y punto en 80,52)
    // La «C» del icono está reducida al 86 % dentro del globo (marca/*.svg, grupo c-int)
    const enIcono = (u, v) => { const uu = 52 + (u - 52.5) * 0.86, vv = 54 + (v - 52) * 0.86; return [CX + (uu - 54) * ESC, CY + (vv - 54) * ESC]; };
    const arco = (a0, a1) => { const a = (a0 + azar() * (a1 - a0)) * Math.PI / 180, r = 23.5 + azar() * 11; return enIcono(52 + r * Math.cos(a), 52 - r * Math.sin(a)); };
    const punto = () => { const a = azar() * 6.283, r = Math.sqrt(azar()) * 5.6; return enIcono(80 + r * Math.cos(a), 52 + r * Math.sin(a)); };
    // Abajo: el rojo de Munné y el de Conscat; el punto: el negro de Conscat y el gris de Munné
    const N = 190, rojos = fuente.muR.slice(0, 95).concat(fuente.csR.slice(0, 95)), abajo = rojos.concat(fuente.muG.slice(25, 25 + N - rojos.length));
    const enPunto = fuente.csN.slice(0, 25).concat(fuente.muG.slice(0, 50 - Math.min(25, fuente.csN.length)));
    const grupos = [
      [fuente.bp.slice(0, N), () => arco(51, 129), '#0BB4D2'],
      [fuente.rc.slice(0, N), () => arco(139, 221), '#B4BD1F'],
      [abajo, () => arco(231, 311), '#F7334A'],
      [enPunto, punto, '#35383E']
    ];
    const minX = CX - AN / 2, INI = 0.55, BARRIDO = 0.6, FIN = 2.35;
    let parts = '';
    grupos.forEach(([lista, destino, c1]) => lista.forEach(([x, y, c0]) => {
      const [tx, ty] = destino();
      const rel = INI + (1 - (x - minX) / AN) * BARRIDO + azar() * 0.05;
      const dx = x + 50 + azar() * 100, dy = y - 60 + azar() * 85;
      const ang = (-115 + (azar() - 0.5) * 50) * Math.PI / 180, k = 1.45 + azar() * 0.4, vx = tx - CX, vy = ty - CY;
      const sx = CX + (vx * Math.cos(ang) - vy * Math.sin(ang)) * k, sy = CY + (vx * Math.sin(ang) + vy * Math.cos(ang)) * k;
      const t = azar() > 0.06 ? [3, 3, 4, 4, 4, 5][Math.floor(azar() * 6)] : 7;
      parts += `<i class="p-part" style="--x0:${x}px;--y0:${y}px;--x1:${dx | 0}px;--y1:${dy | 0}px;--x2:${sx | 0}px;--y2:${sy | 0}px;--x3:${(tx - 2) | 0}px;--y3:${(ty - 2) | 0}px;--c0:${c0};--c1:${c1};width:${t}px;height:${t}px;border-radius:${t === 7 ? '50%' : '1px'};animation-delay:${rel.toFixed(2)}s;animation-duration:${(FIN - rel).toFixed(2)}s"></i>`;
    }));
    const lienzos = logos.map((l) => `<canvas class="p-logo" width="${AN * 2}" height="${l.h * 2}" style="left:${l.x}px;top:${l.y}px;width:${AN}px;height:${l.h}px;animation-delay:0s,${INI}s;animation-duration:.35s,${BARRIDO}s"></canvas>`).join('');
    return `<div class="p-capa">${parts}</div>${lienzos}
      <img class="p-icono" src="marca/contacta_icono_blanco.svg" alt="" style="left:${CX - 90}px;top:${CY - 90}px">
      <div class="p-nombre"><div class="p-marco"><span class="p-palabra"><b style="color:#35383E">Con</b><b style="color:#0A9FC4">ta</b><b style="color:#9DA51A">c</b><b style="color:#F4324E">ta</b></span></div><div class="p-linea"></div></div>`;
  }

  /* ---------------- Pantalla de acceso ---------------- */
  let modoAcceso = 'entrar';
  function pintarAcceso() {
    listaMontada = false;
    const titulos = { entrar: 'Entrar', registro: 'Crear cuenta', olvido: 'Recuperar contraseña' };
    $app.innerHTML = `<main class="acceso">
      <div class="acceso-idioma">${I18.boton()}</div>
      <div class="acceso-logos">
        <img src="${IMG.bp}" alt="Bosch Pascual" style="height:48px">
        <img src="${IMG.recop}" alt="RECOP" style="height:40px">
        <img src="${IMG.munne}" alt="Munné" style="height:34px">
        <img src="${IMG.conscat}" alt="Conscat" style="height:24px">
      </div>
      <div style="text-align:center"><h1 class="titulo logo-titulo"><img src="marca/contacta_horizontal_blanco.svg" alt="Contacta" class="logo-acceso"></h1><div style="color:var(--sec);margin-top:6px">Proveedores de Bosch Pascual, RECOP, Munné y Conscat</div></div>
      <form class="acceso-caja" id="f-acceso" novalidate>
        <div class="form-grupo">
          <div class="campo"><label for="a-email" class="oculto-vis">Correo de empresa</label><input id="a-email" type="email" autocomplete="username" placeholder="nombre@boschpascual.com" required></div>
          ${modoAcceso !== 'olvido' ? `<div class="campo"><label for="a-pass" class="oculto-vis">Contraseña</label><input id="a-pass" type="password" autocomplete="${modoAcceso === 'registro' ? 'new-password' : 'current-password'}" placeholder="Contraseña${modoAcceso === 'registro' ? ' (mínimo 8 caracteres)' : ''}" required></div>` : ''}
        </div>
        <div id="a-error" class="error-txt" style="padding:0 4px" hidden></div>
        <button class="btn-lleno ancho" type="submit">${titulos[modoAcceso]}</button>
        ${modoAcceso === 'entrar' ? `<button type="button" class="enlace" data-m="registro">¿Es tu primera vez? Crear cuenta</button><button type="button" class="enlace" data-m="olvido">He olvidado la contraseña</button>` : `<button type="button" class="enlace" data-m="entrar">Ya tengo cuenta: entrar</button>`}
        <div class="ayuda" style="padding:4px;text-align:center">Solo con correo @boschpascual.com, @recop.net, @cmunne.com o @conscat.cat.</div>
      </form></main>`;
    $app.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { modoAcceso = b.dataset.m; pintarAcceso(); });
    const err = (t) => { const e = document.getElementById('a-error'); e.textContent = t; e.hidden = !t; };
    document.getElementById('f-acceso').onsubmit = async (ev) => {
      ev.preventDefault(); err('');
      const email = document.getElementById('a-email').value.trim().toLowerCase();
      const pass = (document.getElementById('a-pass') || {}).value || '';
      if (!CFG.dominios.includes(email.split('@')[1] || '')) return err('Usa tu correo de empresa: @boschpascual.com, @recop.net, @cmunne.com o @conscat.cat.');
      const btn = ev.submitter || ev.target.querySelector('[type=submit]'); btn.disabled = true;
      try {
        if (modoAcceso === 'entrar') {
          const { error } = await sb.auth.signInWithPassword({ email, password: pass });
          if (error) throw new Error(/confirm/i.test(error.message) ? 'Aún no has confirmado tu correo. Busca el mensaje de confirmación en tu bandeja de entrada.' : 'Correo o contraseña incorrectos.');
        } else if (modoAcceso === 'registro') {
          if (pass.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');
          const { data, error } = await sb.auth.signUp({ email, password: pass, options: { emailRedirectTo: APP_URL } });
          if (error) throw new Error(/already|registered/i.test(error.message) ? 'Ese correo ya tiene cuenta. Entra o recupera la contraseña.' : /rate|limit/i.test(error.message) ? 'Se han enviado demasiados correos. Prueba dentro de un rato.' : 'No se ha podido crear la cuenta: ' + error.message);
          if (!data.session) { modoAcceso = 'entrar'; pintarAcceso(); aviso('Te hemos enviado un correo para confirmar la cuenta'); }
        } else {
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: APP_URL });
          if (error) throw new Error('No se ha podido enviar el correo: ' + error.message);
          modoAcceso = 'entrar'; pintarAcceso(); aviso('Te hemos enviado un correo para cambiar la contraseña');
        }
      } catch (e) { err(e.message); btn.disabled = false; }
    };
  }
  function hojaNuevaContrasena() {
    abrirHoja(`<div class="hoja-asa"></div><div class="hoja-barra"><span></span><div class="hoja-titulo">Nueva contraseña</div><span></span></div>
      <form id="f-np" style="padding:12px 0 0"><div class="form-grupo"><div class="campo"><label for="np">Contraseña</label><input id="np" type="password" autocomplete="new-password" minlength="8" placeholder="Mínimo 8" autofocus></div></div>
      <div style="padding:14px 20px 0"><button class="btn-lleno ancho">Guardar</button></div></form>`, (h) => {
      h.querySelector('#f-np').onsubmit = async (e) => {
        e.preventDefault(); const v = h.querySelector('#np').value;
        if (v.length < 8) return aviso('Mínimo 8 caracteres', false);
        const { error } = await sb.auth.updateUser({ password: v });
        if (error) return aviso(error.message, false);
        cerrarHoja(); aviso('Contraseña cambiada');
      };
    });
  }

  /* ---------------- v1.13.0: menú lateral y barra superior ---------------- */
  const $menu = document.getElementById('menu'), $barra = document.getElementById('barra'), $menuCapa = document.getElementById('menu-capa');
  function abrirMenu(si) { document.body.classList.toggle('menu-abierto', !!si); $menuCapa.hidden = !si; }
  $menuCapa.onclick = () => abrirMenu(false);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-abierto')) abrirMenu(false); });
  const ICO_MENU = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  function pintarMarco(r) {
    document.body.classList.add('con-menu');
    const item = (k, href, icono, txt, extra = '') => `<a class="m-item${k === r ? ' on' : ''}" href="${href}"${k === r ? ' aria-current="page"' : ''}>${ico(icono, 22, 'currentColor', 1.8)}<span class="m-txt">${txt}${extra}</span></a>`;
    const correo = (yo && yo.email) || (sesion && sesion.user && sesion.user.email) || '';
    const ini = correo.split('@')[0].split(/[._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '·';
    $menu.innerHTML = `
      <div class="m-logo"><a class="a-inicio" href="#/" title="Ir al inicio"><img class="logo-cab" src="marca/contacta_horizontal_oscuro.svg" alt="Contacta"></a></div>
      <nav class="m-nav">
        ${item('inicio', '#/', 'casa', 'Inicio')}
        ${item('alta', '#/alta', 'mas', 'Añadir proveedor')}
        ${item('papelera', '#/papelera', 'papelera', 'Papelera')}
        <button type="button" class="m-item" id="m-mapa">${ico('pin', 22, 'currentColor', 1.8)}<span class="m-txt">Mapa</span></button>
        <hr>
        ${esAdmin() ? item('admin', '#/admin', 'ajustes', 'Administración', '<small>Solo administradores</small>') : ''}
        ${item('cuenta', '#/cuenta', 'contacto', 'Mi cuenta / Salir')}
      </nav>
      <div class="m-idioma"><span>Idioma</span>${I18.boton('idioma-oscuro')}</div>`;
    $barra.innerHTML = `
      <button type="button" class="b-menu" aria-label="Abrir menú">${ICO_MENU}</button>
      <a class="a-inicio b-logo" href="#/" title="Ir al inicio"><img class="logo-cab" src="marca/contacta_horizontal_blanco.svg" alt="Contacta"></a>
      <a class="logos-mini a-inicio" href="#/" title="Ir al inicio"><img src="${IMG.bpLinea}" alt="Bosch Pascual"><img src="${IMG.recop}" alt="RECOP"><img src="${IMG.munne}" alt="Munné"><img src="${IMG.conscat}" alt="Conscat"></a>
      <div class="b-der">
        ${I18.boton('idioma-barra')}
        <a class="b-anadir" href="#/alta" aria-label="Añadir proveedor" title="Añadir proveedor">${ico('mas', 20, '#fff', 2.4)}</a>
        <a class="b-yo" href="#/cuenta" title="${esc(correo || 'Mi cuenta')}">${esc(ini)}</a>
      </div>`;
    $barra.querySelector('.b-menu').onclick = () => abrirMenu(true);
    $menu.querySelector('a.m-item[href="#/"]').classList.add('a-inicio'); // «Inicio» hace la misma animación que el logo
    [$menu, $barra].forEach((c) => c.querySelectorAll('.a-inicio').forEach((a) => a.onclick = (e) => {
      e.preventDefault(); abrirMenu(false); const antes = E.rueda; irInicio(); lanzarMini(antes);
    }));
    $menu.querySelectorAll('a.m-item').forEach((a) => a.addEventListener('click', () => abrirMenu(false)));
    $menu.querySelector('#m-mapa').onclick = () => {
      abrirMenu(false);
      if (document.getElementById('resultados')) abrirMapaVista(); else { ir('#/'); setTimeout(abrirMapaVista, 120); }
    };
  }

  /* ---------------- Enrutado ---------------- */
  // #/            → inicio: buscador + categorías
  // #/f/FAM[/OF]  → una categoría (familia) y, si acaso, un oficio dentro
  // #/p/ID        → ficha de un proveedor (pantalla completa)
  const ruta = () => (location.hash.replace(/^#\/?/, '') || '').split('/');
  const ir = (h) => { location.hash = h; };
  let listaMontada = false; // se mantiene por compatibilidad con otras pantallas
  let ultimaLista = '#/';

  function pintar() {
    if (!sesion) { document.body.classList.remove('con-menu'); abrirMenu(false); return pintarAcceso(); }
    if (!D.cargado) return;
    const [r, id, id2] = ruta();
    pintarMarco({ '': 'inicio', f: 'inicio', p: 'inicio', editar: 'inicio' }[r] || r);
    listaMontada = false;
    if (r === 'p' && id) return pantallaSimple((el) => pintarFicha(el, IDX.porId.get(Number(id))));
    if (r === 'alta') return pantallaSimple((el) => pintarFormulario(el, null));
    if (r === 'editar' && id) return pantallaSimple((el) => pintarFormulario(el, IDX.porId.get(Number(id))));
    if (r === 'papelera') return pantallaSimple(pintarPapelera);
    if (r === 'admin' && esAdmin()) return pantallaSimple(pintarAdmin);
    if (r === 'cuenta') return pantallaSimple(pintarCuenta);
    E.fam = r === 'f' && id ? Number(id) : 0;
    E.of = r === 'f' && id2 ? Number(id2) : 0;
    ultimaLista = location.hash || '#/';
    const yaEstaba = document.getElementById('resultados') && document.getElementById('q');
    if (yaEstaba) { pintarResultados(); window.scrollTo(0, 0); return; }
    $app.innerHTML = `<div class="columna" id="pl"></div>`;
    pintarBuscador(document.getElementById('pl'));
  }
  function pantallaSimple(fn) {
    $app.innerHTML = `<div class="pantalla" id="ps"></div>`;
    fn(document.getElementById('ps')); window.scrollTo(0, 0);
  }
  // Vuelve al inicio de todo: sin búsqueda ni categoría, rueda arriba
  function irInicio() {
    E.q = ''; E.limite = 60; E.rueda = 0;
    const inp = document.getElementById('q'); if (inp) { inp.value = ''; const xb = document.getElementById('q-x'); if (xb) xb.hidden = true; }
    if (location.hash && location.hash !== '#/' && location.hash !== '#') ir('#/'); else pintarResultados();
    window.scrollTo(0, 0);
  }

  /* ---------------- Buscador ---------------- */
  const E = { q: '', fam: 0, of: 0, rueda: 0, prov: '', zona: null, orden: 'rec', soloTrab: false, verInact: false, limite: 60 };
  function familiasOrden() { return D.familias.slice().sort((a, b) => a.orden - b.orden); }
  function oficiosDeFam(famId) { return oficiosVivos().filter((o) => o.familia_id === famId).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')); }

  // Color suave por familia para avatares e iconos
  const TONOS = [['#E6F0E8', '#2F6B3C'], ['#E4EEF8', '#2C5A85'], ['#FBEFD9', '#8A5A12'], ['#F6E3E3', '#9A2F2F'], ['#ECE6F6', '#5B3F8C'], ['#E3F2F1', '#256B66'], ['#F3EBE3', '#6E4F33'], ['#EFEFEA', '#5A5A4A']];
  function tono(famNombre) {
    const fams = familiasOrden(); const i = fams.findIndex((f) => f.nombre === famNombre);
    return TONOS[(i < 0 ? 0 : i) % TONOS.length];
  }
  const iniciales = (s) => palabras(s).filter((w) => !/^\d+$/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '·';

  function pintarBuscador(el) {
    const offline = !enLinea();
    el.innerHTML = `
      <header class="cabecera con-foto">
        <div class="dir-titulo">
          <h1 class="titulo">Busca tu proveedor</h1>
          <p class="dir-sub">Busca, llama y comparte contactos y opiniones en un toque</p>
        </div>
        <div class="buscador">
          <div class="caja-busca">${ico('buscar', 20, '#5F6B73', 2.2)}
            <label for="q" class="oculto-vis">Buscar</label>
            <input id="q" type="text" placeholder="Buscar oficio, empresa, persona, obra…" autocomplete="off" enterkeyhint="search" value="${esc(E.q)}">
            <button class="borrar-busca" id="q-x" aria-label="Borrar búsqueda" ${E.q ? '' : 'hidden'}>${ico('x', 12, '#fff', 3)}</button>
          </div>
        </div>
        ${offline ? `<div class="aviso-offline">Sin conexión: estás viendo los datos guardados. Para añadir o editar hace falta conexión.</div>` : ''}
      </header>
      <div id="resultados"></div>`;
    const inp = el.querySelector('#q');
    const xb = el.querySelector('#q-x');
    const alEscribir = debounce(() => { E.q = inp.value; E.limite = 60; xb.hidden = !E.q; pintarResultados(); }, 120);
    inp.oninput = alEscribir;
    inp.onkeydown = (e) => { if (e.key === 'Escape') { inp.value = ''; alEscribir(); } };
    xb.onclick = () => { inp.value = ''; E.q = ''; xb.hidden = true; pintarResultados(); inp.focus(); };
    el.querySelectorAll('.a-inicio').forEach((a) => a.onclick = (e) => { e.preventDefault(); const antes = E.rueda; irInicio(); if (a.querySelector('.logo-cab')) lanzarMini(antes); });
    pintarResultados();
    if (ancho() && !E.fam) setTimeout(() => inp.focus({ preventScroll: true }), 50);
  }

  function filtrosHTML() {
    return `<div class="filtros">
          <button class="chip ${E.soloTrab ? 'on' : ''}" id="f-trab" aria-pressed="${E.soloTrab}">Trabajado con nosotros</button>
          <button class="chip ${E.verInact ? 'on' : ''}" id="f-inact" aria-pressed="${E.verInact}">Ver cerrados</button>
          <label class="sel-chip ${E.prov ? 'on' : ''}" title="Filtrar por provincia"><span class="oculto-vis">Provincia</span>
            <select id="f-prov"><option value="">Todas las provincias</option>${provincias().map((x) => `<option value="${esc(x.k)}" ${E.prov === x.k ? 'selected' : ''}>${esc(x.n)} (${x.c})</option>`).join('')}</select></label>
          <button class="chip chip-zona ${E.zona ? 'on' : ''}" id="f-zona" title="Ver en el mapa y marcar una zona">${ico('pin', 15, 'currentColor', 1.8)}<span>${E.zona ? `A ${E.zona.r} km de ${esc(E.zona.nombre)}` : 'Mapa'}</span></button>
          <label class="sel-chip ${E.orden !== 'rec' ? 'on' : ''}" title="Ordenar la lista"><span class="oculto-vis">Ordenar</span>
            <select id="f-orden"><option value="rec" ${E.orden === 'rec' ? 'selected' : ''}>Orden: recomendados</option>${E.zona ? `<option value="dist" ${E.orden === 'dist' ? 'selected' : ''}>Orden: más cercanos</option>` : ''}<option value="est" ${E.orden === 'est' ? 'selected' : ''}>Orden: más estrellas</option><option value="az" ${E.orden === 'az' ? 'selected' : ''}>Orden: nombre A-Z</option></select></label>
        </div>`;
  }
  function engancharFiltros(z) {
    const q = (s) => z.querySelector(s); if (!q('#f-trab')) return;
    q('#f-trab').onclick = () => { E.soloTrab = !E.soloTrab; pintarResultados(); };
    q('#f-inact').onclick = () => { E.verInact = !E.verInact; pintarResultados(); };
    q('#f-prov').onchange = (e) => { E.prov = e.target.value; pintarResultados(); };
    q('#f-orden').onchange = (e) => { E.orden = e.target.value; pintarResultados(); };
    q('#f-zona').onclick = () => abrirMapaVista();
    z.querySelectorAll('[data-ampliar]').forEach((b) => b.onclick = () => { if (E.zona) { E.zona.r = Number(b.dataset.ampliar); pintarResultados(); } });
  }
  function listaFiltrada() {
    let l = D.prov.filter((p) => !p.eliminado_en && (E.verInact || p.estado === 'activo'));
    if (E.soloTrab) l = l.filter((p) => p._trab);
    if (E.prov) l = l.filter((p) => norm(p.provincia) === E.prov);
    if (E.zona) {
      const z = E.zona;
      l = l.filter((p) => { if (p._lat == null) return false; p._dist = distKm(z.lat, z.lon, p._lat, p._lon); return p._dist <= z.r; });
    }
    return l;
  }
  /* ---------------- v1.12.2 — Filtro por zona (mapa y círculo) ---------------- */
  function distKm(la1, lo1, la2, lo2) {
    const R = 6371, r = Math.PI / 180, dLa = (la2 - la1) * r, dLo = (lo2 - lo1) * r;
    const a = Math.sin(dLa / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  // Municipio más cercano a un punto (para poner nombre al centro del círculo)
  function muniCercano(lat, lon) {
    let mejor = null, dm = Infinity;
    (D.munis || []).forEach((m) => { const d = distKm(lat, lon, m.lat, m.lon); if (d < dm) { dm = d; mejor = m; } });
    return mejor && dm < 30 ? mejor.nombre : 'el punto elegido';
  }
  let leafletListo = null;
  function cargarLeaflet() {
    if (window.L) return Promise.resolve();
    if (leafletListo) return leafletListo;
    leafletListo = new Promise((ok, mal) => {
      const css = document.createElement('link'); css.rel = 'stylesheet';
      css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
      const js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      js.onload = () => ok(); js.onerror = () => { leafletListo = null; mal(new Error('mapa')); }; document.head.appendChild(js);
    });
    return leafletListo;
  }
  const RADIOS = [5, 10, 25, 50, 100, 200];
  const radioSig = (r) => RADIOS.find((x) => x > r) || 0;
  // v1.12.3 — Sorpresa cuando no hay nadie en la zona: un desierto con una bola de paja rodando
  const FRASES_DESIERTO = [
    'Aquí no hay ni un alma. Solo pasa una bola de paja.',
    'Silencio absoluto. Ni un paleta a la vista.',
    'Zona virgen: ningún proveedor… de momento.',
    'Por aquí solo hay grillos. Y no hacen reformas.',
    'Ni grúas, ni furgonetas, ni nadie. Tranquilidad total.'
  ];
  function desiertoHTML(r, compacto) {
    const frase = FRASES_DESIERTO[Math.floor(Math.random() * FRASES_DESIERTO.length)];
    const sig = radioSig(r);
    return `<div class="desierto ${compacto ? 'compacto' : ''}">
      <svg class="desierto-esc" viewBox="0 0 320 110" aria-hidden="true">
        <circle class="d-sol" cx="262" cy="30" r="14" fill="#FFD27A"/>
        <path d="M0 92 Q80 82 160 90 T320 88 V110 H0Z" fill="#F4E3C3"/>
        <g class="d-cactus" fill="#A9AC1A"><rect x="56" y="48" width="12" height="46" rx="6"/><rect x="42" y="60" width="8" height="20" rx="4"/><rect x="42" y="72" width="18" height="8" rx="4"/><rect x="74" y="54" width="8" height="18" rx="4"/><rect x="64" y="64" width="18" height="8" rx="4"/></g>
        <g class="d-bola"><g class="d-giro"><circle cx="0" cy="0" r="11" fill="none" stroke="#C39A5B" stroke-width="2"/><path d="M-9 -4 Q0 4 9 -5 M-7 6 Q0 -6 8 7 M-2 -10 Q4 0 -3 10 M-10 2 Q-2 -2 10 1" fill="none" stroke="#B0884A" stroke-width="1.5" stroke-linecap="round"/></g></g>
      </svg>
      <p class="desierto-txt">${esc(frase)}</p>
      ${compacto ? (sig ? `<button class="chip on" data-ampliar="${sig}">Ampliar a ${sig} km</button>` : '') : `<div class="desierto-btns">${sig ? `<button class="btn-lleno" data-ampliar="${sig}">Ampliar a ${sig} km</button>` : ''}<a class="btn-texto fuerte" href="#/alta">Añadir proveedor</a></div>`}
    </div>`;
  }
  function hojaZona() {
    const ini = E.zona ? { ...E.zona } : { lat: null, lon: null, r: 25, nombre: '' };
    const st = { ...ini };
    abrirHoja(`<div class="hoja-barra"><button class="btn-texto" data-c>Cancelar</button><div class="hoja-titulo">Zona</div><button class="btn-texto fuerte" data-ok ${st.lat == null ? 'disabled' : ''}>Aplicar</button></div>
      <p class="zona-ayuda">Toca el mapa donde está la obra.</p>
      <div class="zona-mapa" id="zona-mapa"><div class="zona-cargando">Cargando mapa…</div></div>
      <div class="zona-pie">
        <div class="zona-radios" role="group" aria-label="Radio">${RADIOS.map((r) => `<button class="chip ${r === st.r ? 'on' : ''}" data-r="${r}">${r} km</button>`).join('')}</div>
        <div class="zona-info" id="zona-info"></div>
        <div class="zona-botones">
          <button class="zona-yo" data-yo>${ico('pin', 16, 'currentColor', 1.8)} Mi ubicación</button>
          ${E.zona ? '<button class="btn-texto zona-quitar" data-quitar>Quitar zona</button>' : ''}
        </div>
      </div>`, (h) => {
      h.classList.add('hoja-zona');
      const info = h.querySelector('#zona-info'), okB = h.querySelector('[data-ok]');
      let mapa = null, circ = null, cen = null;
      const base = () => { const g = E.zona; E.zona = null; const l = listaFiltrada(); E.zona = g; return l; };
      const contar = () => {
        if (st.lat == null) { info.textContent = 'Aún no has elegido un punto.'; return; }
        const n = base().filter((p) => p._lat != null && distKm(st.lat, st.lon, p._lat, p._lon) <= st.r).length;
        if (!n) {
          info.innerHTML = desiertoHTML(st.r, true);
          const b = info.querySelector('[data-ampliar]');
          if (b) b.onclick = () => { const r = Number(b.dataset.ampliar); const x = h.querySelector(`[data-r="${r}"]`); if (x) x.click(); };
          return;
        }
        info.innerHTML = `<b>${n}</b> proveedor${n === 1 ? '' : 'es'} a menos de ${st.r} km de ${esc(st.nombre)}`;
      };
      const dibujar = (centrar) => {
        if (!mapa || st.lat == null) return;
        const ll = [st.lat, st.lon];
        if (!circ) {
          circ = L.circle(ll, { radius: st.r * 1000, color: '#00758D', weight: 2, fillColor: '#00758D', fillOpacity: 0.12 }).addTo(mapa);
          cen = L.circleMarker(ll, { radius: 6, color: '#fff', weight: 2, fillColor: '#00758D', fillOpacity: 1 }).addTo(mapa);
        } else { circ.setLatLng(ll); circ.setRadius(st.r * 1000); cen.setLatLng(ll); }
        if (centrar) mapa.fitBounds(circ.getBounds(), { padding: [20, 20] });
        okB.disabled = false; contar();
      };
      const poner = (lat, lon, centrar) => { st.lat = lat; st.lon = lon; st.nombre = muniCercano(lat, lon); dibujar(centrar); };
      h.querySelector('[data-c]').onclick = cerrarHoja;
      okB.onclick = () => {
        if (st.lat == null) return;
        E.zona = { lat: st.lat, lon: st.lon, r: st.r, nombre: st.nombre }; E.orden = 'dist'; E.limite = 60;
        cerrarHoja(); pintarResultados();
      };
      const q = h.querySelector('[data-quitar]');
      if (q) q.onclick = () => { E.zona = null; if (E.orden === 'dist') E.orden = 'rec'; cerrarHoja(); pintarResultados(); };
      h.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
        st.r = Number(b.dataset.r);
        h.querySelectorAll('[data-r]').forEach((x) => x.classList.toggle('on', x === b));
        dibujar(true); if (st.lat == null) contar();
      });
      h.querySelector('[data-yo]').onclick = () => {
        if (!navigator.geolocation) return aviso('Este dispositivo no da la ubicación', false);
        info.textContent = 'Buscando tu ubicación…';
        navigator.geolocation.getCurrentPosition((pos) => poner(pos.coords.latitude, pos.coords.longitude, true),
          () => { aviso('No se ha podido obtener la ubicación', false); contar(); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
      };
      contar();
      cargarLeaflet().then(() => {
        const div = h.querySelector('#zona-mapa'); if (!div || !div.isConnected) return;
        div.innerHTML = '';
        mapa = L.map(div, { zoomControl: true, attributionControl: true }).setView([41.6, 1.7], 8);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(mapa);
        mapa.on('click', (e) => poner(e.latlng.lat, e.latlng.lng, false));
        setTimeout(() => { mapa.invalidateSize(); dibujar(true); }, 60);
      }).catch(() => {
        const div = h.querySelector('#zona-mapa');
        if (div) div.innerHTML = '<div class="zona-cargando">No se ha podido cargar el mapa. Hace falta conexión.</div>';
      });
    });
  }

  // v1.12.5 — Ver en el mapa los proveedores de un oficio: un punto por población con el número de proveedores
  // v1.12.8 — El botón «Mapa» de los filtros (sustituye a «Zona») abre el mapa con lo que se está viendo
  function abrirMapaVista() {
    let titulo = 'Todos los proveedores', pred = () => true;
    if (E.q.trim()) {
      const g = E.zona; E.zona = null; const ids = new Set(buscar(E.q, listaFiltrada()).map((p) => p.id)); E.zona = g;
      titulo = `«${E.q.trim()}»`; pred = (p) => ids.has(p.id);
    } else if (E.fam && IDX.fam.get(E.fam)) {
      const of = E.of ? IDX.of.get(E.of) : null;
      if (of) { titulo = of.nombre; pred = (p) => p._ofs.some((o) => o.id === of.id); }
      else { titulo = IDX.fam.get(E.fam).nombre; pred = (p) => p._ofs.some((o) => o.familia_id === E.fam); }
    } else if (E.rueda) {
      const f = familiasOrden()[E.rueda - 1];
      if (f) { titulo = f.nombre; pred = (p) => p._ofs.some((o) => o.familia_id === f.id); }
    }
    hojaMapaProv(null, titulo, null, pred);
  }
  function hojaMapaProv(listaVista, titulo, ofId, pred) {
    // v1.12.7 — En el mapa se ven todos los del oficio (sin la zona) y se puede marcar una zona tocando el mapa
    let lista = listaVista;
    if (ofId) pred = (p) => p._ofs.some((o) => o.id === ofId);
    if (pred) { const g = E.zona; E.zona = null; lista = listaFiltrada().filter(pred); E.zona = g; }
    const porMuni = new Map(); let sin = 0;
    lista.forEach((p) => {
      if (p._lat == null) { sin++; return; }
      const k = p._lat + ',' + p._lon;
      if (!porMuni.has(k)) porMuni.set(k, { lat: p._lat, lon: p._lon, nombre: p._muni || p.poblacion, items: [] });
      porMuni.get(k).items.push(p);
    });
    const puntos = [...porMuni.values()];
    const st = E.zona ? { ...E.zona } : { lat: null, lon: null, r: 25, nombre: '' };
    abrirHoja(`<div class="hoja-barra"><button class="btn-texto" data-c>Cerrar</button><div class="hoja-titulo">${esc(titulo)}</div><button class="btn-texto fuerte" data-ok ${st.lat == null ? 'disabled' : ''}>Aplicar zona</button></div>
      <p class="zona-ayuda">Toca un número para ver quién hay, o toca el mapa para marcar una zona.</p>
      <div class="zona-mapa" id="mp-mapa"><div class="zona-cargando">Cargando mapa…</div></div>
      <div class="zona-pie">
        <div class="zona-radios" role="group" aria-label="Radio">${RADIOS.map((r) => `<button class="chip ${r === st.r ? 'on' : ''}" data-r="${r}">${r} km</button>`).join('')}</div>
        <div class="zona-info" id="mp-info"></div>
        ${E.zona ? '<button class="btn-texto zona-quitar" data-quitar>Quitar zona</button>' : ''}
      </div>
      <div class="mp-lista" id="mp-lista"></div>`, (h) => {
      h.classList.add('hoja-zona');
      h.querySelector('[data-c]').onclick = cerrarHoja;
      const listaEl = h.querySelector('#mp-lista'), info = h.querySelector('#mp-info'), okB = h.querySelector('[data-ok]');
      let mapa = null, circ = null, cen = null, capaPts = [];
      const dentro = (pt) => st.lat == null || distKm(st.lat, st.lon, pt.lat, pt.lon) <= st.r;
      const contar = () => {
        if (st.lat == null) { info.innerHTML = `${lista.length - sin} en el mapa${sin ? ` · ${sin} sin población` : ''}.`; return; }
        const n = puntos.filter(dentro).reduce((a, pt) => a + pt.items.length, 0);
        if (!n) {
          info.innerHTML = desiertoHTML(st.r, true);
          const b = info.querySelector('[data-ampliar]');
          if (b) b.onclick = () => { const x = h.querySelector(`[data-r="${b.dataset.ampliar}"]`); if (x) x.click(); };
        } else info.innerHTML = `<b>${n}</b> proveedor${n === 1 ? '' : 'es'} a menos de ${st.r} km de ${esc(st.nombre)}`;
        capaPts.forEach(({ m, pt }) => { const el = m.getElement(); if (el) el.classList.toggle('fuera', !dentro(pt)); });
      };
      const dibujar = (centrar) => {
        if (!mapa || st.lat == null) return contar();
        const ll = [st.lat, st.lon];
        if (!circ) {
          circ = L.circle(ll, { radius: st.r * 1000, color: '#00758D', weight: 2, fillColor: '#00758D', fillOpacity: 0.10, interactive: false }).addTo(mapa);
          cen = L.circleMarker(ll, { radius: 6, color: '#fff', weight: 2, fillColor: '#00758D', fillOpacity: 1, interactive: false }).addTo(mapa);
        } else { circ.setLatLng(ll); circ.setRadius(st.r * 1000); cen.setLatLng(ll); }
        if (centrar) mapa.fitBounds(circ.getBounds(), { padding: [20, 20] });
        okB.disabled = false; contar();
      };
      const mostrar = (pt) => {
        listaEl.innerHTML = `<div class="mp-pob">${esc(pt.nombre)} · ${pt.items.length}</div>` + pt.items.sort(ordenProv).map((p) =>
          `<a class="mp-fila" href="#/p/${p.id}"><span>${esc(p.nombre)}</span>${p._n ? `<span class="mp-nota">${estrella('#E8A317', 12)} ${p._media.toFixed(1)}</span>` : ''}</a>`).join('');
        listaEl.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => cerrarHoja()));
      };
      h.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
        st.r = Number(b.dataset.r);
        h.querySelectorAll('[data-r]').forEach((x) => x.classList.toggle('on', x === b));
        dibujar(true);
      });
      okB.onclick = () => {
        if (st.lat == null) return;
        E.zona = { lat: st.lat, lon: st.lon, r: st.r, nombre: st.nombre }; E.orden = 'dist'; E.limite = 60;
        cerrarHoja(); pintarResultados();
      };
      const q = h.querySelector('[data-quitar]');
      if (q) q.onclick = () => { E.zona = null; if (E.orden === 'dist') E.orden = 'rec'; cerrarHoja(); pintarResultados(); };
      contar();
      cargarLeaflet().then(() => {
        const div = h.querySelector('#mp-mapa'); if (!div || !div.isConnected) return;
        div.innerHTML = '';
        mapa = L.map(div).setView([41.6, 1.7], 8);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(mapa);
        capaPts = puntos.map((pt) => {
          const n = pt.items.length, d = n > 99 ? 34 : n > 9 ? 30 : 26;
          const m = L.marker([pt.lat, pt.lon], { title: pt.nombre, icon: L.divIcon({ className: 'mp-punto', html: `<span>${n}</span>`, iconSize: [d, d] }) }).addTo(mapa);
          m.on('click', (e) => { L.DomEvent.stopPropagation(e); mostrar(pt); });
          return { m, pt };
        });
        mapa.on('click', (e) => { st.lat = e.latlng.lat; st.lon = e.latlng.lng; st.nombre = muniCercano(st.lat, st.lon); dibujar(false); });
        setTimeout(() => {
          mapa.invalidateSize();
          if (st.lat != null) dibujar(true);
          else if (capaPts.length) mapa.fitBounds(L.featureGroup(capaPts.map((x) => x.m)).getBounds(), { padding: [30, 30], maxZoom: 12 });
        }, 60);
        if (puntos.length === 1) mostrar(puntos[0]);
      }).catch(() => {
        const div = h.querySelector('#mp-mapa');
        if (div) div.innerHTML = '<div class="zona-cargando">No se ha podido cargar el mapa. Hace falta conexión.</div>';
      });
    });
  }

  // Provincias que hay en la base (sin distinguir mayúsculas ni acentos), de más a menos proveedores
  function provincias() {
    const m = new Map();
    D.prov.forEach((p) => { if (p.eliminado_en || !p.provincia) return; const k = norm(p.provincia); if (!k) return;
      if (!m.has(k)) m.set(k, { k, n: p.provincia.trim().toLowerCase().replace(/(^|[\s\-\/'·])(\p{L})/gu, (s, a, b) => a + b.toUpperCase()), c: 0 }); m.get(k).c++; });
    return [...m.values()].sort((a, b) => b.c - a.c || a.n.localeCompare(b.n, 'es'));
  }
  const ordenProv = (a, b) => {
    if (E.orden === 'dist' && E.zona) return (a._dist - b._dist) || a.nombre.localeCompare(b.nombre, 'es');
    if (E.orden === 'est') return (b._media - a._media) || (b._n - a._n) || a.nombre.localeCompare(b.nombre, 'es');
    if (E.orden === 'az') return a.nombre.localeCompare(b.nombre, 'es');
    return (b._trab - a._trab) || (b._media - a._media) || a.nombre.localeCompare(b.nombre, 'es');
  };
  function cuentas(base) {
    const porOf = new Map(); const porFam = new Map();
    base.forEach((p) => {
      const fams = new Set();
      p._ofs.forEach((o) => { porOf.set(o.id, (porOf.get(o.id) || 0) + 1); fams.add(o.familia_id); });
      fams.forEach((f) => porFam.set(f, (porFam.get(f) || 0) + 1));
    });
    return { porOf, porFam };
  }

  // v1.14.0 — Fotos de los oficios: carpeta oficios/, una por ID real (1-135). Los oficios nuevos
  // que se creen después no tienen foto y se quedan con el fondo del color de su familia.
  const conFoto = (id) => Number.isInteger(id) && id >= 1 && id <= 135;
  const fotoOficio = (id) => conFoto(id) ? `<img class="cat-img" src="oficios/${id}.webp" alt="" loading="lazy" decoding="async" width="480" height="360" onerror="this.remove()">` : '';
  function pintarResultados() {
    const z = document.getElementById('resultados'); if (!z) return;
    const cab = document.querySelector('.cabecera');
    if (cab) cab.style.setProperty('--foto', `url(oficios/${conFoto(E.of) ? E.of : 116}.webp)`);
    const base = listaFiltrada();
    const C = cuentas(base);
    if (E.q.trim()) return pintarBusqueda(z, base, C);
    if (E.fam && IDX.fam.get(E.fam)) return pintarCategoria(z, base, C);
    // Inicio: rueda de familias (filtra) + fichas de oficios con proveedores
    const fams = familiasOrden();
    const opciones = [{ id: 0, nombre: 'Todas las familias' }, ...fams];
    E.rueda = Math.min(E.rueda, opciones.length - 1);
    const ofs = [];
    fams.forEach((f) => oficiosDeFam(f.id).forEach((o) => { if (C.porOf.get(o.id)) ofs.push({ o, f }); }));
    z.innerHTML = `<div class="rueda-cab"><span class="etiqueta-sec">Familias · ${fams.length}</span><span style="font-size:13px;color:var(--sec)">Gira la rueda para filtrar los oficios</span></div><div id="rueda"></div>
      ${filtrosHTML()}
      <div class="seccion-cab"><h2 id="of-tit">Oficios</h2><span id="of-n"></span></div>
      ${!ofs.length && E.zona ? desiertoHTML(E.zona.r) : ''}
      <div class="rejilla">${ofs.map(({ o, f }) => {
        const fg = tono(f.nombre)[1]; const n = C.porOf.get(o.id) || 0;
        return `<a class="cat cat-foto" href="#/f/${f.id}/${o.id}" data-fam="${f.id}" title="${esc(f.nombre)}" style="background:${fg}">${fotoOficio(o.id)}
          <span class="cat-pie"><span class="cat-nombre">${esc(o.nombre)}</span><span class="cat-n">${n} proveedor${n === 1 ? '' : 'es'}</span></span></a>`;
      }).join('')}</div><div style="height:32px"></div>`;
    const filtrar = (i) => {
      const op = opciones[i]; let n = 0;
      z.querySelectorAll('.cat').forEach((c) => { const ver = !op.id || Number(c.dataset.fam) === op.id; c.hidden = !ver; if (ver) n++; });
      z.querySelector('#of-tit').textContent = op.id ? op.nombre : 'Oficios';
      z.querySelector('#of-n').textContent = n;
    };
    montarRueda(z.querySelector('#rueda'), opciones.map((x) => ({ label: x.nombre, icon: x.id ? icoFam(x.nombre, 20, 'currentColor') : '' })), E.rueda, true,
      (i) => { E.rueda = i; filtrar(i); }, (i) => { E.rueda = i; filtrar(i); });
    filtrar(E.rueda);
    engancharFiltros(z);
  }

  function pintarCategoria(z, base, C) {
    const f = IDX.fam.get(E.fam);
    const ofs = oficiosDeFam(f.id).filter((o) => C.porOf.get(o.id) || o.id === E.of);
    const [bg, fg] = tono(f.nombre);
    const elegidos = E.of ? ofs.filter((o) => o.id === E.of) : ofs;
    const grupos = elegidos.map((o) => ({ titulo: o.nombre, of: o.id, fam: f.nombre, items: base.filter((p) => p._ofs.some((x) => x.id === o.id)).sort(ordenProv) })).filter((g) => g.items.length);
    z.innerHTML = `
      <div class="cat-banda" style="background:${bg}">
      <div class="cat-cab">
        <a class="volver" href="#/">${ico('atras', 18, '#00758D', 2.2)}Categorías</a>
        <div class="cat-titulo"><span class="cat-ico" style="background:#fff">${icoFam(f.nombre, 26, fg)}</span><h2>${esc(f.nombre)}</h2></div>
      </div>
      <div class="oficios">
        <a class="chip ${E.of ? '' : 'on'}" href="#/f/${f.id}">Todos <span class="chip-n">${C.porFam.get(f.id) || 0}</span></a>
        ${ofs.map((o) => `<a class="chip ${E.of === o.id ? 'on' : ''}" href="#/f/${f.id}/${o.id}">${esc(o.nombre)} <span class="chip-n">${C.porOf.get(o.id) || 0}</span></a>`).join('')}
      </div>
      </div>
      ${filtrosHTML()}
      ${grupos.length ? gruposHTML(grupos) : E.zona ? desiertoHTML(E.zona.r) : `<div class="vacio"><p>No hay proveedores aquí${E.soloTrab ? ' con los que hayamos trabajado' : ''}.</p><a class="btn-lleno" href="#/alta">Añadir proveedor</a></div>`}
      <div style="height:32px"></div>`;
    engancharFiltros(z);
    engancharGrupos(z, grupos);
  }

  function pintarBusqueda(z, base, C) {
    const toks = palabras(E.q);
    // 1. Categorías: oficios y familias cuyo nombre o sinónimos coinciden
    const casa = (ws) => toks.length && toks.every((t) => puntuaToken(t, ws) >= 2);
    const ofsHit = oficiosVivos().filter((o) => casa(palabras(txtOf(o)))).filter((o) => C.porOf.get(o.id));
    const famsHit = familiasOrden().filter((f) => casa(palabras(txtFam(f))) && C.porFam.get(f.id));
    const idsOf = new Set(ofsHit.map((o) => o.id));
    // 2. Proveedores de esas categorías  ·  3. Otras coincidencias con proveedores
    const res = buscar(E.q, base);
    const deCat = base.filter((p) => p._ofs.some((o) => idsOf.has(o.id)));
    const setCat = new Set(deCat.map((p) => p.id));
    const otros = res.filter((p) => !setCat.has(p.id));
    if (E.orden !== 'rec') otros.sort(ordenProv);
    const grupos = ofsHit.map((o) => ({ titulo: o.nombre, of: o.id, fam: (IDX.fam.get(o.familia_id) || {}).nombre, items: deCat.filter((p) => p._ofs.some((x) => x.id === o.id)).sort(ordenProv) })).filter((g) => g.items.length);
    const vistaOtros = otros.slice(0, E.limite);
    if (!famsHit.length && !ofsHit.length && !otros.length) {
      z.innerHTML = (E.zona ? desiertoHTML(E.zona.r) : `<div class="vacio"><h2>Sin resultados</h2><p>Nada coincide con «${esc(E.q)}». ¿Lo conoces? Añádelo para el resto del equipo.</p><a class="btn-lleno" href="#/alta">Añadir proveedor</a></div>`) + (E.soloTrab || E.verInact || E.prov || E.zona ? filtrosHTML() : '');
      engancharFiltros(z);
      return;
    }
    const tarjetasCat = [
      ...famsHit.map((f) => { const top = oficiosDeFam(f.id).sort((a, b) => (C.porOf.get(b.id) || 0) - (C.porOf.get(a.id) || 0))[0]; return { href: `#/f/${f.id}`, nombre: f.nombre, sub: 'Familia', n: C.porFam.get(f.id), fam: f.nombre, foto: top && top.id }; }),
      ...ofsHit.map((o) => { const f = IDX.fam.get(o.familia_id) || {}; return { href: `#/f/${f.id}/${o.id}`, nombre: o.nombre, sub: f.nombre || '', n: C.porOf.get(o.id), fam: f.nombre, foto: o.id }; })
    ];
    z.innerHTML = `
      ${tarjetasCat.length ? `<div class="seccion-cab"><h2>Categorías</h2></div>
        <div class="rejilla">${tarjetasCat.map((c) => { const n = c.n || 0; return `<a class="cat cat-foto" href="${c.href}" title="${esc(c.sub)}" style="background:${tono(c.fam)[1]}">${fotoOficio(c.foto)}
          <span class="cat-pie"><span class="cat-nombre">${esc(c.nombre)}</span><span class="cat-n">${n} proveedor${n === 1 ? '' : 'es'}${c.sub === 'Familia' ? ' · Familia' : ''}</span></span></a>`; }).join('')}</div>` : ''}
      ${filtrosHTML()}
      ${grupos.length ? gruposHTML(grupos) : ''}
      ${vistaOtros.length ? `<div class="seccion-cab"><h2>${grupos.length ? 'Otras coincidencias' : 'Proveedores'}</h2><span>${otros.length}</span></div>
        <div class="tarjeta">${vistaOtros.map((p) => filaHTML(p)).join('')}</div>` : ''}
      ${otros.length > E.limite ? `<div class="mas"><button class="btn-blanco" id="ver-mas">Ver ${Math.min(otros.length - E.limite, 60)} más</button></div>` : ''}
      <div style="height:32px"></div>`;
    const vm = z.querySelector('#ver-mas'); if (vm) vm.onclick = () => { E.limite += 60; pintarResultados(); };
    z.querySelectorAll('a.cat').forEach((a) => a.addEventListener('click', () => {
      E.q = ''; E.limite = 60;
      const inp = document.getElementById('q'); if (inp) inp.value = '';
      const xb = document.getElementById('q-x'); if (xb) xb.hidden = true;
    }));
    engancharFiltros(z);
    engancharGrupos(z, grupos);
  }

  function gruposHTML(grupos) {
    return grupos.map((g, gi) => `
      <div class="seccion-cab"><h2>${esc(g.titulo)}</h2><span>${g.items.length}</span>
        <button class="copiar-todos" data-g="${gi}">${ico('copiar', 16, '#00758D')}<span>Copiar todos</span></button></div>
      <div class="tarjeta">${g.items.map((p) => filaHTML(p, g.fam)).join('')}</div>`).join('');
  }
  function engancharGrupos(z, grupos) {
    z.querySelectorAll('.copiar-todos').forEach((b) => b.onclick = async () => {
      const g = grupos[Number(b.dataset.g)];
      if (await copiarProveedores(g.items)) { b.innerHTML = ico('ok', 16, '#2F6B3C', 2.4) + '<span>Copiados</span>'; setTimeout(() => { b.innerHTML = ico('copiar', 16, '#00758D') + '<span>Copiar todos</span>'; }, 1500); aviso(`${g.items.length} proveedores copiados. Pégalos en la columna EMPRESA de la hoja del gremio.`); }
    });
    engancharFilas(z);
  }

  function filaHTML(p, famNombre) {
    const fam = famNombre || p._fam;
    const [bg, fg] = tono(fam);
    const moviles = partes(p.moviles);
    const telf = moviles[0] || partes(p.fijos)[0];
    const lugar = [p.poblacion, p.provincia && p.poblacion && norm(p.provincia) === norm(p.poblacion) ? '' : p.provincia].filter(Boolean).join(' · ');
    const oficios = p._ofs.map((o) => o.nombre).join(' · ');
    return `<div class="fila" data-id="${p.id}">
      <div class="fila-enlace" data-abrir="${p.id}" role="link" tabindex="0" title="Ver ficha">
        <span class="avatar" draggable="true" data-arrastrar="${esc(p.nombre)}" title="Arrastra al Excel (columna EMPRESA)" style="background:${bg};color:${fg}">${esc(iniciales(p.nombre))}</span>
        <span class="fila-txt">
          <span class="fila-nombre">${esc(p.nombre)}${btnCp(p.nombre, 'el nombre')}</span>
          ${oficios ? `<span class="fila-oficio">${esc(oficios)}</span>` : ''}
          ${p.personas ? `<span class="fila-persona fd">${ico('contacto', 14, '#8A949B', 2)}<span>${esc(p.personas)}</span>${btnCp(p.personas, 'la persona de contacto')}</span>` : ''}
          ${datosFila(p, true)}
          <span class="fila-meta">
            ${lugar ? `<span class="lugar">${ico('pin', 13, '#8A949B', 2)}${esc(lugar)}</span>` : ''}
            ${p.estado === 'inactivo' ? '<span class="pastilla inact">Cerrado</span>' : p._trab ? '<span class="pastilla trab">Trabajado con nosotros</span>' : ''}
            ${p.sin_verificar ? '<span class="pastilla sinv">Sin verificar</span>' : ''}
          </span>
          ${p.notas ? `<span class="fila-nota" title="${esc(p.notas)}">${ico('nota', 14, '#00758D', 2)}<span>${esc(p.notas)}</span></span>` : ''}
          <span class="fila-val">
            ${p._n ? `${estrellas(Math.round(p._media), 16)}<span class="val-num">${p._media.toFixed(1).replace('.', ',')}</span><span class="val-cuantas">(${p._n} valoraci${p._n === 1 ? 'ón' : 'ones'})</span>` : `<span class="val-cuantas">Sin valoraciones${p._ncom ? ` · ${p._ncom} comentario${p._ncom === 1 ? '' : 's'}` : ''}</span>`}
            ${p.eliminado_en ? '' : (() => { const mia = p._vals.find((v) => sesion && v.usuario_id === sesion.user.id); return `<button class="btn-valorar" data-valorar="${p.id}" title="${mia ? 'Cambiar mi valoración' : 'Valorar este proveedor'}">${mia ? (mia.estrellas ? `${estrella('#E8A317', 13)} Mi nota: ${mia.estrellas}` : `${ico('ok', 14, '#26323A', 2.4)} Mi comentario`) : `${ico('mas', 14, '#26323A', 2.4)} Valorar`}</button>`; })()}
          </span>
        </span>
      </div>
      <button class="btn-circ solo-ancho" data-copiar="${p.id}" aria-label="Copiar ${esc(p.nombre)}">${ico('copiar', 18, '#26323A')}<span class="btn-txt">Copiar</span></button>
      <a class="btn-circ" ${moviles[0] ? `href="https://wa.me/${telLink(moviles[0]).replace('+', '')}" target="_blank" rel="noopener"` : 'aria-disabled="true"'} aria-label="WhatsApp a ${esc(p.nombre)}">${ico('wa', 19, '#2F6B3C')}</a>
      <a class="btn-circ rojo" ${telf ? `href="tel:${esc(telLink(telf))}"` : 'aria-disabled="true"'} aria-label="Llamar a ${esc(p.nombre)}">${ico('tel', 19, '#fff')}<span class="btn-txt">Llamar</span></a>
    </div>`;
  }
  // Botón pequeño para copiar un dato suelto (nombre, persona, teléfono, correo).
  function btnCp(valor, que) {
    return `<button class="cp" data-cp="${esc(valor)}" title="Copiar ${que}" aria-label="Copiar ${que}: ${esc(valor)}">${ico('copiar2', 15, '#8A817A', 2)}</button>`;
  }
  function datosFila(p, sinPersona) {
    const d = [];
    if (p.personas && !sinPersona) d.push(`<span class="fd">${ico('contacto', 14, '#8A817A', 2)}<span>${esc(p.personas)}</span>${btnCp(p.personas, 'la persona de contacto')}</span>`);
    [...partes(p.moviles), ...partes(p.fijos)].forEach((x) => d.push(`<span class="fd"><a class="fd-link" href="tel:${esc(telLink(x))}">${ico('tel', 14, '#8A817A', 2)}<span>${esc(telBonito(x))}</span></a>${btnCp(telBonito(x), 'el teléfono')}</span>`));
    partes(p.emails).forEach((m) => d.push(`<span class="fd"><a class="fd-link" href="mailto:${esc(m)}">${ico('correo', 14, '#8A817A', 2)}<span>${esc(m)}</span></a>${btnCp(m, 'el correo')}</span>`));
    if (p.web) d.push(`<a class="fd fd-link" href="${esc(/^https?:/i.test(p.web) ? p.web : 'https://' + p.web)}" target="_blank" rel="noopener">${ico('web', 14, '#8A817A', 2)}<span>${esc(p.web.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''))}</span></a>`);
    return d.length ? `<span class="fila-datos">${d.join('')}</span>` : '';
  }
  function engancharFilas(z) {
    z.querySelectorAll('.fila[data-id]').forEach((f) => {
      f.addEventListener('click', (e) => {
        if (e.target.closest('a, button, [data-abrir]')) return;
        const sel = window.getSelection && String(window.getSelection()); if (sel && sel.length > 1) return;
        ir('#/p/' + f.dataset.id);
      });
    });
    z.querySelectorAll('[data-abrir]').forEach((b) => {
      b.onclick = (e) => {
        if (e.target.closest('a, button')) return; // teléfono, correo, web o valorar: actúan solos
        const sel = window.getSelection && String(window.getSelection()); if (sel && sel.length > 1) return; // seleccionando texto
        ir('#/p/' + b.dataset.abrir);
      };
      b.onkeydown = (e) => { if (e.key === 'Enter' && e.target === b) ir('#/p/' + b.dataset.abrir); };
    });
    z.querySelectorAll('[data-valorar]').forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const p = IDX.porId.get(Number(b.dataset.valorar)); if (!p) return;
      if (!enLinea()) return aviso('Sin conexión: para valorar hace falta conexión', false);
      hojaValorar(p, p._vals.find((v) => sesion && v.usuario_id === sesion.user.id));
    });
    z.querySelectorAll('[data-cp]').forEach((b) => b.onclick = async (e) => {
      e.preventDefault(); e.stopPropagation();
      const v = b.dataset.cp;
      if (await copiarTexto(v)) {
        b.classList.add('hecho'); b.innerHTML = ico('ok', 15, '#2F6B3C', 2.6);
        setTimeout(() => { b.classList.remove('hecho'); b.innerHTML = ico('copiar2', 15, '#8A817A', 2); }, 1400);
        aviso('Copiado: ' + v);
      } else aviso('No se ha podido copiar', false);
    });
    z.querySelectorAll('[data-copiar]').forEach((b) => b.onclick = async () => {
      const p = IDX.porId.get(Number(b.dataset.copiar));
      if (await copiarProveedores([p])) marcarCopiado(b, false);
    });
  }

  // Rueda tipo selector de iPhone: lista con «snap», difuminada arriba y abajo, infinita si loop.
  function montarRueda(cont, items, sel, loop, alCambiar, alEntrar) {
    const H = 46; const n = items.length; const rep = loop ? 3 : 1; const base = loop ? n : 0;
    cont.className = 'rueda';
    let html = '<div class="rueda-sel"></div><div class="rueda-lista" role="listbox" tabindex="0"><div class="rueda-pad"></div>';
    for (let r = 0; r < rep; r++) items.forEach((it, i) => { html += `<button class="rueda-item" role="option" data-i="${i}" data-k="${r * n + i}" tabindex="-1"><span class="ico-rueda">${it.icon || ''}</span><span>${esc(it.label)}</span>${it.chev ? `<span class="chev">${ico('chev', 16, '#A39A93', 2.4)}</span>` : ''}</button>`; });
    html += '<div class="rueda-pad"></div></div>';
    cont.innerHTML = html;
    const lista = cont.querySelector('.rueda-lista');
    const els = [...lista.querySelectorAll('.rueda-item')];
    let actual = sel; let raf = 0; let tFin;
    const pintarRot = () => {
      raf = 0; const c = lista.scrollTop / H;
      els.forEach((b, k) => {
        const d = k - c; const a = Math.abs(d);
        if (a > 5) { b.style.opacity = '0'; return; }
        b.style.transform = `perspective(500px) rotateX(${(-d * 17).toFixed(1)}deg) scale(${(1 - Math.min(a, 4) * 0.05).toFixed(3)})`;
        b.style.opacity = String(Math.max(0, 1 - a * 0.22).toFixed(2));
        b.classList.toggle('sel', a < 0.5); b.setAttribute('aria-selected', a < 0.5);
      });
    };
    const fin = () => {
      let k = Math.round(lista.scrollTop / H);
      const i = ((k % n) + n) % n;
      if (loop && (k < n || k >= 2 * n)) { k = n + i; lista.scrollTop = k * H; pintarRot(); }
      if (i !== actual) { actual = i; alCambiar(i); }
    };
    lista.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(pintarRot); clearTimeout(tFin); tFin = setTimeout(fin, 130); }, { passive: true });
    lista.scrollTop = (base + sel) * H; pintarRot();
    lista.addEventListener('click', (e) => {
      const b = e.target.closest('.rueda-item'); if (!b) return;
      const k = Number(b.dataset.k); const i = Number(b.dataset.i);
      if (b.classList.contains('sel')) { if (alEntrar) alEntrar(i); }
      else lista.scrollTo({ top: k * H, behavior: 'smooth' });
    });
    lista.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); lista.scrollBy({ top: e.key === 'ArrowDown' ? H : -H, behavior: 'smooth' }); }
      if (e.key === 'Enter' && alEntrar) alEntrar(actual);
    });
  }

  /* ---------------- Ficha ---------------- */
  const abiertas = new Set();
  function pintarFicha(el, p) {
    if (!p || (p.eliminado_en && !esAdmin() && Date.now() - new Date(p.eliminado_en) > DIAS_PAPELERA * 864e5)) {
      el.innerHTML = `<div class="barra-nav"><a class="btn-texto" href="#/">${ico('atras', 22, '#26323A', 2.2)}Contacta</a></div><div class="vacio"><h2>Este proveedor no existe</h2><p>Puede que lo hayan eliminado.</p></div>`; return;
    }
    const famN = p._fam; const moviles = partes(p.moviles); const fijos = partes(p.fijos); const emails = partes(p.emails);
    const telf = moviles[0] || fijos[0]; const mia = p._vals.find((v) => sesion && v.usuario_id === sesion.user.id);
    const borrado = !!p.eliminado_en;
    el.classList.add('pantalla-ficha');
    // Reparto de estrellas (5 → 1) calculado con las valoraciones reales
    const reparto = [5, 4, 3, 2, 1].map((k) => { const c = p._vals.filter((v) => Math.round(v.estrellas) === k).length; return { k, c, pc: p._n ? Math.round(c * 100 / p._n) : 0 }; });
    const media = p._n ? p._media.toFixed(1).replace('.', ',') : '';
    el.innerHTML = `
      <div class="barra-nav"><a class="btn-texto" href="${esc(ultimaLista)}">${ico('atras', 22, '#26323A', 2.2)}Volver</a><span></span>
        ${borrado ? '' : `<span class="fi-botones"><a class="btn-texto fi-editar" href="#/editar/${p.id}" title="Nombre, oficios y empresa cerrada">${ico('editar', 18, 'currentColor', 2)}Más cambios</a><button class="btn-texto fi-eliminar" id="a-eliminar2">${ico('papelera', 18, 'currentColor', 2)}Eliminar</button></span>`}</div>
      ${borrado ? `<div class="marca-sinv" style="border-style:solid;background:#FFF4D6;color:#6B5310">${ico('papelera', 18, '#6B5310', 1.8)}<span>Está en la papelera. <a href="#/papelera" style="text-decoration:underline">Ver papelera</a></span></div>` : ''}
      <div class="identidad ficha-color" style="background:${tono(famN)[0]}">
        <div class="ficha-avatar" style="color:${tono(famN)[1]}">${esc(iniciales(p.nombre))}<span class="ficha-fam" title="${esc(famN || '')}">${icoFam(famN, 16, tono(famN)[1])}</span></div>
        <h1 class="nombre-grande">${esc(p.nombre)}</h1>
        <div class="subtitulo ficha-oficios">${p._ofs.length ? p._ofs.map((o) => `<span class="ficha-of" style="color:${tono(famN)[1]}">${esc(o.nombre)}</span>`).join('') : '<span>Sin oficio</span>'}</div>
        <div class="subtitulo">${p.estado === 'inactivo' ? '<span class="pastilla inact">Empresa cerrada</span>' : p._trab ? '<span class="pastilla trab">Trabajado con nosotros</span>' : '<span class="pastilla ref">Referencia</span>'}
          ${p.sin_verificar ? '<span class="pastilla sinv" title="No se pudo confirmar que siga activa">Sin verificar</span>' : ''}</div>
        ${p._n ? `<div class="fi-nota"><b>${media}${estrella('#F2A900', 26)}</b><span>Valoración media</span><small>(${p._n} valoraci${p._n === 1 ? 'ón' : 'ones'})</small></div>` : ''}
      </div>
      <div class="acciones">
        <a class="accion rojo" ${telf ? `href="tel:${esc(telLink(telf))}" aria-label="Llamar al ${esc(telBonito(telf))}"` : 'aria-disabled="true"'}><span class="acc-ico">${ico('tel', 20, '#fff')}</span><span class="acc-txt">Llamar${telf ? `<small class="acc-num">${esc(telBonito(telf).replace(/^\+34 /, ''))}</small>` : ''}</span></a>
        <a class="accion" ${moviles[0] ? `href="https://wa.me/${telLink(moviles[0]).replace('+', '')}" target="_blank" rel="noopener" aria-label="WhatsApp al ${esc(telBonito(moviles[0]))}"` : 'aria-disabled="true"'}><span class="acc-ico" style="background:#E3F5EA">${ico('wa', 20, '#1E8E4E')}</span><span class="acc-txt">WhatsApp${moviles[0] ? `<small class="acc-num">${esc(telBonito(moviles[0]).replace(/^\+34 /, ''))}</small>` : ''}</span></a>
        <a class="accion" ${emails[0] ? `href="mailto:${esc(emails[0])}" title="${esc(emails[0])}" aria-label="Escribir a ${esc(emails[0])}"` : 'aria-disabled="true"'}><span class="acc-ico" style="background:#E3F8FA">${ico('correo', 20, '#00758D')}</span><span class="acc-txt">Correo${emails[0] ? `<small class="acc-num">${esc(emails[0])}</small>` : ''}</span></a>
        <button class="accion" id="a-copiar"><span class="acc-ico" style="background:#F3F5D9">${ico('copiar', 20, '#7E8A12')}</span><span>Copiar</span></button>
        <button class="accion" id="a-vcf"><span class="acc-ico" style="background:#E2EEF8">${ico('contacto', 20, '#007BAC')}</span><span>Guardar en contactos</span></button>
        <button class="accion" id="a-compartir"><span class="acc-ico" style="background:#FDE6EA">${ico('compartir', 20, '#E0284F')}</span><span>Compartir</span></button>
      </div>
      ${p.sin_verificar ? `<div class="marca-sinv" style="margin-top:12px">${ico('info', 18, '#5F6B73', 1.8)}<span>No pudimos confirmar que siga activa. Si hablas con ellos, edita o valora la ficha y la marca desaparece.</span></div>` : ''}
      <div class="fi-cols"><div class="fi-izq">
      ${fichaEditableHTML(p, borrado || !enLinea())}
      </div><div class="fi-der">
      <div class="seccion"><span class="etiqueta-sec">Valoraciones</span>
        ${p._n ? `<span style="display:flex;align-items:center;gap:4px;font-size:15px;font-weight:600">${estrella('#E8A317', 14)}${p._media.toFixed(1).replace('.', ',')}<span style="font-weight:400;color:var(--sec)">· ${p._n}</span></span>` : ''}</div>
      ${p._n ? `<div class="tarjeta fi-reparto"><div class="fi-media"><b>${media}${estrella('#F2A900', 22)}</b><span>Valoración media</span><small>(${p._n} valoraci${p._n === 1 ? 'ón' : 'ones'})</small></div>
        <div class="fi-barras">${reparto.map((r) => `<div class="fi-barra"><span>${r.k} ${estrella('#F2A900', 12)}</span><i><em style="width:${r.pc}%"></em></i><span>${r.pc} %</span></div>`).join('')}</div></div>
        ` : `<div class="ayuda" style="padding-top:0">Nadie la ha valorado todavía.</div>`}
      ${p._vals.length ? `<div class="tarjeta" style="margin-top:10px">${p._vals.map((v) => valoracionHTML(v)).join('')}</div>` : ''}
      ${borrado ? '' : `<div style="margin:10px 20px 0"><button class="btn-blanco" id="a-valorar">${ico(mia ? 'ok' : 'mas', 18, '#26323A')}${mia ? 'Cambiar mi valoración' : 'Añadir valoración'}</button></div>`}
      </div></div>
      <div class="pie">Añadido por ${esc(nombreUsuario(p.creado_por, p.creado_por_texto))} · ${fecha(p.created_at)}${p.updated_at && p.updated_at !== p.created_at ? ` · Última edición ${hace(p.updated_at)}` : ''}</div>
      ${borrado ? '' : `<div style="margin:22px 20px 0"><button class="btn-blanco btn-peligro" id="a-eliminar">${ico('papelera', 18, '#B4151B', 1.8)}Eliminar proveedor</button></div>`}
      <div style="height:32px"></div>`;
    el.querySelectorAll('[data-copia]').forEach((b) => b.onclick = async () => { if (await copiarTexto(b.dataset.copia)) marcarCopiado(b, true); });
    el.querySelector('#a-copiar').onclick = async (e) => { if (await copiarProveedores([p])) { marcarCopiado(e.currentTarget, true); aviso('Copiado. Pégalo en la columna EMPRESA de la hoja del gremio.'); } };
    el.querySelector('#a-vcf').onclick = () => descargarVcf(p);
    el.querySelector('#a-compartir').onclick = () => compartir(p);
    const bv = el.querySelector('#a-valorar'); if (bv) bv.onclick = () => hojaValorar(p, mia);
    const be = el.querySelector('#a-eliminar'); if (be) be.onclick = () => eliminar(p);
    const be2 = el.querySelector('#a-eliminar2'); if (be2) be2.onclick = () => eliminar(p);
    el.querySelectorAll('.valoracion > button').forEach((b) => b.onclick = () => {
      const v = b.parentElement; const id = v.dataset.v;
      if (abiertas.has(id)) abiertas.delete(id); else abiertas.add(id);
      v.classList.toggle('abierta'); v.querySelector('.val-det').hidden = !v.classList.contains('abierta');
      b.setAttribute('aria-expanded', v.classList.contains('abierta'));
    });
    el.querySelectorAll('[data-borrar-val]').forEach((b) => b.onclick = async () => {
      if (!await confirmar('¿Borrar esta valoración?', 'Se quitará de la ficha.', 'Borrar', true)) return;
      if (!enLinea()) return aviso('Sin conexión', false);
      const { error } = await sb.from('valoraciones').delete().eq('id', Number(b.dataset.borrarVal));
      if (error) return aviso('No se ha podido borrar: ' + error.message, false);
      aviso('Valoración borrada'); await cargarDatos(); pintar();
    });
    if (!borrado) engancharEdicion(el, p);
  }

  /* ---------------- v1.19.0 — Ficha editable ----------------
     Cada dato se cambia en la misma ficha y se guarda solo al salir de la casilla.
     El nombre, los oficios y «empresa cerrada» siguen en el formulario («Más cambios»). */
  const CAMPOS_ED = {
    personas: { k: 'Persona de contacto', ico: 'contacto' },
    moviles: { k: 'Móvil', ico: 'tel', tipo: 'tel', multi: true, otro: 'Añadir otro móvil', copiar: true },
    fijos: { k: 'Teléfono fijo', ico: 'tel', tipo: 'tel', multi: true, otro: 'Añadir otro fijo', copiar: true },
    emails: { k: 'Correo', ico: 'correo', tipo: 'email', multi: true, otro: 'Añadir otro correo', copiar: true },
    web: { k: 'Web', ico: 'web', tipo: 'url' },
    poblacion: { k: 'Población', ico: 'pin' },
    provincia: { k: 'Provincia' },
    cif: { k: 'CIF', copiar: true },
    recomendado_por: { k: 'Recomendado por' },
    notas: { k: 'Observaciones' }
  };
  function normCampo(campo, txt) {
    const s = String(txt || '').trim();
    if (campo === 'moviles' || campo === 'fijos') return partes(s.replace(/,|\//g, ';')).map(telBonito).join('; ') || null;
    if (campo === 'emails') return partes(s.replace(/,|\s+/g, ';')).map((x) => x.toLowerCase()).join('; ') || null;
    if (campo === 'cif') return s.toUpperCase().replace(/[\s.-]/g, '') || null;
    return s || null;
  }
  function filaEd(campo, valor, ro, otro) {
    const c = CAMPOS_ED[campo];
    let href = '', txt = '';
    if (valor && c.tipo === 'tel') { href = 'tel:' + telLink(valor); txt = 'Llamar al ' + valor; }
    if (valor && c.tipo === 'email') { href = 'mailto:' + valor; txt = 'Escribir a ' + valor; }
    if (valor && c.tipo === 'url') { href = /^https?:/i.test(valor) ? valor : 'https://' + valor; txt = 'Abrir la web'; }
    const icono = !c.ico || otro ? '<span class="dato-ico"></span>' : href
      ? `<a class="dato-ico ico-${c.ico} ico-accion" href="${esc(href)}" ${c.tipo === 'url' ? 'target="_blank" rel="noopener"' : ''} aria-label="${esc(txt)}" title="${esc(txt)}">${ico(c.ico, 18, 'currentColor', 1.9)}</a>`
      : `<span class="dato-ico ico-${c.ico}">${ico(c.ico, 18, 'currentColor', 1.9)}</span>`;
    const attrs = c.tipo === 'tel' ? 'type="tel" inputmode="tel"'
      : c.tipo === 'email' ? 'type="text" inputmode="email" autocapitalize="off"'
      : c.tipo === 'url' ? 'type="text" inputmode="url" autocapitalize="off"'
      : campo === 'cif' ? 'type="text" autocapitalize="characters"' : 'type="text"';
    return `<div class="dato con-ico dato-ed${otro ? ' dato-otro' : ''}">${icono}
      <label class="dato-txt"><span class="k">${esc(c.k)}</span><input class="v ed" data-campo="${campo}" ${attrs} value="${esc(valor || '')}" placeholder="${esc(otro ? c.otro : 'Añadir')}" autocomplete="off" spellcheck="false" enterkeyhint="done" ${ro ? 'readonly' : ''}></label>
      ${valor && c.copiar ? `<button class="btn-copiar" data-copia="${esc(valor)}" aria-label="Copiar ${esc(c.k.toLowerCase())}">${ico('copiar', 16, '#26323A')}<span>Copiar</span></button>` : ''}</div>`;
  }
  function fichaEditableHTML(p, ro) {
    const filas = [];
    const una = (campo, valor) => { if (valor || !ro) filas.push(filaEd(campo, valor, ro)); };
    const varias = (campo, lista) => {
      lista.forEach((v) => filas.push(filaEd(campo, v, ro)));
      if (!ro) filas.push(filaEd(campo, '', ro, lista.length > 0));
    };
    una('personas', p.personas);
    varias('moviles', partes(p.moviles).map(telBonito));
    varias('fijos', partes(p.fijos).map(telBonito));
    varias('emails', partes(p.emails));
    una('web', p.web); una('poblacion', p.poblacion); una('provincia', p.provincia);
    una('cif', p.cif); una('recomendado_por', p.recomendado_por);
    const ayuda = ro ? (p.eliminado_en ? '' : 'Sin conexión: no se puede cambiar') : 'Toca para cambiar · se guarda solo';
    return `${filas.length ? `<div class="seccion"><span class="etiqueta-sec">Contacto</span>${ayuda ? `<span class="sec-ayuda">${ayuda}</span>` : ''}</div><div class="tarjeta">${filas.join('')}</div>` : ''}
      ${p.notas || !ro ? `<div class="seccion"><span class="etiqueta-sec">Observaciones</span></div><div class="tarjeta"><textarea class="texto-bloque ed ed-notas" data-campo="notas" rows="2" placeholder="Añadir observaciones" aria-label="Observaciones" ${ro ? 'readonly' : ''}>${esc(p.notas || '')}</textarea></div>` : ''}`;
  }
  async function guardarCampo(p, campo, valor) {
    const { data, error } = await sb.from('proveedores').update({ [campo]: valor }).eq('id', p.id).select().single();
    if (error) { aviso('No se ha podido guardar: ' + error.message, false); return false; }
    Object.assign(p, data); indexar();
    return true;
  }
  function avisoDeshacer(txt, alDeshacer, ms = 6000) {
    const el = document.getElementById('aviso');
    el.innerHTML = ico('ok', 16, '#fff', 2.6) + `<span>${esc(txt)}</span><button type="button" class="aviso-deshacer">Deshacer</button>`;
    el.hidden = false; clearTimeout(tAviso);
    el.querySelector('.aviso-deshacer').onclick = () => { clearTimeout(tAviso); el.hidden = true; alDeshacer(); };
    tAviso = setTimeout(() => { el.hidden = true; }, ms);
  }
  function engancharEdicion(el, p) {
    const zona = el.querySelector('.fi-cols'); if (!zona) return;
    const enFoco = () => el.contains(document.activeElement) && document.activeElement.classList.contains('ed');
    // Se repinta la ficha (formato de teléfonos, «Llamar», casilla «Añadir otro»…) cuando ya no se está escribiendo
    const repintar = () => {
      if (!el.isConnected || enFoco()) return;
      el._pendiente = false; const y = window.scrollY; pintarFicha(el, p); window.scrollTo(0, y);
    };
    const quizaRepintar = () => setTimeout(() => { if (el._pendiente) repintar(); }, 0);
    const crecer = (t) => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };
    zona.querySelectorAll('textarea.ed').forEach((t) => { crecer(t); t.addEventListener('input', () => crecer(t)); });
    zona.addEventListener('focusout', quizaRepintar);
    zona.addEventListener('keydown', (e) => {
      if (!e.target.classList || !e.target.classList.contains('ed')) return;
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); }
      if (e.key === 'Escape') { e.target.value = e.target.defaultValue; e.target.blur(); }
    });
    zona.addEventListener('change', async (e) => {
      const inp = e.target; if (!inp.classList || !inp.classList.contains('ed') || inp.readOnly) return;
      const campo = inp.dataset.campo; const c = CAMPOS_ED[campo];
      const bruto = c.multi ? [...zona.querySelectorAll(`.ed[data-campo="${campo}"]`)].map((x) => x.value).join('; ') : inp.value;
      const nuevo = normCampo(campo, bruto); const antes = p[campo] || null;
      if (nuevo === normCampo(campo, antes)) { el._pendiente = true; return quizaRepintar(); }
      if (!enLinea()) { inp.value = inp.defaultValue; return aviso('Sin conexión: no se ha guardado', false); }
      const sinvAntes = !!p.sin_verificar;
      if (!await guardarCampo(p, campo, nuevo)) { inp.value = inp.defaultValue; return; }
      el._pendiente = true; quizaRepintar();
      avisoDeshacer('Cambio guardado', async () => {
        if (!enLinea()) return aviso('Sin conexión: no se puede deshacer', false);
        if (!await guardarCampo(p, campo, antes)) return;
        if (sinvAntes && !p.sin_verificar) await guardarCampo(p, 'sin_verificar', true);
        aviso('Cambio deshecho'); el._pendiente = true; quizaRepintar();
      });
    });
  }
  function datoCopiable(k, v, href) {
    return `<div class="dato"><div class="dato-txt"><span class="k">${esc(k)}</span>${href ? `<a class="v" href="${esc(href)}">${esc(v)}</a>` : `<span class="v">${esc(v)}</span>`}</div>
      <button class="btn-copiar" data-copia="${esc(v)}" aria-label="Copiar ${esc(k.toLowerCase())}">${ico('copiar', 16, '#26323A')}<span>Copiar</span></button></div>`;
  }
  function valoracionHTML(v) {
    const ab = abiertas.has(String(v.id));
    const puedo = sesion && (v.usuario_id === sesion.user.id || esAdmin());
    return `<div class="valoracion ${ab ? 'abierta' : ''}" data-v="${v.id}">
      <button aria-expanded="${ab}"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px">
        <span style="font-size:16px;font-weight:600">${esc(v.obra || nombreUsuario(v.usuario_id))}</span>
        <span style="font-size:13px;color:var(--sec)">${esc(nombreUsuario(v.usuario_id))}${v.empresa ? ' · ' + esc(v.empresa) : ''} · ${fecha(v.updated_at || v.created_at)}</span>
        ${v.estrellas ? '' : `<span style="font-size:15px;white-space:normal;text-align:left">${esc(v.comentario || '')}</span>`}</div>
        ${v.estrellas ? estrellas(v.estrellas) : '<span class="pastilla ref">Comentario</span>'}<span class="chev-rot">${ico('chev', 16, '#A39A93', 2.2)}</span></button>
      <div class="val-det" ${ab ? '' : 'hidden'}>
        ${!v.estrellas ? '<div style="color:var(--sec)">Comentario sin valorar: no cuenta para la nota.</div>' : v.comentario ? `<div>${esc(v.comentario)}</div>` : '<div style="color:var(--sec)">Sin comentario.</div>'}
        ${puedo ? `<div><button class="btn-texto btn-peligro" style="padding:0;font-size:14px" data-borrar-val="${v.id}">Borrar ${v.estrellas ? 'valoración' : 'comentario'}</button></div>` : ''}
      </div></div>`;
  }

  /* --- Contactos, compartir --- */
  function vcfDe(p) {
    const l = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
    const persona = (p.personas || '').split(/\s*[\/;,]\s*/)[0] || '';
    const v = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${l(persona ? persona + ' (' + p.nombre + ')' : p.nombre)}`, `N:${l(persona || p.nombre)};;;;`, `ORG:${l(p.nombre)}`];
    if (p._ofs.length) v.push(`TITLE:${l(p._ofs.map((o) => o.nombre).join(', '))}`);
    partes(p.moviles).forEach((t) => v.push(`TEL;TYPE=CELL:${telLink(t)}`));
    partes(p.fijos).forEach((t) => v.push(`TEL;TYPE=WORK:${telLink(t)}`));
    partes(p.emails).forEach((m) => v.push(`EMAIL;TYPE=WORK:${l(m)}`));
    if (p.web) v.push(`URL:${l(p.web)}`);
    if (p.poblacion || p.provincia) v.push(`ADR;TYPE=WORK:;;;${l(p.poblacion)};${l(p.provincia)};;España`);
    v.push(`NOTE:${l(T('Proveedor de Contacta') + (p.personas ? ' · ' + T('Contacto: ') + p.personas : ''))}`, 'END:VCARD');
    return v.join('\r\n');
  }
  const archivoVcf = (p) => new File([vcfDe(p)], (p.nombre.replace(/[^\w\- ]+/g, '').trim() || 'proveedor') + '.vcf', { type: 'text/vcard' });
  function descargarVcf(p) {
    const f = archivoVcf(p); const url = URL.createObjectURL(f);
    const a = document.createElement('a'); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    aviso('Abre el archivo para guardarlo en tus contactos');
  }
  function textoFicha(p) {
    const t = [p.nombre];
    if (p._ofs.length) t.push(p._ofs.map((o) => o.nombre).join(', '));
    if (p.personas) t.push(T('Contacto: ') + p.personas);
    [...partes(p.moviles), ...partes(p.fijos)].forEach((x) => t.push(T('Tel: ') + telBonito(x)));
    partes(p.emails).forEach((x) => t.push(T('Email: ') + x));
    if (p.web) t.push(T('Web: ') + p.web);
    if (p.poblacion || p.provincia) t.push([p.poblacion, p.provincia].filter(Boolean).join(', '));
    return t.join('\n');
  }
  async function compartir(p) {
    const texto = textoFicha(p);
    if (navigator.share) {
      try {
        const f = archivoVcf(p);
        if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ title: p.nombre, text: texto, files: [f] });
        else await navigator.share({ title: p.nombre, text: texto });
        return;
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    abrirHoja(`<div class="hoja-asa"></div><div class="hoja-barra"><span></span><div class="hoja-titulo">Compartir</div><button class="btn-texto" data-c>Cerrar</button></div>
      <div class="tarjeta" style="margin-top:10px"><div class="texto-bloque">${esc(texto)}</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 20px 0">
        <button class="btn-blanco" id="sh-copiar">${ico('copiar', 18, '#26323A')}Copiar</button>
        <a class="btn-blanco" href="mailto:?subject=${encodeURIComponent(T('Proveedor: ') + p.nombre)}&body=${encodeURIComponent(texto)}">${ico('correo', 18, '#26323A')}Enviar por correo</a>
      </div>`, (h) => {
      h.querySelector('[data-c]').onclick = cerrarHoja;
      h.querySelector('#sh-copiar').onclick = async (e) => { if (await copiarTexto(texto)) marcarCopiado(e.currentTarget, true); };
    });
  }

  /* --- Valorar --- */
  function hojaValorar(p, mia) {
    let n = mia ? mia.estrellas || 0 : 0;
    const obras = [...new Set(D.vals.map((v) => (v.obra || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
    abrirHoja(`<div class="hoja-asa"></div>
      <div class="hoja-barra"><button class="btn-texto" data-c>Cancelar</button><div class="hoja-titulo">Valorar</div><button class="btn-texto fuerte" id="v-pub" disabled>Publicar</button></div>
      <div style="text-align:center;padding:8px 20px 0;font-size:15px;color:var(--sec)">${esc(p.nombre)}</div>
      <div class="selector-estrellas" role="radiogroup" aria-label="Estrellas">${[1, 2, 3, 4, 5].map((k) => `<button data-n="${k}" aria-label="${k} estrella${k > 1 ? 's' : ''}">${estrella('#E6E1DC', 34)}</button>`).join('')}</div>
      <div class="form-grupo">
        <div class="campo"><label for="v-obra">Obra</label><input id="v-obra" list="obras-dl" placeholder="Opcional" maxlength="120" value="${esc(mia ? mia.obra || '' : '')}"></div>
        <div class="campo col"><label for="v-com">Comentario</label><textarea id="v-com" rows="3" maxlength="500" placeholder="¿Qué tal fue? Calidad, plazos, precio…">${esc(mia ? mia.comentario || '' : '')}</textarea></div>
      </div>
      <datalist id="obras-dl">${obras.map((o) => `<option value="${esc(o)}">`).join('')}</datalist>
      <div class="ayuda">¿No has trabajado con ellos? Deja las estrellas en blanco y escribe solo el comentario: se verá en la ficha pero no contará para la nota.</div>
      <div class="ayuda">Valora el trabajo de la empresa, no a personas. Se publica con tu nombre (${esc(yo ? yo.nombre : '')}) y la fecha de hoy.</div>`, (h) => {
      const pub = h.querySelector('#v-pub');
      const com = h.querySelector('#v-com');
      const pintarE = () => { h.querySelectorAll('[data-n]').forEach((b) => { b.innerHTML = estrella(Number(b.dataset.n) <= n ? '#E8A317' : '#E6E1DC', 34); }); pub.disabled = !n && !com.value.trim(); };
      h.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { const k = Number(b.dataset.n); n = n === k ? 0 : k; pintarE(); }); // tocar la misma estrella la quita
      com.oninput = pintarE;
      pintarE();
      h.querySelector('[data-c]').onclick = cerrarHoja;
      pub.onclick = async () => {
        if (!enLinea()) return aviso('Sin conexión', false);
        pub.disabled = true;
        const fila = { proveedor_id: p.id, usuario_id: sesion.user.id, estrellas: n || null, obra: h.querySelector('#v-obra').value.trim() || null, comentario: h.querySelector('#v-com').value.trim() || null };
        const { error } = mia ? await sb.from('valoraciones').update({ estrellas: fila.estrellas, obra: fila.obra, comentario: fila.comentario }).eq('id', mia.id)
          : await sb.from('valoraciones').insert(fila);
        if (error) { pub.disabled = false; return aviso('No se ha podido guardar: ' + error.message, false); }
        cerrarHoja(); aviso(n ? 'Valoración publicada' : 'Comentario publicado'); await cargarDatos(); pintar();
      };
    });
  }

  /* --- Eliminar --- */
  async function eliminar(p) {
    const ofs = p._ofs.map((o) => o.nombre);
    abrirHoja(`<div class="hoja-asa"></div>
      <div style="padding:8px 20px 0"><div class="hoja-titulo" style="text-align:left;font-size:20px">¿Eliminar ${esc(p.nombre)}?</div></div>
      <p>${ofs.length > 1 ? `Aparece en <b>${ofs.length} oficios</b>: ${esc(ofs.join(', '))}. Se eliminará de todos.` : `Aparece en ${esc(ofs[0] || 'ningún oficio')}.`}
        Si solo quieres quitarle un oficio, usa «Editar».</p>
      <div class="form-grupo"><div class="campo"><label for="e-mot">Motivo</label><select id="e-mot">
        <option>Ha cerrado</option><option>Se ha jubilado</option><option>El teléfono no existe</option><option>Duplicado</option><option>No es un proveedor</option><option>Otro</option></select></div></div>
      <div class="ayuda">Quedará 30 días en la papelera y cualquiera podrá recuperarlo.</div>
      <div style="display:flex;gap:8px;padding:14px 20px 0"><button class="btn-blanco" data-c>Cancelar</button><button class="btn-lleno ancho" id="e-ok" style="background:#B4151B">Eliminar</button></div>`, (h) => {
      h.querySelector('[data-c]').onclick = cerrarHoja;
      h.querySelector('#e-ok').onclick = async () => {
        if (!enLinea()) return aviso('Sin conexión', false);
        const { error } = await sb.from('proveedores').update({ eliminado_en: new Date().toISOString(), motivo_eliminacion: h.querySelector('#e-mot').value }).eq('id', p.id);
        if (error) return aviso('No se ha podido eliminar: ' + error.message, false);
        cerrarHoja(); aviso('Movido a la papelera'); await cargarDatos(); ir('#/');
      };
    });
  }

  /* ---------------- Alta y edición ---------------- */
  const GENERICOS = new Set(['gmail.com', 'hotmail.com', 'hotmail.es', 'yahoo.es', 'yahoo.com', 'outlook.com', 'outlook.es', 'live.com', 'icloud.com', 'telefonica.net', 'movistar.es', 'terra.es', 'msn.com', 'gmx.es', 'orange.es', 'ono.com']);
  function pintarFormulario(el, p) {
    if (p === undefined) { el.innerHTML = '<div class="vacio"><h2>No existe</h2></div>'; return; }
    const editar = !!p;
    const st = { ofs: editar ? p._ofs.map((o) => o.id) : [], estrellas: 0 };
    const v = (k) => esc(editar ? p[k] || '' : '');
    el.innerHTML = `
      <form id="f-prov" novalidate>
      <div class="barra-nav"><a class="btn-texto" href="${editar ? '#/p/' + p.id : '#/'}">Cancelar</a><div class="hoja-titulo">${editar ? 'Editar proveedor' : 'Nuevo proveedor'}</div><button class="btn-texto fuerte" type="submit" id="g-btn">Guardar</button></div>
      ${editar ? '' : `<div class="etiqueta-sec" style="padding:14px 36px 6px">Rellenar automáticamente</div>
      <div class="relleno uno"><button type="button" class="btn-importar" id="b-importar">${ico('importar', 22, '#00758D', 2.2)}<span class="bi-txt"><b>Importar datos</b><small>Rellenar con IA</small></span></button></div>
      <div class="ayuda">Un PDF, un pantallazo, una foto o un texto copiado (WhatsApp, firma de correo, carta de presentación…). Puedes soltarlo aquí. Revisa los datos antes de guardar.</div>`}
      <div class="etiqueta-sec" style="padding:18px 36px 6px">Datos</div>
      <div class="form-grupo">
        <div class="campo"><label for="c-nombre" class="oblig">Nombre</label><input id="c-nombre" required maxlength="160" placeholder="Empresa" value="${v('nombre')}"></div>
        <div class="chips-oficio" id="chips"></div>
        <div class="campo"><label for="c-moviles" class="${editar ? '' : 'oblig'}">Móvil</label><input id="c-moviles" type="tel" inputmode="tel" placeholder="600 000 000" value="${esc(editar ? partes(p.moviles).map(telBonito).join('; ') : '')}"></div>
        <div class="campo"><label for="c-fijos">Fijo</label><input id="c-fijos" type="tel" inputmode="tel" placeholder="930 000 000" value="${esc(editar ? partes(p.fijos).map(telBonito).join('; ') : '')}"></div>
        <div class="campo"><label for="c-personas">Contacto</label><input id="c-personas" placeholder="Persona de contacto" value="${v('personas')}"></div>
        <div class="campo"><label for="c-emails">Correo</label><input id="c-emails" type="email" inputmode="email" placeholder="correo@empresa.com" value="${v('emails')}"></div>
      </div>
      <div class="ayuda">Puedes poner varios teléfonos o correos separados por «;».</div>
      <div class="etiqueta-sec" style="padding:18px 36px 6px">Más datos</div>
      <div class="form-grupo">
        <div class="campo"><label for="c-web">Web</label><input id="c-web" inputmode="url" placeholder="www.empresa.com" value="${v('web')}"></div>
        <div class="campo"><label for="c-poblacion">Población</label><input id="c-poblacion" value="${v('poblacion')}"></div>
        <div class="campo"><label for="c-provincia">Provincia</label><input id="c-provincia" value="${v('provincia')}"></div>
        <div class="campo"><label for="c-cif">CIF</label><input id="c-cif" maxlength="12" value="${v('cif')}"></div>
        <div class="campo"><label for="c-rec">Recomendado</label><input id="c-rec" placeholder="¿Quién lo recomienda?" value="${v('recomendado_por')}"></div>
        <div class="campo col"><label for="c-notas">Notas</label><textarea id="c-notas" rows="3" placeholder="Observaciones para el equipo">${v('notas')}</textarea></div>
        ${editar ? `<div class="campo"><label for="c-estado">Estado</label><select id="c-estado"><option value="activo" ${p.estado === 'activo' ? 'selected' : ''}>Activa</option><option value="inactivo" ${p.estado === 'inactivo' ? 'selected' : ''}>Cerrada</option></select></div>` : ''}
      </div>
      ${editar ? '' : `<div class="etiqueta-sec" style="padding:18px 36px 6px">¿Has trabajado con él?</div>
      <div class="tarjeta" style="padding:4px 0 10px"><div class="selector-estrellas" id="alta-est">${[1, 2, 3, 4, 5].map((k) => `<button type="button" data-n="${k}" aria-label="${k} estrellas">${estrella('#E6E1DC', 32)}</button>`).join('')}</div>
        <div id="alta-obra" hidden><div class="campo" style="border-top:.5px solid var(--linea)"><label for="c-obra">Obra</label><input id="c-obra" placeholder="Opcional"></div>
        <div class="ayuda" style="padding:6px 16px 0">Contará como tu valoración. Valora el trabajo de la empresa, no a personas.</div></div></div>`}
      <div id="f-error" class="error-txt" hidden></div>
      ${editar ? '' : `<div class="ayuda" style="padding-top:18px">Lo verá todo el equipo de Bosch Pascual, RECOP, Munné y Conscat.</div>`}
      <div style="padding:18px 20px 0"><button class="btn-lleno ancho" type="submit">Guardar</button></div>
      </form><div style="height:40px"></div>`;
    const pintarChips = () => {
      const c = el.querySelector('#chips');
      c.innerHTML = `<span class="oblig" style="font-size:16px;margin-right:6px">Oficio</span>` + st.ofs.map((id) => {
        const o = IDX.of.get(id); return o ? `<span class="chip-of">${esc(o.nombre)}<button type="button" data-q="${id}" aria-label="Quitar ${esc(o.nombre)}">${ico('x', 12, '#5F6B73', 2.6)}</button></span>` : '';
      }).join('') + `<button type="button" class="chip" id="add-of">${ico('mas', 14, '#26323A', 2.4)}${st.ofs.length ? 'Otro' : 'Elegir oficio'}</button>`;
      c.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { st.ofs = st.ofs.filter((x) => x !== Number(b.dataset.q)); pintarChips(); });
      c.querySelector('#add-of').onclick = () => hojaOficio((id) => { if (!st.ofs.includes(id)) st.ofs.push(id); pintarChips(); });
    };
    pintarChips();
    if (!editar) {
      // Rellena solo los campos vacíos y añade el oficio sugerido.
      const aplicar = (d) => {
        const pon = (id, val) => { const i = el.querySelector('#' + id); if (val && i && !i.value.trim()) i.value = val; };
        const tels = (l) => (l || []).map((x) => tel9(x)).filter((x) => x.length === 9).map(telBonito).join('; ');
        pon('c-nombre', d.nombre); pon('c-moviles', tels(d.moviles)); pon('c-fijos', tels(d.fijos));
        pon('c-personas', (d.personas || []).join('; ') || d.persona); pon('c-emails', (d.emails || []).join('; '));
        pon('c-web', d.web); pon('c-cif', d.cif); pon('c-poblacion', d.poblacion); pon('c-provincia', d.provincia); pon('c-notas', d.notas);
        let ofTxt = '';
        if (d.oficio) {
          const o = oficiosVivos().find((x) => [x.nombre_es, x.nombre_ca, x.nombre].some((n) => n && n.toLowerCase() === String(d.oficio).toLowerCase()));
          if (o && !st.ofs.includes(o.id)) { st.ofs.push(o.id); pintarChips(); }
          if (o) ofTxt = ' Oficio sugerido: ' + o.nombre + '.';
        }
        aviso('Datos rellenados.' + (ofTxt || ' Elige el oficio.') + ' Revísalos antes de guardar.');
      };
      el.querySelector('#b-importar').onclick = () => hojaImportar(aplicar);
      // Soltar un archivo en cualquier parte del formulario de alta
      const fp = el.querySelector('#f-prov');
      fp.addEventListener('dragover', (e) => { if (e.target.closest('input, textarea')) return; e.preventDefault(); fp.classList.add('soltando'); });
      fp.addEventListener('dragleave', (e) => { if (!fp.contains(e.relatedTarget)) fp.classList.remove('soltando'); });
      fp.addEventListener('drop', (e) => {
        if (e.target.closest('input, textarea')) return;
        e.preventDefault(); fp.classList.remove('soltando');
        const f = e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) leerArchivo(f, '', aplicar); else avisoOutlook();
      });
      const pintarE = () => { el.querySelectorAll('#alta-est [data-n]').forEach((b) => { b.innerHTML = estrella(Number(b.dataset.n) <= st.estrellas ? '#E8A317' : '#E6E1DC', 32); }); el.querySelector('#alta-obra').hidden = !st.estrellas; };
      el.querySelectorAll('#alta-est [data-n]').forEach((b) => b.onclick = () => { const k = Number(b.dataset.n); st.estrellas = st.estrellas === k ? 0 : k; pintarE(); });
    }
    el.querySelector('#f-prov').onsubmit = async (ev) => {
      ev.preventDefault();
      const g = (id) => el.querySelector('#' + id).value.trim();
      const err = (t) => { const e = el.querySelector('#f-error'); e.textContent = t; e.hidden = !t; if (t) e.scrollIntoView({ block: 'center' }); };
      const normT = (s) => partes(s.replace(/,|\//g, ';')).map(telBonito).join('; ') || null;
      const fila = {
        nombre: g('c-nombre'), moviles: normT(g('c-moviles')), fijos: normT(g('c-fijos')), personas: g('c-personas') || null,
        emails: partes(g('c-emails').replace(/,|\s+/g, ';')).map((x) => x.toLowerCase()).join('; ') || null,
        web: g('c-web') || null, poblacion: g('c-poblacion') || null, provincia: g('c-provincia') || null,
        cif: g('c-cif').toUpperCase().replace(/[\s.-]/g, '') || null, recomendado_por: g('c-rec') || null, notas: g('c-notas') || null
      };
      if (editar) fila.estado = el.querySelector('#c-estado').value;
      if (!fila.nombre) return err('Falta el nombre.');
      if (!st.ofs.length) return err('Elige al menos un oficio.');
      if (!editar && !fila.moviles && !fila.fijos) return err('Pon al menos un teléfono.');
      if (!enLinea()) return err('Sin conexión: no se puede guardar ahora.');
      const btns = el.querySelectorAll('[type=submit]'); btns.forEach((b) => { b.disabled = true; });
      try {
        if (editar) {
          const { error } = await sb.from('proveedores').update(fila).eq('id', p.id); if (error) throw error;
          const antes = p._ofs.map((o) => o.id);
          const quitar = antes.filter((x) => !st.ofs.includes(x)); const poner = st.ofs.filter((x) => !antes.includes(x));
          if (quitar.length) { const r = await sb.from('proveedor_oficios').delete().eq('proveedor_id', p.id).in('oficio_id', quitar); if (r.error) throw r.error; }
          if (poner.length) { const r = await sb.from('proveedor_oficios').insert(poner.map((o) => ({ proveedor_id: p.id, oficio_id: o }))); if (r.error) throw r.error; }
          aviso('Cambios guardados'); await cargarDatos(); ir('#/p/' + p.id);
        } else {
          const dups = posiblesDuplicados(fila);
          if (dups.length) {
            const decision = await hojaDuplicados(dups);
            if (decision === 'cancelar') { btns.forEach((b) => { b.disabled = false; }); return; }
            if (decision !== 'crear') { btns.forEach((b) => { b.disabled = false; }); return; }
            fila.revisar_duplicado = true;
          }
          const { data, error } = await sb.from('proveedores').insert(fila).select('id').single(); if (error) throw error;
          const r = await sb.from('proveedor_oficios').insert(st.ofs.map((o) => ({ proveedor_id: data.id, oficio_id: o }))); if (r.error) throw r.error;
          if (st.estrellas) await sb.from('valoraciones').insert({ proveedor_id: data.id, usuario_id: sesion.user.id, estrellas: st.estrellas, obra: (el.querySelector('#c-obra').value.trim() || null) });
          aviso('Proveedor añadido'); await cargarDatos(); ir('#/p/' + data.id);
        }
      } catch (e) { err('No se ha podido guardar: ' + (e.message || e)); btns.forEach((b) => { b.disabled = false; }); }
    };
  }
  function posiblesDuplicados(f) {
    const tels = [...partes(f.moviles), ...partes(f.fijos)].map(tel9).filter((t) => t.length === 9);
    const mails = partes(f.emails); const dominios = mails.map((m) => m.split('@')[1]).filter((d) => d && !GENERICOS.has(d));
    const wn = palabras(f.nombre).join(' ');
    return D.prov.filter((p) => {
      if (tels.some((t) => p._tels.includes(t))) return true;
      const pm = partes(p.emails).map((x) => x.toLowerCase());
      if (mails.some((m) => pm.includes(m))) return true;
      if (dominios.length && pm.some((m) => dominios.includes(m.split('@')[1]))) return true;
      if (f.cif && p.cif && f.cif === p.cif.replace(/[\s.-]/g, '').toUpperCase()) return true;
      const pn = p._wNombre.join(' ');
      return wn.length >= 4 && (pn === wn || (wn.length >= 6 && (pn.includes(wn) || wn.includes(pn) && pn.length >= 6)));
    }).slice(0, 6);
  }
  function hojaDuplicados(dups) {
    return new Promise((res) => {
      abrirHoja(`<div class="hoja-asa"></div><div style="padding:8px 20px 0"><div class="hoja-titulo" style="text-align:left;font-size:20px">¿Es alguno de estos?</div></div>
        <p>Ya hay proveedores con el mismo teléfono, correo o un nombre parecido.</p>
        <div class="tarjeta">${dups.map((p) => `<div class="fila"><div class="fila-txt"><div class="fila-nombre">${esc(p.nombre)}</div>
          <div class="fila-meta">${esc(p._ofs.map((o) => o.nombre).join(', '))}${p.eliminado_en ? ' · <b>En la papelera</b>' : ''}</div></div>
          ${p.eliminado_en ? `<button class="chip" data-rest="${p.id}">Restaurar</button>` : `<button class="chip" data-ver="${p.id}">Es este</button>`}</div>`).join('')}</div>
        <div style="display:flex;gap:8px;padding:14px 20px 0"><button class="btn-blanco" data-r="cancelar">Volver</button><button class="btn-lleno ancho" data-r="crear">No, crear nuevo</button></div>
        <div class="ayuda">Si lo creas igualmente, el administrador lo revisará.</div>`, (h) => {
        h.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => { cerrarHoja(); res(b.dataset.r); });
        h.querySelectorAll('[data-ver]').forEach((b) => b.onclick = () => { cerrarHoja(); res('ver'); ir('#/p/' + b.dataset.ver); });
        h.querySelectorAll('[data-rest]').forEach((b) => b.onclick = async () => { cerrarHoja(); res('ver'); await restaurar(Number(b.dataset.rest)); ir('#/p/' + b.dataset.rest); });
      });
      capa.onclick = (e) => { if (e.target === capa) { cerrarHoja(); res('cancelar'); } };
    });
  }

  // Elegir oficio: buscador + rueda en dos niveles (familia → oficio) + crear nuevo.
  function hojaOficio(alElegir) {
    const fams = familiasOrden(); let nivel = 'fam'; let fi = 0; let oi = 0;
    const pintarH = (h) => {
      const cuerpo = h.querySelector('#ho-cuerpo'); const q = h.querySelector('#ho-q').value.trim();
      const bar = h.querySelector('#ho-bar');
      if (q) {
        const nq = palabras(q);
        const res = oficiosVivos().map((o) => ({ o, s: nq.reduce((s, t) => s + Math.max(puntuaToken(t, palabras([o.nombre_es, o.nombre_ca].join(' '))) * 2, puntuaToken(t, palabras((o.sinonimos || []).join(' ')))), 0), ok: nq.every((t) => puntuaToken(t, palabras(txtOf(o)))) }))
          .filter((x) => x.ok).sort((a, b) => b.s - a.s).slice(0, 12);
        bar.innerHTML = `<button class="btn-texto" data-c>Cancelar</button><div class="hoja-titulo">Oficio</div><span></span>`;
        cuerpo.innerHTML = `<div class="tarjeta" style="margin-top:8px">${res.map((x) => `<div class="fila"><button class="fila-enlace" data-of="${x.o.id}"><div class="fila-txt"><div class="fila-nombre">${esc(x.o.nombre)}</div><div class="fila-meta">${esc((IDX.fam.get(x.o.familia_id) || {}).nombre || '')}</div></div></button></div>`).join('') || '<div class="texto-bloque" style="color:var(--sec)">Ningún oficio coincide.</div>'}</div>
          <div style="margin:10px 20px 0"><button class="btn-blanco" id="ho-nuevo">${ico('mas', 18, '#26323A')}Añadir oficio nuevo: «${esc(q)}»</button></div>`;
        cuerpo.querySelectorAll('[data-of]').forEach((b) => b.onclick = () => { cerrarHoja(); alElegir(Number(b.dataset.of)); });
        cuerpo.querySelector('#ho-nuevo').onclick = () => crearOficio(q, fams[fi]);
      } else if (nivel === 'fam') {
        bar.innerHTML = `<button class="btn-texto" data-c>Cancelar</button><div class="hoja-titulo">Familia</div><button class="btn-texto fuerte" id="ho-sig">Siguiente</button>`;
        cuerpo.innerHTML = '<div id="ho-rueda"></div>';
        montarRueda(cuerpo.querySelector('#ho-rueda'), fams.map((f) => ({ label: f.nombre, icon: icoFam(f.nombre, 20, '#26323A'), chev: true })), fi, true, (i) => { fi = i; }, (i) => { fi = i; nivel = 'of'; oi = 0; pintarH(h); });
        bar.querySelector('#ho-sig').onclick = () => { nivel = 'of'; oi = 0; pintarH(h); };
      } else {
        const ofs = oficiosDeFam(fams[fi].id);
        bar.innerHTML = `<button class="btn-texto" id="ho-atr">${ico('atras', 20, '#26323A', 2.2)}Familias</button><div class="hoja-titulo" style="font-size:15px">${esc(fams[fi].nombre)}</div><button class="btn-texto fuerte" id="ho-ok">Hecho</button>`;
        cuerpo.innerHTML = '<div id="ho-rueda"></div><div style="margin:4px 20px 0"><button class="btn-texto" id="ho-nuevo2" style="font-size:15px">¿No está? Añadir oficio nuevo</button></div>';
        montarRueda(cuerpo.querySelector('#ho-rueda'), ofs.map((o) => ({ label: o.nombre, icon: icoFam(fams[fi].nombre, 20, '#26323A') })), oi, ofs.length >= 6, (i) => { oi = i; }, (i) => { cerrarHoja(); alElegir(ofs[i].id); });
        bar.querySelector('#ho-atr').onclick = () => { nivel = 'fam'; pintarH(h); };
        bar.querySelector('#ho-ok').onclick = () => { cerrarHoja(); if (ofs[oi]) alElegir(ofs[oi].id); };
        cuerpo.querySelector('#ho-nuevo2').onclick = () => { h.querySelector('#ho-q').focus(); aviso('Escribe el nombre del oficio arriba', false); };
      }
      const c = bar.querySelector('[data-c]'); if (c) c.onclick = cerrarHoja;
    };
    const crearOficio = async (nombre, famDef) => {
      const opciones = fams.map((f, i) => `<option value="${f.id}" ${f === famDef ? 'selected' : ''}>${esc(f.nombre)}</option>`).join('');
      abrirHoja(`<div class="hoja-asa"></div><div class="hoja-barra"><button class="btn-texto" data-c>Cancelar</button><div class="hoja-titulo">Oficio nuevo</div><button class="btn-texto fuerte" id="on-ok">Crear</button></div>
        <div class="form-grupo" style="margin-top:12px"><div class="campo"><label for="on-n">Nombre</label><input id="on-n" value="${esc(nombre.charAt(0).toUpperCase() + nombre.slice(1))}"></div>
        <div class="campo"><label for="on-f">Familia</label><select id="on-f">${opciones}</select></div></div>
        <div class="ayuda">El administrador lo revisará. Antes, comprueba que no exista con otro nombre.</div>`, (h2) => {
        h2.querySelector('[data-c]').onclick = cerrarHoja;
        h2.querySelector('#on-ok').onclick = async () => {
          const n = h2.querySelector('#on-n').value.trim(); if (!n) return;
          if (!enLinea()) return aviso('Sin conexión', false);
          const { data, error } = await sb.from('oficios').insert({ nombre: n, familia_id: Number(h2.querySelector('#on-f').value) }).select('id').single();
          if (error) return aviso(/duplicate|unique/i.test(error.message) ? 'Ese oficio ya existe' : 'No se ha podido crear: ' + error.message, false);
          await cargarDatos(); cerrarHoja(); alElegir(data.id); aviso('Oficio creado');
        };
      });
    };
    abrirHoja(`<div class="hoja-asa"></div><div class="hoja-barra" id="ho-bar"></div>
      <div class="buscador" style="padding:10px 20px 4px"><div class="caja-busca">${ico('buscar', 17, '#5F6B73', 2.2)}<label for="ho-q" class="oculto-vis">Buscar oficio</label><input id="ho-q" type="text" placeholder="Buscar oficio (manyà, lampista…)" autocomplete="off"></div></div>
      <div id="ho-cuerpo"></div>`, (h) => {
      h.querySelector('#ho-q').oninput = debounce(() => pintarH(h), 120);
      pintarH(h);
    });
  }

  // «Importar datos»: una sola hoja para PDF, imagen, foto o texto (pegar, soltar o elegir archivo).
  const TIPOS_OK = /^(image\/(jpeg|png|webp|gif|heic|heif)|application\/pdf)$/;
  function leerArchivo(f, texto, aplicar) {
    if (!TIPOS_OK.test(f.type) && !/\.(pdf|jpe?g|png|webp|gif|heic)$/i.test(f.name)) return aviso('Ese archivo no se puede leer. Usa un PDF o una imagen.', false);
    if (!enLinea()) return aviso('Sin conexión: leer archivos necesita internet.', false);
    if (f.size > 5.5 * 1024 * 1024) return aviso('El archivo es demasiado grande (máx. 5 MB).', false);
    cerrarHoja(); leerConIA({ texto, archivo: f }, aplicar);
  }
  // Outlook (y otros programas) no entregan el archivo al arrastrarlo al navegador.
  function avisoOutlook() { aviso('No ha llegado ningún archivo. Si viene de Outlook, guárdalo antes en el escritorio («Guardar como») y arrástralo desde allí.', false); }
  function hojaImportar(aplicar) {
    let pend = null; // archivo elegido, pegado o soltado, a la espera de «Rellenar»
    abrirHoja(`<div class="hoja-asa"></div><div class="hoja-barra"><button class="btn-texto" data-c>Cancelar</button><div class="hoja-titulo">Importar datos</div><button class="btn-texto fuerte" id="im-ok">Rellenar</button></div>
      <div class="im-zona" id="im-zona" tabindex="0">${ico('importar', 30, '#00758D', 2)}
        <div class="im-z1">Suelta aquí un PDF o una imagen</div>
        <div class="im-z2">o <button type="button" class="btn-enlace" id="im-elegir">elige un archivo</button> · también puedes pegar (Ctrl+V)</div>
        <div class="im-arch" id="im-arch" hidden></div>
        <input type="file" id="im-in" accept="image/*,application/pdf,.pdf" hidden></div>
      <div class="form-grupo" style="margin-top:12px"><div class="campo col"><label for="im-t">Texto (opcional)</label><textarea id="im-t" rows="5" placeholder="Pega aquí un mensaje, una firma de correo o el texto de un email…"></textarea></div></div>
      <div class="ayuda">Lo lee la IA. Si añades texto y archivo, los combina (por ejemplo, el cuerpo de un correo y su PDF). Solo se envía lo que pongas aquí.</div>`, (h) => {
      h.querySelector('[data-c]').onclick = cerrarHoja;
      const zona = h.querySelector('#im-zona'); const inp = h.querySelector('#im-in'); const lbl = h.querySelector('#im-arch');
      const poner = (f) => {
        if (!f) return;
        if (!TIPOS_OK.test(f.type) && !/\.(pdf|jpe?g|png|webp|gif|heic)$/i.test(f.name)) return aviso('Ese archivo no se puede leer. Usa un PDF o una imagen.', false);
        pend = f; lbl.hidden = false;
        lbl.innerHTML = `${ico(f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? 'pegar' : 'camara', 16, '#26323A')}<span>${esc(f.name || 'Imagen pegada')}</span><button type="button" class="btn-enlace" id="im-quitar">Quitar</button>`;
        lbl.querySelector('#im-quitar').onclick = (e) => { e.stopPropagation(); pend = null; lbl.hidden = true; };
      };
      h.querySelector('#im-elegir').onclick = (e) => { e.stopPropagation(); inp.click(); };
      zona.onclick = () => { if (!pend) inp.click(); };
      inp.onchange = () => { poner(inp.files[0]); inp.value = ''; };
      zona.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); zona.classList.add('encima'); });
      zona.addEventListener('dragleave', () => zona.classList.remove('encima'));
      zona.addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); zona.classList.remove('encima'); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) poner(f); else avisoOutlook(); });
      h.addEventListener('paste', (e) => {
        const it = [...(e.clipboardData && e.clipboardData.items || [])].find((x) => x.kind === 'file');
        if (!it) return; // texto: se pega normal en la caja
        e.preventDefault(); poner(it.getAsFile());
      });
      h.querySelector('#im-ok').onclick = async () => {
        const t = h.querySelector('#im-t').value.trim();
        if (pend) return leerArchivo(pend, t, aplicar);
        if (!t) return aviso('Añade un archivo o pega un texto.', false);
        cerrarHoja();
        if (!enLinea()) { aplicar(sinIA(t)); return; }
        await leerConIA({ texto: t }, aplicar);
      };
    });
  }
  function sinIA(t) { const d = analizarTexto(t); return { ...d, personas: d.persona ? [d.persona] : [] }; }

  // Reduce la imagen (lado mayor 1568 px, JPEG) para que pese poco y salga barato.
  function imagenAJpeg(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file); const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1568 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85).split(',')[1]);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('No se puede abrir la imagen')); };
      img.src = url;
    });
  }

  const esPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '');
  function aBase64(f) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(new Error('No se puede abrir el archivo')); r.readAsDataURL(f); });
  }

  // Llama a la función «leer-proveedor» de Supabase (la clave de la IA nunca está en la web).
  async function leerConIA({ texto, archivo }, aplicar) {
    abrirHoja(`<div class="hoja-asa"></div><div class="ia-cargando"><div class="ia-puntos"><span></span><span></span><span></span></div>
      <div class="hoja-titulo">Leyendo ${archivo ? (esPdf(archivo) ? 'el PDF' : 'la imagen') : 'el texto'}…</div><div class="ayuda" style="padding:6px 0 0">Unos segundos.</div></div>`);
    capa.onclick = null;
    try {
      const cuerpo = texto ? { texto } : {};
      if (archivo) Object.assign(cuerpo, esPdf(archivo) ? { archivo: await aBase64(archivo), tipo: 'application/pdf' } : { archivo: await imagenAJpeg(archivo), tipo: 'image/jpeg' });
      const { data, error } = await sb.functions.invoke('leer-proveedor', { body: cuerpo });
      if (error) {
        let msg = '';
        try { msg = (await error.context.json()).error; } catch (_) { /* sin cuerpo */ }
        throw new Error(msg || 'La IA no ha podido leerlo ahora.');
      }
      cerrarHoja(); aplicar(data.datos || {});
      if (data.quedan !== undefined && data.quedan <= 5) setTimeout(() => aviso(`Te quedan ${data.quedan} lecturas con IA hoy.`, false), 2400);
    } catch (e) {
      cerrarHoja();
      if (texto && !archivo) { aplicar(sinIA(texto)); setTimeout(() => aviso((e.message || 'La IA no responde.') + ' Se ha rellenado sin IA.', false), 2400); }
      else aviso(e.message || 'No se ha podido leer el archivo.', false);
    }
  }
  function analizarTexto(t) {
    t = String(t || '');
    const out = { nombre: '', persona: '', moviles: [], fijos: [], emails: [], web: '', cif: '' };
    const vc = /BEGIN:VCARD/i.test(t);
    if (vc) {
      const get = (k) => (t.match(new RegExp('^' + k + '[^:]*:(.*)$', 'im')) || [])[1] || '';
      out.nombre = get('ORG').split(';')[0].trim(); out.persona = get('FN').trim();
    }
    out.emails = [...new Set((t.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || []).map((x) => x.toLowerCase()))];
    const tels = t.match(/(\+?34[\s.-]?)?(\d[\s.-]?){8}\d/g) || [];
    tels.forEach((x) => { const d = tel9(x); if (d.length !== 9) return; const b = telBonito(d); if (/^[67]/.test(d)) { if (!out.moviles.includes(b)) out.moviles.push(b); } else if (/^[89]/.test(d) && !out.fijos.includes(b)) out.fijos.push(b); });
    const w = t.match(/\b(?:https?:\/\/)?(?:www\.)[\w-]+(\.[\w-]+)+[^\s]*/i) || t.match(/https?:\/\/[^\s]+/i);
    if (w) out.web = w[0].replace(/[.,;)]+$/, '');
    else if (out.emails[0]) { const dom = out.emails[0].split('@')[1]; if (!GENERICOS.has(dom)) out.web = 'www.' + dom; }
    const c = t.toUpperCase().match(/\b[ABCDEFGHJNPQRSUVW]-?\d{7}[0-9A-J]\b/); if (c) out.cif = c[0].replace('-', '');
    if (!out.nombre) {
      const lineas = t.split(/\n/).map((l) => l.replace(/^[\s*_~>\-–•]+|[\s*_~]+$/g, '').trim()).filter((l) => l && !/@|https?:|www\.|\d{3}/.test(l) && l.length < 70);
      const empresa = lineas.find((l) => /\b(s\.?l\.?u?|s\.?a\.?|sl|sa|slu|construc|instal|serveis|servicios|grup|group|hnos|germans)\b/i.test(l));
      out.nombre = empresa || lineas[0] || '';
      if (!out.persona) { const otra = lineas.find((l) => l !== out.nombre && /^[A-ZÁÉÍÓÚÑÇ][a-záéíóúñç]+(\s[A-ZÁÉÍÓÚÑÇ][a-záéíóúñç]+){1,3}$/.test(l)); if (otra) out.persona = otra; }
    }
    return out;
  }

  /* ---------------- Papelera ---------------- */
  async function restaurar(id) {
    if (!enLinea()) return aviso('Sin conexión', false);
    const { error } = await sb.from('proveedores').update({ eliminado_en: null }).eq('id', id);
    if (error) return aviso('No se ha podido restaurar: ' + error.message, false);
    aviso('Restaurado'); await cargarDatos();
  }
  function pintarPapelera(el) {
    const l = D.prov.filter((p) => p.eliminado_en).sort((a, b) => b.eliminado_en.localeCompare(a.eliminado_en));
    el.innerHTML = `<div class="barra-nav"><a class="btn-texto" href="#/">${ico('atras', 22, '#26323A', 2.2)}Contacta</a></div>
      <div style="padding:4px 20px 12px"><h1 class="titulo">Papelera</h1><div style="color:var(--sec);margin-top:6px;font-size:15px;line-height:1.4">Proveedores eliminados en los últimos 30 días. Cualquiera puede restaurarlos; después, solo el administrador.</div></div>
      ${l.length ? `<div class="tarjeta">${l.map((p) => {
        const dias = DIAS_PAPELERA - Math.floor((Date.now() - new Date(p.eliminado_en)) / 864e5);
        return `<div class="fila"><div class="ico-caja" style="opacity:.6">${icoFam(p._fam, 20, '#26323A')}</div><div class="fila-txt">
          <div class="fila-nombre">${esc(p.nombre)}</div>
          <div class="fila-meta" style="white-space:normal;flex-wrap:wrap">${esc(nombreUsuario(p.eliminado_por))} · ${hace(p.eliminado_en)}${p.motivo_eliminacion ? ' · ' + esc(p.motivo_eliminacion) : ''}
            <span class="pastilla" style="${dias <= 5 ? 'background:#FBE3E1;color:#9C1C1C' : 'background:var(--suave)'}">${dias > 0 ? `Quedan ${dias} días` : 'Solo administrador'}</span></div></div>
          <div style="display:flex;flex-direction:column;gap:4px"><button class="chip" data-rest="${p.id}">${ico('restaurar', 14, '#26323A', 2)}Restaurar</button>
          ${esAdmin() ? `<button class="chip btn-peligro" data-borrar="${p.id}">Borrar</button>` : ''}</div></div>`;
      }).join('')}</div>` : `<div class="vacio">${ico('papelera', 40, '#B5ADA6', 1.4)}<p>La papelera está vacía.</p></div>`}
      <div class="ayuda" style="padding-top:12px">Al restaurar, la ficha vuelve con sus oficios y valoraciones.</div>`;
    el.querySelectorAll('[data-rest]').forEach((b) => b.onclick = async () => { await restaurar(Number(b.dataset.rest)); pintar(); });
    el.querySelectorAll('[data-borrar]').forEach((b) => b.onclick = async () => {
      const p = IDX.porId.get(Number(b.dataset.borrar));
      if (!await confirmar(`¿Borrar definitivamente ${p.nombre}?`, 'Se borra para siempre, con sus valoraciones. Queda una copia en el historial.', 'Borrar para siempre', true)) return;
      const { error } = await sb.from('proveedores').delete().eq('id', p.id);
      if (error) return aviso('No se ha podido borrar: ' + error.message, false);
      aviso('Borrado definitivamente'); await cargarDatos(); pintar();
    });
  }

  /* ---------------- Cuenta ---------------- */
  function pintarCuenta(el) {
    el.innerHTML = `<div class="barra-nav"><a class="btn-texto" href="#/">${ico('atras', 22, '#26323A', 2.2)}Contacta</a></div>
      <div style="padding:4px 20px 12px"><h1 class="titulo">Mi cuenta</h1></div>
      <div class="tarjeta"><div class="dato"><div class="dato-txt"><span class="k">Correo</span><span class="v">${esc(sesion.user.email)}</span></div></div>
      <div class="dato"><div class="dato-txt"><span class="k">Empresa</span><span class="v">${esc(yo ? yo.empresa : '')}</span></div></div>
      <div class="dato"><div class="dato-txt"><span class="k">Datos descargados</span><span class="v">${D.desde ? hace(D.desde) : '—'} · ${vivos().length} proveedores</span></div></div></div>
      <div style="margin:14px 20px 0;display:flex;flex-direction:column;gap:8px">
        <button class="btn-blanco" id="c-act">${ico('restaurar', 18, '#26323A')}Actualizar datos</button>
        <button class="btn-blanco" id="c-pass">Cambiar contraseña</button>
        <button class="btn-blanco btn-peligro" id="c-salir">${ico('salir', 18, '#B4151B')}Cerrar sesión</button></div>
      <div class="pie" style="text-align:center">Contacta ${esc(CFG.version)}</div>`;
    el.querySelector('#c-act').onclick = async () => { if (!enLinea()) return aviso('Sin conexión', false); await cargarDatos(); aviso('Datos actualizados'); pintar(); };
    el.querySelector('#c-pass').onclick = hojaNuevaContrasena;
    el.querySelector('#c-salir').onclick = async () => { await sb.auth.signOut(); location.hash = ''; };
  }

  /* ---------------- Administración ---------------- */
  let pestana = 'avisos';
  async function pintarAdmin(el) {
    const nuevos = D.oficios.filter((o) => o.nuevo && !o.redirige_a);
    const dups = D.prov.filter((p) => p.revisar_duplicado && !p.eliminado_en);
    const semana = D.prov.filter((p) => p.eliminado_en && Date.now() - new Date(p.eliminado_en) < 7 * 864e5);
    el.innerHTML = `<div class="barra-nav"><a class="btn-texto" href="#/">${ico('atras', 22, '#26323A', 2.2)}Contacta</a><span></span><a class="btn-texto" href="#/cuenta">Mi cuenta</a></div>
      <div style="padding:4px 20px 12px"><h1 class="titulo">Administración</h1></div>
      <div class="pestanas" role="tablist">${[['avisos', 'Revisar'], ['usuarios', 'Usuarios'], ['historial', 'Historial'], ['datos', 'Datos']].map(([k, t]) => `<button role="tab" class="${pestana === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
      <div id="adm"></div>`;
    el.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { pestana = b.dataset.t; pintarAdmin(el); });
    const z = el.querySelector('#adm');
    if (pestana === 'avisos') {
      z.innerHTML = `
        <div class="seccion"><span class="etiqueta-sec">Oficios nuevos · ${nuevos.length}</span></div>
        ${nuevos.length ? `<div class="tarjeta">${nuevos.map((o) => `<div class="fila" style="flex-wrap:wrap"><div class="fila-txt"><div class="fila-nombre">${esc(o.nombre)}</div><div class="fila-meta">${esc((IDX.fam.get(o.familia_id) || {}).nombre || '')} · ${esc(nombreUsuario(o.creado_por))}</div></div>
          <button class="chip" data-acep="${o.id}">Aceptar</button><button class="chip" data-fus="${o.id}">Fusionar…</button></div>`).join('')}</div>` : '<div class="ayuda" style="padding-top:0">No hay oficios nuevos.</div>'}
        <div class="seccion"><span class="etiqueta-sec">Posibles duplicados · ${dups.length}</span></div>
        ${dups.length ? `<div class="tarjeta">${dups.map((p) => `<div class="fila"><button class="fila-enlace" data-abrir="${p.id}"><div class="fila-txt"><div class="fila-nombre">${esc(p.nombre)}</div><div class="fila-meta">Creado por ${esc(nombreUsuario(p.creado_por))} · ${hace(p.created_at)}</div></div></button><button class="chip" data-rev="${p.id}">Revisado</button></div>`).join('')}</div>` : '<div class="ayuda" style="padding-top:0">Ninguno pendiente.</div>'}
        <div class="seccion"><span class="etiqueta-sec">Eliminados esta semana · ${semana.length}</span><a href="#/papelera" style="font-size:15px;font-weight:600">Papelera</a></div>
        ${semana.length ? `<div class="tarjeta">${semana.map((p) => `<div class="fila"><div class="fila-txt"><div class="fila-nombre">${esc(p.nombre)}</div><div class="fila-meta">${esc(nombreUsuario(p.eliminado_por))} · ${hace(p.eliminado_en)} · ${esc(p.motivo_eliminacion || '')}</div></div></div>`).join('')}</div>` : '<div class="ayuda" style="padding-top:0">Nada eliminado en los últimos 7 días.</div>'}`;
      engancharFilas(z);
      z.querySelectorAll('[data-acep]').forEach((b) => b.onclick = async () => { const { error } = await sb.from('oficios').update({ nuevo: false }).eq('id', Number(b.dataset.acep)); if (error) return aviso(error.message, false); await cargarDatos(); pintarAdmin(el); aviso('Oficio aceptado'); });
      z.querySelectorAll('[data-rev]').forEach((b) => b.onclick = async () => { const { error } = await sb.from('proveedores').update({ revisar_duplicado: false }).eq('id', Number(b.dataset.rev)); if (error) return aviso(error.message, false); await cargarDatos(); pintarAdmin(el); });
      z.querySelectorAll('[data-fus]').forEach((b) => b.onclick = () => fusionarOficio(Number(b.dataset.fus), () => pintarAdmin(el)));
    } else if (pestana === 'usuarios') {
      const us = D.usuarios.slice().sort((a, b) => a.email.localeCompare(b.email));
      z.innerHTML = `<div class="seccion"><span class="etiqueta-sec">${us.length} usuarios</span></div><div class="tarjeta">${us.map((u) => `<div class="fila"><div class="fila-txt"><div class="fila-nombre">${esc(u.nombre)}${u.rol === 'admin' ? ' · admin' : ''}</div><div class="fila-meta">${esc(u.email)} · ${esc(u.empresa)}</div></div>
        ${u.id === sesion.user.id ? '' : `<button class="chip ${u.bloqueado ? 'on' : ''}" data-bloq="${u.id}" data-v="${u.bloqueado ? 0 : 1}">${u.bloqueado ? 'Bloqueado' : 'Bloquear'}</button>`}</div>`).join('')}</div>
        <div class="ayuda">Un usuario bloqueado no puede entrar ni ver nada. Sus valoraciones se conservan.</div>`;
      z.querySelectorAll('[data-bloq]').forEach((b) => b.onclick = async () => {
        const v = b.dataset.v === '1';
        if (v && !await confirmar('¿Bloquear a este usuario?', 'No podrá entrar en Contacta.', 'Bloquear', true)) return;
        const { error } = await sb.from('usuarios').update({ bloqueado: v }).eq('id', b.dataset.bloq);
        if (error) return aviso(error.message, false); await cargarDatos(); pintarAdmin(el);
      });
    } else if (pestana === 'historial') {
      z.innerHTML = '<div class="ayuda">Cargando…</div>';
      const { data, error } = await sb.from('historial').select('*').not('usuario_id', 'is', null).order('created_at', { ascending: false }).limit(150);
      if (error) { z.innerHTML = `<div class="error-txt">${esc(error.message)}</div>`; return; }
      const verbo = { insert: 'añadió', update: 'editó', delete: 'borró', eliminar: 'eliminó', restaurar: 'restauró' };
      const filas = data.filter((h) => h.usuario_id); // los cambios sin usuario son de la importación inicial
      z.innerHTML = `<div class="seccion"><span class="etiqueta-sec">Últimos cambios</span></div><div class="tarjeta">${filas.map((h) => {
        const reg = h.despues || h.antes || {}; let que = '';
        if (h.tabla === 'proveedores') que = `«${esc(reg.nombre)}»`;
        else if (h.tabla === 'valoraciones') que = `${reg.estrellas ? `una valoración (${reg.estrellas}★)` : 'un comentario'} de «${esc((IDX.porId.get(reg.proveedor_id) || {}).nombre || 'proveedor')}»`;
        else if (h.tabla === 'proveedor_oficios') que = `${h.accion === 'insert' ? 'el oficio' : 'el oficio'} ${esc((IDX.of.get(reg.oficio_id) || {}).nombre || '')} de «${esc((IDX.porId.get(reg.proveedor_id) || {}).nombre || '')}»`;
        else if (h.tabla === 'oficios') que = `el oficio «${esc(reg.nombre)}»`;
        const v = h.tabla === 'proveedor_oficios' ? (h.accion === 'insert' ? 'añadió' : 'quitó') : verbo[h.accion] || h.accion;
        const deshacer = h.tabla === 'proveedores' && ['update', 'eliminar', 'restaurar'].includes(h.accion) && h.antes;
        return `<div class="fila"><div class="fila-txt hist" style="white-space:normal"><div><b>${esc(nombreUsuario(h.usuario_id, 'Sistema'))}</b> ${v} ${que}</div><div>${hace(h.created_at)}</div></div>${deshacer ? `<button class="chip" data-desh="${h.id}">Deshacer</button>` : ''}</div>`;
      }).join('') || '<div class="texto-bloque">Sin cambios todavía.</div>'}</div>`;
      z.querySelectorAll('[data-desh]').forEach((b) => b.onclick = async () => {
        const h = data.find((x) => String(x.id) === b.dataset.desh); const a = h.antes;
        if (!await confirmar('¿Deshacer este cambio?', `La ficha «${esc(a.nombre)}» volverá a como estaba antes.`, 'Deshacer')) return;
        const campos = ['nombre', 'cif', 'personas', 'moviles', 'fijos', 'emails', 'web', 'poblacion', 'provincia', 'notas', 'recomendado_por', 'estado', 'sin_verificar', 'eliminado_en', 'motivo_eliminacion'];
        const fila = {}; campos.forEach((c) => { fila[c] = a[c]; });
        const { error: e2 } = await sb.from('proveedores').update(fila).eq('id', a.id);
        if (e2) return aviso(e2.message, false); aviso('Cambio deshecho'); await cargarDatos(); pintarAdmin(el);
      });
    } else {
      const total = vivos().length; const sinv = vivos().filter((p) => p.sin_verificar).length; const trab = vivos().filter((p) => p._trab).length;
      z.innerHTML = `<div class="seccion"><span class="etiqueta-sec">Resumen</span></div><div class="tarjeta">
        ${[['Proveedores', total], ['Trabajado con nosotros', trab], ['Sin verificar', sinv], ['Cerrados', vivos().filter((p) => p.estado === 'inactivo').length], ['Valoraciones', D.vals.length], ['Oficios', oficiosVivos().length], ['Usuarios', D.usuarios.length]].map(([k, v]) => `<div class="dato"><div class="dato-txt"><span class="k">${k}</span><span class="v">${v}</span></div></div>`).join('')}</div>
        <div style="margin:14px 20px 0"><button class="btn-blanco" id="exp">${ico('copiar', 18, '#26323A')}Copiar todos los proveedores (para Excel)</button></div>
        <div class="ayuda">Copia la base entera con todas las columnas para pegarla en un Excel de copia de seguridad.</div>`;
      z.querySelector('#exp').onclick = async (e) => {
        const cab = ['ID', 'EMPRESA', 'OFICIOS', 'PERSONA', 'MÓVIL', 'FIJO', 'EMAIL', 'WEB', 'POBLACIÓN', 'PROVINCIA', 'CIF', 'NOTAS', 'ESTADO', 'SIN VERIFICAR', 'VALORACIÓN', 'Nº VALORACIONES'];
        const filas = vivos().map((p) => [p.id, p.nombre, p._ofs.map((o) => o.nombre_es || o.nombre).join('; '), p.personas, p.moviles, p.fijos, p.emails, p.web, p.poblacion, p.provincia, p.cif, p.notas, p.estado, p.sin_verificar ? 'sí' : 'no', p._n ? p._media.toFixed(1) : '', p._n]);
        const txt = [cab, ...filas].map((f) => f.map((c) => String(c == null ? '' : c).replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
        if (await copiarTexto(txt)) { marcarCopiado(e.currentTarget, true); aviso(`${filas.length} proveedores copiados`); }
      };
    }
  }
  function fusionarOficio(srcId, despues) {
    const src = IDX.of.get(srcId);
    const opciones = oficiosVivos().filter((o) => o.id !== srcId).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((o) => `<option value="${o.id}">${esc(o.nombre)}</option>`).join('');
    abrirHoja(`<div class="hoja-asa"></div><div class="hoja-barra"><button class="btn-texto" data-c>Cancelar</button><div class="hoja-titulo">Fusionar oficio</div><button class="btn-texto fuerte" id="fu-ok">Fusionar</button></div>
      <p>«${esc(src.nombre)}» pasará a ser un sinónimo del oficio que elijas, y sus proveedores se moverán allí.</p>
      <div class="form-grupo"><div class="campo"><label for="fu-d">Con</label><select id="fu-d">${opciones}</select></div></div>`, (h) => {
      h.querySelector('[data-c]').onclick = cerrarHoja;
      h.querySelector('#fu-ok').onclick = async () => {
        const dst = IDX.of.get(Number(h.querySelector('#fu-d').value));
        const provs = D.links.filter((l) => l.oficio_id === srcId).map((l) => l.proveedor_id);
        const ya = new Set(D.links.filter((l) => l.oficio_id === dst.id).map((l) => l.proveedor_id));
        const nuevos = provs.filter((p) => !ya.has(p)).map((p) => ({ proveedor_id: p, oficio_id: dst.id }));
        let r;
        if (nuevos.length) { r = await sb.from('proveedor_oficios').insert(nuevos); if (r.error) return aviso(r.error.message, false); }
        if (provs.length) { r = await sb.from('proveedor_oficios').delete().eq('oficio_id', srcId); if (r.error) return aviso(r.error.message, false); }
        r = await sb.from('oficios').update({ sinonimos: [...new Set([...(dst.sinonimos || []), src.nombre_es || src.nombre, ...(src.nombre_ca ? [src.nombre_ca] : []), ...(src.sinonimos || [])])] }).eq('id', dst.id); if (r.error) return aviso(r.error.message, false);
        r = await sb.from('oficios').update({ redirige_a: dst.id, nuevo: false }).eq('id', srcId); if (r.error) return aviso(r.error.message, false);
        cerrarHoja(); aviso('Oficio fusionado'); await cargarDatos(); despues();
      };
    });
  }

  iniciar();
})();
