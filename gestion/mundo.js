// El mundo por dentro: pueblos, habitantes, incursiones, encuentros y asuntos. No dibuja nada.
// Cada habitante existe, también con 50.000: lo que es sale de su número; lo que vivió se guarda en columnas.
(function (raiz) {
  'use strict';
  const lim = (x, a, b) => (x < a ? a : x > b ? b : x), ANIO = 40, EST = ['Brotes', 'Sol', 'Hojas', 'Frío'];
  const mezcla = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return (h ^ (h >>> 15)) >>> 0; };

  const RAZAS = {
    vessari: { n: 'Vessari', nota: 'Se entienden con cualquiera. Sus líderes ordenan mejor a la gente.', st: [0, 0, 0, 0, 2], sil: ['Ve', 'I', 'Sa', 'Mi', 'Lo', 'Na', 'Ae', 'Ru', 'Be', 'Ti'], fin: ['ra', 'ssa', 'ri', 'len', 'va', 'mi', 'lú', 'no', 'tis', 'ma'] },
    tarkos: { n: 'Tarkos', nota: 'Enormes y resistentes. Cazan y pelean mejor que nadie.', st: [2, 0, 0, -1, 0], sil: ['Tar', 'Gro', 'Ur', 'Kho', 'Bra', 'Dur', 'Om', 'Rag', 'Zu', 'Hok'], fin: ['ko', 'gan', 'rok', 'dun', 'mu', 'tar', 'ek', 'bo', 'run', 'ga'] },
    ilmenes: { n: 'Ilmenes', nota: 'Curiosos y pacientes. Se les ocurren ideas antes que a otros.', st: [-1, 0, 0, 2, 0], sil: ['Il', 'Men', 'Ely', 'Qui', 'Thi', 'So', 'Yl', 'Ne', 'Os', 'Fae'], fin: ['men', 'wen', 'ith', 'ora', 'sil', 'uen', 'is', 'ael', 'on', 'ya'] },
    oruun: { n: 'Oruun', nota: 'Presienten el peligro y tiran con puntería. Nadie los sorprende.', st: [0, 1, 2, 0, 0], sil: ['O', 'Ruu', 'Hum', 'Aru', 'Nuu', 'Wo', 'Um', 'Yu', 'Ka', 'Shu'], fin: ['run', 'na', 'um', 'wa', 'lo', 'hu', 'mba', 'ni', 'ko', 'le'] },
  };
  const ST = ['Fuerza', 'Puntería', 'Oído', 'Cabeza', 'Voz'];
  const ROL = { lanza: { n: 'Lancero', pl: 'lanceros', st: 0, filas: [1, 0.5, 0.05], fue: 1 }, tiro: { n: 'Tirador', pl: 'tiradores', st: 1, filas: [0.5, 1, 0.9], fue: 0.85 }, rast: { n: 'Rastreador', pl: 'rastreadores', st: 2, filas: [0.35, 0.35, 0.1], fue: 0.5 }, cura: { n: 'Curandero', pl: 'curanderos', st: 3, filas: [0.1, 0.1, 0], fue: 0.2 }, carga: { n: 'Cargador', pl: 'cargadores', st: 0, filas: [0.5, 0.25, 0.05], fue: 0.6 } };
  const ROLES = Object.keys(ROL), FILA = ['Adelante', 'Al medio', 'Atrás'];
  const RASGOS = [['Coraje', 'Golpea más fuerte, pero se expone'], ['Prudencia', 'Recibe la mitad de los golpes'], ['Mando natural', 'La gente le hace caso'], ['Manos hábiles', 'Trabaja más rápido'], ['Curiosidad', 'Tiene más ideas'], ['Pies ligeros', 'Aguanta los viajes largos'], ['Mal genio', 'Guía peor'], ['Salud de hierro', 'Casi no se enferma']];
  const REC = { agua: 'Agua', frutos: 'Frutos', carne: 'Carne', pescado: 'Pescado', lena: 'Leña', piedra: 'Piedra', arcilla: 'Arcilla', cuero: 'Cuero', hierbas: 'Hierbas', grano: 'Grano' };
  const COMIDA = ['frutos', 'carne', 'pescado', 'grano'];
  // rinde: cuánto junta una persona en un día de trabajo
  const TIPO = {
    agua: { n: 'Traer agua', rec: 'agua', lug: 'rio', rol: 'carga', rinde: 17, pel: 0.1 },
    frutos: { n: 'Juntar frutos', rec: 'frutos', lug: 'frutal', rol: 'carga', rinde: 6.4, pel: 0.25 },
    grano: { n: 'Cosechar grano', rec: 'grano', lug: 'campo', rol: 'carga', rinde: 9, pel: 0.1, pide: 'siembra' },
    pescar: { n: 'Pescar', rec: 'pescado', lug: 'laguna', rol: 'tiro', rinde: 6, pel: 0.3 },
    cazar: { n: 'Cazar', rec: 'carne', rol: 'lanza', pel: 1 },
    lena: { n: 'Cortar leña', rec: 'lena', lug: 'bosque', rol: 'lanza', rinde: 5.5, pel: 0.3 },
    piedra: { n: 'Sacar piedra', rec: 'piedra', lug: 'cantera', rol: 'lanza', rinde: 2.4, pel: 0.5 },
    arcilla: { n: 'Sacar arcilla', rec: 'arcilla', lug: 'barrial', rol: 'carga', rinde: 3.4, pel: 0.15 },
    hierbas: { n: 'Juntar hierbas', rec: 'hierbas', lug: 'prado', rol: 'cura', rinde: 1.5, pel: 0.25 },
    explorar: { n: 'Explorar', rol: 'rast', pel: 0.9 },
    caravana: { n: 'Llevar provisiones', rol: 'carga', pel: 0.3 },
    defensa: { n: 'Defender el pueblo', rol: 'lanza', pel: 1 },
    asalto: { n: 'Atacar a un clan', rol: 'lanza', pel: 1 },
  };
  const LUG = { rio: ['Río', 30000, 2600], frutal: ['Frutales', 5200, 150], campo: ['Campo sembrado', 9000, 1150], laguna: ['Laguna', 4200, 120], bosque: ['Bosque', 9000, 130], cantera: ['Cantera', 16000, 8], barrial: ['Barrial', 9000, 30], prado: ['Prado de hierbas', 700, 20] };
  const APELLIDO = ['del eco', 'del ahogado', 'de los viejos', 'de las dos sombras', 'de la luna chica', 'de ceniza', 'del silencio', 'del viento', 'de piedra fría', 'de la espina', 'de las voces', 'del sueño', 'de la raíz', 'del trueno'];
  // pv por animal, golpe por ronda, huida, clase para las formaciones
  const ESP = {
    mogro: { n: 'mogros', uno: 'mogro', un: 'un mogro', pv: 165, golpe: 2.5, huye: 0.07, cl: 'grande', carne: 170, cuero: 14, nota: 'Una montaña de carne con cuernos. Si carga contra un grupo desordenado, lo deshace.' },
    salton: { n: 'saltones', uno: 'saltón', un: 'un saltón', pv: 9, golpe: 0.05, huye: 0.27, cl: 'manada', carne: 13, cuero: 1, nota: 'Rápidos y asustadizos. Poco riesgo; lo difícil es que no se escapen.' },
    filo: { n: 'filos', uno: 'filo', un: 'un filo', pv: 30, golpe: 0.85, huye: 0.1, cl: 'jauria', carne: 18, cuero: 3, nota: 'Cazan en grupo y buscan a quien quedó solo atrás.' },
    coloso: { n: 'colosos', uno: 'coloso', un: 'un coloso', pv: 1150, golpe: 11, huye: 0.02, cl: 'grande', carne: 1500, cuero: 90, nota: 'Los viejos cuentan que uno alcanza para alimentar a un pueblo entero. También cuentan quién no volvió.' },
    gente: { n: 'guerreros', uno: 'guerrero', un: 'un guerrero', pv: 27, golpe: 0.62, huye: 0.07, cl: 'gente', carne: 0, cuero: 0, nota: 'Piensan, esperan y también eligen formación.' },
  };
  // atq / def contra cada clase: grande, manada, jauria, gente · exp: cuánto se expone cada fila
  const FORM = {
    suelta: { n: 'Cada uno por su lado', nota: 'No hay orden. Así pelea un grupo sin líder.', atq: [0.75, 0.8, 0.7, 0.7], def: [1.05, 1, 1.5, 1.4], exp: [0.5, 0.3, 0.2] },
    linea: { n: 'Línea', nota: 'Pareja contra todo. Cuida a los de atrás.', atq: [1, 0.9, 1, 1.05], def: [1, 1, 0.95, 0.9], exp: [0.78, 0.17, 0.05] },
    cerco: { n: 'Rodear', nota: 'Corta la huida de un animal grande o de una manada. Débil contra una jauría.', atq: [1.35, 1.3, 0.85, 0.9], def: [0.95, 1, 1.35, 1.25], exp: [0.6, 0.27, 0.13], cerca: 0.35 },
    cuna: { n: 'Cuña', nota: 'Pega fuerte y rápido. Adelante duele.', atq: [1.15, 1, 1.25, 1.35], def: [1.25, 1, 1.1, 1.1], exp: [0.9, 0.08, 0.02], pide: 'conteo' },
    circulo: { n: 'Círculo', nota: 'Espalda con espalda: nadie queda solo. Ataca poco.', atq: [0.7, 0.45, 0.95, 0.85], def: [0.85, 0.9, 0.5, 0.6], exp: [0.88, 0.1, 0.02] },
  };
  const CL = { grande: 0, manada: 1, jauria: 2, gente: 3 };
  const TACT = {
    rapido: { n: 'Atacar ya', nota: 'No se escapan, pero el grupo entra desordenado.', prep: 0, atq: 0.95, def: 1.15, orden: 0.55 },
    esperar: { n: 'Esperar y formar', nota: 'La formación rinde completa. Pueden irse mientras tanto.', prep: 0.5, atq: 1.05, def: 0.9, orden: 1, seva: 0.1 },
    emboscada: { n: 'Emboscar', nota: 'Primer golpe enorme si hay buenos rastreadores. Si los huelen, sale mal.', prep: 0.8, atq: 1, def: 1, orden: 0.9, seva: 0.12, golpe: 3.2, pide: 'rastreo' },
    cansar: { n: 'Cansarlos', nota: 'Seguirlos de lejos hasta que no den más. Tarda mucho y lastima poco.', prep: 1.6, atq: 0.9, def: 0.55, orden: 0.85, seva: 0.22 },
  };
  const EQ = { lanzas: { n: 'Lanzas', rec: { lena: 0.5, piedra: 0.3 }, pide: 'lanza', nota: 'Los lanceros pegan mucho más' }, arcos: { n: 'Arcos', rec: { lena: 0.6, cuero: 0.25 }, pide: 'arco', nota: 'Los tiradores pegan el doble' }, antorchas: { n: 'Antorchas', rec: { lena: 0.6 }, pide: 'antorcha', nota: 'Los filos dudan antes de acercarse' }, vendas: { n: 'Hierbas y vendas', rec: { hierbas: 0.25 }, pide: 'remedio', nota: 'Muere mucha menos gente herida' } };
  // requisitos, lo que hay que vivir, efecto
  const IDEAS = {
    lanza: ['Lanza', 'Caza', [], { cazas: 3 }, 'Los lanceros pegan mucho más, si hay leña y piedra.'],
    cesta: ['Cestas', 'Oficios', [], { frutos: 2500 }, 'Cada viaje trae un tercio más de frutos y hierbas.'],
    cuerda: ['Cuerdas', 'Oficios', [], { lena: 1500, cuero: 30 }, 'Abre arcos, redes y trineos.'],
    conteo: ['Contar', 'Saber', [], { viajes: 60 }, 'Los informes dan números exactos y se puede atacar en cuña.'],
    rastreo: ['Leer huellas', 'Caza', [], { cazas: 8, explorados: 2 }, 'Aparecen más manadas y se puede emboscar.'],
    antorcha: ['Antorchas', 'Fuego', [], { lena: 2500, filos: 1 }, 'Los filos dudan antes de acercarse.'],
    secado: ['Secar la carne', 'Fuego', [], { podrido: 400 }, 'La comida se pudre mucho menos.'],
    aguaclara: ['Elegir el agua', 'Agua', [], { enfermos: 25 }, 'Sacan agua río arriba. Baja la fiebre.'],
    remedio: ['Hierbas que curan', 'Cuerpo', [], { hierbas: 60, heridos: 15 }, 'Los grupos pueden llevar vendas y la fiebre dura menos.'],
    arco: ['Arco', 'Caza', ['cuerda'], { cazas: 20, heridos: 25 }, 'Los tiradores pegan el doble.'],
    red: ['Redes', 'Oficios', ['cuerda'], { pescado: 1500 }, 'Se pesca la mitad más.'],
    trineo: ['Trineos', 'Oficios', ['cuerda'], { viajes: 250, piedra: 400 }, 'Cada persona carga un tercio más de lo pesado.'],
    vasija: ['Vasijas', 'Fuego', ['cesta'], { arcilla: 350 }, 'Se guarda el doble y el agua rinde más por viaje.'],
    hervir: ['Hervir el agua', 'Agua', ['vasija', 'aguaclara'], { enfermos: 120 }, 'Casi nadie se enferma por el agua.'],
    jefatura: ['Consejo de líderes', 'Saber', ['conteo'], { dilemas: 10, viajes: 200 }, 'Los líderes aprenden entre ellos y forman mejor.'],
    semilla: ['Guardar semillas', 'Campo', ['cesta'], { frutos: 12000, anios: 1 }, 'Los frutales se recuperan el doble de rápido.'],
    siembra: ['Sembrar', 'Campo', ['semilla', 'conteo'], { frutos: 30000, anios: 2 }, 'Cada pueblo abre su campo y cosecha grano.'],
    letrina: ['Letrinas', 'Agua', ['aguaclara', 'jefatura'], { enfermos: 300, nacidos: 500 }, 'El río de cada pueblo se ensucia la mitad.'],
    pulido: ['Piedra pulida', 'Oficios', ['trineo'], { piedra: 2500 }, 'Hachas de verdad: se corta y se pica la mitad más.'],
    domar: ['Domar saltones', 'Campo', ['siembra', 'rastreo'], { cazas: 90 }, 'Los cargan: todos los viajes son más rápidos.'],
    riego: ['Canales', 'Campo', ['siembra', 'pulido'], { grano: 15000 }, 'Los campos dan el doble.'],
    casa: ['Casas de barro', 'Oficios', ['vasija', 'pulido'], { arcilla: 3500, frio: 1 }, 'Viven más juntos sin pelearse y gastan menos leña.'],
  };
  const VIV = { cazas: 'Cacerías', frutos: 'Frutos traídos', lena: 'Leña traída', cuero: 'Cueros', viajes: 'Viajes terminados', explorados: 'Lugares nuevos', filos: 'Peleas con filos', podrido: 'Comida podrida', enfermos: 'Gente con fiebre', hierbas: 'Hierbas traídas', heridos: 'Gente herida', pescado: 'Pescado traído', piedra: 'Piedra traída', arcilla: 'Arcilla traída', dilemas: 'Asuntos resueltos', anios: 'Años vividos', nacidos: 'Nacimientos', grano: 'Grano cosechado', frio: 'Inviernos con frío' };

  // ---------- azar con semilla ----------
  const rnd = (M) => { M.r = (M.r + 0x6d2b79f5) | 0; let t = Math.imul(M.r ^ (M.r >>> 15), 1 | M.r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ent = (M, a, b) => a + Math.floor(rnd(M) * (b - a + 1)), de = (M, l) => l[Math.floor(rnd(M) * l.length)];
  const pois = (r, m) => { if (m > 30) return Math.max(0, Math.round(m + (r() + r() + r() - 1.5) * 2 * Math.sqrt(m))); const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; };

  // ---------- habitantes en columnas ----------
  const COL = { id: Uint32Array, pu: Uint8Array, nac: Float32Array, sal: Uint8Array, fie: Uint8Array, inc: Uint32Array, x0: Uint8Array, x1: Uint8Array, x2: Uint8Array, x3: Uint8Array, x4: Uint8Array, man: Uint8Array, muj: Uint8Array };
  const tabla = (cap) => { const P = { n: 0, cap }; for (const k in COL) P[k] = new COL[k](cap); return P; };
  function crece(P) { P.cap *= 2; for (const k in COL) { const a = new COL[k](P.cap); a.set(P[k]); P[k] = a; } }
  const idx = (M, id) => { const i = M.idx.get(id); return i === undefined ? -1 : i; };
  const stat = (M, id, s) => { const h = mezcla(id, 11 + s * 7), a = (h & 1023) / 1023, b = ((h >>> 10) & 1023) / 1023, c = ((h >>> 20) & 1023) / 1023; return lim(Math.round(((a + b + c) / 3 - 0.5) * 15 + 5.3 + RAZAS[M.raza].st[s]), 1, 10); };
  const rasgo = (id) => { const h = mezcla(id, 77); return h % 5 < 2 ? -1 : (h >>> 8) % RASGOS.length; };
  const nombre = (M, id) => { const r = RAZAS[M.raza], h = mezcla(id, 5); return r.sil[h % 10] + ((h >>> 20) % 4 === 0 ? r.sil[(h >>> 4) % 10].toLowerCase() : '') + r.fin[(h >>> 8) % 10]; };
  const edad = (M, i) => (M.t - M.P.nac[i]) / ANIO, ADULTO = 3;
  const exper = (P, i, r) => P['x' + ROLES.indexOf(r)][i];
  const nivel = (x) => Math.floor(Math.sqrt(x / 6));
  const apto = (M, i, r) => { const P = M.P, e = edad(M, i); return (stat(M, P.id[i], ROL[r].st) + nivel(exper(P, i, r)) * 1.3) * (P.sal[i] / 100) * (e > 20 ? 0.75 : 1) * (rasgo(P.id[i]) === 3 ? 1.1 : 1); };
  const mando = (M, i) => { const P = M.P, r = rasgo(P.id[i]); return lim(stat(M, P.id[i], 4) * 0.52 + stat(M, P.id[i], 3) * 0.2 + Math.sqrt(P.man[i]) * 0.28 + (r === 2 ? 2 : r === 6 ? -2 : 0) + (M.sabe.jefatura ? 1 : 0), 0.5, 10); };
  function nace(M, pu, ed) { const P = M.P; if (P.n >= P.cap) crece(P); const i = P.n++, id = ++M.pid; for (const k in COL) P[k][i] = 0; P.id[i] = id; P.pu[i] = pu; P.nac[i] = M.t - ed * ANIO; P.sal[i] = 100; M.idx.set(id, i); return i; }
  function borra(M, i) { const P = M.P, u = --P.n; M.idx.delete(P.id[i]); if (u !== i) { for (const k in COL) P[k][i] = P[k][u]; M.idx.set(P.id[i], i); } }
  function muere(M, id, por) {
    const i = idx(M, id); if (i < 0) return; const P = M.P, inc = M.inc.find((q) => q.id === P.inc[i]); M.hoy.mu++; M.tot.mu++; M.causas[por] = (M.causas[por] || 0) + 1;
    const pu = M.pueblos[P.pu[i]]; pu.pob--; if (pu.lider === id) { pu.lider = 0; nota(M, 'mal', `Murió ${nombre(M, id)}, que lideraba ${pu.n}.`); }
    if (inc) { const k = inc.ms.findIndex((m) => m[0] === id); if (k >= 0) inc.ms.splice(k, 1); if (inc.lider === id) inc.lider = 0; } borra(M, i);
  }

  // ---------- crear ----------
  const nota = (M, k, x, ref) => { M.cron.unshift({ t: M.t, k, x, ref }); if (M.cron.length > 160) M.cron.length = 160; };
  const TOPO = ['Alto', 'Bajo', 'Viejo', 'Hondo', 'Claro', 'Largo', 'Nuevo', 'Gris'];
  function pueblo(M, x, y, n) {
    const h = mezcla(M.sem, 900 + M.pueblos.length * 13), r = RAZAS[M.raza]; let nom = r.sil[h % 10] + r.sil[(h >>> 5) % 10].toLowerCase() + r.fin[(h >>> 9) % 10]; if (M.pueblos.some((p) => p.n === nom)) nom += ' ' + TOPO[(h >>> 13) % 8];
    const p = { i: M.pueblos.length, n: nom, x, y, pob: 0, st: {}, lider: 0, animo: 62, sucia: 0.05, lug: [], hp: [], man: [], ult: 0, ham: 0, sed: 0, nace: M.t, ent: {}, sal: {}, entA: {}, salA: {} };
    for (const k in REC) p.st[k] = p.ent[k] = p.sal[k] = p.entA[k] = p.salA[k] = 0; M.pueblos.push(p);
    for (const k of ['rio', 'frutal', 'frutal', 'laguna', 'bosque', 'bosque', 'cantera', 'barrial', 'prado']) sitio(M, p, k, 0.15 + rnd(M) * (k === 'rio' ? 0.15 : 0.55)); if (M.sabe.siembra) sitio(M, p, 'campo', 0.15);
    for (let i = 0; i < n; i++) { nace(M, p.i, rnd(M) < 0.3 ? rnd(M) * 3 : 3 + rnd(M) * 15); p.pob++; } return p;
  }
  function sitio(M, p, k, d) { const L = LUG[k], f = 0.7 + rnd(M) * 0.7, l = { id: ++M.nid, k, n: k === 'campo' ? L[0] : `${L[0]} ${de(M, APELLIDO)}`, d, max: Math.round(L[1] * f), ab: Math.round(L[1] * f), reg: L[2] * f }; if (p.lug.some((q) => q.n === l.n)) l.n = `${L[0]} ${de(M, APELLIDO)}`; p.lug.push(l); return l; }
  function crear(raza, sem) {
    const M = { v: 1, raza, sem, r: sem | 0, t: 0.25, pid: 0, nid: 0, pueblos: [], inc: [], as: [], sabe: {}, viv: { anios: 0 }, pensar: '', prio: {}, clanes: [], cron: [], hist: { paso: 1, d: [] }, hoy: { na: 0, mu: 0, en: 0 }, tot: { na: 0, mu: 0, inc: 0 }, causas: {}, dia: 0, fx: [], proxAs: 1.2, calma: true, sequia: 0, ret: 0.3 };
    armarIndices(M, tabla(1024)); for (const k in REC) M.prio[k] = 2; M.prio.explorar = 2;
    const ns = [190, 130, 100]; ns.forEach((n, i) => { const a = i * 2.1 + rnd(M) * 0.8, d = i ? 2 + rnd(M) * 1.2 : 0, p = pueblo(M, Math.cos(a) * d, Math.sin(a) * d, n); for (const [k, q] of Object.entries({ agua: 3, frutos: 3.2, carne: 0.8, pescado: 0.6, lena: 1.1, piedra: 0.25, arcilla: 0.1, cuero: 0.12, hierbas: 0.06 })) p.st[k] = Math.round(q * n); });
    for (let i = 0; i < 3; i++) { const h = mezcla(sem, 300 + i); M.clanes.push({ id: i + 1, n: ['Los Umbríos', 'Los de la Sal', 'Hijos del Risco', 'Los Sin Fuego', 'Gente del Ocaso', 'Los Mudos'][(h + i * 2) % 6], gente: ent(M, 90, 260), trato: ent(M, -25, 20), ve: false, d: 1.1 + rnd(M) }); }
    const nn = new Set(); M.clanes.forEach((c) => { while (nn.has(c.n)) c.n = de(M, ['Los Umbríos', 'Los de la Sal', 'Hijos del Risco', 'Los Sin Fuego', 'Gente del Ocaso', 'Los Mudos']); nn.add(c.n); });
    M.pueblos.forEach((p) => elegirLider(M, p)); for (let i = 0; i < 4; i++) manadas(M); foto(M); return M;
  }
  const oculto = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, writable: true, configurable: true });
  function armarIndices(M, P) { oculto(M, 'P', P); oculto(M, 'idx', new Map()); for (let i = 0; i < P.n; i++) M.idx.set(P.id[i], i); return M; }
  const B = typeof Buffer !== 'undefined' ? { a: (u) => Buffer.from(u.buffer, u.byteOffset, u.byteLength).toString('base64'), d: (s) => { const b = Buffer.from(s, 'base64'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } }
    : { a: (u) => { const b = new Uint8Array(u.buffer, u.byteOffset, u.byteLength); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }, d: (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer };
  function guardar(M) { const c = {}; for (const k in COL) c[k] = B.a(M.P[k].subarray(0, M.P.n)); return JSON.stringify({ ...M, fx: [], gente: { n: M.P.n, c } }); }
  function abrir(s) { const M = typeof s === 'string' ? JSON.parse(s) : s, g = M.gente; delete M.gente; const P = tabla(Math.max(1024, Math.ceil(g.n * 1.5))); P.n = g.n; for (const k in COL) P[k].set(new COL[k](B.d(g.c[k]))); return armarIndices(M, P); }
  function elegirLider(M, p) { let b = -1, bv = 0; const P = M.P; for (let i = 0; i < P.n; i++) if (P.pu[i] === p.i && edad(M, i) > 5) { const v = mando(M, i); if (v > bv) { bv = v; b = i; } } p.lider = b < 0 ? 0 : P.id[b]; }
  function manadas(M) { for (const p of M.pueblos) { p.man = p.man.filter((m) => m.n > 0 && m.fin > M.t); const mx = (M.sabe.rastreo ? 4 : 3) + Math.floor(p.pob / 900); if (p.man.length >= mx) continue; const f = Math.max(1, Math.sqrt(p.pob / 160)), u = rnd(M), esp = u < 0.47 ? 'salton' : u < 0.84 ? 'mogro' : u < 0.975 || p.pob < 250 ? 'filo' : 'coloso'; if (p.man.some((m) => m.esp === 'coloso') && esp === 'coloso') continue; p.man.push({ id: ++M.nid, esp, n: esp === 'coloso' ? 1 : Math.max(1, Math.round({ salton: ent(M, 8, 20), mogro: ent(M, 1, 4), filo: ent(M, 3, 7) }[esp] * f)), d: 0.25 + rnd(M) * 0.8, fin: M.t + 6 + rnd(M) * 12 }); } }

  // ---------- cuentas de pueblo ----------
  const comida = (p) => COMIDA.reduce((s, k) => s + p.st[k], 0), suma = (M, k) => M.pueblos.reduce((s, p) => s + p.st[k], 0), pob = (M) => M.P.n;
  const estacion = (M) => Math.floor((M.t % ANIO) / (ANIO / 4)), anio = (M) => Math.floor(M.t / ANIO) + 1, hora = (M) => M.t % 1;
  const gastoLena = (M) => (estacion(M) === 3 ? 0.34 : 0.13) * (M.sabe.casa ? 0.65 : 1);
  const NEC = { agua: () => 1, lena: gastoLena, frutos: () => 0.95 };
  const diasDe = (M, p, k) => (k === 'comida' ? comida(p) / Math.max(1, p.pob * 0.95) : k === 'agua' ? p.st.agua / Math.max(1, p.pob) : k === 'lena' ? p.st.lena / Math.max(0.1, p.pob * gastoLena(M)) : 99);
  const dias = (M, k) => { const n = pob(M) || 1; return k === 'agua' ? suma(M, 'agua') / n : k === 'lena' ? suma(M, 'lena') / (n * gastoLena(M)) : COMIDA.reduce((s, c) => s + suma(M, c), 0) / (n * 0.95); };
  const animo = (M) => M.pueblos.reduce((s, p) => s + p.animo * p.pob, 0) / Math.max(1, pob(M));
  const tope = (M, p) => (M.sabe.vasija ? 24 : 12) * Math.max(60, p.pob);
  function libres(M, pu) { const P = M.P, l = [], z = M.pueblos[pu], sm = z && (z.sed > 0.1 || z.ham > 0.1) ? 8 : 45; /* con sed o hambre salen también los débiles */ for (let i = 0; i < P.n; i++) if (P.pu[i] === pu && !P.inc[i] && P.sal[i] > sm && !P.fie[i]) { const e = (M.t - P.nac[i]) / ANIO; if (e >= ADULTO && e < 26) l.push(i); } return l; }

  // ---------- armar grupos ----------
  // Cada miembro: [id, rol, fila]. El líder reparte; cuanto peor manda, más se equivoca.
  function repartir(M, ms, lider, tipo) {
    const pelea = TIPO[tipo].pel >= 0.9, i = idx(M, lider), q = i < 0 ? 0 : mando(M, i) / 10, n = ms.length;
    for (const m of ms) {
      const k = idx(M, m[0]); if (k < 0) continue; let b = 'lanza', bv = -1; for (const r of ROLES) { const v = apto(M, k, r) * (r === 'cura' ? (M.sabe.remedio ? 0.72 : 0.5) : r === 'carga' ? 0.72 : r === 'rast' ? 0.84 : r === TIPO[tipo].rol ? 1.15 : 1); if (v > bv) { bv = v; b = r; } }
      if (!pelea && b !== 'cura') b = TIPO[tipo].rol; m[1] = b; const bien = b === 'lanza' ? 0 : b === 'cura' || b === 'carga' ? 2 : 1; m[2] = rnd(M) < 0.25 + q * 0.85 ? bien : ent(M, 0, 2);
    }
    if (pelea && n > 4 && !ms.some((m) => m[2] === 0)) ms.slice(0, Math.ceil(n * 0.4)).forEach((m) => (m[2] = 0)); return ms;
  }
  function mejorLider(M, ms) { let b = 0, bv = 0; for (const m of ms) { const i = idx(M, m[0]); if (i < 0) continue; const v = mando(M, i); if (v > bv) { bv = v; b = m[0]; } } return bv >= 4.6 ? b : 0; }
  // Lo que elige un líder: los buenos aciertan con la formación; sin líder, cada uno por su lado.
  function plan(M, lider, cl) {
    const i = idx(M, lider); if (i < 0) return { form: 'suelta', tac: 'rapido' }; const q = mando(M, i) / 10, k = CL[cl], F = Object.keys(FORM).filter((f) => f !== 'suelta' && (!FORM[f].pide || M.sabe[FORM[f].pide]));
    const form = F.map((f) => [f, FORM[f].atq[k] / FORM[f].def[k] + (rnd(M) - 0.5) * (1.15 - q) * 2]).sort((a, b) => b[1] - a[1])[0][0];
    const tac = rnd(M) < q * 0.85 ? (M.sabe.rastreo && rnd(M) < 0.45 && cl !== 'jauria' ? 'emboscada' : cl === 'grande' && rnd(M) < 0.25 ? 'cansar' : 'esperar') : 'rapido'; return { form, tac };
  }
  function elegir(M, pu, tipo, n) { const r = TIPO[tipo].rol, pel = TIPO[tipo].pel >= 0.9, l = libres(M, pu).map((i) => [i, pel ? Math.max(apto(M, i, 'lanza'), apto(M, i, 'tiro')) + mando(M, i) * 0.12 : apto(M, i, r)]); l.sort((a, b) => b[1] - a[1]); return (pel || l.length <= n ? l.slice(0, n) : l.slice(0, n)).map((x) => M.P.id[x[0]]); }
  const enemigo = (M, p, o) => { if (o.man) { const m = p.man.find((q) => q.id === o.man); return m && { esp: m.esp, n: m.n }; } if (o.clan) { const c = M.clanes.find((q) => q.id === o.clan); return c && { esp: 'gente', n: Math.max(4, Math.round(c.gente * 0.35)), clan: c.id }; } return null; };
  function lugarPara(M, p, k) { let b = null, bv = -1; for (const l of p.lug) if (l.k === k) { const v = Math.min(l.ab, 2500) / (0.25 + l.d) * (l.ab < l.max * 0.06 ? 0.1 : 1); if (v > bv) { bv = v; b = l; } } return b; }
  const ritmo = (M, t) => { const s = M.sabe; let f = 1; if (t === 'frutos' || t === 'hierbas') f *= s.cesta ? 1.35 : 1; if (t === 'agua') f *= (s.cesta ? 1.1 : 1) * (s.vasija ? 1.5 : 1); if (t === 'pescar') f *= s.red ? 1.5 : 1; if (['lena', 'piedra', 'arcilla'].includes(t)) f *= (s.trineo ? 1.35 : 1) * (s.pulido ? 1.5 : 1); if (t === 'frutos') f *= [1, 1.2, 1.1, 0.5][estacion(M)]; if (t === 'pescar' && estacion(M) === 3) f *= 0.75; if (t === 'grano') f *= [0.5, 1.1, 1.5, 0.3][estacion(M)]; return f; };
  const viaje = (M, d) => d * (M.sabe.domar ? 0.7 : 1);
  function lanzar(M, o) {
    const p = M.pueblos[o.pu], T = TIPO[o.tipo], ids = (o.ids || elegir(M, o.pu, o.tipo, o.n)).filter((id) => { const i = idx(M, id); return i >= 0 && !M.P.inc[i]; }); if (!ids.length) return null;
    const en = enemigo(M, p, o), lug = o.lug ? p.lug.find((l) => l.id === o.lug) : T.lug ? lugarPara(M, p, T.lug) : null; if (T.lug && !lug) return null; if (o.tipo === 'cazar' && !en) return null; const m = o.man && p.man.find((q) => q.id === o.man), clan = o.clan && M.clanes.find((c) => c.id === o.clan);
    const i = { id: ++M.nid, pu: o.pu, tipo: o.tipo, fase: o.arma ? 'arma' : 'ida', t: 0, d: viaje(M, o.tipo === 'defensa' ? 0.03 : lug ? lug.d : m ? m.d : clan ? clan.d : o.a !== undefined ? 0.3 + Math.hypot(p.x - M.pueblos[o.a].x, p.y - M.pueblos[o.a].y) * 0.35 : 0.5 + rnd(M) * 0.7), lug: lug ? lug.id : 0, man: o.man || 0, clan: o.clan || 0, a: o.a ?? -1, ms: [], n0: ids.length, lider: 0, form: 'linea', tac: 'esperar', ret: o.ret ?? M.ret, eq: [], carga: {}, en: null, log: [], manual: !!o.manual, mia: !!o.mia, trab: T.lug ? 0.55 : 0.3, sale: M.t, h: 0, mu: 0, obj: '' };
    i.ms = ids.map((id) => [id, T.rol, 0]); i.lider = o.lider || mejorLider(M, i.ms); if (o.ms) i.ms = o.ms.filter((q) => ids.includes(q[0])).map((q) => q.slice()); else repartir(M, i.ms, i.lider, o.tipo);
    i.obj = en ? (o.clan ? `${clan.n}` : `${en.n} ${en.n === 1 ? ESP[en.esp].uno : ESP[en.esp].n}`) : lug ? lug.n : o.a !== undefined ? M.pueblos[o.a].n : 'Tierra desconocida'; if (en) i.en = { ...en, pv: en.n * ESP[en.esp].pv, pv0: en.n * ESP[en.esp].pv, n0: en.n };
    const pl = plan(M, i.lider, en ? ESP[en.esp].cl : 'jauria'); i.form = o.form || pl.form; i.tac = o.tac || pl.tac; for (const e of o.eq || Object.keys(EQ)) equipar(M, p, i, e);
    if (o.tipo === 'caravana') for (const k of o.que) { const q = Math.min(p.st[k] * 0.45, ids.length * 45); p.st[k] -= q; p.sal[k] += q; i.carga[k] = q; }
    for (const q of i.ms) M.P.inc[idx(M, q[0])] = i.id; i.riesgo = T.pel >= 0.9 ? estimar(M, i, 24).riesgo : T.pel * 0.05; M.inc.push(i); M.tot.inc++; return i;
  }
  function equipar(M, p, i, e) { const Q = EQ[e]; if (!M.sabe[Q.pide] || i.eq.includes(e) || (TIPO[i.tipo].pel < 0.9 && e !== 'vendas')) return false; for (const r in Q.rec) if (p.st[r] < Q.rec[r] * i.ms.length) return false; for (const r in Q.rec) { p.st[r] -= Q.rec[r] * i.ms.length; p.sal[r] += Q.rec[r] * i.ms.length; } i.eq.push(e); return true; }

  // ---------- encuentros ----------
  // El mismo cálculo sirve para pelear de verdad y para estimar las chances.
  function bando(M, i) {
    const P = M.P, n = i.ms.length, s = { n, fila: new Uint8Array(n), atq: new Float32Array(n), agu: new Float32Array(n), sal: new Float32Array(n), id: new Array(n), ras: 0, cur: 0, mu: 0, he: 0, r: 0, listo: 0 }, la = i.eq.includes('lanzas'), ar = i.eq.includes('arcos');
    i.ms.forEach((m, k) => { const j = idx(M, m[0]), R = ROL[m[1]], a = apto(M, j, m[1]), rg = rasgo(m[0]); s.id[k] = m[0]; s.fila[k] = m[2]; s.sal[k] = P.sal[j]; s.atq[k] = a * R.fue * R.filas[m[2]] * (m[1] === 'lanza' && la ? 1.5 : 1) * (m[1] === 'tiro' ? (ar ? 2 : 0.9) : 1) * (rg === 0 ? 1.2 : 1); s.agu[k] = (0.6 + stat(M, m[0], 0) * 0.09 + (m[1] === 'lanza' ? 0.15 : 0)) * (rg === 1 ? 1.7 : rg === 0 ? 0.85 : 1); if (m[1] === 'rast') s.ras += a; if (m[1] === 'cura') s.cur += a; });
    const l = idx(M, i.lider); s.man = l < 0 ? 0 : mando(M, l) / 10; s.ant = i.eq.includes('antorchas'); s.ven = i.eq.includes('vendas'); return s;
  }
  function ronda(s, e, o, r, M) {
    const E = ESP[e.esp], c = CL[E.cl], F = FORM[o.form], K = TACT[o.tac], ord = K.orden * (0.7 + s.man * 0.35), av = (v) => 1 + (v - 1) * ord; let a = 0, n = 0; const cu = [0, 0, 0]; s.r++;
    for (let k = 0; k < s.n; k++) if (s.sal[k] > 25) { a += s.atq[k] * (s.sal[k] / 100); n++; cu[s.fila[k]]++; } if (!n) return { fin: 'pierde', golpes: [] };
    // Un animal solo no se puede atacar entre cien a la vez: los grupos enormes rinden menos.
    const sitios = e.n * (c === 0 ? (e.esp === 'coloso' ? 130 : 26) : 7); let dano = a * Math.min(1, Math.sqrt(sitios / n)) * 0.62 * av(F.atq[c]) * K.atq * (0.7 + r() * 0.6);
    let ev = ''; if (s.r === 1 && K.golpe) { if (r() < lim(0.3 + s.ras / Math.max(12, n * 1.1), 0.2, 0.93)) { dano *= K.golpe; ev = 'sorpresa'; } else { dano *= 0.5; ev = 'descubierto'; } }
    const antes = e.n; e.pv = Math.max(0, e.pv - dano); e.n = Math.min(e.n, Math.ceil(e.pv / E.pv)); const caen = antes - e.n;
    const fur = e.n * E.golpe * (1 + (1 - e.pv / e.pv0) * 0.25) * av(F.def[c]) * K.def * (s.ant && E.cl === 'jauria' ? 0.55 : 1) * (ev === 'descubierto' ? 1.5 : ev === 'sorpresa' ? 0.3 : 1), ng = Math.min(pois(r, fur), n), w = F.exp.map((x, f) => x * (cu[f] ? 1 : 0)), W = w[0] + w[1] + w[2], golpes = [];
    // Si adelante hay pocos, los de atrás quedan al descubierto.
    const tapa = lim(cu[0] / Math.max(1, n * 0.28), 0, 1); w[1] += (1 - tapa) * 0.35 * (cu[1] ? 1 : 0); w[2] += (1 - tapa) * 0.3 * (cu[2] ? 1 : 0); const W2 = w[0] + w[1] + w[2] || W;
    for (let g = 0; g < ng; g++) { let u = r() * W2, f = 0; while (f < 2 && (u -= w[f]) > 0) f++; let k = -1; for (let q = 0; q < 12; q++) { const z = Math.floor(r() * s.n); if (s.sal[z] > 0 && s.fila[z] === f) { k = z; break; } } if (k < 0) continue; const d = (16 + r() * 62 * (c === 0 ? 1.25 : 1)) / s.agu[k]; const era = s.sal[k]; s.sal[k] -= d; if (s.sal[k] <= 0 && r() < 0.3 + (s.ven ? 0.3 : 0) + Math.min(0.25, s.cur / (n * 1.5))) s.sal[k] = 5; if (s.sal[k] <= 0) { s.sal[k] = 0; s.mu++; } else if (era >= 60 && s.sal[k] < 60) s.he++; golpes.push([k, d, f]); }
    let baj = 0; for (let k = 0; k < s.n; k++) if (s.sal[k] <= 30) baj++;
    const fin = e.pv <= 0 ? 'gana' : baj / s.n >= o.ret ? 'retira' : r() < E.huye * (1.5 - e.pv / e.pv0) * (F.cerca ? 1 - F.cerca * ord * 1.6 : 1) ? 'huyen' : s.r > 30 ? 'huyen' : ''; return { fin, golpes, caen, ev };
  }
  const botin = (i, e) => { const E = ESP[e.esp], k = e.n0 - e.n, cg = i.ms.reduce((s, m) => s + (m[1] === 'carga' ? 34 : 15), 0); return { carne: Math.min(k * E.carne, cg), cuero: Math.min(k * E.cuero, cg / 8) }; };
  function estimar(M, i, veces = 60) {
    if (!i.en) { const T = TIPO[i.tipo]; if (!T.rec) return { exito: 0.9, riesgo: 0.06, he: 0, mu: 0, trae: {} }; return { exito: 0.97, riesgo: T.pel * 0.05, he: 0, mu: 0, trae: { [T.rec]: rendir(M, i) } }; }
    let ok = 0, he = 0, mu = 0, ca = 0, cu = 0, sm = mezcla(i.ms.length + 7, i.en.n * 31 + 5); const rr = () => ((sm = (Math.imul(sm, 1664525) + 1013904223) >>> 0) / 4294967296), s0 = bando(M, i);
    for (let v = 0; v < veces; v++) { const s = { ...s0, sal: s0.sal.slice() }, e = { ...i.en, n0: i.en.n0 }; if (TACT[i.tac].seva && i.fase !== 'pelea' && e.esp !== 'gente' && rr() < TACT[i.tac].seva) continue; let x; do x = ronda(s, e, i, rr); while (!x.fin); const k = e.n0 - e.n; if (x.fin === 'gana' || (x.fin === 'huyen' && k >= e.n0 * 0.35)) ok++; he += s.he; mu += s.mu; const b = botin(i, e); if (x.fin !== 'pierde') { ca += b.carne; cu += b.cuero; } }
    return { exito: ok / veces, riesgo: lim((mu / veces) * 0.7 / Math.max(6, i.ms.length * 0.18) + (he / veces) / i.ms.length * 0.6 + (mu / veces > 0.5 ? 0.12 : 0), 0, 1), he: he / veces, mu: mu / veces, trae: { carne: ca / veces, cuero: cu / veces } };
  }
  function rendir(M, i) { const T = TIPO[i.tipo], l = M.pueblos[i.pu].lug.find((q) => q.id === i.lug); let w = 0; for (const m of i.ms) { const j = idx(M, m[0]); if (j >= 0) w += 0.55 + apto(M, j, T.rol) * 0.085; } const li = idx(M, i.lider); return Math.min(l ? l.ab : 1e9, w * T.rinde * ritmo(M, i.tipo) * (0.92 + (li < 0 ? 0 : mando(M, li) * 0.022)) * (l ? 0.45 + 0.55 * Math.min(1, l.ab / (l.max * 0.35)) : 1)); }
  const dice = (M, i, x, k) => { i.log.unshift({ t: M.t, x, k }); if (i.log.length > 40) i.log.length = 40; };
  const importante = (M, i) => i.manual || i.mia || (i.en && ((i.riesgo || 0) > 0.28 || i.ms.length >= Math.max(30, pob(M) * 0.05)));

  function encontrar(M, i, en) { i.en = { ...en, pv: en.n * ESP[en.esp].pv, pv0: en.n * ESP[en.esp].pv, n0: en.n }; i.fase = 'encuentro'; i.t = 0; i.esperaMax = i.manual ? 2.5 : 1.3; i.riesgo = estimar(M, i, 24).riesgo; const li = idx(M, i.lider); dice(M, i, `${en.n === 1 ? 'Aparece' : 'Aparecen'} ${en.n === 1 ? ESP[en.esp].un : `${en.n} ${ESP[en.esp].n}`}.`, 'ojo'); i.preg = i.manual || i.mia || (importante(M, i) && !M.as.some((z) => z.k === 'grupo') && M.t - (M.ultE ?? -9) > 1.5); if (i.preg) M.ultE = M.t; if (i.preg) { asuntoEnc(M, i); } else if (li >= 0) dice(M, i, `${nombre(M, i.lider)} ordena: ${TACT[i.tac].n.toLowerCase()}, ${FORM[i.form].n.toLowerCase()}.`); else dice(M, i, 'Nadie manda. Cada uno hace lo que puede.', 'mal'); }
  function atacar(M, i) { i.preg = false; i.fase = 'prepara'; i.t = 0; M.as = M.as.filter((a) => a.inc !== i.id); }
  function bajar(M, i, s, x) {
    const P = M.P; for (const [k, , f] of x.golpes) { const id = s.id[k], j = idx(M, id); if (j < 0) continue; const v = Math.round(s.sal[k]); if (v <= 0) { const nn = nombre(M, id); i.mu++; dice(M, i, `Muere ${nn}${f === 2 ? ', que estaba atrás' : ''}.`, 'mal'); muere(M, id, ESP[i.en.esp].cl === 'gente' ? 'peleas' : 'animales'); } else { if (P.sal[j] >= 60 && v < 60) { i.h++; cuenta(M, 'heridos', 1); if (i.ms.length < 80 || i.h % 5 === 1) dice(M, i, `${nombre(M, id)} queda con heridas.`, 'mal'); } P.sal[j] = v; } }
  }
  function volver(M, i, por) { if (i.fase === 'vuelta') return; i.fase = 'vuelta'; i.t = 0; i.preg = false; if (por) dice(M, i, por); M.as = M.as.filter((a) => a.inc !== i.id); }
  function llegar(M, i) {
    const P = M.P, p = M.pueblos[i.pu], des = i.tipo === 'caravana' ? M.pueblos[i.a] : p, tr = []; for (const k in i.carga) { const q = Math.min(i.carga[k], Math.max(0, tope(M, des) - des.st[k])); des.st[k] += q; des.ent[k] += q; if (i.carga[k] >= 1) tr.push([k, Math.round(i.carga[k])]); if (i.tipo !== 'caravana') cuenta(M, { lena: 'lena' }[k] || k, i.carga[k]); }
    const T = TIPO[i.tipo]; for (const m of i.ms) { const j = idx(M, m[0]); if (j < 0) continue; P.inc[j] = 0; const c = P['x' + ROLES.indexOf(m[1])]; c[j] = Math.min(255, c[j] + (T.pel >= 0.9 ? 9 : 3)); } const l = idx(M, i.lider); if (l >= 0) P.man[l] = Math.min(255, P.man[l] + (T.pel >= 0.9 ? 8 : 2)); cuenta(M, 'viajes', 1);
    i.fin = true; if (importante(M, i) || i.mu || i.mia) { const x = `${i.ms.length} de ${i.n0} ${i.ms.length === 1 ? 'volvió' : 'volvieron'} a ${p.n}${tr.length ? ` con ${tr.map(([k, q]) => `${q} de ${REC[k].toLowerCase()}`).join(' y ')}` : ''}.`; nota(M, i.mu > i.n0 * 0.12 ? 'mal' : 'bien', x); M.fx.push({ k: i.mu > 2 ? 'mal' : 'vuelve', x }); }
  }
  const cuenta = (M, k, n) => { M.viv[k] = (M.viv[k] || 0) + n; };

  function avanzar(M, i, dt) {
    const p = M.pueblos[i.pu]; i.t += dt; if (!i.ms.length) { i.fin = true; nota(M, 'mal', `Nadie volvió de la incursión a ${i.obj}.`); M.fx.push({ k: 'mal', x: `Nadie volvió de ${i.obj}.` }); M.as = M.as.filter((a) => a.inc !== i.id); return; } if (!i.lider && !i.sinL) { i.lider = mejorLider(M, i.ms); if (!i.lider) i.sinL = true; else if (i.fase !== 'ida') dice(M, i, `${nombre(M, i.lider)} toma el mando.`, 'ojo'); }
    if (i.fase === 'arma') { if (i.t > 4) { i.fase = 'ida'; i.t = 0; dice(M, i, 'Se cansaron de esperar y salieron.', 'ojo'); } return; }
    if (i.fase === 'ida') {
      if (!M.calma && !i.en && !i.susto && i.tipo !== 'defensa' && rnd(M) < dt * 0.035 * TIPO[i.tipo].pel * (1 + i.d) * 2.2) { i.susto = true; i.camino = true; const f = Math.sqrt(i.ms.length / 10); return encontrar(M, i, rnd(M) < 0.75 ? { esp: 'filo', n: Math.max(2, Math.round(ent(M, 2, 5) * f)) } : { esp: 'mogro', n: Math.max(1, Math.round(ent(M, 1, 2) * f * 0.6)) }); }
      if (i.t >= i.d) { if (i.en) { if (i.man && !p.man.some((m) => m.id === i.man)) return volver(M, i, 'Cuando llegaron, ya no había nada.'); return encontrar(M, i, { esp: i.en.esp, n: i.en.n, clan: i.en.clan }); } if (i.tipo === 'caravana') { i.fase = 'vuelta'; i.t = 0; i.entrego = true; const q = i.carga; llegarCarga(M, i); i.carga = {}; dice(M, i, `Entregaron todo en ${M.pueblos[i.a].n}.`, 'bien'); return q; } i.fase = 'tarea'; i.t = 0; dice(M, i, `Llegan: ${i.obj}.`); }
    } else if (i.fase === 'tarea') {
      if (i.t >= i.trab) { if (i.tipo === 'explorar') hallar(M, i); else { const q = rendir(M, i), l = p.lug.find((z) => z.id === i.lug); if (l) l.ab = Math.max(0, l.ab - q); i.carga[TIPO[i.tipo].rec] = q; dice(M, i, `Juntaron ${Math.round(q)} de ${REC[TIPO[i.tipo].rec].toLowerCase()}.`, 'bien'); } if (i.fase === 'tarea') volver(M, i); }
    } else if (i.fase === 'encuentro') {
      if (i.preg && i.t < i.esperaMax) return; if (i.preg) { const li = i.lider ? nombre(M, i.lider) : 'El grupo'; dice(M, i, `${li} no espera más: ${TACT[i.tac].n.toLowerCase()}.`, 'ojo'); } if (!i.preg && i.t < 0.15) return; atacar(M, i);
    } else if (i.fase === 'prepara') {
      if (i.t < TACT[i.tac].prep * (i.tipo === 'defensa' ? 0.4 : 1)) return; if (TACT[i.tac].seva && i.en.esp !== 'gente' && rnd(M) < TACT[i.tac].seva) { dice(M, i, 'Se dieron cuenta y se fueron.', 'mal'); return i.camino ? seguir(M, i) : volver(M, i); } i.fase = 'pelea'; i.t = 0; oculto(i, 's', bando(M, i)); if (i.en.esp === 'filo') cuenta(M, 'filos', 1); dice(M, i, 'Empieza.', 'ojo');
    } else if (i.fase === 'pelea') {
      if (i.t < 0.07) return; i.t = 0; if (!i.s || i.s.n !== i.ms.length + i.s.mu || i.cambio) { const r0 = i.s ? i.s.r : 1; oculto(i, 's', bando(M, i)); i.s.r = r0; i.s.n0 = i.n0; i.cambio = false; }
      const s = i.s, x = ronda(s, i.en, i, () => rnd(M)), E = ESP[i.en.esp]; if (x.ev === 'sorpresa') dice(M, i, 'La emboscada sale perfecta.', 'bien'); if (x.ev === 'descubierto') dice(M, i, 'Los descubren antes de tiempo.', 'mal'); if (x.caen > 0) dice(M, i, x.caen === 1 ? `Cae ${E.un}.` : `Caen ${x.caen} ${E.n}.`, 'bien'); if (x.golpes.length) bajar(M, i, s, x);
      if (x.fin) finPelea(M, i, x.fin);
    } else if (i.fase === 'vuelta' && i.t >= i.d * (i.h > i.ms.length * 0.3 ? 1.25 : 1)) llegar(M, i);
  }
  function llegarCarga(M, i) { const d = M.pueblos[i.a]; for (const k in i.carga) { d.st[k] += i.carga[k]; d.ent[k] += i.carga[k]; } }
  const seguir = (M, i) => { i.camino = false; i.en = null; i.fase = 'ida'; i.t = i.d * 0.6; };
  function finPelea(M, i, fin) {
    const p = M.pueblos[i.pu], e = i.en, E = ESP[e.esp], k = e.n0 - e.n, b = botin(i, e), m = p.man.find((q) => q.id === i.man); if (fin !== 'pierde') for (const r in b) if (b[r] >= 1) i.carga[r] = (i.carga[r] || 0) + b[r]; if (k && e.esp !== 'gente') cuenta(M, 'cazas', 1); if (m) { m.n = e.n; if (m.n <= 0 || fin === 'huyen') p.man = p.man.filter((q) => q !== m); }
    i.bien = fin === 'gana' || (fin === 'huyen' && k >= e.n0 * 0.35); dice(M, i, fin === 'gana' ? 'Ganaron.' : fin === 'huyen' ? `Los demás ${E.n} escapan.` : fin === 'retira' ? 'Demasiadas bajas: se retiran.' : 'Los deshacen.', i.bien ? 'bien' : 'mal');
    if (e.clan) { const c = M.clanes.find((q) => q.id === e.clan); c.gente = Math.max(20, c.gente - k); if (i.tipo === 'asalto') { c.trato = lim(c.trato - 30, -100, 100); if (i.bien) { for (const r of ['carne', 'cuero', 'hierbas', 'piedra']) i.carga[r] = (i.carga[r] || 0) + Math.round(i.ms.length * { carne: 9, cuero: 1.2, hierbas: 0.5, piedra: 2 }[r]); } } else { if (i.bien) { c.trato = lim(c.trato + 12, -100, 100); nota(M, 'bien', `${p.n} rechazó a ${c.n}.`); } else { for (const r in REC) p.st[r] *= 0.72; p.animo -= 14; nota(M, 'mal', `${c.n} saquearon ${p.n}.`); M.fx.push({ k: 'mal', x: `${c.n} saquearon ${p.n}.` }); } } }
    if (i.tipo === 'defensa' && !e.clan && !i.bien) { const q = Math.min(p.st.carne, p.pob * 0.6); p.st.carne -= q; p.animo -= 5; } if (i.camino && fin !== 'pierde' && fin !== 'retira') { i.hist = 1; return seguir(M, i); } volver(M, i);
  }
  function hallar(M, i) {
    const p = M.pueblos[i.pu], r = i.ms.filter((m) => m[1] === 'rast').length, u = rnd(M); cuenta(M, 'explorados', 1); const c = M.clanes.find((q) => !q.ve);
    if (c && u < 0.22) { c.ve = true; dice(M, i, `Encuentran a ${c.n}: unas ${Math.round(c.gente / 10) * 10} personas.`, 'ojo'); nota(M, 'ojo', `Tu gente encontró a ${c.n}.`); asunto(M, 'encuentro', p, { c: c.id }); }
    else if (u < 0.86) { const fal = Object.keys(LUG).filter((k) => k !== 'campo' && k !== 'rio'), k = rnd(M) < 0.6 ? fal.map((q) => [q, p.lug.filter((l) => l.k === q).reduce((s, l) => s + l.ab / l.max / (0.3 + l.d), 0)]).sort((a, b) => a[1] - b[1])[0][0] : de(M, fal), l = sitio(M, p, k, lim(0.25 + rnd(M) * 0.5 - r * 0.02, 0.15, 1)); l.max = l.ab = Math.round(l.max * 1.3); dice(M, i, `Encuentran un lugar nuevo: ${l.n}.`, 'bien'); nota(M, 'bien', `${p.n} ahora conoce ${l.n}.`); }
    else dice(M, i, 'Caminaron mucho y no encontraron nada.');
  }

  // ---------- el pueblo se organiza solo ----------
  const META = [0, 2.2, 4, 7.5];
  function organizar(M, p) {
    const l = libres(M, p.i).length, ya = {}; let fuera = 0; for (const i of M.inc) if (i.pu === p.i && i.fase !== 'fin') { ya[i.tipo] = (ya[i.tipo] || 0) + i.ms.length; fuera += i.ms.length; } let lib = l; if (lib < 4) return;
    const q = [], n = p.pob, cap = Math.max(8, Math.round(n * 0.13)); const pedir = (t, falta, urg) => { const T = TIPO[t]; if (falta <= 0 || (T.pide && !M.sabe[T.pide])) return; const L = lugarPara(M, p, T.lug); if (!L || L.ab < L.max * 0.04) return; const por = T.rinde * ritmo(M, t) * 0.97 * (0.45 + 0.55 * Math.min(1, L.ab / (L.max * 0.35))); q.push([t, Math.min(Math.ceil(falta / por) - (ya[t] || 0), Math.ceil((L.ab * 0.5) / por)), urg]); };
    const P = M.prio, mt = (k) => META[P[k]]; pedir('agua', n * mt('agua') * 0.9 - p.st.agua, 3 - diasDe(M, p, 'agua') + (diasDe(M, p, 'agua') < 1.3 ? 6 : 0)); const co = comida(p), fc = n * 0.95 * Math.max(mt('frutos'), mt('carne'), mt('pescado'), mt('grano')) * 1.35 - co, uc = 3.4 - diasDe(M, p, 'comida');
    const pes = { grano: M.sabe.siembra ? P.grano * 1.5 : 0, frutos: P.frutos, pescar: P.pescado * 0.8 }, W = Object.values(pes).reduce((a, b) => a + b, 0) || 1; for (const t in pes) if (pes[t]) pedir(t, (fc * pes[t]) / W + n * 0.25, uc + pes[t] * 0.05);
    pedir('lena', n * gastoLena(M) * (mt('lena') * 1.6 + (estacion(M) === 2 ? 4 : 0)) - p.st.lena, 2.6 - diasDe(M, p, 'lena')); pedir('piedra', n * [0, 0.25, 0.5, 1.2][P.piedra] - p.st.piedra, 0.2); pedir('arcilla', n * [0, 0.2, 0.45, 1][P.arcilla] - p.st.arcilla, 0.15); pedir('hierbas', n * [0, 0.06, 0.14, 0.35][P.hierbas] - p.st.hierbas, 0.18);
    q.sort((a, b) => b[2] - a[2]); for (const [t, k] of q) { const c = Math.min(k, cap, lib - 3); if (c < Math.max(3, n * 0.008)) continue; if (lanzar(M, { pu: p.i, tipo: t, n: c })) lib -= c; if (lib < 5) return; }
    // cazar: cuando hace falta carne y hay una presa a la medida del grupo
    if (P.carne && !(ya.cazar > n * 0.14) && diasDe(M, p, 'comida') < META[P.carne] * 2.2 && lib > 8) { const m = p.man.filter((z) => z.esp !== 'filo' && !M.inc.some((i) => i.man === z.id)).map((z) => { const E = ESP[z.esp], nec = Math.ceil(z.esp === 'salton' ? z.n * 0.7 : z.esp === 'mogro' ? 5 + Math.ceil(z.n * 3.6) : 90); return [z, nec, Math.min(E.carne * z.n, nec * 20) / nec / (0.5 + z.d)]; }).filter((z) => z[1] <= Math.min(lib - 3, n * 0.2)).sort((a, b) => b[2] - a[2]); for (const q of m.slice(0, 3)) { if (q[0].esp === 'coloso' && P.carne < 3) continue; const i = lanzar(M, { pu: p.i, tipo: 'cazar', n: q[1], man: q[0].id, arma: true }); if (!i) continue; /* quien guía mira las chances antes de salir */ if (estimar(M, i, 16).exito < 0.5) { deshacer(M, i); M.tot.inc--; continue; } partir(M, i); lib -= q[1]; break; } }
    if (P.explorar && !ya.explorar && lib > 14 && rnd(M) < [0, 0.05, 0.12, 0.35][P.explorar]) lanzar(M, { pu: p.i, tipo: 'explorar', n: ent(M, 4, 7) });
    if (diasDe(M, p, 'comida') < 1 && !M.inc.some((i) => i.tipo === 'caravana' && i.a === p.i)) { const o = M.pueblos.filter((z) => z !== p && diasDe(M, z, 'comida') > 3.5 && libres(M, z.i).length > 14).sort((a, b) => comida(b) - comida(a))[0]; if (o) lanzar(M, { pu: o.i, tipo: 'caravana', n: Math.min(40, Math.max(8, Math.round(o.pob * 0.06))), a: p.i, que: COMIDA.filter((k) => o.st[k] > 20) }); }
  }

  // ---------- un día ----------
  function diario(M) {
    const P = M.P, est = estacion(M), S = M.pueblos, A = S.map(() => ({ ad: 0, po: 0 })), mu = []; M.dia = Math.floor(M.t); if (M.dia % ANIO === 0 && M.dia) { M.viv.anios = M.dia / ANIO; nota(M, 'ojo', `Empieza el año ${anio(M)}. Son ${pob(M)}.`); }
    for (const p of S) {
      const n = p.pob, ag = Math.min(p.st.agua, n); p.st.agua -= ag; p.sal.agua += ag; p.sed = n ? 1 - ag / n : 0; let falta = n * 0.95; for (const k of COMIDA.slice().sort((a, b) => ({ carne: 0, pescado: 1, frutos: 2, grano: 3 }[a] - { carne: 0, pescado: 1, frutos: 2, grano: 3 }[b]))) { const q = Math.min(p.st[k], falta); p.st[k] -= q; p.sal[k] += q; falta -= q; } p.ham = n ? falta / (n * 0.95) : 0;
      const le = Math.min(p.st.lena, n * gastoLena(M)), frio = n ? 1 - le / (n * gastoLena(M)) : 0; p.st.lena -= le; p.sal.lena += le; if (est === 3 && frio > 0.4 && M.viv.fa !== anio(M)) { M.viv.fa = anio(M); cuenta(M, 'frio', 1); } p.frio = est === 3 ? frio : 0;
      for (const [k, v] of [['carne', 0.14], ['pescado', 0.17], ['frutos', 0.05], ['grano', 0.008]]) { const q = p.st[k] * v * (M.sabe.secado ? 0.35 : 1); p.st[k] -= q; p.sal[k] += q; cuenta(M, 'podrido', q); }
      p.sucia = lim((n / 1400) * (M.sabe.letrina ? 0.5 : 1) * (M.sequia > M.t ? 1.7 : 1) * (M.sabe.aguaclara ? 0.5 : 1), 0.02, 0.9);
      for (const l of p.lug) l.ab = Math.min(l.max, l.ab + l.reg * (l.k === 'frutal' ? (M.sabe.semilla ? 2 : 1) * [1.3, 1.5, 1, 0.2][est] * (M.sequia > M.t ? 0.4 : 1) : l.k === 'campo' ? (M.sabe.riego ? 2 : 1) * [1, 1.4, 1.4, 0.2][est] * (M.sequia > M.t ? 0.5 : 1) : 1)); const mt = 50 + (p.ham < 0.05 ? 16 : -p.ham * 60) + (p.sed < 0.05 ? 6 : -p.sed * 45) - p.frio * 20 - lim((n - (M.sabe.casa ? 2600 : 1300)) / 40, 0, 30) + (p.lider && idx(M, p.lider) >= 0 ? mando(M, idx(M, p.lider)) * 1.6 : -6); p.animo = lim(p.animo + (mt - p.animo) * 0.12, 0, 100); for (const k in REC) { p.entA[k] += (p.ent[k] - p.entA[k]) * 0.3; p.salA[k] += (p.sal[k] - p.salA[k]) * 0.3; p.ent[k] = p.sal[k] = 0; }
    }
    let en = 0; for (let i = 0; i < P.n; i++) {
      const p = S[P.pu[i]], e = (M.t - P.nac[i]) / ANIO, a = A[P.pu[i]]; a.po++; if (e >= ADULTO && e < 18) a.ad++; let d = 0; if (p.ham > 0.15) d += p.ham * 9; if (p.sed > 0.15) d += p.sed * 16; if (p.frio > 0.3) d += p.frio * 5; const id = P.id[i];
      if (P.fie[i]) { en++; P.fie[i]--; d += M.sabe.remedio ? 4 : 8; } else if (!M.calma && rnd(M) < p.sucia * (M.sabe.hervir ? 0.15 : 1) * 0.028 * (rasgo(id) === 7 ? 0.3 : 1)) { P.fie[i] = ent(M, 3, 7); cuenta(M, 'enfermos', 1); } else if (!d) d = -9; const v = P.sal[i] - d * (e < 1 || e > 20 ? 1.35 : 1); if (v <= 0) mu.push([id, P.fie[i] ? 'fiebre' : p.sed > 0.15 ? 'sed' : p.ham > 0.15 ? 'hambre' : p.frio > 0.3 ? 'frío' : 'heridas']); else P.sal[i] = Math.min(100, v); if (e > 19 && rnd(M) < (e - 18) * 0.0016) mu.push([id, 'vejez']);
    }
    M.hoy.en = en; for (const [id, c] of mu) muere(M, id, c);
    for (const p of S) { const na = pois(() => rnd(M), A[p.i].ad * 0.0235 * lim(1 - p.ham * 3, 0, 1) * lim((p.animo - 18) / 45, 0.05, 1.25) * (est === 0 ? 1.3 : 1)); for (let k = 0; k < na; k++) nace(M, p.i, 0); p.pob += na; M.hoy.na += na; M.tot.na += na; cuenta(M, 'nacidos', na); if (!p.lider || idx(M, p.lider) < 0) elegirLider(M, p); p.ad = A[p.i].ad; p.hp.push(p.pob); if (p.hp.length > 80) p.hp = p.hp.filter((_, z) => z % 2); }
    manadas(M); for (const c of M.clanes) c.gente *= 1.0035; pensar(M); foto(M); M.hoy.na = M.hoy.mu = 0;
  }
  function foto(M) { const r = {}; for (const k in REC) r[k] = Math.round(suma(M, k)); const h = M.hist; h.d.push({ t: Math.round(M.t * 10) / 10, p: pob(M), c: +dias(M, 'comida').toFixed(2), a: +dias(M, 'agua').toFixed(2), m: Math.round(animo(M)), na: M.hoy.na, mu: M.hoy.mu, en: M.hoy.en, r }); if (h.d.length > 240) h.d = h.d.filter((_, i) => i % 2 === 1 || i > 200); }
  const avance = (M, k) => { const v = IDEAS[k][3]; let s = 0, n = 0; for (const q in v) { s += Math.min(1, (M.viv[q] || 0) / v[q]); n++; } return s / n; };
  const posibles = (M) => Object.keys(IDEAS).filter((k) => !M.sabe[k] && IDEAS[k][2].every((r) => M.sabe[r]));
  function pensar(M) { for (const k of posibles(M)) if (avance(M, k) >= 1 && rnd(M) < 0.1 * (M.pensar === k ? 4 : 1) * (M.raza === 'ilmenes' ? 1.7 : 1)) { M.sabe[k] = Math.round(M.t); if (M.pensar === k) M.pensar = ''; let b = ent(M, 0, M.P.n - 1); for (let z = 0; z < 60; z++) { const q = ent(M, 0, M.P.n - 1); if (edad(M, q) > 3 && stat(M, M.P.id[q], 3) + (rasgo(M.P.id[q]) === 4 ? 3 : 0) > stat(M, M.P.id[b], 3) + (rasgo(M.P.id[b]) === 4 ? 3 : 0)) b = q; } const w = nombre(M, M.P.id[b]); M.sabeQ = { ...(M.sabeQ || {}), [k]: w }; nota(M, 'idea', `A ${w}, de ${M.pueblos[M.P.pu[b]].n}, se le ocurrió algo: ${IDEAS[k][0].toLowerCase()}.`); M.fx.push({ k: 'idea', id: k, q: w }); if (k === 'siembra') M.pueblos.forEach((p) => sitio(M, p, 'campo', 0.15)); return; } }

  // ---------- asuntos ----------
  const min = (s) => s.charAt(0).toLowerCase() + s.slice(1), may = (s) => s.charAt(0).toUpperCase() + s.slice(1), pct = (x) => Math.round(x * 100) + '%';
  const dar = (M, p, k, q) => { p.st[k] = lim(p.st[k] + q, 0, tope(M, p)); if (q > 0) p.ent[k] += q; else p.sal[k] -= q; };
  const enfermar = (M, p, f) => { const P = M.P; let n = 0; for (let i = 0; i < P.n; i++) if (P.pu[i] === p.i && !P.fie[i] && rnd(M) < f) { P.fie[i] = ent(M, 3, 7); n++; } cuenta(M, 'enfermos', n); return n; };
  const migrar = (M, a, b, n) => { const P = M.P, ad = [], ot = []; for (let i = 0; i < P.n; i++) if (P.pu[i] === a.i && !P.inc[i] && P.id[i] !== a.lider) { const e = edad(M, i); (e >= ADULTO && e < 19 && P.sal[i] > 50 ? ad : ot).push(i); } const na = Math.min(ad.length, n, Math.ceil(ad.length * lim((n / Math.max(1, a.pob)) * 1.15, 0.1, 0.6))), l = ad.slice(0, na).concat(ot.slice(0, Math.min(n - na, Math.ceil(na * 3)))), k = l.length; for (const i of l) P.pu[i] = b.i; a.pob -= k; b.pob += k; return k; };
  // si: cuándo puede aparecer · d: datos · x: texto · op: [texto, chance, si sale bien, si sale mal]
  const AS = {
    extranos: { de: 'Gente que llega', si: (M, p) => diasDe(M, p, 'comida') > 1.2, d: (M, p) => ({ n: Math.max(6, Math.round(p.pob * (0.05 + rnd(M) * 0.06))) }), t: (d) => `${d.n} extraños piden quedarse`, x: (d, p) => `Llegaron a ${p.n} con hambre. Dicen que huyen del frío. Traen brazos y también bocas.`, op: (M, p, d) => [['Que se queden', 0.8, () => { for (let i = 0; i < d.n; i++) { const j = nace(M, p.i, 3 + rnd(M) * 12); M.P.sal[j] = 75; } p.pob += d.n; return `${d.n} personas nuevas en ${p.n}.`; }, () => { for (let i = 0; i < d.n; i++) nace(M, p.i, 3 + rnd(M) * 12); p.pob += d.n; return `Se quedaron, pero traían fiebre: ${enfermar(M, p, 0.12)} se contagiaron.`; }], ['Darles comida y que sigan', 1, () => { dar(M, p, 'frutos', -d.n * 4); p.animo += 4; return 'Se fueron agradecidos. En el pueblo se habla bien de vos.'; }], ['Echarlos', 0.7, () => 'Se fueron sin pelear.', () => { p.animo -= 9; return 'Hubo golpes y mucha gente quedó avergonzada.'; }]] },
    pelea: { de: 'Disputa', si: (M, p) => p.pob > 90, d: (M, p) => ({ q: de(M, ['una cacería mal repartida', 'quién usa la mejor orilla del río', 'una choza que los dos dicen haber levantado', 'una deuda de cueros']) }), t: (d, p) => `Dos familias pelean en ${p.n}`, x: (d) => `Es por ${d.q}. Nadie quiere ceder y ya hay quien afila piedras.`, op: (M, p) => { const l = idx(M, p.lider), q = l < 0 ? 0.35 : lim(mando(M, l) / 11, 0.2, 0.92); return [[l < 0 ? 'Que lo arregle el más viejo' : `Que decida ${nombre(M, p.lider)}`, q, () => { p.animo += 5; if (l >= 0) M.P.man[l] = Math.min(255, M.P.man[l] + 15); return 'Los escuchó a los dos y quedaron en paz.'; }, () => { p.animo -= 8; return 'Ninguno aceptó. Ahora las dos familias están enojadas con quien manda.'; }], ['Repartir por partes iguales', 0.75, () => { p.animo += 2; return 'Nadie quedó contento, pero nadie siguió peleando.'; }, () => { p.animo -= 5; return 'Los dos se sienten robados.'; }], ['Que lo resuelvan peleando', 0.5, () => { p.animo += 1; return 'Ganó uno, perdió el otro y se terminó.'; }, () => { const P = M.P; for (let z = 0, k = 0; z < P.n && k < 6; z++) if (P.pu[z] === p.i && edad(M, z) > 4 && !P.inc[z]) { P.sal[z] = Math.min(P.sal[z], 35); k++; } cuenta(M, 'heridos', 6); p.animo -= 10; return 'Se metieron los primos. Hay seis personas con heridas.'; }]]; } },
    filos: { de: 'Peligro', si: (M, p) => p.pob > 60, d: (M, p) => ({ n: Math.max(3, Math.round(ent(M, 3, 6) * Math.sqrt(p.pob / 170))) }), t: (d, p) => `${d.n} filos rondan ${p.n}`, x: () => 'Huelen la carne guardada. Hace dos noches que nadie duerme.', op: (M, p, d) => { const k = Math.min(libres(M, p.i).length, Math.max(8, d.n * 4)); return [[`Salir a buscarlos con ${k}`, null, () => { const q = { id: ++M.nid, esp: 'filo', n: d.n, d: 0.2, fin: M.t + 5 }; p.man.push(q); const i = lanzar(M, { pu: p.i, tipo: 'cazar', man: q.id, n: k, mia: true }); return i ? 'El grupo ya salió. Lo ves en Incursiones.' : 'No había nadie para mandar.'; }], ['Encender fuegos toda la noche', M.sabe.antorcha ? 0.9 : 0.65, () => { dar(M, p, 'lena', -p.pob * 0.5); return 'El fuego los mantuvo lejos.'; }, () => { dar(M, p, 'lena', -p.pob * 0.5); dar(M, p, 'carne', -p.pob * 0.8); p.animo -= 5; return 'Entraron igual y se llevaron carne.'; }], ['Tirarles carne lejos', 0.75, () => { dar(M, p, 'carne', -d.n * 9); return 'Comieron y se fueron.'; }, () => { dar(M, p, 'carne', -d.n * 9); p.animo -= 4; return 'Comieron. Y ahora saben dónde hay más.'; }]]; } },
    agua: { de: 'Salud', si: (M, p) => p.sucia > 0.14 && !M.sabe.hervir, d: () => ({}), t: (d, p) => `El agua de ${p.n} huele mal`, x: (d, p) => `Son ${p.pob} y todo termina en el río. Las crías son las primeras en caer.`, op: (M, p) => [['Mover el lugar donde sacan agua', 0.85, () => { const l = p.lug.find((q) => q.k === 'rio'); l.d = Math.min(0.5, l.d + 0.1); p.animo += 3; return 'Caminan más, pero el agua es clara.'; }, () => { enfermar(M, p, 0.05); return 'Tarde: la fiebre ya había empezado.'; }], ['Que cada familia se arregle', 0.4, () => 'Por ahora no pasó nada.', () => `${enfermar(M, p, 0.14)} personas con fiebre en ${p.n}.`]] },
    fundar: { de: 'Crecimiento', si: (M, p) => p.pob > 520 && M.pueblos.length < 24 && p.ad > p.pob * 0.13 && libres(M, p.i).length > 40, peso: (M, p) => 1 + p.pob / 500, d: (M, p) => ({ n: Math.round(p.pob * 0.36) }), t: (d, p) => `Quieren fundar otro pueblo`, x: (d, p) => `En ${p.n} ya no entran. ${d.n} personas quieren irse a un valle que encontraron los rastreadores, con río propio y sin tanta gente.`, op: (M, p, d) => [[`Que vayan los ${d.n}`, 0.88, () => fundar(M, p, d.n, 1), () => { const r = fundar(M, p, d.n, 0.5); return `${r} El viaje fue duro: llegaron con la mitad de las provisiones.`; }], ['Que vaya la mitad', 0.94, () => fundar(M, p, Math.round(d.n / 2), 1), () => fundar(M, p, Math.round(d.n / 2), 0.5)], ['Que se queden', 1, () => { p.animo -= 6; return 'Se quedan, apretados y de mal humor.'; }]] },
    sequia: { de: 'Clima', si: (M) => M.sequia < M.t - 30 && estacion(M) === 1, peso: () => 1.5, d: () => ({}), t: () => 'Hace días que no llueve', x: () => 'El río bajó y los frutos se secan en la rama. Los viejos dicen que puede durar.', op: (M) => [['Guardar agua y comer menos', 0.8, () => { M.sequia = M.t + 7; M.pueblos.forEach((p) => { dar(M, p, 'agua', p.pob * 1.5); p.animo -= 4; }); return 'Ajustaron todo. Va a doler menos.'; }, () => { M.sequia = M.t + 10; M.pueblos.forEach((p) => (p.animo -= 6)); return 'Cuesta que todos cumplan.'; }], ['Seguir como siempre', 0.35, () => { M.sequia = M.t + 4; return 'Volvió a llover antes de lo pensado.'; }, () => { M.sequia = M.t + 13; M.pueblos.forEach((p) => dar(M, p, 'frutos', -p.st.frutos * 0.3)); return 'La sequía se queda. Se perdió un tercio de los frutos.'; }]] },
    fiesta: { de: 'Ánimo', si: (M, p) => diasDe(M, p, 'comida') > 4, d: () => ({}), t: (d, p) => `${p.n} quiere hacer una fiesta`, x: () => 'Hay comida guardada y hace mucho que nadie canta.', op: (M, p) => [['Que coman y canten', 0.9, () => { dar(M, p, 'carne', -p.pob * 0.5); dar(M, p, 'frutos', -p.pob * 0.9); p.animo += 14; return 'Duró tres noches. Nacieron canciones y, seguro, más crías.'; }, () => { dar(M, p, 'frutos', -p.pob * 1.8); p.animo += 7; return 'Se les fue la mano con la comida.'; }], ['Mejor guardar', 1, () => { p.animo -= 3; return 'Nadie protesta en voz alta.'; }]] },
    lider: { de: 'Mando', si: (M, p) => p.lider && p.pob > 120, d: (M, p) => { let b = -1, bv = 0; for (let z = 0; z < 80; z++) { const i = ent(M, 0, M.P.n - 1); if (M.P.pu[i] === p.i && edad(M, i) > 3 && edad(M, i) < 9 && M.P.id[i] !== p.lider) { const v = mando(M, i); if (v > bv) { bv = v; b = i; } } } return { q: b < 0 ? p.lider : M.P.id[b] }; }, t: (d, p, M) => `${nombre(M, d.q)} quiere liderar ${p.n}`, x: (d, p, M) => `Dice que ${nombre(M, p.lider)} ya no escucha a nadie. Tiene gente que le cree.`, op: (M, p, d) => { const a = idx(M, p.lider), b = idx(M, d.q), ma = a < 0 ? 3 : mando(M, a), mb = b < 0 ? 3 : mando(M, b); return [[`Que lidere ${nombre(M, d.q)} (mando ${mb.toFixed(0)})`, lim(0.45 + mb / 20, 0, 0.95), () => { p.lider = d.q; p.animo += 5; return 'El cambio fue tranquilo.'; }, () => { p.lider = d.q; p.animo -= 8; return 'Tomó el mando, pero la mitad del pueblo no le habla.'; }], [`Sostener a ${nombre(M, p.lider)} (mando ${ma.toFixed(0)})`, lim(0.35 + ma / 16, 0, 0.95), () => { p.animo += 2; return 'Quedó claro quién manda.'; }, () => { p.animo -= 7; return 'Los enojos siguen, ahora en voz baja.'; }]]; } },
    encuentro: { de: 'Otro clan', si: () => false, d: () => ({}), t: (d, p, M) => `Encontraron a ${clan(M, d).n}`, x: (d, p, M) => `Son unos ${Math.round(clan(M, d).gente / 10) * 10}. Se miraron de lejos y nadie levantó un arma. Todavía.`, op: (M, p, d) => { const c = clan(M, d); return [['Mandarles un regalo', 0.8, () => { dar(M, p, 'cuero', -Math.min(20, p.st.cuero)); dar(M, p, 'carne', -Math.min(120, p.st.carne)); c.trato = lim(c.trato + 35, -100, 100); return `${c.n} aceptaron. Es un buen comienzo.`; }, () => { c.trato += 5; return 'Lo tomaron y se fueron sin decir nada.'; }], ['Mostrar las lanzas', 0.55, () => { c.trato -= 8; c.miedo = M.t + 40; return 'Entendieron. Por un tiempo no van a acercarse.'; }, () => { c.trato -= 30; return 'Lo tomaron como una amenaza.'; }], ['Dejarlos en paz', 1, () => 'Cada uno siguió su camino.']]; } },
    asalto: { de: 'Ataque', peso: () => 2.2, si: (M, p) => M.t > 30 && M.clanes.some((c) => c.trato < -12 && !(c.miedo > M.t)), d: (M, p) => { const c = de(M, M.clanes.filter((q) => q.trato < -12 && !(q.miedo > M.t))); c.ve = true; return { c: c.id, n: Math.max(6, Math.round(Math.min(c.gente * 0.35, p.pob * 0.2))) }; }, t: (d, p, M) => `${clan(M, d).n} vienen hacia ${p.n}`, x: (d, p) => `Son ${d.n} y vienen armados. Llegan antes de la noche.`, op: (M, p, d) => { const c = clan(M, d), L = libres(M, p.i).length, k = Math.min(L, Math.round(d.n * 1.6)); return [[`Defender con ${k} de los ${L} que están`, null, () => { const i = lanzar(M, { pu: p.i, tipo: 'defensa', n: Math.max(4, k), mia: true, clan: c.id }); if (!i) return 'No había nadie para defender.'; i.en = { esp: 'gente', n: d.n, n0: d.n, pv: d.n * 27, pv0: d.n * 27, clan: c.id }; return 'Se están juntando. Los ves en Incursiones.'; }], ['Pagarles para que se vayan', 0.85, () => { dar(M, p, 'carne', -p.st.carne * 0.5); dar(M, p, 'frutos', -p.st.frutos * 0.35); c.trato += 8; p.animo -= 6; return 'Se llevaron comida y se fueron riendo.'; }, () => { dar(M, p, 'frutos', -p.st.frutos * 0.6); p.animo -= 12; return 'Tomaron el pago y además saquearon.'; }], ['Esconderse en el monte', 0.6, () => { for (const r in REC) p.st[r] *= 0.75; p.animo -= 5; return 'Encontraron el pueblo vacío y se llevaron lo que pudieron.'; }, () => { for (const r in REC) p.st[r] *= 0.5; p.animo -= 14; return 'Se llevaron la mitad de todo.'; }]]; } },
    trueque: { de: 'Otro clan', si: (M) => M.clanes.some((c) => c.ve && c.trato > -10), d: (M, p) => { const c = de(M, M.clanes.filter((q) => q.ve && q.trato > -10)), ks = Object.keys(REC).filter((k) => !COMIDA.includes(k) && k !== 'agua'), da = ks.sort((a, b) => p.st[a] - p.st[b])[0], pi = ['frutos', 'carne', 'lena', 'pescado'].sort((a, b) => p.st[b] - p.st[a])[0], q = Math.round(p.pob * 0.22) + 5; return { c: c.id, da, pi, q, qp: Math.round(q * 3.2) }; }, t: (d, p, M) => `${clan(M, d).n} quieren cambiar cosas`, x: (d, p) => `Ofrecen ${d.q} de ${REC[d.da].toLowerCase()} por ${d.qp} de ${REC[d.pi].toLowerCase()} de ${p.n}.`, op: (M, p, d) => { const c = clan(M, d); return [['Aceptar', 1, () => { if (p.st[d.pi] < d.qp) { c.trato -= 4; return 'No alcanzó para pagar. Se fueron molestos.'; } dar(M, p, d.pi, -d.qp); dar(M, p, d.da, d.q); c.trato = lim(c.trato + 14, -100, 100); return 'Trato hecho. Confían un poco más.'; }], ['Pedir el doble', 0.35, () => { dar(M, p, d.pi, -Math.min(d.qp, p.st[d.pi])); dar(M, p, d.da, d.q * 2); return 'Protestaron, pero aceptaron.'; }, () => { c.trato -= 10; return 'Se ofendieron y levantaron todo.'; }], ['No, gracias', 1, () => 'Otra vez será.']]; } },
    fiebre: { de: 'Salud', si: (M, p) => p.pob > 200 && p.sucia > 0.1, d: (M, p) => ({ n: enfermar(M, p, 0.05) }), t: (d, p) => `Fiebre en ${p.n}`, x: (d) => `${d.n} cayeron en una noche. Hay que decidir rápido.`, op: (M, p) => [['Separar a los enfermos', 0.8, () => { p.animo -= 4; return 'Duele, pero la fiebre no siguió.'; }, () => { p.animo -= 8; return `No alcanzó: ${enfermar(M, p, 0.06)} más.`; }], ['Gastar las hierbas', M.sabe.remedio ? 0.92 : 0.55, () => { dar(M, p, 'hierbas', -p.st.hierbas * 0.7); const P = M.P; let n = 0; for (let i = 0; i < P.n; i++) if (P.pu[i] === p.i && P.fie[i]) { P.fie[i] = 0; n++; } return `${n} se levantaron.`; }, () => { dar(M, p, 'hierbas', -p.st.hierbas * 0.7); return 'No hicieron nada.'; }], ['Esperar que pase', 0.45, () => 'Pasó.', () => `Siguió: ${enfermar(M, p, 0.12)} más con fiebre.`]] },
  };
  const clan = (M, d) => M.clanes.find((c) => c.id === d.c);
  function fundar(M, p, n, f) { if (libres(M, p.i).length < 30) return `Casi todos los adultos de ${p.n} andan afuera. Lo dejan para más adelante.`; const a = rnd(M) * 6.283, d = 2 + rnd(M) * 1.6, q = pueblo(M, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 0), k = migrar(M, p, q, n), r = k / (p.pob + k); for (const z in REC) { const v = p.st[z] * r; p.st[z] -= v; q.st[z] += v * f; } q.animo = 72; q.st.agua = Math.max(q.st.agua, k * 2.5); q.st.frutos = Math.max(q.st.frutos, k * 1.5 * f); elegirLider(M, q); nota(M, 'bien', `${k} personas de ${p.n} fundaron ${q.n}.`); return `Nace ${q.n}, con ${k} habitantes.`; }
  function asunto(M, k, p, d) { const a = { id: ++M.nid, k, pu: p.i, d: d || AS[k].d(M, p), t: M.t, v: M.t + (k === 'asalto' ? 1.6 : 3.2) }; M.as.push(a); M.fx.push({ k: 'asunto', id: a.id }); return a; }
  function asuntoEnc(M, i) { M.as = M.as.filter((a) => a.inc !== i.id); M.as.unshift({ id: ++M.nid, k: 'grupo', pu: i.pu, inc: i.id, t: M.t, v: M.t + i.esperaMax }); M.fx.push({ k: 'asunto', id: M.nid }); }
  function leer(M, a) {
    const p = M.pueblos[a.pu]; if (a.k === 'grupo') { const i = M.inc.find((q) => q.id === a.inc); if (!i || !i.en) return null; const E = ESP[i.en.esp], j = { ...i }, es = (tac) => pct(estimar(M, { ...i, tac }, 40).exito), ops = [[TACT.rapido.n, es('rapido'), () => { i.tac = 'rapido'; atacar(M, i); return 'Atacan.'; }], [TACT.esperar.n, es('esperar'), () => { i.tac = 'esperar'; atacar(M, i); return 'Toman posiciones.'; }]]; if (M.sabe.rastreo) ops.push([TACT.emboscada.n, es('emboscada'), () => { i.tac = 'emboscada'; atacar(M, i); return 'Se esconden.'; }]); ops.push([i.tipo === 'defensa' ? 'Huir' : 'Volver a casa', '', () => { volver(M, i, 'Dan la vuelta.'); return 'Vuelven sin pelear.'; }]); return { de: 'Encuentro', t: `${i.en.n === 1 ? may(E.un) : `${i.en.n} ${E.n}`} frente a ${i.ms.length} de los tuyos`, x: `${E.nota} ${i.lider ? `${nombre(M, i.lider)} propone: ${TACT[i.tac].n.toLowerCase()}, ${FORM[i.form].n.toLowerCase()}.` : 'El grupo no tiene líder.'}`, op: ops.map((o) => ({ t: o[0], ch: o[1], f: o[2] })), p, inc: i }; }
    const A = AS[a.k]; return { de: A.de, t: A.t(a.d, p, M), x: A.x(a.d, p, M), p, op: A.op(M, p, a.d).map((o) => ({ t: o[0], ch: o[1] === null || o[1] === 1 ? '' : pct(o[1]), o })) };
  }
  function resolver(M, a, n, solo) {
    const L = leer(M, a); M.as = M.as.filter((q) => q !== a); if (!L) return null; cuenta(M, 'dilemas', 1); const o = L.op[n]; let x, bien = true; if (o.f) x = o.f(); else { bien = o.o[1] === null || rnd(M) < o.o[1]; x = (bien ? o.o[2] : o.o[3] || o.o[2])(); } L.p.animo = lim(L.p.animo, 0, 100);
    if (!L.inc) nota(M, bien ? 'bien' : 'mal', `${L.t}. ${solo ? `Decidieron solos: ${min(o.t)}. ` : ''}${x}`); return { x, bien, t: o.t };
  }
  function vencer(M, a) { if (a.k === 'grupo') { M.as = M.as.filter((q) => q !== a); return; } const L = leer(M, a), l = L.p.lider ? idx(M, L.p.lider) : -1, q = l < 0 ? 0.2 : mando(M, l) / 10, v = L.op.map((o, i) => [i, (o.o[1] ?? 0.7) + (rnd(M) - 0.5) * (1.4 - q)]).sort((a, b) => b[1] - a[1])[0][0], r = resolver(M, a, v, true); M.fx.push({ k: 'solo', x: `${L.p.lider ? nombre(M, L.p.lider) : L.p.n} decidió por vos: ${min(r.t)}. ${r.x}` }); }
  // El ritmo de los asuntos afloja si el pueblo viene mal y aprieta si todo va bien.
  function narrar(M) { if (M.calma || M.t < M.proxAs) return; const bien = lim((animo(M) - 30) / 40, 0, 1.2), abi = M.as.filter((a) => a.k !== 'grupo').length; M.proxAs = M.t + (2.6 - bien * 0.9) * (0.7 + rnd(M) * 0.7) + abi * 0.8; if (abi > 4) return; const l = []; let W = 0; for (const k in AS) for (const p of M.pueblos) if (AS[k].si(M, p) && !M.as.some((a) => a.k === k) && !(M.ultAs && M.ultAs[k] > M.t - 9)) { const w = (AS[k].peso ? AS[k].peso(M, p) : 1) * Math.sqrt(p.pob / pob(M)); l.push([k, p, w]); W += w; } if (!l.length) return; let u = rnd(M) * W, c = l[0]; for (const q of l) { if ((u -= q[2]) <= 0) { c = q; break; } } M.ultAs = { ...(M.ultAs || {}), [c[0]]: M.t }; asunto(M, c[0], c[1]); }

  function paso(M, dt) {
    M.t += dt; if (Math.floor(M.t) > M.dia) diario(M); for (const i of M.inc) avanzar(M, i, dt); if (M.inc.some((i) => i.fin)) M.inc = M.inc.filter((i) => !i.fin);
    for (const p of M.pueblos) if (M.t >= p.ult && p.pob) { p.ult = M.t + 0.3 + (p.i % 7) * 0.01; organizar(M, p); } for (const a of M.as.slice()) if (M.t > a.v) vencer(M, a); narrar(M);
  }

  // ---------- manejo manual ----------
  const enCurso = (M) => M.inc.slice().sort((a, b) => peso(M, b) - peso(M, a)), peso = (M, i) => (i.preg ? 100 : 0) + (i.fase === 'pelea' || i.fase === 'prepara' ? 40 : 0) + (i.mia ? 8 : 0) + (i.riesgo || 0) * 60 * (i.fase === 'vuelta' ? 0.15 : 1) + (i.ms.length / Math.max(50, pob(M))) * 60;
  function cambiar(M, i, sale, entra) { const P = M.P, k = i.ms.findIndex((m) => m[0] === sale), j = idx(M, entra); if (j < 0 || P.inc[j] || i.fase === 'pelea' || i.fase === 'vuelta') return false; const pue = P.pu[j] === i.pu; if (!pue) return false; if (k >= 0) { const o = idx(M, sale); if (o >= 0) P.inc[o] = 0; i.ms[k] = [entra, i.ms[k][1], i.ms[k][2]]; if (i.lider === sale) i.lider = mejorLider(M, i.ms); } else { i.ms.push([entra, 'lanza', 0]); i.n0++; } P.inc[j] = i.id; i.sinL = false; return true; }
  function sacar(M, i, id) { if (i.ms.length < 2 || i.fase === 'pelea') return false; const k = i.ms.findIndex((m) => m[0] === id), o = idx(M, id); if (k < 0) return false; i.ms.splice(k, 1); i.n0--; if (o >= 0) M.P.inc[o] = 0; if (i.lider === id) i.lider = mejorLider(M, i.ms); return true; }
  function partir(M, i) { if (i.fase !== 'arma') return; i.fase = 'ida'; i.t = 0; i.n0 = i.ms.length; i.riesgo = TIPO[i.tipo].pel >= 0.9 ? estimar(M, i, 40).riesgo : TIPO[i.tipo].pel * 0.05; }
  function deshacer(M, i) { if (i.fase !== 'arma') return; const p = M.pueblos[i.pu]; for (const e of i.eq) for (const k in EQ[e].rec) p.st[k] += EQ[e].rec[k] * i.ms.length; for (const k in i.carga) p.st[k] += i.carga[k]; for (const m of i.ms) { const j = idx(M, m[0]); if (j >= 0) M.P.inc[j] = 0; } M.inc = M.inc.filter((q) => q !== i); }
  function tamano(M, i, n) { if (i.fase !== 'arma') return; n = Math.max(1, n); if (n < i.ms.length) { const v = i.ms.filter((m) => m[0] !== i.lider).map((m) => [m[0], apto(M, idx(M, m[0]), m[1])]).sort((a, b) => a[1] - b[1]); for (const q of v.slice(0, i.ms.length - n)) sacar(M, i, q[0]); } else { const nu = elegir(M, i.pu, i.tipo, n - i.ms.length).map((id) => [id, TIPO[i.tipo].rol, 0]); for (const m of nu) M.P.inc[idx(M, m[0])] = i.id; if (!i.lider) i.lider = mejorLider(M, i.ms.concat(nu)); repartir(M, nu, i.lider, i.tipo); i.ms.push(...nu); } i.n0 = i.ms.length; }
  const persona = (M, id) => { const j = idx(M, id); if (j < 0) return null; const P = M.P, r = rasgo(id); return { id, n: nombre(M, id), edad: edad(M, j), sal: P.sal[j], fie: P.fie[j], pu: P.pu[j], inc: P.inc[j], st: ST.map((_, s) => stat(M, id, s)), xp: ROLES.map((q) => nivel(exper(P, j, q))), apt: ROLES.map((q) => apto(M, j, q)), man: mando(M, j), ras: r < 0 ? null : RASGOS[r] }; };

  const api = { ANIO, EST, RAZAS, ST, ROL, ROLES, FILA, RASGOS, REC, COMIDA, TIPO, LUG, ESP, FORM, TACT, EQ, IDEAS, VIV, CL, crear, paso, guardar, abrir, lanzar, estimar, elegir, libres, repartir, mejorLider, plan, enemigo, equipar, atacar, volver, cambiar, sacar, partir, deshacer, tamano, persona, nombre, idx, edad, mando, apto, enCurso, leer, resolver, suma, pob, dias, diasDe, comida, animo, estacion, anio, hora, tope, avance, posibles, lugarPara, asunto, lim, rendir, gastoLena };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Mundo = api;
})(typeof window === 'undefined' ? globalThis : window);
