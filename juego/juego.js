// Lo que se toca: portada, cajas, armado de incursiones, cielo de ideas. Las reglas viven en tribu.js.
{
  const $ = (i) => document.getElementById(i), T = window.Tribu, E = window.Escena, { I, cara, reloj, suena } = window.Dib, CLAVE = 'planeta-propio-tribu-1';
  const nf = (n) => (n < 1000 ? String(Math.round(n)) : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')), pc = (x) => Math.round(x * 100) + '%', lista = (o) => Object.entries(o);
  let M = null, W, modo = 'carga', mundoI = 0, giraT = 0, toco = false, caida = 0, vel = 1, sel = null, borr = null, poner = null, pone = null, capa = '', idea = '', tut = -1, tutT = 0, resul = null, resulT = 0, gran = null, granT = 0, aprieta = false, prev = {}, filtro = 'todos', rec = '', tipT = 0;
  const html = (id, h) => { if (prev[id] === h) return; if (aprieta && id !== 'dial' && id !== 'notas') return; const a = document.activeElement, f = a && $(id).contains(a) && a.dataset.f, r = $(id).querySelector('.rueda'), y = r ? r.scrollTop : 0; prev[id] = h; $(id).innerHTML = h; if (y) { const q = $(id).querySelector('.rueda'); if (q) q.scrollTop = y; } if (f) $(id).querySelector(`[data-f="${f}"]`)?.focus({ preventScroll: true }); };
  const bt = (f, t, cl = '', o = '') => `<button class="bt ${cl}" data-f="${f}" ${o}>${t}</button>`;
  const NOMB = { agua: 'traer agua', cazar: 'cazar', frutos: 'juntar frutos', madera: 'cortar madera', piedra: 'picar piedra', arcilla: 'sacar arcilla', hierbas: 'juntar hierbas', explorar: 'explorar', construir: 'construir' };
  const FASE = { junta: 'Se juntan', ida: 'En camino', tarea: 'Trabajando', vuelta: 'Volviendo' };
  const gd = (id) => T.G(M, id), caraDe = (p) => cara(p, M.raza);

  // ---------- guardar ----------
  const serie = () => (M ? { M, tut, vel } : null);
  function guardar() { if (M) try { localStorage.setItem(CLAVE, JSON.stringify(serie())); } catch {} }
  function leer() { try { const g = JSON.parse(localStorage.getItem(CLAVE)); return g && g.M && g.M.v === 2 && g.M.gente.length ? g : null; } catch { return null; } }

  // ---------- portada ----------
  function portada() {
    modo = 'portada'; M = null; $('hud').hidden = true; $('portada').hidden = false; $('portada').classList.remove('ido'); caida = 0; capa = ''; $('capas').innerHTML = ''; toco = false; giraT = 0; pintaMundo();
    $('modos').innerHTML = (leer() ? bt('seguir', 'Continuar') : '') + bt('empezar', 'Empezar juego', leer() ? 'b' : '') + bt('online', 'Online <small>más adelante</small>', 'b', 'disabled');
  }
  function pintaMundo() { const r = E.RAZAS[mundoI]; $('mN').textContent = `El mundo ${r === 'ilmenes' ? 'ilmén' : r === 'tarkos' ? 'tarko' : r === 'oruun' ? 'oruun' : 'vessari'}`; $('mT').textContent = T.RAZAS[r].nota; }
  const cambia = (d) => { mundoI = (mundoI + d + 4) % 4; toco = true; suena('toque'); pintaMundo(); };
  function buenaSemilla() { for (let k = 0; k < 80; k++) { const s = (Math.random() * 2e9) | 0, w = T.tierra(s), c = {}; w.nodos.forEach((n) => { if (Math.hypot(n.x - w.base.x, n.z - w.base.z) < 27) c[n.k] = (c[n.k] || 0) + 1; }); if (w.lugares.length > 6 && c.arbol > 40 && c.arbusto > 14 && c.roca > 5 && c.barro > 2 && c.hierba > 3) return s; } return 31337; }
  function caer(g) {
    if (modo !== 'portada') return; modo = 'cae'; suena('cae'); $('portada').classList.add('ido'); caida = 0.0001;
    setTimeout(() => { $('blanco').style.transition = 'opacity .45s'; $('blanco').style.opacity = 1; }, 1250);
    setTimeout(() => { if (g) { M = T.indexar(g.M); tut = g.tut; vel = g.vel || 1; } else { M = T.crear(E.RAZAS[mundoI], buenaSemilla()); tut = 0; vel = 1; } entrar(true); }, 1750);
  }
  function entrar(anim) {
    W = T.tierra(M.sem); E.crear(M); sel = borr = poner = null; resul = gran = null; prev = {}; modo = 'juego'; tutT = 0; $('portada').hidden = true; $('hud').hidden = false; const m = E.camara(); if (anim) { m.d = 150; m.entra = 3.2; m.giro = 1.1; }
    $('blanco').style.transition = 'opacity 1.3s'; $('blanco').style.opacity = 0; hud(true); guardar();
  }

  // ---------- tutorial: una caja que cuenta y espera ----------
  const viejo = () => M.gente.reduce((a, b) => (b.st.c + (b.edad > 10 ? 4 : 0) > a.st.c + (a.edad > 10 ? 4 : 0) ? b : a));
  const TUT = [
    { t: 'Llegamos hasta acá', x: () => `Caminamos muchas lunas. Somos ${M.gente.length}, tenemos un fuego y un río cerca. Nadie sabe qué hay debajo de las nubes.` },
    { t: 'Nos vas a guiar', x: () => 'Vas a estar siempre, aunque nosotros nazcamos y muramos. Cada uno tiene nombre, fuerzas y miedos. Podés tocar a cualquiera.' },
    { t: 'Mirá alrededor', x: () => 'Arrastrá para moverte. Con la rueda, o con dos dedos, te acercás y te alejás.' },
    { t: 'Nada llega solo', x: () => 'El agua hay que ir a buscarla. Tocá el río.', esp: () => sel?.tipo === 'agua' || borr?.tipo === 'agua', luz: () => T.orilla(W, W.base.z - 8) },
    { t: 'Río arriba es mejor', x: () => 'Cerca del campamento el agua se ensucia con lo que tiramos, y enferma. Donde brilla la marca, todavía es limpia. Tocá «Armar incursión».', esp: () => !!borr || M.inc.some((i) => !i.auto), luz: () => T.orilla(W, W.base.z - 8) },
    { t: 'Quiénes van', x: () => 'Elegí cuántos van. Después, «¡Que salgan!».', esp: () => M.inc.some((i) => !i.auto) || (M.cta.viajes || 0) > 0 },
    { t: 'Ahí van', x: () => 'Mientras caminan, faltan en casa. En el camino pueden pasar cosas, y te van a preguntar qué hacer. Si no contestás, decide quien guía.' },
    { t: 'También nos arreglamos', x: () => 'Si no decís nada, salimos por nuestra cuenta, con quien esté a mano. Tus grupos van a ser mejores. Tocá un recurso arriba para decirnos qué importa más.' },
    { t: 'Las ideas vienen de vivir', x: () => 'Nadie inventa una lanza sin haber cazado. Mirá el cielo de ideas, abajo, para saber qué nos falta vivir. Ahora sí: el tiempo corre, y no se detiene.' },
  ];
  function finTut() { tut = -1; M.calma = false; M.prox = Math.max(M.prox, M.t + T.DIA * 0.8); guardar(); hud(true); }
  const sigTut = () => { tut++; tutT = 0; if (tut >= 7) M.calma = false; if (tut >= TUT.length) finTut(); suena('toque'); const q = TUT[tut]; if (q?.luz && !borr && !q.vio) { const o = q.luz(); mira(o.x, o.z); } hud(true); };

  // ---------- HUD ----------
  function hud(ya) {
    if (!M || modo !== 'juego') return; if (ya) aprieta = false;
    const g = M.gente, fuera = g.filter((p) => p.inc).length, an = T.animo(M);
    html('pob', `${caraDe(g.find((p) => p.edad > 3) || g[0])}<span><span class="gr">${g.length}</span><small>${fuera} fuera de casa<br>${an > 70 ? 'Viven contentos' : an > 45 ? 'Están tranquilos' : an > 25 ? 'Están mal' : 'Están desesperados'}</small></span>`);
    const dA = T.dias(M, 'agua'), dC = T.dias(M);
    html('recs', lista(T.REC).map(([k, n]) => { const mal = (k === 'agua' && dA < 0.4) || ((k === 'frutos' || k === 'carne') && dC < 0.6) || (k === 'madera' && M.stock.madera < 8); return `<button class="rec ${mal ? 'mal' : ''} ${rec === k ? 'on' : ''}" data-rec="${k}" title="${n}" aria-label="${n}: ${nf(M.stock[k])}">${I[k]}<b>${nf(M.stock[k])}</b></button>`; }).join(''));
    html('dial', reloj(Math.round(T.hora(M) * 60) / 60, T.estacion(M), T.anio(M)));
    html('vel', [[1, '›', 'Normal'], [2, '››', 'Rápido'], [4, '›››', 'Muy rápido']].map(([v, t, n]) => bt('v' + v, t, vel === v ? 'on' : 'b', `data-v="${v}" aria-label="${n}"`)).join(''));
    const mias = M.inc.filter((i) => !i.auto), au = M.inc.length - mias.length;
    html('izq', borr && innerWidth < 821 ? '' : mias.slice(0, 6).map((i) => `<button class="fic ${sel?.k === 'inc' && sel.id === i.id ? 'on' : ''}" data-inc="${i.id}">${I[i.tipo]}<span>${i.nom || `${T.TIPOS[i.tipo].n} · ${i.ms.length}`}<small>${i.espera > 0 ? 'Esperan' : FASE[i.fase]}${gd(i.guia) ? `, guía ${gd(i.guia).n}` : ''}</small></span></button>`).join('') + (au && innerWidth > 820 ? `<div class="fic auto">${I.gente}<span>${au} ${au === 1 ? 'grupo salió' : 'grupos salieron'} por su cuenta</span></div>` : ''));
    const listas = T.elegibles(M).filter((k) => T.avance(M, k) >= 1).length;
    html('abajo', [['armarB', 'cazar', 'Incursión', 'princ'], ['obrasB', 'construir', 'Construir'], ['puebloB', 'gente', 'Pueblo'], ['cieloB', 'idea', 'Ideas'], ['menuB', 'menu', 'Menú']].map(([f, i, t, c]) => `<button data-f="${f}" class="${c || ''}"><i>${I[i]}</i>${t}${f === 'cieloB' && listas ? `<em>${listas}</em>` : ''}</button>`).join(''));
    $('abajo').hidden = !!borr; $('tiempo').hidden = !!borr && innerWidth > 820;
    html('notas', M.not.filter((n) => M.notT?.[n.id] === undefined || performance.now() - M.notT[n.id] < 14000).slice(0, 4).reverse().map((n) => { (M.notT ||= defNot())[n.id] ??= performance.now(); return `<p class="${n.k}">${n.x}</p>`; }).join(''));
    $('notas').hidden = !!(borr || !$('caja').hidden) && innerWidth < 1561; $('hud').classList.toggle('armando', !!borr);
    pintaCaja(); pintaArmar(); pintaObras();
    $('tip').hidden = !poner && !(performance.now() < tipT); if (poner) html('tip', `Tocá dónde va: ${T.OBRAS[poner].n.toLowerCase()} · <button data-f="noPoner" style="text-decoration:underline;min-height:32px">Cancelar</button>`);
    $('gran').hidden = !gran || performance.now() > granT; if (gran) html('gran', gran);
    if (capa === 'pueblo') pintaPueblo(); if (capa === 'cielo') pintaCielo();
  }
  const defNot = () => { const o = {}; Object.defineProperty(M, 'notT', { value: o, enumerable: false, configurable: true, writable: true }); return o; };
  function tip(t) { tipT = performance.now() + 2600; prev.tip = null; html('tip', t); $('tip').hidden = false; }

  const chance = (c) => (c === null ? '' : `<span class="ch">${pc(c)}</span>`), nivC = (x) => (x > 0.7 ? 'v' : x > 0.42 ? 'a' : 'm'), pips = (n, m = 5) => `<span class="pips">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 's' : ''}"></i>`).join('')}</span>`;
  function pintaCaja() {
    const c = $('caja'), D = T.decision(M); let h = '';
    if (D) {
      const q = D.g || viejo(); h = `<div class="cara">${caraDe(q)}</div><div><h2>${D.t}</h2><p class="tx">${D.x}</p></div><div class="ops">${D.op.map((o, i) => bt('d' + i, `${o.t} ${chance(o.ch)}`, i ? 'b' : '', `data-d="${i}"`)).join('')}</div><div class="cuenta"><i style="width:${Math.round((D.rest / 40) * 50) * 2}%"></i></div>`;
    } else if (resul && performance.now() < resulT) h = `<div class="cara">${I[resul.bien ? 'idea' : 'cazar']}</div><div><h2 class="${resul.bien ? 'v' : 'm'}">${resul.q ? `${resul.q} decidió` : resul.bien ? 'Salió bien' : 'Salió mal'}</h2><p class="tx">${resul.tx}</p></div>`;
    else if (tut >= 0 && tut < TUT.length && !(borr && innerWidth < 1100)) { const s = TUT[tut]; h = `<div class="cara">${caraDe(viejo())}</div><div><h2>${s.t}</h2><p class="tx">${s.x()}</p></div><div class="ops">${s.esp ? (sel?.tipo === 'agua' && !borr ? bt('armarSel', 'Armar incursión') : '') : bt('sigT', tut === TUT.length - 1 ? 'Empezar' : 'Siguiente')}</div><button class="salta" data-f="salta">Saltear el tutorial</button>`; }
    else if (rec) { const n = M.prio[rec], q = { agua: `Alcanza para ${T.dias(M, 'agua').toFixed(1).replace('.', ',')} días. ${M.sucia > 0.12 ? 'Está sucia: enferma.' : 'Está limpia.'}`, frutos: 'Se pudren de a poco. Con el frío no crecen.', carne: `Hay comida para ${T.dias(M).toFixed(1).replace('.', ',')} días. ${M.obras.some((o) => o.ok && o.k === 'secadero') ? 'El secadero la conserva.' : 'Se pudre rápido.'}`, madera: 'Mantiene el fuego. Con el frío se gasta el triple.', piedra: 'Para lanzas y obras.', cuero: 'Para abrigos.', arcilla: 'Con fuego, puede volverse otra cosa.', hierbas: 'Alguien dice que calman el dolor.' }[rec]; h = `<div class="cara" style="padding:14px">${I[rec]}</div><div><h2>${T.REC[rec]}: ${nf(M.stock[rec])}</h2><p class="tx">${q}</p><p class="dts">Cuánto le importa a la gente que sale sola:</p></div><button class="cerrar" data-f="cierra" aria-label="Cerrar">×</button><div class="ops">${['Nada', 'Poco', 'Normal', 'Mucho'].map((t, i) => bt('p' + i, t, n === i ? 'on' : 'b', `data-p="${i}"`)).join('')}</div>`; }
    else if (sel && !borr) h = cajaSel();
    c.hidden = !h; if (h) html('caja', h);
  }
  function cajaSel() {
    const cer = '<button class="cerrar" data-f="cierra" aria-label="Cerrar">×</button>';
    if (sel.k === 'persona') {
      const p = gd(sel.id); if (!p) { sel = null; return ''; } const i = M.inc.find((q) => q.id === p.inc), hs = lista(T.HAB).map(([k, n]) => [n, T.nivel(p, k)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
      return `${cer}<div class="cara">${caraDe(p)}</div><div><h2>${p.n}</h2><p class="tx">${p.edad < 2 ? 'Cría' : `${Math.floor(p.edad)} años`}. ${i ? `${FASE[i.fase]}: ${NOMB[i.tipo]}.` : p.enf > 0 ? 'Tiene fiebre.' : 'Está en casa.'}${p.pad ? ` Cría de ${p.pad.join(' y ')}.` : ''}</p><p class="dts">${lista(T.ST).map(([k, n]) => `<span>${n} ${pips(Math.round(p.st[k] / 2))}</span>`).join('')}</p><p class="dts"><span>Salud <b class="${nivC(p.salud / 100)}">${Math.round(p.salud)}</b></span><span>Ánimo <b class="${nivC(p.animo / 100)}">${Math.round(p.animo)}</b></span>${p.ras.map((r) => `<span><b>${T.RASGOS[r][0]}</b>: ${T.RASGOS[r][1].toLowerCase()}</span>`).join('')}${hs.map((x) => `<span>${x[0]} <b>${x[1]}</b></span>`).join('')}</p>${p.mem.length ? `<p class="dts">Recuerda: <b>${p.mem.slice(0, 2).map((m) => m.t.charAt(0).toLowerCase() + m.t.slice(1)).join('; ')}</b></p>` : ''}</div><div class="ops">${bt('seguirP', E.camara().sigue ? 'Dejar de seguir' : 'Seguir de cerca', 'b')}${p.edad >= 2 ? bt('protP', p.prot ? 'Puede volver a salir' : 'Que no salga', p.prot ? 'on' : 'b') : ''}${!i && p.edad >= 2 ? bt('conP', 'Armar grupo con su guía') : ''}</div>`;
    }
    if (sel.k === 'inc') {
      const i = M.inc.find((q) => q.id === sel.id); if (!i) { sel = null; return ''; } const g = gd(i.guia), her = i.ms.filter((x) => gd(x)?.salud < 60).length, tr = lista(i.bot).map(([r, n]) => `${nf(n)} de ${T.REC[r].toLowerCase()}`).concat(T.TIPOS[i.tipo].nodo || i.tipo === 'agua' ? [`${nf(i.ms.reduce((s, x) => s + (gd(x)?.lleva || 0), 0))} de ${T.REC[T.TIPOS[i.tipo].rec].toLowerCase()}`] : []);
      return `${cer}<div class="cara">${g ? caraDe(g) : ''}</div><div><h2>${i.nom || `${i.ms.length} para ${NOMB[i.tipo]}`}</h2><p class="tx">${FASE[i.fase]}. ${g ? `Guía ${g.n}.` : ''} ${tr.length ? `Llevan ${tr.join(' y ')}.` : ''} ${her ? `${her} con heridas.` : ''}</p><p class="dts">${i.auto ? 'Salieron por su cuenta.' : i.rep ? `Van y vuelven sin parar. Viajes: ${i.vez}.` : 'Un solo viaje.'}</p></div><div class="ops">${bt('verGuia', 'Seguir', 'b')}${i.fase !== 'vuelta' ? bt('llamar', 'Que vuelvan', 'b') : ''}${bt('refu', 'Mandar 4 más', 'b', T.libres(M).length ? '' : 'disabled')}${i.fase !== 'vuelta' || i.rep ? bt('repe', i.rep ? 'Que no repitan' : 'Que repitan', i.rep ? 'on' : 'b') : ''}</div>`;
    }
    if (sel.k === 'obra') { const o = M.obras.find((q) => q.id === sel.id); if (!o) { sel = null; return ''; } return `${cer}<div class="cara" style="padding:12px">${I.construir}</div><div><h2>${T.OBRAS[o.k].n}</h2><p class="tx">${T.OBRAS[o.k].nota} ${o.ok ? '' : `Va por el ${pc(o.av)}.`}</p></div>`; }
    if (sel.k === 'fuego') return `${cer}<div class="cara">${caraDe(viejo())}</div><div><h2>El fuego</h2><p class="tx">Todo pasa alrededor. ${M.stock.madera > 0 ? 'Mientras haya madera, no se apaga.' : 'Está apagado: falta madera.'}</p><p class="dts"><span>Techo para <b>${T.techo(M)}</b></span><span>Lanzas <b>${M.lanzas}</b></span><span>Abrigos <b>${M.abrigos}</b></span>${M.mogros ? `<span>Mogros en casa <b>${M.mogros}</b></span>` : ''}</p></div>`;
    const s = sel, t = s.tipo; let ti, tx;
    if (s.man) { const m = M.man.find((q) => q.id === s.man); if (!m) { sel = null; return ''; } const F = T.FAUNA[m.esp]; ti = `${m.n} ${m.n === 1 ? F.uno : F.n}`; tx = `${F.nota} Cada uno da ${F.carne} de carne.`; }
    else if (s.lug !== undefined) { ti = T.LUGARES[W.lugares[s.lug].k][0]; tx = M.lug[s.lug] ? 'Ya estuvieron acá.' : T.LUGARES[W.lugares[s.lug].k][1]; }
    else if (t === 'agua') { const z = T.pureza(M, s.z); ti = z > 0.12 ? 'Agua sucia' : 'Agua limpia'; tx = z > 0.12 ? 'Baja con lo que tira el campamento. Tomarla enferma. Río arriba es mejor.' : 'Acá el río llega limpio.'; }
    else if (t === 'explorar') { ti = T.seVe(M, s.x, s.z) ? 'Tierra conocida' : 'Nadie sabe qué hay ahí'; tx = T.seVe(M, s.x, s.z) ? 'Pueden ir a mirar de cerca.' : 'Un grupo chico con buen guía puede averiguarlo.'; }
    else { const hay = W.nodos.filter((n) => n.k === T.TIPOS[t].nodo && Math.hypot(n.x - s.x, n.z - s.z) < 13).reduce((a, n) => a + M.nodos[n.id], 0); ti = { madera: 'Bosque', frutos: 'Arbustos con frutos', piedra: 'Piedra', arcilla: 'Barro para moldear', hierbas: 'Hierbas de olor fuerte' }[t]; tx = `Quedan ${nf(hay)} por acá.`; }
    return `${cer}<div class="cara" style="padding:14px">${I[t]}</div><div><h2>${ti}</h2><p class="tx">${tx}</p></div><div class="ops">${bt('armarSel', 'Armar incursión')}${bt('rapido', 'Mandar a 6 ya', 'b', T.libres(M).length ? '' : 'disabled')}</div>`;
  }

  // ---------- armar una incursión ----------
  function sugerido(t) {
    if (t === 'agua') return T.orilla(W, W.base.z - 8);
    if (t === 'cazar') { const m = T.manadaCerca(M, M.bx, M.bz, 70); return m ? { x: m.x, z: m.z, man: m.id } : null; }
    if (t === 'explorar') { let b = null, bd = 1e9; W.lugares.forEach((l, i) => { if (!M.lug[i] && T.seVe(M, l.x, l.z)) { const d = Math.hypot(l.x - M.bx, l.z - M.bz) - 20; if (d < bd) { bd = d; b = { x: l.x, z: l.z, lug: i }; } } }); for (let a = 0; a < 24; a++) for (let d = 16; d < 60; d += 3) { const x = M.bx + Math.cos(a * 0.262) * d, z = M.bz + Math.sin(a * 0.262) * d; if (!T.seVe(M, x, z)) { if (W.altura(x, z) > 0.6 && Math.hypot(x, z) < 56 && d < bd) { bd = d; b = { x, z }; } break; } } return b; }
    if (t === 'construir') { const o = M.obras.find((q) => !q.ok); return o ? { x: o.x, z: o.z, obra: o.id } : null; }
    const o = T.lugarDe(M, W, T.TIPOS[t].nodo); return o ? { x: o.x, z: o.z } : null;
  }
  function armar(t, pos, n, guia) {
    pos ||= sugerido(t); const li = T.libres(M).length;
    borr = { tipo: t, ok: !!pos, x: pos?.x ?? M.bx, z: pos?.z ?? M.bz, man: pos?.man || 0, lug: pos?.lug ?? -1, obra: pos?.obra || 0, act: borr?.act ?? 1, lanzas: true, rep: borr?.rep && t !== 'explorar' && t !== 'construir', n: Math.min(li, n || borr?.n || { cazar: 10, explorar: 4 }[t] || 8), modo: 'auto', ids: [], guia: guia || 0 };
    elegir(); sel = null; rec = ''; capa = ''; $('capas').innerHTML = ''; $('obrasP').hidden = true; if (pos) mira(pos.x, pos.z); hud(true);
  }
  function mira(x, z) { const m = E.camara(); m.sigue = null; const an = innerWidth > 820; m.obj.x = x + (an ? 5 * Math.cos(m.giro) : 7 * Math.sin(m.giro)); m.obj.z = z + (an ? -5 * Math.sin(m.giro) : 7 * Math.cos(m.giro)); m.obj.d = Math.max(20, Math.min(40, m.obj.d)); }
  function elegir() { if (borr.modo !== 'auto') return; let l = T.mejores(M, borr.tipo, borr.n); if (borr.guia && gd(borr.guia) && !l.includes(borr.guia) && !gd(borr.guia).inc) l = [borr.guia, ...l.slice(0, Math.max(0, borr.n - 1))]; borr.ids = l; if (!l.includes(borr.guia)) borr.guia = 0; }
  function pintaArmar() {
    $('armar').hidden = !borr; if (!borr) return; const b = borr; if (b.modo === 'auto') elegir(); b.ids = b.ids.filter((i) => gd(i) && !gd(i).inc);
    if (b.man) { const m = M.man.find((q) => q.id === b.man); if (m) { b.x = m.x; b.z = m.z; } else { b.ok = false; b.man = 0; } }
    const li = T.libres(M), e = b.ok && b.ids.length ? T.estimar(M, b) : null, g = gd(b.guia) || T.guiaDe(M, b.ids), donde = !b.ok ? 'Tocá un lugar del mapa' : b.man ? `${M.man.find((q) => q.id === b.man).n} ${T.FAUNA[M.man.find((q) => q.id === b.man).esp].n}` : b.lug >= 0 ? T.LUGARES[W.lugares[b.lug].k][0] : `A ${Math.round(Math.hypot(b.x - M.bx, b.z - M.bz) * 10)} pasos`;
    const tipos = Object.keys(T.TIPOS).filter((t) => t !== 'construir' || M.obras.some((o) => !o.ok));
    html('armar', `<button class="cerrar" data-f="noArmar" aria-label="Cerrar">×</button><h2>Armar incursión</h2><div class="rueda">
      <div class="tipos">${tipos.map((t) => `<button data-t="${t}" data-f="t${t}" class="${t === b.tipo ? 'on' : ''}">${I[t]}${T.TIPOS[t].n}</button>`).join('')}</div>
      <div><h3>Adónde</h3><p>${donde}. ${b.ok ? 'Tocá el mapa para cambiarlo.' : ''}</p></div>
      <div><h3>Cuántos van, de ${li.length} que pueden</h3><div class="cant">${bt('m5', '−5', 'b')}${bt('m1', '−', 'b')}<span class="gr">${b.ids.length}</span>${bt('a1', '+', 'b')}${bt('a5', '+5', 'b')}</div></div>
      <div><h3>Quiénes</h3><div class="dos">${bt('auto', 'Los mejores para esto', b.modo === 'auto' ? 'on' : 'b')}${bt('lista', 'Los elijo yo', b.modo === 'lista' ? 'on' : 'b')}</div></div>
      <div class="gente">${(b.modo === 'lista' ? li.slice().sort((x, y) => T.apto(y, b.tipo) - T.apto(x, b.tipo)) : b.ids.map(gd)).map((p) => `<button class="gen ${b.ids.includes(p.id) && b.modo === 'lista' ? 'on' : ''} ${g && g.id === p.id ? 'gu' : ''} ${p.salud < 60 ? 'her' : ''}" data-g="${p.id}" data-f="g${p.id}">${caraDe(p)}${p.n}<small>${T.HAB[T.TIPOS[b.tipo].hab].split(' ')[0]} ${T.nivel(p, T.TIPOS[b.tipo].hab)}</small></button>`).join('')}</div>
      ${b.modo === 'auto' ? '<p class="dts">Tocá a alguien para que guíe.</p>' : g ? `<div class="dos">${bt('guiaP', `Guía: ${g.n}. Cambiar`, 'b')}</div>` : ''}
      <div><h3>Cómo van</h3><div class="dos">${['Con cuidado', 'Normal', 'A todo'].map((t, i) => bt('c' + i, t, b.act === i ? 'on' : 'b', `data-c="${i}"`)).join('')}</div></div>
      ${['explorar', 'construir'].includes(b.tipo) ? '' : `<div class="dos">${bt('rep', b.rep ? 'Van y vuelven siempre' : 'Un solo viaje', b.rep ? 'on' : 'b')}${b.tipo === 'cazar' && M.sabe.lanza ? bt('lz', b.lanzas ? `Llevan lanzas (${Math.min(M.lanzas, b.ids.length)})` : 'Sin lanzas', b.lanzas ? 'on' : 'b') : ''}</div>`}
      </div>${e ? `<div class="pron"><div><span>Que salga bien</span><b class="${nivC(e.exito)}">${pc(e.exito)}</b></div><div><span>Que alguien se lastime</span><b class="${nivC(1 - e.riesgo * 1.4)}">${pc(e.riesgo)}</b></div><div><span>Traerían</span><b class="${e.sucia > 0.12 ? 'm' : ''}">${e.trae}</b></div><div><span>Tardarían</span><b>${e.dur < T.DIA * 0.3 ? 'Un rato' : e.dur < T.DIA * 0.7 ? 'Medio día' : e.dur < T.DIA * 1.3 ? 'Un día' : 'Más de un día'}</b></div></div>` : ''}
      ${bt('salir', '¡Que salgan!', '', e && b.ids.length ? '' : 'disabled')}`);
  }
  function mandar(o) { const i = T.salir(M, o); if (!i) return tip('No hay nadie que pueda ir.'); suena('sale'); borr = null; sel = tut >= 0 ? null : { k: 'inc', id: i.id }; const m = E.camara(); m.sigue = null; m.obj.x = M.bx; m.obj.z = M.bz; hud(true); }
  function pintaObras() { const p = $('obrasP'); if (p.hidden) return; html('obrasP', '<button class="cerrar" data-f="noObras" aria-label="Cerrar">×</button><h2 style="font-size:25px">Construir</h2>' + lista(T.OBRAS).filter(([, o]) => !o.pide || M.sabe[o.pide]).map(([k, o]) => { const f = lista(o.cuesta).some(([r, n]) => M.stock[r] < n); return `<button class="ob" data-ob="${k}" data-f="o${k}" ${f ? 'disabled' : ''}>${I.construir}<b>${o.n}</b><small>${o.nota} Lleva ${lista(o.cuesta).map(([r, n]) => `${n} de ${T.REC[r].toLowerCase()}`).join(' y ')}.</small></button>`; }).join('') + (lista(T.OBRAS).some(([, o]) => o.pide && !M.sabe[o.pide]) ? '<p class="dts">Con más ideas van a poder construir otras cosas. Las chozas también las levantan solos cuando no entran.</p>' : '')); }

  // ---------- pueblo e ideas ----------
  function abrir(k) { capa = capa === k ? '' : k; prev.pueblo = prev.mapaC = prev.pieC = prev.gP = null; $('capas').innerHTML = !capa ? '' : k === 'pueblo' ? '<section class="capa" id="pueblo"><header><h2>Tu pueblo</h2><button class="bt b" data-f="noCapa">Volver</button></header><div class="dos" id="filP" style="max-width:640px"></div><div class="rueda"><div class="gente" id="gP"></div></div></section>' : k === 'cielo' ? '<section class="capa" id="cielo"><header><h2>El cielo de las ideas</h2><button class="bt b" data-f="noCapa">Volver</button></header><div id="mapaC"></div><div id="pieC" class="losa"></div></section>' : `<section class="capa" id="menu" style="align-items:center;justify-content:center;gap:24px"><h2>Menú</h2>${bt('sonido', Dib.sonido() ? 'Sonido: sí' : 'Sonido: no', 'b')}${bt('aPortada', 'Volver a la portada', 'b')}${bt('noCapa', 'Seguir jugando')}<p class="dts">El mundo sigue andando mientras mirás esto.</p></section>`; hud(true); }
  function pintaPueblo() {
    const F = { todos: ['Todos', () => true], fuera: ['Fuera de casa', (p) => p.inc], mal: ['Con heridas o fiebre', (p) => p.salud < 60 || p.enf > 0], crias: ['Crías', (p) => p.edad < 2] };
    prev.filP ??= null; html('filP', lista(F).map(([k, v]) => bt('f' + k, `${v[0]} ${M.gente.filter(v[1]).length}`, filtro === k ? 'on' : 'b', `data-fil="${k}"`)).join(''));
    html('gP', M.gente.filter(F[filtro][1]).sort((a, b) => b.edad - a.edad).map((p) => { const h = Object.keys(T.HAB).sort((a, b) => T.nivel(p, b) - T.nivel(p, a))[0]; return `<button class="gen ${p.salud < 60 ? 'her' : ''}" data-ver="${p.id}">${caraDe(p)}${p.n}<small>${p.edad < 2 ? 'Cría' : T.nivel(p, h) > 0 ? `${T.HAB[h].split(' ')[0]} ${T.nivel(p, h)}` : `${Math.floor(p.edad)} años`}</small></button>`; }).join('') || '<p>Nadie, por suerte.</p>');
  }
  function pintaCielo() {
    const el = T.elegibles(M), D = T.IDEAS; if (!idea) idea = el.sort((a, b) => T.avance(M, b) - T.avance(M, a))[0] || 'fuego';
    const est = (k) => { const si = M.sabe[k], a = el.includes(k) ? T.avance(M, k) : 0, c = 2 * Math.PI * 17; return `<svg viewBox="0 0 40 40">${si ? '<circle cx="20" cy="20" r="19" fill="#ffe07a33"/>' : ''}<path d="M20 5l4 10.500L35 16l-8.600 7 3 11.500L20 28l-9.400 6.500 3-11.500L5 16l11-.5z" fill="${si ? '#ffe07a' : el.includes(k) ? '#6b4a80' : '#33204a'}" stroke="${si ? '#fff7d0' : el.includes(k) ? '#ffe07a' : '#5a4470'}" stroke-width="1.600" stroke-linejoin="round"/>${el.includes(k) ? `<circle cx="20" cy="20" r="17" fill="none" stroke="#7df0c0" stroke-width="3.400" stroke-dasharray="${a * c} ${c}" transform="rotate(-90 20 20)" stroke-linecap="round"/>` : ''}</svg>`; };
    html('mapaC', `<svg class="li" viewBox="0 0 100 100" preserveAspectRatio="none">${lista(D).flatMap(([k, d]) => d[1].map((r) => `<line x1="${D[r][4]}" y1="${D[r][5]}" x2="${d[4]}" y2="${d[5]}" stroke="${M.sabe[k] ? '#ffe07a' : M.sabe[r] ? '#a07fb8' : '#46305c'}" stroke-width="${M.sabe[k] ? 2.6 : 1.6}" ${M.sabe[k] ? '' : 'stroke-dasharray="4 6"'} vector-effect="non-scaling-stroke"/>`)).join('')}</svg>` + lista(D).map(([k, d]) => `<button class="est ${M.sabe[k] ? 'si' : el.includes(k) ? 'cerca' : ''} ${idea === k ? 'on' : ''}" data-id="${k}" data-f="i${k}" style="left:${d[4]}%;top:${d[5]}%"><i>${est(k)}</i><span>${M.sabe[k] || el.includes(k) ? d[0] : '¿?'}</span></button>`).join(''));
    const d = D[idea], ce = el.includes(idea), si = M.sabe[idea], v = lista(d[2]);
    html('pieC', si ? `<div><h3>${d[0]}</h3><p>${d[3]}</p></div>` : ce ? `<div><h3>${d[0]}</h3><p>${T.avance(M, idea) >= 1 ? 'Ya vivieron lo necesario. A alguien se le va a ocurrir en cualquier momento.' : 'Todavía les falta vivir algunas cosas:'}</p><div class="viv">${v.map(([q, n]) => `<span>${T.VIV[q]}: ${nf(Math.min(n, M.cta[q] || 0))} de ${n}<i style="--p:${Math.min(100, ((M.cta[q] || 0) / n) * 100)}%"></i></span>`).join('')}</div></div>${bt('pensar', M.pensar === idea ? 'Lo hablan cada noche' : 'Que lo hablen junto al fuego', M.pensar === idea ? 'on' : '')}` : `<div><h3>¿?</h3><p>Nadie puede ni imaginarlo. Antes tienen que descubrir: ${d[1].filter((r) => !M.sabe[r]).map((r) => (M.sabe[r] || el.includes(r) ? D[r][0].toLowerCase() : 'algo que tampoco conocen')).join(' y ')}.</p></div>`);
  }

  // ---------- etiquetas sobre el mapa ----------
  const pool = new Map();
  function etiquetas() {
    const vivo = new Set(), pon = (k, x, z, y, cl, h, d) => { const s = E.aPantalla(x, z, y); if (!s.ve || capa) return; vivo.add(k); let e = pool.get(k); if (!e) { e = document.createElement('button'); $('rot').append(e); pool.set(k, e); } if (e.h !== h) { e.innerHTML = e.h = h; Object.assign(e.dataset, d); } if (e.c !== cl) e.className = e.c = cl; e.style.transform = `translate(${Math.round(s.x)}px,${Math.round(s.y)}px) translate(-50%,-100%)`; };
    const zo = E.medida(); M.inc.forEach((i) => { if (i.auto && zo > 48) return; const c = T.centro(M, i); pon('i' + i.id, c.x, c.z, 2.5, `et ${i.auto ? 'auto' : ''}`, `${I[i.tipo]}${i.ms.length}`, { inc: i.id }); });
    W.lugares.forEach((l, i) => { if (!M.lug[i] && T.seVe(M, l.x, l.z)) pon('l' + i, l.x, l.z, 4.4, 'et preg', '?', { lug: i }); });
    for (const [k, e] of pool) if (!vivo.has(k)) { e.remove(); pool.delete(k); }
  }
  function efectos() {
    for (const f of M.fx.splice(0)) {
      if (f.k === 'idea') { const d = T.IDEAS[f.id]; suena('idea'); gran = `${I.idea}<b>${d[0]}</b><p>${d[3]}</p>`; granT = performance.now() + 4200; prev.gran = null; idea = ''; continue; }
      if (f.k === 'solo') { mostrar({ ...f.r, q: f.q }); continue; }
      if (f.k === 'muerte') suena('mal'); if (f.k === 'trae' && vel < 4) suena('trae');
      const h = f.k === 'trae' ? f.l.map(([r, n]) => `${I[r]}+${n}`).join(' ') : { golpe: '<span class="m">¡Herida!</span>', presa: '<span class="a">¡Cayó uno!</span>', obra: '<span class="v">¡Terminado!</span>', muerte: '<span class="m">Muere</span>' }[f.k]; if (!h || capa) continue;
      const s = E.aPantalla(f.x, f.z, 2.6); if (!s.ve || $('rot').querySelectorAll('.sube').length > 9) continue; const e = document.createElement('div'); e.className = 'sube'; e.innerHTML = h; e.style.cssText = `left:${s.x}px;top:${s.y}px;transform:translate(-50%,-20px)`; $('rot').append(e); setTimeout(() => e.remove(), 1900);
    }
  }
  function mostrar(r) { if (!r) return; resul = r; resulT = performance.now() + 5200; suena(r.bien ? 'trae' : 'mal'); prev.caja = null; }

  // ---------- tocar el mundo ----------
  function queHay(sx, sy) {
    const lz = tut >= 0 && !borr && TUT[tut]?.luz?.(), sl = lz && E.aSuelo(sx, sy); if (sl && Math.hypot(sl.x - lz.x, sl.z - lz.z) < 5) return { k: 'punto', tipo: 'agua', x: lz.x, z: lz.z };
    let b = null, bd = 24; const v = (x, z, y, o, r = 0) => { const s = E.aPantalla(x, z, y); if (!s.ve) return; const d = Math.hypot(s.x - sx, s.y - sy) - r; if (d < bd) { bd = d; b = o; } };
    if (!borr) M.gente.forEach((p) => v(p.x, p.z, 0.8, { k: 'persona', id: p.id })); M.man.forEach((m) => { if (T.seVe(M, m.x, m.z) || M.sabe.rastreo) v(m.x, m.z, 1, { k: 'punto', tipo: 'cazar', x: m.x, z: m.z, man: m.id }, 1150 / E.medida()); });
    W.lugares.forEach((l, i) => { if (T.seVe(M, l.x, l.z)) v(l.x, l.z, 1.5, { k: 'punto', tipo: 'explorar', x: l.x, z: l.z, lug: i }, 900 / E.medida()); }); if (b) return b;
    const s = E.aSuelo(sx, sy); if (!s) return null; if (!T.seVe(M, s.x, s.z)) return W.altura(s.x, s.z) > 0.3 ? { k: 'punto', tipo: 'explorar', x: s.x, z: s.z } : null;
    if (Math.hypot(s.x - M.bx, s.z - M.bz) < 1.8) return { k: 'fuego', x: M.bx, z: M.bz }; const o = M.obras.find((q) => Math.hypot(q.x - s.x, q.z - s.z) < 1.8); if (o) return o.ok ? { k: 'obra', id: o.id, x: o.x, z: o.z } : { k: 'punto', tipo: 'construir', x: o.x, z: o.z, obra: o.id };
    if (Math.abs(s.x - W.rioX(s.z)) < 4.4 && Math.abs(s.z) < 58) return { k: 'punto', tipo: 'agua', ...T.orilla(W, s.z) };
    let n = null, nd = 3.6; W.nodos.forEach((q) => { if (M.nodos[q.id] < 1) return; const d = Math.hypot(q.x - s.x, q.z - s.z); if (d < nd) { nd = d; n = q; } }); if (n) return { k: 'punto', tipo: T.NODOS[n.k][0], x: n.x, z: n.z }; return { k: 'suelo', x: s.x, z: s.z };
  }
  function tocar(sx, sy) {
    if (poner) { const s = E.aSuelo(sx, sy); if (!s) return; const e = T.construir(M, poner, s.x, s.z); if (e) return tip(e); suena('sale'); poner = null; E.fantasma(null); return hud(true); }
    const q = queHay(sx, sy); rec = ''; $('obrasP').hidden = true; if (!q) { sel = null; return hud(true); } suena('toque');
    if (borr) { if (q.k === 'punto') armar(q.tipo, q, borr.n, borr.guia); else if (q.k === 'suelo' && borr.tipo === 'explorar') armar('explorar', q, borr.n, borr.guia); return; }
    sel = q.k === 'suelo' ? null : q; hud(true);
  }
  const P = new Map(); let mov = 0, pin = 0, ang = 0, cv = $('lienzo');
  cv.addEventListener('pointerdown', (e) => { if (modo !== 'juego') return; cv.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); mov = P.size > 1 ? 99 : 0; });
  cv.addEventListener('pointermove', (e) => {
    if (modo !== 'juego') return; if (poner) pone = { x: e.clientX, y: e.clientY }; const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, m = E.camara(); mov += Math.abs(dx) + Math.abs(dy);
    if (P.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), g = Math.atan2(a.y - b.y, a.x - b.x); if (pin) { m.obj.d *= pin / d; let q = g - ang; q = Math.atan2(Math.sin(q), Math.cos(q)); m.giro += q; } pin = d; ang = g; return; }
    if (mov < 7) return; p.x = e.clientX; p.y = e.clientY; if (p.b === 2) { m.giro -= dx * 0.006; return; }
    const k = (m.d * 0.73) / innerHeight, c = Math.cos(m.giro), s = Math.sin(m.giro); m.sigue = null; m.obj.x -= (dx * c + dy * 1.3 * s) * k; m.obj.z -= (-dx * s + dy * 1.3 * c) * k;
  });
  const suelta = (e) => { const p = P.get(e.pointerId); P.delete(e.pointerId); pin = 0; if (p && mov < 7 && e.type === 'pointerup' && p.b !== 2) tocar(e.clientX, e.clientY); }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); if (modo === 'juego') E.camara().obj.d *= Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0028); }, { passive: false }); addEventListener('contextmenu', (e) => e.preventDefault());
  const tec = {}; addEventListener('keydown', (e) => { tec[e.key.toLowerCase()] = 1; if (modo === 'portada') { if (e.key === 'ArrowRight') cambia(1); if (e.key === 'ArrowLeft') cambia(-1); return; } if (modo !== 'juego') return; if (e.key === 'Escape') { if (capa) abrir(''); else if (poner) { poner = null; E.fantasma(null); } else if (borr) borr = null; else { sel = null; rec = ''; $('obrasP').hidden = true; } hud(true); } }); addEventListener('keyup', (e) => delete tec[e.key.toLowerCase()]); addEventListener('blur', () => Object.keys(tec).forEach((k) => delete tec[k]));

  // ---------- botones ----------
  addEventListener('pointerdown', (e) => { if (e.target.closest('#hud button,#capas button')) aprieta = true; }, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => setTimeout(() => (aprieta = false), 40), true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, f = d.f; aprieta = false;
    if (b.id === 'ant') return cambia(-1); if (b.id === 'sig') return cambia(1); if (f === 'empezar') return caer(null); if (f === 'seguir') return caer(leer());
    if (modo !== 'juego') return; const m = E.camara(), i = sel?.k === 'inc' ? M.inc.find((q) => q.id === sel.id) : null, p = sel?.k === 'persona' ? gd(sel.id) : null; if (!['salir', 'rapido'].includes(f)) suena('toque');
    if (b.id === 'pob' || f === 'puebloB') return abrir('pueblo'); if (f === 'cieloB') { idea = ''; return abrir('cielo'); } if (f === 'menuB') return abrir('menu'); if (f === 'noCapa') return abrir('');
    if (d.d !== undefined) { const r = T.decidir(M, +d.d); if (r) mostrar(r); return hud(true); }
    if (d.rec) { rec = rec === d.rec ? '' : d.rec; sel = null; borr = null; $('obrasP').hidden = true; return hud(true); } if (d.p !== undefined) { M.prio[rec] = +d.p; return hud(true); } if (d.v) { vel = +d.v; return hud(true); }
    if (d.inc) { sel = { k: 'inc', id: +d.inc }; rec = ''; borr = null; const q = M.inc.find((o) => o.id === +d.inc); if (q) { const c = T.centro(M, q); m.sigue = null; m.obj.x = c.x; m.obj.z = c.z; } return hud(true); }
    if (d.lug) { const l = W.lugares[+d.lug], q = { k: 'punto', tipo: 'explorar', x: l.x, z: l.z, lug: +d.lug }; if (borr) armar('explorar', q); else { sel = q; hud(true); } return; }
    if (d.ver) { sel = { k: 'persona', id: +d.ver }; abrir(''); m.sigue = () => gd(+d.ver); m.obj.d = 15; return hud(true); } if (d.fil) { filtro = d.fil; return hud(true); } if (d.id) { idea = d.id; return hud(true); }
    if (f === 'pensar') { M.pensar = M.pensar === idea ? '' : idea; return hud(true); } if (f === 'sonido') { Dib.sonido(!Dib.sonido()); b.textContent = Dib.sonido() ? 'Sonido: sí' : 'Sonido: no'; return; } if (f === 'aPortada') { guardar(); return portada(); }
    if (f === 'sigT') return sigTut(); if (f === 'salta') return finTut(); if (f === 'cierra') { sel = null; rec = ''; m.sigue = null; return hud(true); }
    if (f === 'armarB') return armar('cazar'); if (f === 'armarSel' && sel) return armar(sel.tipo, sel); if (f === 'noArmar') { borr = null; return hud(true); }
    if (f === 'rapido' && sel) return mandar({ ...sel, ids: T.mejores(M, sel.tipo, 6), act: 1 });
    if (f === 'obrasB') { $('obrasP').hidden = !$('obrasP').hidden; sel = null; rec = ''; return hud(true); } if (f === 'noObras') { $('obrasP').hidden = true; return hud(true); } if (d.ob) { poner = d.ob; $('obrasP').hidden = true; pone = { x: innerWidth / 2, y: innerHeight / 2 }; m.sigue = null; m.obj.x = M.bx; m.obj.z = M.bz; m.obj.d = 30; return hud(true); } if (f === 'noPoner') { poner = null; E.fantasma(null); return hud(true); }
    if (p) { if (f === 'seguirP') { m.sigue = m.sigue ? null : () => gd(p.id); if (m.sigue) m.obj.d = 14; } if (f === 'protP') p.prot = !p.prot; if (f === 'conP') return armar('cazar', null, 8, p.id); return hud(true); }
    if (i) { if (f === 'verGuia') { m.sigue = () => M.inc.includes(i) && T.centro(M, i); m.obj.d = 17; } if (f === 'llamar') T.volver(M, i); if (f === 'refu') { const n = T.reforzar(M, i, 4); tip(n ? `Salen ${n} más.` : 'No queda nadie.'); } if (f === 'repe') { i.rep = !i.rep; i.auto = false; i.n0 = i.ms.length; } return hud(true); }
    if (borr) {
      const o = borr, t = T.libres(M).length; if (d.t) return armar(d.t, null, o.n, 0); if (d.c !== undefined) o.act = +d.c;
      const mas = { m5: -5, m1: -1, a1: 1, a5: 5 }[f]; if (mas) { o.n = Math.max(1, Math.min(t, o.ids.length + mas)); if (o.modo === 'lista') { if (o.n < o.ids.length) o.ids.length = o.n; else for (const x of T.mejores(M, o.tipo, t)) { if (o.ids.length >= o.n) break; if (!o.ids.includes(x)) o.ids.push(x); } } }
      if (f === 'auto') o.modo = 'auto'; if (f === 'lista') o.modo = 'lista'; if (f === 'rep') o.rep = !o.rep; if (f === 'lz') o.lanzas = !o.lanzas; if (f === 'guiaP') { const k = o.ids.indexOf((gd(o.guia) || T.guiaDe(M, o.ids)).id); o.guia = o.ids[(k + 1) % o.ids.length]; }
      if (d.g) { const x = +d.g; if (o.modo === 'auto') o.guia = x; else { o.ids = o.ids.includes(x) ? o.ids.filter((y) => y !== x) : [...o.ids, x]; o.n = o.ids.length; } } if (f === 'salir') return mandar(o); return hud(true);
    }
  });

  // ---------- el latido ----------
  let antes = 0, tH = 0, tG = 0;
  function cuadro(t) {
    requestAnimationFrame(cuadro); const dt = Math.min(0.1, (t - antes) / 1000 || 0); antes = t;
    if (modo === 'portada' || modo === 'cae') { if (modo === 'portada' && !toco && (giraT += dt) > 6.5) { giraT = 0; mundoI = (mundoI + 1) % 4; pintaMundo(); } if (caida) caida = Math.min(1, caida + dt / 1.6); E.portada(dt, mundoI, caida); return; }
    if (modo !== 'juego' || !M) return; const m = E.camara();
    const v = T.decision(M) ? Math.min(vel, 1) * 0.35 : vel; let r = dt * v; while (r > 0.0001) { const p = Math.min(r, 0.1); T.paso(M, p); r -= p; }
    if (!M.gente.length) return fin();
    const c = Math.cos(m.giro), s = Math.sin(m.giro), vx = (tec.d || tec.arrowright ? 1 : 0) - (tec.a || tec.arrowleft ? 1 : 0), vz = (tec.s || tec.arrowdown ? 1 : 0) - (tec.w || tec.arrowup ? 1 : 0); if (vx || vz) { m.sigue = null; m.obj.x += (vx * c + vz * s) * dt * m.d * 0.7; m.obj.z += (-vx * s + vz * c) * dt * m.d * 0.7; } if (tec.q) m.giro += dt * 1.4; if (tec.e) m.giro -= dt * 1.4;
    if (tut >= 0) { const q = TUT[tut]; tutT += dt; if (q?.esp?.() && tutT > 0.3) sigTut(); }
    // marcas en el suelo
    const luz = tut >= 0 && !borr && TUT[tut]?.luz?.(), a = borr?.ok ? borr : luz || (sel?.k === 'persona' ? gd(sel.id) : sel?.k === 'inc' ? (() => { const q = M.inc.find((o) => o.id === sel.id); return q && T.centro(M, q); })() : sel?.man ? M.man.find((q) => q.id === sel.man) : sel); if (a && a.x !== undefined) E.marcar(a.x, a.z, borr || luz ? 2.6 : sel?.k === 'persona' ? 0.75 : sel?.man ? 3.4 : 2.4); else E.marcar(null);
    if (borr?.ok) E.ruta({ x: M.bx, z: M.bz }, borr); else if (sel?.k === 'inc') { const q = M.inc.find((o) => o.id === sel.id); q ? E.ruta(T.centro(M, q), q.fase === 'vuelta' ? { x: M.bx, z: M.bz } : q) : E.ruta(null); } else E.ruta(null);
    if (poner && pone) { const g = E.aSuelo(pone.x, pone.y); if (g) E.fantasma(poner, g.x, g.z, W.altura(g.x, g.z) > 0.6 && Math.hypot(g.x - M.bx, g.z - M.bz) < 24 && Math.hypot(g.x - M.bx, g.z - M.bz) > 3 && !M.obras.some((o) => Math.hypot(o.x - g.x, o.z - g.z) < 2.8)); }
    if (T.decision(M) && M.dec !== m.dec) { m.dec = M.dec; suena('pregunta'); const D = T.decision(M); if (D.inc) { const q = T.centro(M, D.inc); m.sigue = null; m.obj.x = q.x; m.obj.z = q.z; m.obj.d = Math.min(m.obj.d, 24); } borr = null; hud(true); }
    E.cuadro(dt, M); efectos(); etiquetas(); if (t - tH > 180) { tH = t; hud(); } if (t - tG > 5000) { tG = t; guardar(); }
  }
  function fin() { try { localStorage.removeItem(CLAVE); } catch {} const a = T.anio(M); modo = 'fin'; capa = 'fin'; $('hud').hidden = true; $('capas').innerHTML = `<section class="capa" style="align-items:center;justify-content:center;gap:24px;text-align:center"><h2>El fuego se apagó</h2><p>Tu pueblo duró ${a} ${a === 1 ? 'año' : 'años'}.</p><button class="bt" id="otra">Empezar otra vez</button></section>`; $('otra').onclick = portada; }

  addEventListener('resize', () => E.medir()); addEventListener('visibilitychange', () => { if (document.hidden) guardar(); }); addEventListener('pagehide', guardar);
  function arrancar(h) { $('espera').hidden = true; if (h && h.M && h.M.v === 2) { M = T.indexar(h.M); tut = h.tut; vel = h.vel || 1; entrar(false); } else portada(); requestAnimationFrame(cuadro); }
  try { E.iniciar(cv); window.claude?.hot?.snapshot?.(serie); window.claude?.hot?.ready ? window.claude.hot.ready(arrancar) : arrancar(window.claude?.hot?.data); } catch (e) { console.error(e); $('espera').textContent = 'Tu navegador no pudo abrir el mundo en 3D. Probá con otro navegador o desde la compu.'; }
  window.Prueba = { M: () => M, T, E, armar, entrar: (g) => { M = T.indexar(g); tut = -1; entrar(false); } };
}
