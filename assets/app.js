// Cabecera, menú y pie comunes a todas las páginas, y utilidades para las fichas de equipos.
(function () {
  // Menú en bloques. El orden es también la ruta de lectura (botones Anterior / Siguiente).
  const GROUPS = [
    ['Lo básico', [
      ['reglas.html', 'Reglas y campo', 'Cómo se juega, cómo se puntúa y cómo es el campo.'],
      ['posiciones.html', 'Posiciones', 'Quién es quién en el campo y qué hace cada uno.'],
      ['liga.html', 'La liga y la temporada', 'Cómo se organiza la NFL y cómo se llega a la Super Bowl.'],
      ['ver-partido.html', 'Ver un partido', 'La semana de un equipo, qué mirar en cada jugada y horarios en España.']]],
    ['A fondo', [
      ['jugadas.html', 'Jugadas y formaciones', 'Personnel, formaciones, pases, rutas, carreras y coberturas.'],
      ['finanzas.html', 'El dinero', 'Salary cap, contratos y sueldos, con ejemplos sencillos.']]],
    ['Equipos', [
      ['equipos.html', 'Los 32 equipos', 'Fichas de cada equipo, en lista o en el mapa.'],
      ['chiefs.html', 'Kansas City Chiefs', 'Todo sobre los Chiefs, a fondo.'],
      ['rivalidades.html', 'Rivalidades', 'Los odios deportivos más famosos.'],
      ['enfrentamiento.html', 'Enfrentamiento', 'Elige dos equipos y mira sus titulares sobre el campo.']]],
    ['Historia y cultura', [
      ['historia.html', 'Historia', 'Partidos, jugadores y entrenadores que hicieron la NFL.'],
      ['cultura-pop.html', 'Cultura pop', 'Famosos, historias, parejas, tradiciones y ficción.']]],
    ['Glosario', [
      ['glosario.html', 'Glosario', 'Todas las palabras raras, explicadas.']]]
  ];
  const ROUTE = GROUPS.flatMap(([g, ps]) => ps.map(p => [...p, g]));
  const here = (location.pathname.split('/').pop() || 'index.html');
  const current = here === 'equipo.html' ? 'equipos.html' : here;

  const ball = '<svg class="ball" viewBox="0 0 64 40" aria-hidden="true"><ellipse cx="32" cy="20" rx="30" ry="18" fill="#8a4b22"/><path d="M14 20h36" stroke="#fff" stroke-width="2.5"/><path d="M24 16v8M28 16v8M32 16v8M36 16v8M40 16v8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M8 11c4 2 4 16 0 18M56 11c-4 2-4 16 0 18" stroke="#fff" stroke-width="2" fill="none"/></svg>';

  const navHTML = GROUPS.map(([g, ps]) => {
    const act = ps.some(p => p[0] === current) ? ' active' : '';
    if (ps.length === 1) return `<a class="top${act}" href="${ps[0][0]}">${g}</a>`;
    return `<div class="grp${act}"><button class="top" aria-expanded="false">${g} <span aria-hidden="true">▾</span></button>
      <div class="drop">${ps.map(([h, t]) => `<a href="${h}"${h === current ? ' class="active"' : ''}>${t}</a>`).join('')}</div></div>`;
  }).join('');
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `<div class="wrap bar">
    <a class="brand" href="index.html">${ball}<span>Guía NFL</span></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menú</button>
    <nav class="nav" id="nav">${navHTML}</nav>
  </div>`;
  document.body.prepend(header);
  const btn = header.querySelector('.menu-btn');
  const nav = header.querySelector('.nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Cerrar' : 'Menú';
  });
  nav.querySelectorAll('.grp > button').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const g = b.parentElement, was = g.classList.contains('open');
    nav.querySelectorAll('.grp.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
    if (!was) { g.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  }));
  document.addEventListener('click', () => nav.querySelectorAll('.grp.open').forEach(x => x.classList.remove('open')));

  // Paso de la ruta en la cabecera de la página y botones Anterior / Siguiente
  const idx = ROUTE.findIndex(p => p[0] === here);
  if (idx >= 0) {
    const k = document.querySelector('.hero .kicker');
    if (k) k.textContent = `${ROUTE[idx][3]} · Paso ${idx + 1} de ${ROUTE.length}`;
  }
  const routePos = here === 'index.html' ? -1 : idx;
  if (routePos >= -1 && (idx >= 0 || here === 'index.html')) {
    const prev = routePos > 0 ? ROUTE[routePos - 1] : (routePos === 0 ? ['index.html', 'Inicio', 'La portada de la guía.'] : null);
    const next = ROUTE[routePos + 1];
    const card = (p, lab, cls) => p ? `<a class="pn ${cls}" href="${p[0]}"><small>${lab}</small><b>${p[1]}</b><span>${p[2]}</span></a>` : '<span></span>';
    const pn = document.createElement('nav');
    pn.className = 'wrap prevnext';
    pn.setAttribute('aria-label', 'Página anterior y siguiente');
    pn.innerHTML = card(prev, '← Anterior', 'prev') + card(next, here === 'index.html' ? 'Empieza por aquí →' : 'Siguiente →', 'next');
    const main = document.querySelector('main');
    if (main) main.after(pn);
  }
  window.GUIDE = { GROUPS, ROUTE };

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `<div class="wrap">
    <p>Guía hecha con cariño para empezar a ver la NFL. Datos revisados a diciembre de 2026 (temporada 2026 en curso).</p>
    <p>Esta guía no tiene relación con la NFL ni con sus equipos. Las insignias de colores con siglas son solo una ayuda visual, no los logos oficiales.</p>
  </div>`;
  document.body.append(footer);
})();

