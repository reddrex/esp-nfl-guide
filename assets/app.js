// Cabecera, menú y pie comunes a todas las páginas, y utilidades para las fichas de equipos.
(function () {
  const PAGES = [
    ['index.html', 'Inicio'],
    ['liga.html', 'La liga'],
    ['temporada.html', 'Temporada y Super Bowl'],
    ['reglas.html', 'Reglas y campo'],
    ['posiciones.html', 'Posiciones'],
    ['jugadas.html', 'Jugadas'],
    ['equipos.html', 'Equipos'],
    ['enfrentamiento.html', 'Enfrentamiento'],
    ['ver-partido.html', 'Ver un partido'],
    ['finanzas.html', 'Dinero'],
    ['chiefs.html', 'Chiefs'],
    ['mapa.html', 'Mapa'],
    ['historia.html', 'Historia'],
    ['rivalidades.html', 'Rivalidades'],
    ['cultura-pop.html', 'Cultura pop'],
    ['glosario.html', 'Glosario']
  ];
  const here = (location.pathname.split('/').pop() || 'index.html');
  const current = here === 'equipo.html' ? 'equipos.html' : here;

  const ball = '<svg class="ball" viewBox="0 0 64 40" aria-hidden="true"><ellipse cx="32" cy="20" rx="30" ry="18" fill="#8a4b22"/><path d="M14 20h36" stroke="#fff" stroke-width="2.5"/><path d="M24 16v8M28 16v8M32 16v8M36 16v8M40 16v8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M8 11c4 2 4 16 0 18M56 11c-4 2-4 16 0 18" stroke="#fff" stroke-width="2" fill="none"/></svg>';

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `<div class="wrap bar">
    <a class="brand" href="index.html">${ball}<span>Guía NFL</span></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menú</button>
    <nav class="nav" id="nav">${PAGES.map(([h, t]) => `<a href="${h}"${h === current ? ' class="active"' : ''}>${t}</a>`).join('')}</nav>
  </div>`;
  document.body.prepend(header);
  const btn = header.querySelector('.menu-btn');
  const nav = header.querySelector('.nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Cerrar' : 'Menú';
  });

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
