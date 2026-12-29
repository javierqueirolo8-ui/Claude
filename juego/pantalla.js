// Pantalla del juego. Todas las órdenes pasan por Sim.ordenar, igual que las de los bots.
{
  const $ = (i) => document.getElementById(i), S = window.Sim, CLAVE = 'planeta-propio-v1';
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const f = S.fmt, pc = (x) => Math.round(x * 100) + '%', uno = (x) => x.toFixed(1).replace('.', ',');
  const TAB = { gente: 'Gente', obras: 'Obras', ciencia: 'Ciencia', planetas: 'Planetas' };
  const TRAB = { agua: ['Agua', (u, p) => `Alcanza para ${f(u.agua * p.pop)} personas`], comida: ['Comida', (u) => `Alimenta a ${f(u.prodComida)} por año`], materiales: ['Materiales', (u) => `+${f(u.prodMat)} por año`], salud: ['Salud y limpieza', (u) => `Riesgo de plaga: ${uno(u.riesgo * 100)}% por año`], ciencia: ['Ciencia', (u) => `+${uno(u.prodSaber)} de saber por año`] };
  const AREAS = { alimentacion: 'Alimentación y agua', agricultura: 'Agricultura', medicina: 'Medicina', materiales: 'Materiales', metalurgia: 'Metalurgia', mineria: 'Minería', construccion: 'Construcción', textil: 'Textil', supervivencia: 'Supervivencia', energia: 'Energía', industria: 'Industria', quimica: 'Química', ciencia: 'Ciencia básica', instrumentos: 'Instrumentos', optica: 'Óptica', computacion: 'Computación', electronica: 'Electrónica', software: 'Software', transporte: 'Transporte', comunicaciones: 'Comunicaciones', economia: 'Economía', militar: 'Militar', espacio: 'Espacio' };
  let A, G, tab = 'gente', vel = 1, aprieta = false, guerra = -1, busca = '', previo = '', acum = 0, antes = 0, tCartel, giro = 0;
  const tex = {};
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const barra = (x, c = '') => `<div class="barra ${c}"><i style="width:${Math.max(0, Math.min(100, x * 100))}%"></i></div>`;
  const nom = (id) => esc(A.por[id].nombre);
  const textura = (p) => (tex[p.semilla] ||= Globo.crear(p, p.i ? 240 : 720));
  const anos = (n) => `${n} ${n === 1 ? 'año' : 'años'}`;

  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(G)); } catch {} }
  function cartel(t) { $('cartel').textContent = t; $('cartel').hidden = false; clearTimeout(tCartel); tCartel = setTimeout(() => ($('cartel').hidden = true), 3500); }
  function orden(o, bien) { const e = S.ordenar(G, A, 0, o); if (e) cartel(e); else if (bien) cartel(bien); pintar(true); }

  const VISTAS = {
    gente(p, u) {
      const mov = [['Nacimientos', u.nacen, ''], ['Vejez', u.vejez, 'r'], ['Agua sucia', u.mAgua, 'r'], ['Plaga', u.mPlaga, 'r'], ['Hambre', u.mHambre, 'r'], ['Sed', u.mSed, 'r'], ['Tristeza', u.mTristeza, 'r']].filter((m, i) => i < 3 || m[1] > 0.05);
      const max = Math.max(...mov.map((m) => m[1] || 0), 0.1);
      return `<section><div class="fila"><h2>Reparto del trabajo</h2><label class="llave"><input type="checkbox" id="autoGente" ${p.autoGente ? 'checked' : ''}>Automático</label></div>
      <p class="nota">${p.autoGente ? 'Tu gente cubre primero la comida y el agua. Mové una barra para decidir vos.' : 'Decidís vos. Si falta comida o agua, nadie lo corrige.'}</p>
      ${S.TRABAJOS.map((t) => `<div class="trab"><label for="r-${t}"><b>${TRAB[t][0]}</b><br><small id="d-${t}">${TRAB[t][1](u, p)}</small></label><output id="o-${t}">${pc(p.alloc[t])}</output><input type="range" id="r-${t}" min="0" max="100" value="${Math.round(p.alloc[t] * 100)}"></div>`).join('')}</section>
      <section><h2>Por qué cambia la población</h2><p class="nota">Personas en el último año.</p>${mov.map((m) => `<div class="linea"><span>${m[0]}</span>${barra((m[1] || 0) / max, m[2])}<b>${m[2] ? '−' : '+'}${m[1] < 10 ? uno(m[1] || 0) : f(m[1])}</b></div>`).join('')}</section>`;
    },
    obras(p) {
      const l = Object.entries(S.OBRAS), si = l.filter(([k]) => S.puedeObra(p, k)), no = l.filter(([k]) => !S.puedeObra(p, k));
      return `<section><div class="fila"><h2>Obras</h2><label class="llave"><input type="checkbox" id="autoObras" ${p.autoObras ? 'checked' : ''}>Automático</label></div>
      <p class="nota">${p.autoObras ? 'Tu gente construye lo que más falta. También podés construir vos.' : 'Solo se construye lo que ordenes.'} Tenés ${f(p.mat)} materiales.</p>
      <div class="lista">${si.map(([k, o]) => { const c = S.costoObra(p, k), cob = o.cap ? S.cobertura(p, k) : null; return `<div class="fila"><div class="tec" style="flex:1"><b>${o.nombre}${p.obras[k] ? ` · nivel ${p.obras[k]}` : ''}</b><small>${o.da}${cob === null ? '' : ` Alcanza para el ${pc(cob)} de la gente.`}</small></div><button id="c-${k}" data-obra="${k}" ${p.mat < c ? 'disabled' : ''}>${f(c)} mat.</button></div>`; }).join('')}</div></section>
      ${no.length ? `<section><h2>Todavía no se puede</h2><div class="lista">${no.map(([k, o]) => `<div class="fila"><div class="tec"><b>${o.nombre}</b><small>Hay que descubrir: ${nom(o.pide)}</small></div>${p.objetivo === o.pide ? '<small>Es tu objetivo</small>' : `<button class="claro" id="b-${k}" data-meta="${o.pide}">Buscar</button>`}</div>`).join('')}</div></section>` : ''}`;
    },
    ciencia(p, u) {
      const c = S.candidatas(G, A, p), costo = S.costoSaber(A, p), n = A.techs.filter((t) => p.sabe[t.id]).length;
      let meta = '';
      if (p.objetivo) {
        const falta = [...S.camino(A, p, p.objetivo)].map((i) => A.por[i]).sort((a, b) => a.era - b.era);
        meta = `<div class="dest"><div class="fila"><h2>Objetivo: ${nom(p.objetivo)}</h2><button class="claro" id="sinMeta" data-meta="">Quitar</button></div><p>${falta.length === 1 ? 'Es lo único que falta descubrir.' : `Faltan ${falta.length} descubrimientos.`} ${falta.slice(0, 8).map((t) => esc(t.nombre)).join(', ')}${falta.length > 8 ? '…' : ''}</p></div>`;
      }
      return `${meta}<section><h2>Próximo descubrimiento</h2>${barra(p.saber / costo)}<p class="nota" style="margin-top:6px">${c.length ? `Falta ${anos(Math.max(1, Math.ceil((costo - p.saber) / u.prodSaber)))}. Sale uno al azar: tu gente investiga lo que le preocupa.` : 'Ya descubrieron todo lo que existe.'}</p>
      <div class="lista" style="margin-top:12px">${c.slice(0, 6).map((q) => `<div class="fila"><span class="pct">${q.p < 0.01 ? '<1%' : pc(q.p)}</span><div class="tec" style="flex:1"><b>${esc(q.t.nombre)}</b><small>${AREAS[q.t.area]}${q.por ? ' · ' + q.por : ''}</small></div><button class="claro" id="m-${q.t.id}" data-meta="${q.t.id}" ${p.objetivo === q.t.id ? 'disabled' : ''}>Buscar</button></div>`).join('')}</div>
      ${c.length > 6 ? `<p class="nota">Y ${c.length - 6} más posibles.</p>` : ''}</section>
      <section><h2>Dirigir la investigación</h2><label class="rot" for="foco" style="margin-top:10px">Área con prioridad</label><select id="foco"><option value="">Ninguna, que decida la gente</option>${Object.entries(AREAS).map(([k, v]) => `<option value="${k}" ${p.foco === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <label class="rot" for="busca" style="margin-top:16px">Elegir una tecnología como objetivo</label><input type="search" id="busca" placeholder="Por ejemplo: radio, cohete, hospitales" value="${esc(busca)}" autocomplete="off"><div id="hall">${hallar(p)}</div></section>
      <section><h2>${n} de ${A.techs.length} tecnologías</h2>${[1, 2, 3, 4, 5, 6].map((e) => `<div class="linea"><span>${S.ERAS[e]}</span>${barra((p.cuenta[e] || 0) / A.porEra[e])}<b>${p.cuenta[e] || 0}/${A.porEra[e]}</b></div>`).join('')}</section>`;
    },
    planetas(p, u) {
      if (!S.ve(G, 0)) return `<section><h2>Puntos de luz en el cielo</h2><p class="nota">Hay cuatro que no titilan como estrellas. Para saber qué son hace falta un telescopio.</p><div style="margin-top:14px">${p.objetivo === 'opt_telescopio' ? `<p>Ya es tu objetivo. Faltan ${S.camino(A, p, 'opt_telescopio').size} descubrimientos.</p>` : '<button id="bTel" data-meta="opt_telescopio">Buscar el telescopio</button>'}</div></section>`;
      const radio = !!p.sabe.tra_radio, via = S.viaja(G, 0), cn = S.costoNave(p);
      const falta = !radio ? ['Para hablarles hace falta radio.', 'tra_radio'] : !p.sabe.esp_etapas ? ['Para llegar hacen falta cohetes de varias etapas.', 'esp_etapas'] : !p.obras.puerto ? ['Ya podés construir el puerto espacial, en Obras.', ''] : null;
      return `<section>${falta ? `<div class="dest fila"><p>${falta[0]}</p>${falta[1] && p.objetivo !== falta[1] ? `<button id="bFalta" data-meta="${falta[1]}">Buscar</button>` : ''}</div>` : `<div class="fila"><div><h2>${p.naves} ${p.naves === 1 ? 'nave' : 'naves'}</h2><p class="nota">Comerciar usa una. Atacar las usa todas.</p></div><button id="nave" ${p.mat < cn ? 'disabled' : ''}>Construir: ${f(cn)} mat.</button></div>`}
      ${G.vuelos.filter((v) => v.de === 0 || v.a === 0).map((v) => `<p style="margin-top:8px"><b>${v.tipo === 'ataque' ? 'Flota de ataque' : 'Convoy'}</b> de ${esc(G.planetas[v.de].nombre)} a ${esc(G.planetas[v.a].nombre)}: llega en ${anos(v.llega - G.ano)}.</p>`).join('')}</section>
      <div class="lista">${G.planetas.slice(1).map((q) => {
        const j = q.i, al = S.esAliado(G, 0, j), h = S.habla(G, 0, j), mio = q.dueno === 0, ch = S.chance(u.ataque, S.calcular(G, q).defensa), esp = (G.charla['0-' + j] || 0) - G.ano;
        return `<article class="mundo"><canvas width="168" height="168" data-mini="${j}" aria-hidden="true"></canvas><div><h3>${esc(q.nombre)}</h3><p class="nota">${S.RAZAS[q.raza].nombre} · ${S.ERAS[q.era]} · ${f(q.pop)} habitantes<br>${mio ? '<b>Te paga tributo</b>' : q.dueno > 0 ? `Dominado por ${esc(G.planetas[q.dueno].nombre)}` : al ? '<b>Aliado</b>' : `Relación ${Math.round(G.rel[0][j])} de 100`} · viaje de ${anos(S.anosViaje(G, 0, j))}</p>${barra(G.rel[0][j] / 100, G.rel[0][j] < 40 ? 'r' : '')}</div>
        <div class="botones">${h ? `<button class="claro" id="msj${j}" data-o="mensaje" data-a="${j}" ${esp > 0 ? 'disabled' : ''}>${esp > 0 ? `Esperan ${anos(esp)}` : 'Mandar mensaje'}</button>${al || mio ? '' : `<button class="claro" id="ali${j}" data-o="alianza" data-a="${j}" ${G.rel[0][j] < 70 ? 'disabled' : ''}>${G.rel[0][j] < 70 ? 'Alianza desde 70' : 'Proponer alianza'}</button>`}` : radio ? '<small class="nota">Todavía no tienen radio.</small>' : ''}
        ${via ? `<button class="claro" id="com${j}" data-o="comercio" data-a="${j}" ${p.naves < 1 ? 'disabled' : ''}>Comerciar</button>${al || mio ? '' : `<button class="rojo" id="atq${j}" data-o="atacar" data-a="${j}" ${p.naves < 1 ? 'disabled' : ''}>${guerra === j ? `Confirmar: ${pc(ch)} de ganar` : 'Atacar'}</button>`}` : ''}</div></article>`;
      }).join('')}</div>`;
    },
  };
  const llano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function hallar(p) {
    const b = llano(busca.trim());
    if (b.length < 2) return '';
    const l = A.techs.filter((t) => !p.sabe[t.id] && llano(t.nombre).includes(b)).slice(0, 6);
    if (!l.length) { const ya = A.techs.find((t) => p.sabe[t.id] && llano(t.nombre).includes(b)); return `<p class="nota">${ya ? `Ya descubrieron ${esc(ya.nombre)}.` : 'No hay ninguna con ese nombre.'}</p>`; }
    return l.map((t) => `<button type="button" id="h-${t.id}" data-meta="${t.id}">${esc(t.nombre)} · faltan ${S.camino(A, p, t.id).size}</button>`).join('');
  }

  function tablero(p, u) {
    const pob = (u.nacen || 0) - (u.vejez || 0) - (u.mAgua || 0) - (u.mPlaga || 0) - (u.mHambre || 0) - (u.mSed || 0) - (u.mTristeza || 0), neto = u.prodMat - (u.gasto || 0) - (u.lena || 0);
    const l = [
      ['Población', f(p.pop), `${pob < 0 ? '−' : '+'}${Math.abs(pob) < 10 ? uno(Math.abs(pob)) : f(Math.abs(pob))} por año`, pob < -p.pop * 0.005],
      ['Contento', Math.round(p.cont) + '%', p.cont < 35 ? 'Nacen menos y rinden menos' : p.cont < 65 ? 'Tranquilos' : 'Viven bien', p.cont < 35],
      ['Comida', pc(u.prodComida / p.pop), `${f(p.comida)} guardada`, u.hambre > 0.02],
      ['Agua', pc(u.agua), u.agua < 1 ? 'No alcanza para todos' : 'Alcanza', u.agua < 0.98],
      ['Pureza del agua', pc(u.pureza), u.pureza < 0.7 ? 'Enferma a la gente' : 'Segura', u.pureza < 0.6],
      ['Materiales', f(p.mat), `${neto < 0 ? '−' : '+'}${f(Math.abs(neto))} por año`, false],
    ];
    $('tablero').innerHTML = l.map((x) => `<div class="${x[3] ? 'alerta' : ''}"><span>${x[0]}</span><b class="num">${x[1]}</b><small>${x[2]}</small></div>`).join('');
  }

  function pintar(ya) {
    if (!G) return;
    const p = G.planetas[0], u = p.ult;
    $('hNombre').textContent = p.nombre; $('hEra').textContent = S.ERAS[p.era]; $('hAno').textContent = f(G.ano);
    tablero(p, u);
    const av = []; if (p.plaga) av.push('Plaga'); if (p.sequia) av.push('Sequía'); if (u.hambre > 0.02) av.push('Hambre'); if (u.sed > 0.02) av.push('Sed'); if (S.ocupado(G, p)) av.push(`Pagás tributo hasta el año ${f(p.ocupadoHasta)}`);
    const h = av.map((x) => `<span>${x}</span>`).join(''); if ($('estado').innerHTML !== h) $('estado').innerHTML = h;
    const lg = G.log.slice(0, 40).map((x) => `<li class="${x.k}"><i>${f(x.a)}</i><span>${esc(x.x)}</span></li>`).join('');
    if ($('log').dataset.k !== lg) { $('log').innerHTML = lg; $('log').dataset.k = lg; }
    const act = document.activeElement;
    if (aprieta && !ya) return;
    if (!ya && act && (act.id === 'busca' || act.id === 'foco')) return;
    const html = VISTAS[tab](p, u);
    if (html === previo) return;
    previo = html;
    const id = $('panel').contains(act) ? act.id : '';
    $('panel').innerHTML = html;
    if (id && $(id)) { $(id).focus({ preventScroll: true }); if (id === 'busca') $(id).setSelectionRange(busca.length, busca.length); }
    $('panel').querySelectorAll('[data-mini]').forEach((c) => { const q = G.planetas[+c.dataset.mini], t = textura(q); Globo.dibujar(c, t, t.lon + 0.06, { pop: q.pop, era: q.era }); });
  }
  function pintarTabs() { $('tabs').innerHTML = Object.entries(TAB).map(([k, v]) => `<button role="tab" id="t-${k}" data-tab="${k}" aria-selected="${k === tab}">${v}</button>`).join(''); }
  function pintarVel() { $('vel').innerHTML = [[1, 'Normal'], [3, '×3'], [8, '×8']].map(([v, t]) => `<button id="v${v}" data-v="${v}" aria-pressed="${v === vel}">${t}</button>`).join(''); }

  // ---------- eventos ----------
  $('panel').addEventListener('pointerdown', () => (aprieta = true));
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => (aprieta = false), 60));
  $('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; guerra = -1; pintarTabs(); $('t-' + tab).focus({ preventScroll: true }); pintar(true); });
  $('tabs').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const k = Object.keys(TAB); $('t-' + k[(k.indexOf(tab) + d + k.length) % k.length]).click(); });
  $('vel').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { vel = +b.dataset.v; pintarVel(); $('v' + vel).focus(); } });
  $('panel').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.obra) return orden({ tipo: 'construir', obra: d.obra }, `${S.OBRAS[d.obra].nombre}: terminado.`);
    if ('meta' in d) { busca = ''; return orden({ tipo: 'objetivo', id: d.meta }, d.meta ? `Objetivo: ${A.por[d.meta].nombre}` : 'Sin objetivo.'); }
    if (b.id === 'nave') return orden({ tipo: 'nave' }, 'Nave lista.');
    if (d.o === 'atacar' && guerra !== +d.a) { guerra = +d.a; return pintar(true); }
    if (d.o) { guerra = -1; orden({ tipo: d.o, a: +d.a }, { mensaje: 'Mensaje enviado. Los dos aprenden algo.', alianza: 'Alianza firmada.', comercio: 'El convoy despega.', atacar: 'La flota despega.' }[d.o]); }
  });
  $('panel').addEventListener('input', (e) => {
    const t = e.target, p = G.planetas[0];
    if (t.id.startsWith('r-')) {
      S.ordenar(G, A, 0, { tipo: 'reparto', trabajo: t.id.slice(2), valor: t.value / 100 });
      $('autoGente').checked = false;
      S.TRABAJOS.forEach((k) => { if (k !== t.id.slice(2)) $('r-' + k).value = p.alloc[k] * 100; $('o-' + k).textContent = pc(p.alloc[k]); $('d-' + k).textContent = TRAB[k][1](p.ult, p); });
      previo = '';
    } else if (t.id === 'busca') { busca = t.value; $('hall').innerHTML = hallar(p); previo = ''; }
  });
  $('panel').addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'autoGente' || t.id === 'autoObras') orden({ tipo: t.id, si: t.checked });
    if (t.id === 'foco') { orden({ tipo: 'foco', area: t.value }, t.value ? `Prioridad: ${AREAS[t.value]}` : 'Sin prioridad.'); $('foco').blur(); }
  });
  $('nueva').onclick = () => $('dlg').showModal();
  $('dNo').onclick = () => $('dlg').close();
  $('dSi').onclick = () => { $('dlg').close(); G = null; try { localStorage.removeItem(CLAVE); } catch {} portada(); };
  $('alta').addEventListener('submit', (e) => {
    e.preventDefault();
    const raza = new FormData($('alta')).get('raza') || 'vessari';
    G = S.crearPartida(A, { semilla: crypto.getRandomValues(new Int32Array(1))[0], nombre: $('nombre').value.trim() || 'Kelthar', raza });
    tab = 'gente'; busca = ''; guardar(); jugar();
  });
  addEventListener('visibilitychange', () => { if (document.hidden && G) guardar(); antes = 0; });
  addEventListener('pagehide', () => G && guardar());

  // ---------- arranque ----------
  function portada() {
    $('juego').hidden = true; $('inicio').hidden = false; scrollTo(0, 0);
    $('razas').innerHTML = '<legend>Tu raza</legend>' + Object.entries(S.RAZAS).map(([k, r], i) => `<label class="raza"><input type="radio" name="raza" id="z-${k}" value="${k}" ${i === 2 ? 'checked' : ''}><b>${r.nombre}</b><span>${r.nota}</span></label>`).join('');
    Globo.dibujar($('portada'), Globo.crear({ semilla: 77123, agua: 0.58 }), 0.32, { pop: 4e6, era: 6 });
  }
  function jugar() {
    $('inicio').hidden = true; $('juego').hidden = false; scrollTo(0, 0);
    giro = textura(G.planetas[0]).lon + 0.05; previo = ''; acum = 0; antes = 0; pintarTabs(); pintarVel(); pintar(true); globo();
  }
  function globo() { const p = G.planetas[0]; Globo.dibujar($('globo'), textura(p), giro, { pop: p.pop, era: p.era, sequia: p.sequia }); }
  let tGlobo = 0, tUI = 0, tGuarda = 0;
  function cuadro(t) {
    requestAnimationFrame(cuadro);
    if (!G) return;
    const dt = antes ? Math.min(0.5, (t - antes) / 1000) : 0; antes = t;
    acum += dt * vel;
    while (acum >= 1) { acum--; S.paso(G, A); }
    if (!quieto) giro += dt * 0.012;
    if (t - tGlobo > (quieto ? 1000 : 60)) { tGlobo = t; globo(); }
    if (t - tUI > 300) { tUI = t; pintar(); }
    if (t - tGuarda > 5000) { tGuarda = t; guardar(); }
  }
  function arrancar(viva) {
    let g = viva && viva.v === 1 ? viva : null;
    if (!g) try { g = JSON.parse(localStorage.getItem(CLAVE)); } catch {}
    $('espera').hidden = true;
    if (g && g.v === 1 && g.planetas) { G = g; jugar(); } else portada();
    requestAnimationFrame(cuadro);
  }
  fetch('arbol_tecnologico.csv').then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((csv) => {
    A = S.leerArbol(csv);
    const hot = window.claude?.hot;
    hot?.snapshot?.(() => G);
    if (hot?.ready) hot.ready(arrancar); else arrancar(hot?.data);
  }).catch((e) => { $('espera').textContent = 'No se pudo cargar el árbol tecnológico. Recargá la página.'; console.error(e); });
}