// ---- Utilidades de equipos ----
window.NFL = {
  team(id) { return (window.TEAMS || []).find(t => t.id === id); },
  // Color de texto legible sobre un fondo
  textOn(hex) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#111' : '#fff';
  },
  badge(t, size = '') {
    const c1 = t.colors[0][1], c2 = (t.colors[1] || t.colors[0])[1];
    const fg = NFL.textOn(c1);
    return `<span class="badge ${size}" style="background:${c1};color:${fg};--accent:${c2}" title="${t.name}">${t.id}</span>`;
  },
  link(t, size = 'sm') {
    const href = t.id === 'kc' ? 'chiefs.html' : `equipo.html?id=${t.id}`;
    return `<a class="team-row" href="${href}">${NFL.badge(t, size)}<span class="tn">${t.name}</span></a>`;
  },
  href(t) { return t.id === 'kc' ? 'chiefs.html' : `equipo.html?id=${t.id}`; },
  star(on) { return on ? ' <span class="star" title="Jugador muy conocido y muy bueno">★</span>' : ''; },
  DIVS: ['Este', 'Norte', 'Sur', 'Oeste']
};

// ---- Depth chart (plantilla por puestos) ----
NFL.POSNAMES = {
  QB:'Quarterback', RB:'Running back', WR:'Receptor', TE:'Tight end', FB:'Fullback',
  LT:'Tackle izquierdo', LG:'Guard izquierdo', C:'Center', RG:'Guard derecho', RT:'Tackle derecho',
  LDE:'Defensive end izq.', RDE:'Defensive end der.', LDT:'Defensive tackle izq.', RDT:'Defensive tackle der.', NT:'Nose tackle',
  WLB:'Linebacker "weak"', SLB:'Linebacker "strong"', MLB:'Linebacker central', LILB:'Linebacker interior izq.', RILB:'Linebacker interior der.',
  LCB:'Cornerback izq.', RCB:'Cornerback der.', SS:'Strong safety', FS:'Free safety', NB:'Nickel back',
  PK:'Kicker', P:'Punter', H:'Holder', PR:'Retornador de punts', KR:'Retornador de kickoffs', LS:'Long snapper'
};
NFL.STATUS = { O:['No juega','#ff4d4d'], D:['Duda','#ff9f1c'], Q:['Duda','#ffd23f'], IR:['Lesionado (IR)','#b69cff'], SUSP:['Sancionado','#ff7aa8'] };
NFL.depthHTML = function (id) {
  const rows = (window.DEPTH || {})[id];
  if (!rows) return '';
  const stars = new Set(window.STARS || []);
  const OFF = ['QB','RB','WR','TE','FB','LT','LG','C','RG','RT'], ST = ['PK','P','H','PR','KR','LS'];
  const groups = [['Ataque', r => OFF.includes(r[0])], ['Defensa', r => !OFF.includes(r[0]) && !ST.includes(r[0])], ['Equipos especiales', r => ST.includes(r[0])]];
  const cell = ([n, s]) => `<b>${n}</b>${stars.has(n) ? ' <span class="star">★</span>' : ''}${s ? ` <span class="pill" style="background:${NFL.STATUS[s][1]};font-size:.7rem;padding:0 6px">${NFL.STATUS[s][0]}</span>` : ''}`;
  let wr = 0;
  return groups.map(([title, f]) => {
    const rs = rows.filter(f);
    return `<h3>${title}</h3><div class="table-wrap"><table class="depth"><thead><tr><th>Puesto</th><th>1º (titular)</th><th>2º</th><th>3º</th><th>4º</th></tr></thead><tbody>` +
      rs.map(([pos, pl]) => {
        const lab = pos === 'WR' ? `WR (${['X','Z','slot'][wr++] || ''})` : pos;
        return `<tr><td class="num"><span class="pos">${lab}</span><br><small>${NFL.POSNAMES[pos] || ''}</small></td>${[0,1,2,3].map(i => `<td>${pl[i] ? cell(pl[i]) : ''}</td>`).join('')}</tr>`;
      }).join('') + `</tbody></table></div>`;
  }).join('');
};
