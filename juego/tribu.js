// Motor de la tribu: cada habitante existe, tiene historia y sale de incursión.
// No dibuja nada. El estado M es JSON plano: sirve igual en el navegador, en Node o en un servidor.
(function (raiz) {
  'use strict';
  const DIA = 60, R = 70, NC = 28, CEL = (2 * R) / NC, PASO = 1.25, NG = Math.round((2 * R) / PASO) + 1;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = (t) => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
  const mez = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  const RAZAS = {
    vessari: { nombre: 'Vessari', nota: 'Viven en grandes grupos y se entienden con cualquiera.', st: { f: 0, n: 0, i: 0, c: 2.2 }, sil: ['Ve', 'I', 'Sa', 'Mi', 'Lo', 'Na', 'Ae', 'Ru'], fin: ['ra', 'ssa', 'ri', 'len', 'va', 'mi', 'lú', 'no'] },
    tarkos: { nombre: 'Tarkos', nota: 'Enormes y resistentes. Cazan y pelean mejor que nadie.', st: { f: 2.4, n: 0, i: -0.8, c: -0.4 }, sil: ['Tar', 'Gro', 'Ur', 'Kho', 'Bra', 'Dur', 'Om', 'Rag'], fin: ['ko', 'gan', 'rok', 'dun', 'mu', 'tar', 'ek', 'bo'] },
    ilmenes: { nombre: 'Ilmenes', nota: 'Curiosos y pacientes. Se les ocurren ideas antes que a otros.', st: { f: -1.2, n: 0, i: 2.4, c: 0 }, sil: ['Il', 'Men', 'Ely', 'Qui', 'Thi', 'So', 'Yl', 'Ne'], fin: ['men', 'wen', 'ith', 'ora', 'sil', 'uen', 'is', 'ael'] },
    oruun: { nombre: 'Oruun', nota: 'Presienten el peligro. Encuentran huellas donde nadie ve nada.', st: { f: 0, n: 2.4, i: 0, c: -0.3 }, sil: ['O', 'Ruu', 'Hum', 'Aru', 'Nuu', 'Wo', 'Um', 'Yu'], fin: ['run', 'na', 'um', 'wa', 'lo', 'hu', 'mba', 'ni'] },
  };
  const ST = { f: 'Fuerza', n: 'Intuición', i: 'Inteligencia', c: 'Comunicación' };
  const HAB = { caza: 'Caza', agua: 'Agua', recoleccion: 'Recolección', madera: 'Madera', piedra: 'Piedra y barro', explorar: 'Exploración', construir: 'Construcción' };
  const RASGOS = {
    coraje: ['Coraje', 'Caza mejor, pero se expone más'], prudencia: ['Prudencia', 'Se lastima mucho menos'], oido: ['Buen oído', 'Guía mejor a los grupos'],
    manos: ['Manos hábiles', 'Trabaja más rápido'], curiosidad: ['Curiosidad', 'Tiene más ideas'], pies: ['Pies ligeros', 'Camina más rápido'],
    genio: ['Mal genio', 'Se pelea fácil'], risa: ['Risa fácil', 'Alegra al resto'],
  };
  const REC = { agua: 'Agua', frutos: 'Frutos', carne: 'Carne', madera: 'Madera', piedra: 'Piedra', cuero: 'Cuero', arcilla: 'Arcilla', hierbas: 'Hierbas' };
  const NODOS = { arbol: ['madera', 10], arbusto: ['frutos', 14], roca: ['piedra', 16], barro: ['arcilla', 26], hierba: ['hierbas', 6] };
  const TIPOS = {
    agua: { n: 'Agua', hab: 'agua', st: 'f', rec: 'agua', ritmo: 1.6 },
    cazar: { n: 'Cazar', hab: 'caza', st: 'f', rec: 'carne' },
    frutos: { n: 'Frutos', hab: 'recoleccion', st: 'n', rec: 'frutos', nodo: 'arbusto', ritmo: 0.75 },
    madera: { n: 'Madera', hab: 'madera', st: 'f', rec: 'madera', nodo: 'arbol', ritmo: 0.5 },
    piedra: { n: 'Piedra', hab: 'piedra', st: 'f', rec: 'piedra', nodo: 'roca', ritmo: 0.42 },
    arcilla: { n: 'Arcilla', hab: 'piedra', st: 'f', rec: 'arcilla', nodo: 'barro', ritmo: 0.6 },
    hierbas: { n: 'Hierbas', hab: 'recoleccion', st: 'n', rec: 'hierbas', nodo: 'hierba', ritmo: 0.35 },
    explorar: { n: 'Explorar', hab: 'explorar', st: 'n' },
    construir: { n: 'Construir', hab: 'construir', st: 'f' },
  };
  const FAUNA = {
    mogro: { n: 'mogros', uno: 'mogro', carne: 26, cuero: 3, dif: 34, pel: 0.2, max: 9, vel: 1.1, nota: 'Enormes y tranquilos, hasta que los atacan.' },
    salton: { n: 'saltones', uno: 'saltón', carne: 7, cuero: 1, dif: 13, pel: 0.02, max: 11, vel: 1.7, nota: 'Chicos y rápidos. Poca carne, poco riesgo.' },
    filo: { n: 'filos', uno: 'filo', carne: 9, cuero: 2, dif: 30, pel: 0.36, max: 5, vel: 1.9, nota: 'Cazan de noche. También a tu gente.' },
  };
  const OBRAS = {
    choza: { n: 'Choza', cuesta: { madera: 26 }, trab: 26, nota: 'Techo para ocho.' },
    deposito: { n: 'Depósito', cuesta: { madera: 40, piedra: 15 }, trab: 34, pide: 'conteo', nota: 'Entra mucho más de todo.' },
    secadero: { n: 'Secadero', cuesta: { madera: 24, piedra: 6 }, trab: 22, pide: 'secado', nota: 'La carne casi no se pudre.' },
    taller: { n: 'Taller', cuesta: { madera: 34, piedra: 26 }, trab: 34, pide: 'pulido', nota: 'Lanzas y abrigos el doble de rápido.' },
    pozo: { n: 'Pozo', cuesta: { piedra: 45, madera: 15 }, trab: 46, pide: 'pozo', nota: 'Da agua limpia sin salir.' },
    huerta: { n: 'Huerta', cuesta: { madera: 18, frutos: 30 }, trab: 30, pide: 'semillas', nota: 'Da frutos todo el año, menos con frío.' },
  };
  // Cada idea nace de lo que la tribu vive: [requisitos], {vivencia: cuánto}, efecto, posición en el cielo.
  const IDEAS = {
    fuego: ['Fuego', [], {}, 'Calienta, ahuyenta y reúne a todos.', 50, 88],
    piedras: ['Piedra tallada', [], {}, 'Filos para cortar.', 34, 84],
    cuerdas: ['Cuerdas', ['piedras'], { madera: 60, frutos: 60 }, 'Atar es el principio de casi todo.', 22, 72],
    lanza: ['Lanza', ['piedras'], { piedra: 25, cazas: 2 }, 'Se hacen solas con madera y piedra. Se caza mejor y con menos riesgo.', 38, 68],
    cestas: ['Cestas', ['cuerdas'], { frutos: 220 }, 'Cada uno trae más en cada viaje.', 9, 60],
    antorchas: ['Antorchas', ['fuego'], { noches: 6 }, 'La noche deja de ser tan peligrosa.', 62, 74],
    abrigo: ['Abrigos', ['cuerdas'], { cuero: 14, frio: 1 }, 'Se hacen con cuero. El frío ya no enferma.', 25, 55],
    secado: ['Carne seca', ['fuego'], { podrida: 50 }, 'Permite el secadero.', 50, 70],
    vasijas: ['Vasijas', ['fuego'], { arcilla: 40 }, 'Se guarda cuatro veces más agua.', 76, 78],
    aguaclara: ['Agua clara', ['fuego'], { enfermos: 4 }, 'Tu gente va sola río arriba, donde el agua es limpia.', 89, 70],
    hervir: ['Hervir el agua', ['vasijas', 'aguaclara'], { enfermos: 9 }, 'El agua sucia casi no enferma.', 86, 54],
    remedios: ['Hierbas que curan', ['fuego'], { hierbas: 13, heridos: 3 }, 'Las heridas cierran el triple de rápido.', 70, 62],
    rastreo: ['Leer huellas', ['lanza'], { cazas: 7 }, 'Se ven las manadas de todo lo explorado, y de lo que no.', 47, 54],
    arco: ['Arco', ['lanza', 'cuerdas'], { cazas: 14 }, 'Se caza de lejos.', 36, 44],
    trampas: ['Trampas', ['cuerdas', 'rastreo'], { cazas: 11 }, 'Cae algo de carne cerca de casa, sin salir.', 54, 40],
    pulido: ['Piedra pulida', ['piedras'], { piedra: 130 }, 'Hachas: la madera sale el doble de rápido. Permite el taller.', 13, 44],
    conteo: ['Contar', ['cuerdas'], { viajes: 30 }, 'Permite el depósito.', 24, 36],
    pozo: ['Pozo', ['pulido', 'aguaclara'], { sed: 1, agua: 900 }, 'Permite cavar pozos.', 72, 42],
    jefatura: ['Quien guía', ['rastreo'], { viajes: 45 }, 'Quien guía rinde más, y los grupos que repiten se vuelven un oficio.', 62, 50],
    mapas: ['Mapas en cuero', ['rastreo', 'abrigo'], { lugares: 4 }, 'Todos caminan más rápido.', 42, 30],
    domar: ['Domar', ['trampas'], { crias: 1, cazas: 18 }, 'Los mogros viven con ustedes: dan leche y cuero.', 60, 27],
    semillas: ['Sembrar', ['cestas', 'conteo'], { frutos: 700, anos: 4 }, 'Permite la huerta.', 11, 26],
    musica: ['Música', ['fuego'], { nacidos: 10 }, 'Las noches son de todos. Sube el ánimo.', 80, 34],
    ritos: ['Despedir a los muertos', ['musica'], { muertos: 5 }, 'El duelo pesa menos.', 91, 24],
    estrellas: ['Leer las estrellas', ['antorchas', 'conteo'], { anos: 6, noches: 20 }, 'Se sabe cuándo llega el frío: guardan comida antes.', 72, 14],
    trueque: ['Trueque', ['jefatura', 'conteo'], { oficios: 3 }, 'Los oficios cambian cosas entre sí. Acá empiezan las empresas.', 34, 12],
  };
  const VIV = { madera: 'Madera traída', frutos: 'Frutos traídos', piedra: 'Piedra traída', arcilla: 'Arcilla traída', hierbas: 'Hierbas traídas', agua: 'Agua traída', cuero: 'Cueros traídos', cazas: 'Cacerías logradas', heridos: 'Gente que volvió herida', enfermos: 'Enfermedades sufridas', noches: 'Noches fuera de casa', frio: 'Noches de frío sin leña', podrida: 'Carne que se pudrió', viajes: 'Incursiones que volvieron', lugares: 'Lugares extraños visitados', crias: 'Crías de mogro traídas', nacidos: 'Nacimientos', muertos: 'Muertes', anos: 'Años en este lugar', sed: 'Veces que faltó el agua', oficios: 'Oficios formados' };
  const LUGARES = {
    cueva: ['Una cueva profunda', 'Sale aire frío. Adentro algo brilla.'], huesos: ['Un esqueleto gigante', 'Costillas más altas que una choza.'],
    cielo: ['Una piedra caída del cielo', 'Está tibia, y zumba.'], manantial: ['Un manantial', 'El agua sale limpia de la roca.'],
    ruina: ['Piedras en círculo', 'Nadie de tu gente las puso ahí.'], nido: ['Un nido enorme', 'Hay huevos del tamaño de una cabeza.'], viejo: ['El árbol más viejo', 'Bajo sus ramas no entra el viento.'],
  };
  const ESTAC = ['Brotes', 'Calor', 'Hojas', 'Frío'];

  // ---------- azar ----------
  function semilla(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function az(M) { M.s = (M.s + 0x6d2b79f5) | 0; let t = Math.imul(M.s ^ (M.s >>> 15), 1 | M.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const ent = (M, a, b) => a + (b - a) * az(M), uno = (M, l) => l[(az(M) * l.length) | 0];

  // ---------- terreno fijo: sale entero de la semilla ----------
  const cache = {};
  function tierra(sem) {
    if (cache[sem]) return cache[sem];
    const r = semilla(sem), f1 = r() * 9, f2 = r() * 9, ox = r() * 500, oz = r() * 500;
    const h2 = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ sem; n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = suave(x - X), v = suave(y - Y); return mez(mez(h2(X, Y), h2(X + 1, Y), u), mez(h2(X, Y + 1), h2(X + 1, Y + 1), u), v); };
    const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1, y * 2.1) * 0.28 + vn(x * 4.3, y * 4.3) * 0.17;
    const rioX = (z) => Math.sin(z / 17 + f1) * 9 + Math.sin(z / 7.5 + f2) * 2.2;
    const zc = 6, lado = rioX(zc) > 0 ? -1 : 1, base = { x: rioX(zc) + lado * 13, z: zc };
    const cruda = (x, z) => {
      let h = 1.1 + fbm(x / 21 + ox, z / 21 + oz) * 4.2;
      h += suave((-z - 22) / 34) * (4 + 17 * Math.pow(fbm(x / 13 + oz, z / 13 + ox), 1.5));
      h = mez(h, 1.7, suave(1.45 - Math.hypot(x - base.x, z - base.z) / 11));
      h -= suave((Math.hypot(x, z) + 7 * vn(x / 12 + 40, z / 12) - 56) / 13) * (h + 5);
      const d = Math.abs(x - rioX(z));
      return mez(h, Math.min(h, -1.1), suave(1.55 - d / 3.1));
    };
    const alt = new Float32Array(NG * NG);
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) alt[j * NG + i] = cruda(i * PASO - R, j * PASO - R);
    const altura = (x, z) => {
      const u = lim((x + R) / PASO, 0, NG - 1.001), v = lim((z + R) / PASO, 0, NG - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NG + i;
      return a + b < 1 ? alt[k] + (alt[k + 1] - alt[k]) * a + (alt[k + NG] - alt[k]) * b : alt[k + NG + 1] + (alt[k + NG] - alt[k + NG + 1]) * (1 - a) + (alt[k + 1] - alt[k + NG + 1]) * (1 - b);
    };
    const nodos = [], pone = (k, x, z) => { if (altura(x, z) > 0.45 && Math.hypot(x - base.x, z - base.z) > 9.5 && nodos.every((o) => Math.abs(o.x - x) + Math.abs(o.z - z) > 1.3)) nodos.push({ id: nodos.length, k, x, z, g: r() }); };
    for (let i = 0; i < 2600; i++) { const x = (r() * 2 - 1) * 62, z = (r() * 2 - 1) * 62; if (altura(x, z) < 9 && fbm(x / 15 + 77, z / 15) > 0.53) pone('arbol', x, z); }
    const racimos = (k, cuantos, por, rad, ok) => { let n = 0, t = 0; while (n < cuantos && t++ < 900) { const x = (r() * 2 - 1) * 54, z = (r() * 2 - 1) * 54; if (!ok(x, z)) continue; n++; for (let i = 0; i < por; i++) pone(k, x + (r() - 0.5) * rad, z + (r() - 0.5) * rad); } };
    const lej = (x, z) => Math.hypot(x - base.x, z - base.z);
    racimos('arbusto', 3, 8, 8, (x, z) => altura(x, z) > 0.7 && lej(x, z) > 13 && lej(x, z) < 23);
    racimos('arbusto', 15, 7, 8, (x, z) => altura(x, z) > 0.7 && altura(x, z) < 6 && lej(x, z) > 23);
    racimos('roca', 2, 5, 6, (x, z) => altura(x, z) > 1 && lej(x, z) > 15 && lej(x, z) < 26);
    racimos('roca', 13, 6, 7, (x, z) => altura(x, z) > 3 && lej(x, z) > 24);
    racimos('hierba', 13, 5, 6, (x, z) => altura(x, z) > 0.8 && lej(x, z) > 14);
    racimos('barro', 8, 3, 4, (x, z) => altura(x, z) > 0.5 && Math.abs(x - rioX(z)) < 7 && lej(x, z) > 12);
    const lugares = [];
    Object.keys(LUGARES).forEach((k, i) => { for (let t = 0; t < 400; t++) { const a = (i / 7) * 6.283 + r() * 0.9 + f1, d = 27 + r() * 24, x = base.x + Math.cos(a) * d, z = base.z + Math.sin(a) * d; if (altura(x, z) > 0.9 && Math.hypot(x, z) < 54 && Math.abs(x - rioX(z)) > 5) { lugares.push({ id: lugares.length, k, x, z }); break; } } });
    return (cache[sem] = { altura, alt, rioX, base, lado, nodos, lugares });
  }
  const orilla = (W, z, l = W.lado) => { let d = 2.2; const x0 = W.rioX(z); while (d < 9 && W.altura(x0 + l * d, z) < 0.15) d += 0.3; return { x: x0 + l * d, z }; };

  // ---------- gente ----------
  function nacer(M, edad, padres) {
    const R0 = RAZAS[M.raza], st = {}, usados = new Set(M.gente.map((p) => p.n));
    for (const k in ST) { const b = padres ? (padres[0].st[k] + padres[1].st[k]) / 2 : 5 + R0.st[k]; st[k] = lim(b + (az(M) + az(M) - 1) * 3.2, 1, 10); }
    let n = '', i = 0; do { n = uno(M, R0.sil) + uno(M, R0.fin) + (i++ > 12 ? uno(M, ['n', 's', 'l', 'k', 'th']) : ''); } while (usados.has(n) && i < 60);
    const p = { id: M.sig++, n, edad, vida: ent(M, 24, 36), st, ras: [uno(M, Object.keys(RASGOS))], hab: {}, salud: 100, animo: 62, enf: 0, x: M.bx + ent(M, -5, 5), z: M.bz + ent(M, -5, 5), dx: 0, dz: 0, esp: 0, inc: 0, lleva: 0, rot: az(M) * 6, tono: az(M), prot: false, mem: [], pad: padres ? padres.map((q) => q.n) : null };
    if (az(M) < 0.3) { const o = uno(M, Object.keys(RASGOS)); if (o !== p.ras[0]) p.ras.push(o); }
    for (const h in HAB) p.hab[h] = edad > 5 ? az(M) * az(M) * 5 : 0;
    p.dx = p.x; p.dz = p.z; M.gente.push(p);
    return p;
  }
  const adulto = (p) => p.edad >= 2;
  const nivel = (p, h) => Math.min(10, Math.floor(Math.sqrt(p.hab[h] * 2.2)));
  const tiene = (p, r) => p.ras.includes(r);
  function recuerdo(M, p, t, v, dias = 3) { p.mem.unshift({ t, v, a: anio(M), h: M.t + dias * DIA }); if (p.mem.length > 9) p.mem.length = 9; }
  const anio = (M) => Math.floor(M.t / (DIA * 4)) + 1, estacion = (M) => Math.floor(M.t / DIA) % 4, hora = (M) => (M.t / DIA) % 1, noche = (M) => hora(M) > 0.7;
  const G = (M, id) => M.idx.get(id);
  function indexar(M) { Object.defineProperty(M, 'idx', { value: new Map(M.gente.map((p) => [p.id, p])), enumerable: false, configurable: true, writable: true }); return M; }

  function crear(raza, sem) {
    const W = tierra(sem);
    const M = { v: 2, sem, s: sem ^ 0x9e3779, raza, t: DIA * 0.12, sig: 1, bx: W.base.x, bz: W.base.z, gente: [], inc: [], obras: [], man: [], stock: { agua: 45, frutos: 70, carne: 20, madera: 55, piedra: 6, cuero: 4, arcilla: 0, hierbas: 4 },
      nodos: W.nodos.map((n) => NODOS[n.k][1]), visto: new Array(NC * NC).fill(0), lug: W.lugares.map(() => 0), prio: { agua: 2, frutos: 2, carne: 2, madera: 2, piedra: 2, arcilla: 1, hierbas: 1, explorar: 2 },
      sabe: { fuego: 1, piedras: 1 }, cta: {}, pensar: '', lanzas: 0, abrigos: 0, mogros: 0, sucia: 0, sequia: 0, tens: 0, prox: DIA * 1.5, dec: null, not: [], fx: [], calma: true, sigInc: 1, tAuto: 0, tExp: 30, dia: 0 };
    indexar(M);
    for (let i = 0; i < 42; i++) nacer(M, i < 7 ? ent(M, 0, 2) : ent(M, 3, 19));
    indexar(M);
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.5; M.obras.push({ id: M.sig++, k: 'choza', x: M.bx + Math.cos(a) * 6.4, z: M.bz + Math.sin(a) * 6.4, av: 1, ok: true }); }
    const pon = (esp, n, d0, d1) => { for (let t = 0; t < 300; t++) { const a = az(M) * 6.283, d = ent(M, d0, d1), x = M.bx + Math.cos(a) * d, z = M.bz + Math.sin(a) * d; if (W.altura(x, z) > 0.8 && W.altura(x, z) < 8 && Math.hypot(x, z) < 54) { M.man.push({ id: M.sig++, esp, x, z, dx: x, dz: z, n, m: 0, esp0: 0 }); return; } } };
    pon('salton', 8, 17, 22); pon('mogro', 6, 24, 30); for (let i = 0; i < 4; i++) pon('salton', 8, 26, 52); for (let i = 0; i < 3; i++) pon('mogro', 7, 32, 52); pon('filo', 4, 38, 52); pon('filo', 3, 40, 54);
    ver(M, M.bx, M.bz, 19);
    return M;
  }
  function ver(M, x, z, r) {
    const a = Math.max(0, Math.floor((x - r + R) / CEL)), b = Math.min(NC - 1, Math.floor((x + r + R) / CEL)), c = Math.max(0, Math.floor((z - r + R) / CEL)), d = Math.min(NC - 1, Math.floor((z + r + R) / CEL));
    let nuevo = 0;
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (!M.visto[j * NC + i] && Math.hypot((i + 0.5) * CEL - R - x, (j + 0.5) * CEL - R - z) < r) { M.visto[j * NC + i] = 1; nuevo++; }
    if (nuevo) M.nuevoVisto = (M.nuevoVisto || 0) + nuevo;
    return nuevo;
  }
  const seVe = (M, x, z) => !!M.visto[lim(Math.floor((z + R) / CEL), 0, NC - 1) * NC + lim(Math.floor((x + R) / CEL), 0, NC - 1)];
  function nota(M, k, x, ref) { M.not.unshift({ id: M.sig++, k, x, a: anio(M), e: estacion(M), ref }); if (M.not.length > 60) M.not.length = 60; }
  const suma = (M, k, n = 1) => { M.cta[k] = (M.cta[k] || 0) + n; };

  // ---------- cuentas ----------
  const chozas = (M) => M.obras.filter((o) => o.ok && o.k === 'choza').length;
  const obra = (M, k) => M.obras.filter((o) => o.ok && o.k === k).length;
  const techo = (M) => chozas(M) * 8 + 4;
  const tope = (M, r) => (r === 'agua' ? (M.sabe.vasijas ? 260 : 65) + M.gente.length * 0.4 : 170) * (1 + 0.9 * obra(M, 'deposito'));
  const bocas = (M) => M.gente.reduce((s, p) => s + (adulto(p) ? 1 : 0.5), 0);
  const comida = (M) => M.stock.carne + M.stock.frutos;
  const dias = (M, r) => (r === 'agua' ? M.stock.agua : comida(M)) / Math.max(1, bocas(M));
  const animo = (M) => M.gente.reduce((s, p) => s + p.animo, 0) / Math.max(1, M.gente.length);
  const carga = (M, p) => 4 + p.st.f * 0.28 + (M.sabe.cestas ? 2.5 : 0);
  const paso1 = (M, p) => 2.5 * (tiene(p, 'pies') ? 1.2 : 1) * (M.sabe.mapas ? 1.18 : 1) * (0.75 + 0.25 * p.salud / 100);
  const pureza = (M, z) => { const W = tierra(M.sem); return z < W.base.z - 5 ? 0.03 : lim(M.gente.length / 230 * (z > W.base.z - 2 ? 1 : 0.5) * (M.sequia > M.t ? 1.6 : 1), 0, 0.9); };
  const libres = (M) => M.gente.filter((p) => adulto(p) && !p.inc && !p.prot && p.salud > 42 && p.enf <= 0 && p.animo > 14);
  const apto = (p, tipo) => { const t = TIPOS[tipo]; return p.st[t.st] * 0.7 + nivel(p, t.hab) * 1.5 + (tipo === 'cazar' && tiene(p, 'coraje') ? 2 : 0) + (tiene(p, 'manos') && t.nodo ? 1.2 : 0) + (tiene(p, 'pies') ? 0.8 : 0) - (100 - p.salud) / 18; };
  const mando = (p) => p.st.c * 0.5 + p.st.n * 0.5 + (tiene(p, 'oido') ? 3 : 0) + nivel(p, 'explorar') * 0.4;
  function mejores(M, tipo, n) { return libres(M).sort((a, b) => apto(b, tipo) - apto(a, tipo)).slice(0, n).map((p) => p.id); }
  const guiaDe = (M, ids) => ids.map((i) => G(M, i)).filter(Boolean).sort((a, b) => mando(b) - mando(a))[0];

  function fuerzaCaza(M, ms, g, inc) {
    const lz = inc.lanzas === false || !M.sabe.lanza ? 0 : Math.min(ms.length, M.lanzas + (inc.lz || 0)) / ms.length;
    const s = ms.reduce((x, p) => x + p.st.f * 0.5 + p.st.n * 0.25 + nivel(p, 'caza') * 1.1 + (tiene(p, 'coraje') ? 1.5 : 0), 0);
    return s * (0.62 + 0.75 * lz) * (M.sabe.arco ? 1.35 : 1) * (0.85 + (g ? mando(g) : 4) * 0.03) * [0.85, 1, 1.15][inc.act];
  }
  function chanceCaza(M, ms, g, inc, F) {
    const P = fuerzaCaza(M, ms, g, inc), lz = M.sabe.lanza && inc.lanzas !== false;
    const mata = lim(P / (P + F.dif * 1.5), 0.04, 0.93);
    const prud = ms.filter((p) => tiene(p, 'prudencia')).length / ms.length;
    const hiere = lim(F.pel * [0.45, 1, 1.7][inc.act] * (lz ? 0.6 : 1) * (M.sabe.arco ? 0.65 : 1) * (1 - 0.5 * prud) * (1.25 - 0.45 * mata) / (0.75 + ms.length / 24), 0.003, 0.8);
    return { mata, hiere, rondas: [3, 5, 7][inc.act] };
  }
  // Lo que se espera de una incursión antes de mandarla.
  function estimar(M, o) {
    const ms = o.ids.map((i) => G(M, i)).filter(Boolean), W = tierra(M.sem); if (!ms.length) return null;
    const g = G(M, o.guia) || guiaDe(M, o.ids), t = TIPOS[o.tipo], man = o.man && M.man.find((m) => m.id === o.man), D = Math.hypot((man || o).x - M.bx, (man || o).z - M.bz);
    const v = Math.min(...ms.map((p) => paso1(M, p))), cap = ms.reduce((s, p) => s + carga(M, p), 0), ida = D / v;
    const lejosNoche = D > 25 && !M.sabe.antorchas ? 0.05 : 0;
    let r = { dur: ida * 2 + 6, exito: 0.97, riesgo: lejosNoche + D * 0.0005, trae: '' };
    if (o.tipo === 'cazar' && man) {
      const F = FAUNA[man.esp], c = chanceCaza(M, ms, g, o, F), n = Math.min(c.rondas * c.mata, man.n, Math.ceil(cap / F.carne));
      r.exito = 1 - Math.pow(1 - c.mata, c.rondas); r.riesgo += 1 - Math.pow(1 - c.hiere, Math.min(c.rondas, Math.ceil(cap / F.carne) / c.mata)); r.dur += c.rondas * 2.2;
      r.trae = `${Math.round(Math.min(cap, n * F.carne))} de carne`; r.bot = Math.min(cap, n * F.carne);
    } else if (o.tipo === 'agua') { r.bot = cap; r.dur += cap / ms.length / t.ritmo; const s = pureza(M, o.z); r.trae = `${Math.round(cap)} de agua ${s > 0.12 ? 'sucia' : 'limpia'}`; r.sucia = s; }
    else if (t.nodo) { const hay = W.nodos.filter((n) => n.k === t.nodo && Math.hypot(n.x - o.x, n.z - o.z) < 13).reduce((s, n) => s + M.nodos[n.id], 0); r.bot = Math.min(cap, hay); r.exito = hay > cap * 0.5 ? 0.97 : hay > 3 ? 0.6 : 0; r.dur += cap / ms.length / (t.ritmo * 1.1); r.trae = hay < 3 ? 'Ahí no queda nada' : `${Math.round(r.bot)} de ${REC[t.rec].toLowerCase()}`; }
    else if (o.tipo === 'explorar') { r.riesgo += D * 0.0022 * (1.4 - mando(g) / 14); r.exito = 0.95; r.trae = 'Tierra nueva'; }
    else { r.trae = 'Una obra terminada'; r.dur = 24; }
    r.riesgo = lim(r.riesgo, 0, 0.95); return r;
  }

  // ---------- órdenes ----------
  function salir(M, o) {
    const ids = o.ids.filter((i) => { const p = G(M, i); return p && !p.inc && adulto(p); });
    if (!ids.length) return null;
    const g = ids.includes(o.guia) ? G(M, o.guia) : guiaDe(M, ids);
    const lz = o.tipo === 'cazar' || o.tipo === 'explorar' ? (o.lanzas === false ? 0 : Math.min(ids.length, M.lanzas)) : 0; M.lanzas -= lz;
    const i = { id: M.sigInc++, tipo: o.tipo, x: o.x, z: o.z, man: o.man || 0, lug: o.lug ?? -1, obra: o.obra || 0, ms: ids, n0: ids.length, guia: g.id, act: o.act ?? 1, lanzas: o.lanzas, lz, rep: !!o.rep, auto: !!o.auto, fase: 'junta', t: 0, ron: 0, bot: {}, sucia: 0, vez: 0, her: 0, ev: 0, vel: 1, of: false, nom: '' };
    ids.forEach((d, k) => { const p = G(M, d), a = k * 2.4, r = 0.55 * Math.sqrt(k); p.inc = i.id; p.lleva = 0; p.k = k; p.dx = M.bx + Math.cos(a) * r + 3; p.dz = M.bz + Math.sin(a) * r + 3; });
    M.inc.push(i); return i;
  }
  function volver(M, i) { if (i.fase !== 'vuelta') { i.fase = 'vuelta'; i.t = 0; i.rep = false; } }
  function reforzar(M, i, n) { const l = mejores(M, i.tipo, n); l.forEach((d) => { const p = G(M, d); p.inc = i.id; p.k = i.ms.length; p.lleva = 0; i.ms.push(d); }); return l.length; }
  function construir(M, k, x, z) {
    const O = OBRAS[k], W = tierra(M.sem);
    if (O.pide && !M.sabe[O.pide]) return 'Todavía no saben hacerlo.';
    for (const r in O.cuesta) if (M.stock[r] < O.cuesta[r]) return `Falta ${REC[r].toLowerCase()}.`;
    if (W.altura(x, z) < 0.6) return 'Ahí hay agua.';
    if (Math.hypot(x - M.bx, z - M.bz) > 24) return 'Está muy lejos del fuego.';
    if (Math.hypot(x - M.bx, z - M.bz) < 3 || M.obras.some((o) => Math.hypot(o.x - x, o.z - z) < 2.8)) return 'Ahí ya hay algo.';
    for (const r in O.cuesta) M.stock[r] -= O.cuesta[r];
    M.obras.push({ id: M.sig++, k, x, z, av: 0, ok: false }); return '';
  }
  const elegibles = (M) => Object.keys(IDEAS).filter((k) => !M.sabe[k] && IDEAS[k][1].every((r) => M.sabe[r]));
  const avance = (M, k) => { const v = Object.entries(IDEAS[k][2]); return v.length ? v.reduce((s, [q, n]) => s + Math.min(1, (M.cta[q] || 0) / n), 0) / v.length : 1; };
  function aprender(M, k, quien) {
    if (M.sabe[k]) return; M.sabe[k] = 1; if (M.pensar === k) M.pensar = '';
    M.fx.push({ k: 'idea', id: k }); nota(M, 'idea', `${quien ? quien + ' tuvo una idea' : 'Idea nueva'}: ${IDEAS[k][0].toLowerCase()}. ${IDEAS[k][3]}`);
    M.gente.forEach((p) => (p.animo = Math.min(100, p.animo + 4)));
  }

  // ---------- decisiones ----------
  // Cada opción: [texto, chance 0..1 (o null), si sale bien, si sale mal]. Los efectos devuelven la frase del resultado.
  const daño = (M, p, d, por) => { p.salud -= d; suma(M, 'heridos'); M.fx.push({ k: 'golpe', x: p.x, z: p.z }); recuerdo(M, p, `Heridas: ${por}`, -8, 4); if (p.salud <= 0) morir(M, p, por); };
  const dar = (M, r, n) => { M.stock[r] = lim(M.stock[r] + n, 0, tope(M, r)); };
  const alma = (M, v, t) => M.gente.forEach((p) => { p.animo = lim(p.animo + v, 0, 100); if (t) recuerdo(M, p, t, v, 2); });
  const sab = (p, k) => lim(0.28 + p.st[k] * 0.065, 0.1, 0.95);
  const EV = {
    huellas: { ic: 'cazar', t: 'Huellas frescas', x: (M, c) => `${c.g.n} encuentra huellas hondas, de algo grande. Se desvían del camino.`, o: (M, c) => [
      ['Seguirlas', sab(c.g, 'n'), () => { c.i.bot.carne = (c.i.bot.carne || 0) + 22; c.i.bot.cuero = (c.i.bot.cuero || 0) + 2; return 'Era un mogro viejo y solo. Vuelven con carne de más.'; }, () => { c.i.vel = 0.7; return 'Dieron vueltas por nada. El grupo está agotado.'; }],
      ['No desviarse', null, () => `${c.g.n} borra las huellas y sigue.`]] },
    atajo: { ic: 'explorar', t: 'Un paso entre las rocas', x: (M, c) => `${c.g.n} cree que por ahí se llega en la mitad del tiempo. Es angosto y resbala.`, o: (M, c) => [
      ['Tomar el paso', sab(c.g, 'n'), () => { c.i.vel = 1.7; return 'Era un buen atajo. Ganan mucho tiempo.'; }, () => { daño(M, uno(M, c.ms), 38, 'una caída entre las rocas'); return 'Alguien resbaló. Siguen, pero con dolor.'; }],
      ['Ir por lo conocido', null, () => 'Rodean la roca sin apuro.']] },
    cria: { ic: 'cazar', t: 'Una cría de mogro sola', x: () => 'Tiembla entre los pastos. No hay ningún adulto a la vista.', o: (M) => [
      ['Llevarla a casa', null, () => { suma(M, 'crias'); alma(M, 5, 'Las crías juegan con un mogro chiquito'); return 'La cría los sigue. En casa todos quieren tocarla.'; }],
      ['Es comida', null, () => { dar(M, 'carne', 12); return 'Doce raciones más.'; }], ['Dejarla', null, () => 'La miran un rato y siguen.']] },
    tobillo: { ic: 'gente', t: 'Alguien no puede seguir', x: (M, c) => `${c.p.n} se torció el pie lejos de casa.`, o: (M, c) => [
      ['Cargarlo entre todos', null, () => { c.i.vel = 0.72; c.p.salud -= 12; recuerdo(M, c.p, 'El grupo me cargó hasta casa', 14, 8); return `Van más lento, pero ${c.p.n} no lo va a olvidar.`; }],
      ['Que vuelva por su cuenta', sab(c.p, 'n'), () => { sacar(M, c.p); return `${c.p.n} vuelve despacio, apoyándose en un palo.`; }, () => { daño(M, c.p, 55, 'una noche a solas en el monte'); if (c.p.salud > 0) sacar(M, c.p); return `La pasó muy mal sin ayuda.`; }]] },
    acecho: { ic: 'cazar', t: 'Ojos entre los árboles', x: () => 'Tres filos los siguen en silencio desde hace rato.', o: (M, c) => [
      ['Gritar y golpear piedras', sab(c.g, 'c'), () => 'El ruido los espanta.', () => { daño(M, uno(M, c.ms), 48, 'un filo'); return 'No se asustaron. Hubo mordidas.'; }],
      ['Pelear', lim(0.2 + c.ms.length * 0.05 + (c.i.lz ? 0.25 : 0), 0, 0.93), () => { c.i.bot.carne = (c.i.bot.carne || 0) + 9; c.i.bot.cuero = (c.i.bot.cuero || 0) + 2; return 'Cayó uno. Los otros huyeron.'; }, () => { daño(M, uno(M, c.ms), 60, 'un filo'); if (c.ms.length > 2) daño(M, uno(M, c.ms), 35, 'un filo'); return 'La pelea salió cara.'; }],
      ['Volver a casa', null, () => { volver(M, c.i); return 'Se retiran sin darles la espalda.'; }]] },
    forasteros: { ic: 'gente', t: 'Gente que no conocen', x: (M, c) => `${c.n} caminantes llegan al fuego. Perdieron a los suyos y piden quedarse.`, o: (M, c) => [
      ['Que se queden', null, () => { for (let k = 0; k < c.n; k++) { const p = nacer(M, ent(M, 3, 14)); p.x = p.dx = M.bx - 12; p.salud = 60; recuerdo(M, p, 'Me recibieron junto al fuego', 15, 10); M.idx.set(p.id, p); } return `Ahora son ${M.gente.length}.`; }],
      ['Darles comida para el camino', null, () => { M.stock.frutos = Math.max(0, M.stock.frutos - 15); alma(M, 3, 'Ayudamos a unos caminantes'); return 'Se van agradecidos.'; }],
      ['Que sigan de largo', null, () => { alma(M, -4, 'Echamos a gente con hambre'); return 'Se pierden en la noche. Nadie habla del tema.'; }]] },
    pelea: { ic: 'gente', t: 'Una pelea junto al fuego', x: (M, c) => `${c.p.n} y ${c.q.n} se gritan por el reparto de la comida.`, o: (M, c) => { const m = M.gente.reduce((a, b) => (b.st.c > a.st.c ? b : a)); return [
      [`Que ${m.n} los calme`, sab(m, 'c'), () => { recuerdo(M, c.p, `${m.n} me hizo entrar en razón`, 8); recuerdo(M, c.q, `${m.n} me hizo entrar en razón`, 8); return 'Terminan riéndose los tres.'; }, () => { c.p.animo -= 25; c.q.animo -= 25; return 'Fue peor. Ya ni se miran.'; }],
      ['Repartir todo por igual', null, () => { M.stock.frutos = Math.max(0, M.stock.frutos - 12); alma(M, 2); return 'Se come un poco más, y se termina la discusión.'; }],
      ['Que se arreglen', 0.4, () => 'Al rato se les pasa.', () => { daño(M, c.q, 25, `una pelea con ${c.p.n}`); return `${c.q.n} terminó con un golpe.`; }]]; } },
    merodeo: { ic: 'cazar', t: 'Filos cerca del campamento', x: () => 'Huelen la carne guardada. Las crías duermen a pocos pasos.', o: (M) => { const v = libres(M).length; return [
      ['Un fuego enorme (15 de madera)', M.stock.madera >= 15 ? 0.95 : 0.3, () => { M.stock.madera = Math.max(0, M.stock.madera - 15); return 'Las llamas los mantienen lejos hasta el amanecer.'; }, () => { M.stock.madera = Math.max(0, M.stock.madera - 15); M.stock.carne *= 0.4; return 'No alcanzó. Se llevaron la carne.'; }],
      ['Hacer guardia', lim(0.25 + v * 0.018 + (M.lanzas > 4 ? 0.25 : 0), 0, 0.93), () => { dar(M, 'carne', 9); dar(M, 'cuero', 2); return 'Un filo se acercó de más. Ya es cuero.'; }, () => { const l = libres(M); if (l.length) daño(M, uno(M, l), 55, 'un filo en la noche'); return 'Alguien pagó la guardia con sangre.'; }],
      ['Dejarles la carne', null, () => { M.stock.carne *= 0.25; return 'Comen y se van.'; }]]; } },
    sueno: { ic: 'idea', t: 'Una pregunta', x: (M, c) => `${c.p.n} no duerme. Dice que tiene algo en la cabeza y no sabe explicarlo.`, o: (M, c) => [
      ['Escuchar toda la noche', sab(c.p, 'i'), () => { const e = elegibles(M).sort((a, b) => avance(M, b) - avance(M, a))[0]; if (e) { aprender(M, e, c.p.n); return 'Y de pronto, todos lo entienden.'; } return 'Es una historia hermosa.'; }, () => 'Al amanecer se le fue la idea.'],
      ['Mandar a dormir', null, () => { c.p.salud = Math.min(100, c.p.salud + 10); return 'Mañana hay trabajo.'; }]] },
    cueva: { ic: 'explorar', t: 'La cueva', x: () => 'Sale aire frío. Adentro algo brilla.', o: (M, c) => [
      ['Entrar', M.sabe.antorchas ? 0.9 : sab(c.g, 'n') * 0.8, () => { dar(M, 'piedra', 40); suma(M, 'piedra', 40); return 'Las paredes son de piedra buena para tallar. Traen 40.'; }, () => { daño(M, uno(M, c.ms), 45, 'un derrumbe en la cueva'); return 'A oscuras, algo se vino abajo.'; }],
      ['Dormir en la entrada', null, () => { alma(M, 2, 'Conocemos una cueva'); return 'Un buen refugio para recordar.'; }]] },
    huesos: { ic: 'explorar', t: 'El esqueleto gigante', x: () => 'Costillas más altas que una choza. ¿Qué lo mató?', o: (M) => [
      ['Traer los huesos', null, () => { M.lanzas += 6; suma(M, 'cazas', 2); return 'Con los huesos hacen seis lanzas temibles.'; }],
      ['Dejarlo en paz', null, () => { alma(M, 7, 'Respetamos al gigante'); return 'Se quedan un rato en silencio. Vuelven distintos.'; }]] },
    cielo: { ic: 'idea', t: 'La piedra del cielo', x: () => 'Está tibia, y zumba bajito cuando la tocan.', o: (M, c) => [
      ['Estudiarla', sab(c.g, 'i'), () => { const e = elegibles(M)[0]; if (e) aprender(M, e, c.g.n); return 'Mirarla les abrió la cabeza.'; }, () => { c.ms.forEach((p) => (p.enf = 1.5)); suma(M, 'enfermos', c.ms.length); return 'Todos volvieron con fiebre.'; }],
      ['Taparla con tierra', null, () => 'Hay cosas que es mejor no despertar.']] },
    manantial: { ic: 'agua', t: 'El manantial', x: () => 'El agua sale limpia de la roca, sin que nadie la ensucie.', o: (M) => [['Beber y llenar todo', null, () => { dar(M, 'agua', 60); alma(M, 4, 'Probamos el agua del manantial'); suma(M, 'enfermos', 2); return 'Nadie se enfermó. ¿Por qué el río de casa sí enferma?'; }]] },
    ruina: { ic: 'idea', t: 'Las piedras en círculo', x: () => 'Alguien estuvo antes. Hay marcas talladas que se repiten.', o: (M, c) => [
      ['Copiar las marcas', sab(c.g, 'i'), () => { suma(M, 'viajes', 15); suma(M, 'anos', 2); return 'No saben qué dicen, pero ahora cuentan mejor los días.'; }, () => 'Las marcas no les dicen nada.'],
      ['Usar las piedras', null, () => { dar(M, 'piedra', 30); return 'Treinta de piedra. El viento suena raro al irse.'; }]] },
    nido: { ic: 'frutos', t: 'El nido', x: () => 'Los huevos son del tamaño de una cabeza. Lo que los puso debe ser grande.', o: (M, c) => [
      ['Llevarse los huevos', sab(c.g, 'n'), () => { dar(M, 'carne', 45); return 'Comida para todos, y nadie los vio.'; }, () => { daño(M, uno(M, c.ms), 70, 'lo que cuidaba el nido'); return 'La madre estaba cerca.'; }],
      ['Mirar de lejos', null, () => { suma(M, 'anos', 1); alma(M, 3); return 'Una sombra enorme aterriza. Nadie olvidará ese día.'; }]] },
    viejo: { ic: 'madera', t: 'El árbol más viejo', x: () => 'Veinte personas tomadas de la mano no lo rodean.', o: (M) => [
      ['Hacer una promesa bajo sus ramas', null, () => { alma(M, 10, 'La promesa del árbol viejo'); return 'Todo el pueblo habla de ese lugar.'; }],
      ['Talarlo', null, () => { dar(M, 'madera', 110); alma(M, -6, 'Cayó el árbol más viejo'); return 'Ciento diez de madera, y un silencio largo.'; }]] },
  };
  function contexto(M, d) { const i = d.inc && M.inc.find((q) => q.id === d.inc), ms = i ? i.ms.map((x) => G(M, x)).filter(Boolean) : []; return { ...d.c, i, ms, g: i ? G(M, i.guia) || ms[0] : null, p: G(M, d.c.p) || ms[0], q: G(M, d.c.q) }; }
  function preguntar(M, ev, inc, c = {}) { if (M.dec) return false; M.dec = { ev, inc: inc ? inc.id : 0, c, rest: 40 }; return true; }
  function decision(M) {
    const d = M.dec; if (!d) return null; const c = contexto(M, d), E = EV[d.ev];
    if ((d.inc && (!c.i || !c.ms.length)) || (d.c.p && !G(M, d.c.p)) || (d.c.q && !c.q)) { M.dec = null; return null; }
    return { ic: E.ic, t: E.t, x: E.x(M, c), op: E.o(M, c).map((o) => ({ t: o[0], ch: o[1] })), rest: d.rest, inc: c.i, g: c.g };
  }
  function decidir(M, n) {
    const d = M.dec; if (!d || !decision(M)) return ''; const c = contexto(M, d), o = EV[d.ev].o(M, c)[n]; M.dec = null;
    const bien = o[1] === null || az(M) < o[1], tx = (bien ? o[2] : o[3])(); nota(M, bien ? 'bien' : 'mal', tx, c.i ? c.i.id : 0); return { bien, tx, t: EV[d.ev].t };
  }

  function sacar(M, p) { const i = M.inc.find((q) => q.id === p.inc); if (i) { i.ms = i.ms.filter((x) => x !== p.id); if (i.guia === p.id) { const g = guiaDe(M, i.ms); if (g) i.guia = g.id; } } p.inc = 0; p.lleva = 0; p.dx = M.bx + ent(M, -4, 4); p.dz = M.bz + ent(M, -4, 4); }
  function morir(M, p, por) {
    if (!M.idx.has(p.id)) return; const i = M.inc.find((q) => q.id === p.inc); sacar(M, p); M.idx.delete(p.id); M.gente = M.gente.filter((q) => q !== p); suma(M, 'muertos'); M.tens += 1;
    if (i && !i.ms.length) { M.lanzas += i.lz; M.inc = M.inc.filter((q) => q !== i); }
    nota(M, 'mal', `Muere ${p.n}: ${por}.`); M.fx.push({ k: 'muerte', x: p.x, z: p.z });
    const d = M.sabe.ritos ? 0.4 : 1;
    M.gente.forEach((q) => { const f = (q.pad && q.pad.includes(p.n)) || (p.pad && p.pad.includes(q.n)); q.animo -= (f ? 26 : 1.6) * d; if (f) recuerdo(M, q, `Perdió a ${p.n}`, -20 * d, 8); });
  }

  // ---------- incursiones ----------
  function mover(M, W, p, dt, f = 1) {
    const dx = p.dx - p.x, dz = p.dz - p.z, d = Math.hypot(dx, dz); if (d < 0.12) { p.and = 0; return true; }
    const v = paso1(M, p) * f * (W.altura(p.x, p.z) < 0 ? 0.55 : 1) * dt, k = Math.min(1, v / d); p.x += dx * k; p.z += dz * k; p.rot = Math.atan2(dx, dz); p.and = 1; return k >= 1;
  }
  function centro(M, i) { const g = G(M, i.guia) || G(M, i.ms[0]); return g || { x: i.x, z: i.z }; }
  function practica(p, h, n) { p.hab[h] = Math.min(50, p.hab[h] + n * (0.6 + p.st.i * 0.06)); }

  function pasoInc(M, W, i, dt) {
    const T0 = TIPOS[i.tipo], ms = i.ms.map((x) => G(M, x)).filter(Boolean); i.t += dt;
    if (!ms.length) { M.lanzas += i.lz; M.inc = M.inc.filter((q) => q !== i); return; }
    let g = G(M, i.guia); if (!g) { g = guiaDe(M, i.ms); i.guia = g.id; }
    const man = i.man ? M.man.find((m) => m.id === i.man) : null, vg = i.vel * (1 + (M.sabe.jefatura ? 0.004 : 0.0015) * mando(g) * 4) * (noche(M) && !M.sabe.antorchas ? 0.85 : 1);
    if (i.fase === 'junta') { if (i.espera > 0) { i.espera -= dt; if (i.espera <= 0 && M.stock[T0.rec] > tope(M, T0.rec) * 0.85) i.espera = 6; if (i.espera <= 0 && i.tipo === 'cazar' && !M.man.some((q) => q.id === i.man)) { const o = manadaCerca(M, M.bx, M.bz, 48); if (o) { i.man = o.id; i.x = o.x; i.z = o.z; } else i.espera = 10; } } let ya = 0; ms.forEach((p) => { if (mover(M, W, p, dt, 1.25)) ya++; }); if (!(i.espera > 0) && (ya === ms.length || i.t > 9)) { i.fase = 'ida'; i.t = 0; i.lejos = Math.hypot(i.x - M.bx, i.z - M.bz); } return; }
    const lej = Math.hypot(g.x - M.bx, g.z - M.bz);
    if (lej > 14) ver(M, g.x, g.z, i.tipo === 'explorar' ? 11.5 : 7.5);
    // Lo que puede pasar en el camino.
    if ((i.fase === 'ida' || i.fase === 'vuelta') && !i.ev && lej > 13 && !M.calma) {
      if (M.t > (M.finEv || 0) && az(M) < dt * (i.auto ? 0.012 : 0.05)) {
        const op = ['atajo']; if (i.tipo === 'cazar') op.push('huellas', 'huellas'); if (i.fase === 'ida' && !M.cta.crias) op.push('cria'); if (i.fase === 'vuelta' && ms.length > 3) op.push('tobillo'); if (noche(M) || lej > 30) op.push('acecho', 'acecho');
        const ev = uno(M, op.filter((q) => q !== 'atajo' || i.fase === 'ida')) || 'acecho';
        if (preguntar(M, ev, i, ev === 'tobillo' ? { p: uno(M, ms.filter((p) => p !== g)).id } : {})) { i.ev = 1; M.finEv = M.t + DIA * 0.7; }
      }
      if (noche(M) && !i.noc) { i.noc = 1; suma(M, 'noches'); }
    }
    if (i.fase === 'ida') {
      const ox = man ? man.x : i.x, oz = man ? man.z : i.z;
      if (i.tipo === 'cazar' && (!man || man.n < 1)) { const o = manadaCerca(M, g.x, g.z, 30, i.esp); if (o && !i.busco) { i.man = o.id; i.busco = 1; } else volver2(i); return; }
      let ya = 0;
      ms.forEach((p) => { const a = p.k * 2.399, r = (i.tipo === 'cazar' ? 2.4 + 0.34 * Math.sqrt(p.k) : 0.62 * Math.sqrt(p.k)); let q = { x: ox + Math.cos(a) * r, z: oz + Math.sin(a) * r }; if (i.tipo === 'agua') q = orilla(W, i.z + ((p.k % 2 ? 1 : -1) * Math.ceil(p.k / 2)) * 0.62, i.lado || W.lado); p.dx = q.x; p.dz = q.z; if (mover(M, W, p, dt, vg)) ya++; });
      if (dist(g, { x: ox, z: oz }) < (i.tipo === 'cazar' ? 3.6 : 1.1) || ya >= ms.length * 0.7) { i.fase = 'tarea'; i.t = 0; i.tr = 1.2; if (man) man.quieto = 6; if (i.tipo === 'explorar') ver(M, g.x, g.z, 14); }
      return;
    }
    if (i.fase === 'tarea') {
      if (i.tipo === 'cazar') {
        if (!man || man.n < 1) return volver2(i);
        const F = FAUNA[man.esp]; man.quieto = 2; ms.forEach((p) => { const a = p.k * 2.399 + i.t * 0.25, r = 2.3 + 0.34 * Math.sqrt(p.k) - (Math.sin(i.t * 3 + p.k) > 0.7 ? 1.1 : 0); p.dx = man.x + Math.cos(a) * r; p.dz = man.z + Math.sin(a) * r; mover(M, W, p, dt, 1.3); p.rot = Math.atan2(man.x - p.x, man.z - p.z); });
        i.tr -= dt; if (i.tr > 0) return; i.tr = 2.2; i.ron++;
        const c = chanceCaza(M, ms, g, i, F); ms.forEach((p) => practica(p, 'caza', 0.14));
        if (az(M) < c.hiere) { const p = uno(M, ms), d = ent(M, 18, 58) * (man.esp === 'salton' ? 0.4 : 1); i.her++; daño(M, p, d, `la caza de un ${F.uno}`); if (!M.inc.includes(i)) return; }
        if (az(M) < c.mata) { man.n--; i.bot.carne = (i.bot.carne || 0) + F.carne; i.bot.cuero = (i.bot.cuero || 0) + F.cuero; M.fx.push({ k: 'presa', x: man.x, z: man.z }); if (man.n < 1) M.man = M.man.filter((m) => m !== man); }
        const cap = ms.reduce((s, p) => s + carga(M, p), 0);
        if (i.ron >= c.rondas || (i.bot.carne || 0) >= cap || i.her >= [1, 3, 9][i.act]) { i.bot.carne = Math.min(i.bot.carne || 0, cap); if (i.bot.carne) suma(M, 'cazas'); ms.forEach((p) => (p.lleva = i.bot.carne ? 1 : 0)); if (man) huir(M, W, man, g); return volver2(i); }
        if (az(M) < 0.16) { huir(M, W, man, g); i.fase = 'ida'; }
        return;
      }
      if (i.tipo === 'explorar') { if (i.t < 2.5) return; ms.forEach((p) => practica(p, 'explorar', 1.4)); if (i.lug >= 0 && !M.lug[i.lug]) { if (M.dec) return; M.lug[i.lug] = 1; suma(M, 'lugares'); preguntar(M, W.lugares[i.lug].k, i); } return volver2(i); }
      if (i.tipo === 'construir') {
        const o = M.obras.find((q) => q.id === i.obra); if (!o || o.ok) return volver2(i);
        ms.forEach((p) => { const a = p.k * 1.7, r = 1.7; p.dx = o.x + Math.cos(a) * r; p.dz = o.z + Math.sin(a) * r; mover(M, W, p, dt); p.rot = Math.atan2(o.x - p.x, o.z - p.z); o.av += dt * (0.5 + 0.06 * p.st.f + 0.09 * nivel(p, 'construir')) * (tiene(p, 'manos') ? 1.3 : 1) / OBRAS[o.k].trab / 1.4; practica(p, 'construir', dt * 0.09); });
        if (o.av >= 1) { o.av = 1; o.ok = true; nota(M, 'bien', `${OBRAS[o.k].n}: terminado.`); M.fx.push({ k: 'obra', x: o.x, z: o.z }); volver2(i); } return;
      }
      let falta = 0; const bonus = (i.of ? 1.18 : 1) * (0.9 + mando(g) * (M.sabe.jefatura ? 0.035 : 0.015));
      ms.forEach((p) => {
        const cap = carga(M, p); if (p.lleva >= cap || p.sin) return; falta++;
        let n = null;
        if (T0.nodo) {
          if (p.nodo === undefined || p.nodo < 0 || M.nodos[p.nodo] < 0.5) { let b = 1e9; p.nodo = -1; for (const q of W.nodos) if (q.k === T0.nodo && M.nodos[q.id] >= 0.5) { const d0 = Math.hypot(q.x - i.x, q.z - i.z); if (d0 > 13) continue; const d = Math.hypot(q.x - p.x, q.z - p.z) + ((p.k * 7 + q.id) % 5) * 0.7; if (d < b) { b = d; p.nodo = q.id; } } if (p.nodo < 0) { p.sin = 1; return; } }
          n = W.nodos[p.nodo]; const a = p.k * 2.4; p.dx = n.x + Math.cos(a) * 0.8; p.dz = n.z + Math.sin(a) * 0.8; if (!mover(M, W, p, dt)) return; p.rot = Math.atan2(n.x - p.x, n.z - p.z);
        } else if (!mover(M, W, p, dt)) return;
        p.trab = 1;
        let q = dt * T0.ritmo * bonus * (0.7 + 0.13 * nivel(p, T0.hab) + p.st[T0.st] * 0.03) * (tiene(p, 'manos') ? 1.3 : 1) * (0.7 + p.animo / 200) * (i.tipo === 'madera' && M.sabe.pulido ? 2 : 1);
        q = Math.min(q, cap - p.lleva); if (n) { q = Math.min(q, M.nodos[n.id]); M.nodos[n.id] -= q; } p.lleva += q; practica(p, T0.hab, q * 0.055);
      });
      if (i.tipo === 'agua') i.sucia = pureza(M, i.z);
      if (!falta || i.t > 45) volver2(i);
      return;
    }
    // vuelta
    let ya = 0; ms.forEach((p) => { p.trab = 0; p.nodo = -1; p.sin = 0; const a = p.k * 2.4, r = 0.5 * Math.sqrt(p.k) + 1.6; p.dx = M.bx + Math.cos(a) * r; p.dz = M.bz + Math.sin(a) * r; if (mover(M, W, p, dt, vg * (p.salud < 40 ? 0.8 : 1)) || dist(p, { x: M.bx, z: M.bz }) < 4.5) ya++; });
    if (ya >= ms.length) entregar(M, W, i, ms, g);
  }
  function volver2(i) { i.fase = 'vuelta'; i.t = 0; }
  function huir(M, W, m, de) { for (let k = 0; k < 8; k++) { const a = Math.atan2(m.z - de.z, m.x - de.x) + ent(M, -0.9, 0.9), d = ent(M, 8, 15), x = m.x + Math.cos(a) * d, z = m.z + Math.sin(a) * d; if (W.altura(x, z) > 0.6 && Math.hypot(x, z) < 55) { m.dx = x; m.dz = z; m.corre = 5; m.quieto = 0; return; } } }
  function manadaCerca(M, x, z, r, esp) { return M.man.filter((m) => m.n > 0 && (esp ? m.esp === esp : m.esp !== 'filo') && (M.sabe.rastreo || seVe(M, m.x, m.z)) && Math.hypot(m.x - x, m.z - z) < r).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; }
  function entregar(M, W, i, ms, g) {
    const T0 = TIPOS[i.tipo], tr = {}; i.vez++;
    if (T0.rec && i.tipo !== 'cazar') { tr[T0.rec] = ms.reduce((s, p) => s + p.lleva, 0); if (i.tipo === 'agua') M.sucia = (M.sucia * M.stock.agua + i.sucia * tr.agua) / Math.max(1, M.stock.agua + tr.agua); }
    for (const r in i.bot) tr[r] = (tr[r] || 0) + i.bot[r];
    const l = []; for (const r in tr) if (tr[r] >= 1) { dar(M, r, tr[r]); suma(M, r, tr[r]); l.push([r, Math.round(tr[r])]); }
    if (l.length || !T0.rec) suma(M, 'viajes');
    if (l.length) M.fx.push({ k: 'trae', l, x: M.bx, z: M.bz });
    if (!i.auto && !i.rep) nota(M, l.length || i.tipo === 'explorar' || i.tipo === 'construir' ? 'bien' : 'mal', `Vuelve el grupo de ${g.n}${l.length ? ': ' + l.map(([r, n]) => `${n} de ${REC[r].toLowerCase()}`).join(' y ') : i.tipo === 'explorar' ? ' con noticias de tierra nueva' : i.tipo === 'construir' ? '' : ' con las manos vacías'}${i.her ? `. Con heridas: ${i.her}` : ''}.`);
    if (i.tipo === 'cazar' && l.length && i.her === 0) ms.forEach((p) => az(M) < 0.3 && recuerdo(M, p, `Buena cacería con ${g.n}`, 7));
    if (i.vez >= 4 && i.rep && M.sabe.jefatura && !i.of) { i.of = true; suma(M, 'oficios'); const Q = { cazar: 'Cazadores', agua: 'Aguateros', frutos: 'Recolectores', madera: 'Leñadores', piedra: 'Canteros', arcilla: 'Barreros', hierbas: 'Yerbateros' }[i.tipo] || 'Grupo'; i.nom = `${Q} de ${g.n}`; nota(M, 'idea', `Nace un oficio: ${i.nom}. Juntos rinden más.`, i.id); }
    ms.forEach((p) => { p.lleva = 0; p.nodo = -1; });
    if (i.rep) {
      const quedan = ms.filter((p) => p.salud > 45 && p.enf <= 0 && p.animo > 14), llena = T0.rec && M.stock[T0.rec] >= tope(M, T0.rec) * 0.97;
      ms.forEach((p) => { if (!quedan.includes(p)) sacar(M, p); });
      if (quedan.length && i.ms.length < i.n0) reforzar(M, i, i.n0 - i.ms.length);
      if (quedan.length) {
        i.fase = 'junta'; i.t = 0; i.espera = llena ? 6 : 0;
        i.bot = {}; i.ron = 0; i.her = 0; i.ev = 0; i.vel = 1; i.busco = 0; i.noc = 0;
        if (i.tipo === 'cazar') { const o = manadaCerca(M, M.bx, M.bz, 48); if (o) { i.man = o.id; i.x = o.x; i.z = o.z; } else i.espera = 10; }
        if (T0.nodo && !W.nodos.some((n) => n.k === T0.nodo && M.nodos[n.id] > 2 && Math.hypot(n.x - i.x, n.z - i.z) < 13)) { const o = lugarDe(M, W, T0.nodo); if (o) { i.x = o.x; i.z = o.z; } else i.rep = false; }
        return;
      }
    }
    M.lanzas += i.lz; ms.forEach((p) => { p.inc = 0; p.esp = 0; }); M.inc = M.inc.filter((q) => q !== i);
  }
  function lugarDe(M, W, nodo) { let b = null, bd = 1e9; for (const n of W.nodos) if (n.k === nodo && M.nodos[n.id] > NODOS[nodo][1] * 0.5 && seVe(M, n.x, n.z)) { const d = Math.hypot(n.x - M.bx, n.z - M.bz) + ((n.id * 13 + Math.floor(M.t / 20)) % 9); if (d < bd) { bd = d; b = n; } } return b; }

  // ---------- lo que la gente decide sola ----------
  function sola(M, W) {
    if (M.calma) return; const ad = M.gente.filter(adulto).length, l = libres(M), fuera = ad - M.gente.filter((p) => adulto(p) && !p.inc).length; if (l.length < 3 || fuera > ad * 0.68) return;
    const manda = (tipo, o, n) => { const k = lim(Math.ceil(n), 2, Math.max(2, Math.floor(l.length * 0.55))), ids = l.slice().sort(() => az(M) - 0.5).slice(0, k).map((p) => p.id); return salir(M, { tipo, ...o, ids, act: 1, auto: true }); };
    const ob = M.obras.find((o) => !o.ok && !M.inc.some((i) => i.obra === o.id)); if (ob) return manda('construir', { x: ob.x, z: ob.z, obra: ob.id }, 5);
    if (M.gente.length > techo(M) - 2 && M.stock.madera > 50) { for (let k = 0; k < 30; k++) { const a = az(M) * 6.283, r = 6.4 + Math.floor(M.obras.length / 9) * 2.6 + az(M) * 2.5; if (!construir(M, 'choza', M.bx + Math.cos(a) * r, M.bz + Math.sin(a) * r)) return; } }
    const vien = {}; M.inc.forEach((i) => { const r = TIPOS[i.tipo].rec; if (r) vien[r] = (vien[r] || 0) + i.ms.length * 5; });
    const b = bocas(M), fr = estacion(M) === 3, guarda = M.sabe.estrellas && estacion(M) === 2 ? 6 : 3.2;
    const quiere = { agua: Math.min(tope(M, 'agua') * 0.95, b * 2), frutos: b * guarda * (fr ? 0.3 : 0.6), carne: b * guarda * (fr ? 0.7 : 0.4), madera: 45 + b * 0.8, piedra: 26 + b * 0.3, arcilla: M.sabe.vasijas ? 15 : 48, hierbas: 14 };
    let mej = null, um = 0.16; for (const r in quiere) { const u = (1 - (M.stock[r] + (vien[r] || 0)) / quiere[r]) * [0, 0.55, 1, 1.9][M.prio[r]] * ({ agua: 1.7, frutos: 1.25, carne: 1.1, madera: 1, arcilla: 0.85 }[r] || 0.6); if (u > um) { um = u; mej = r; } }
    if (mej) {
      const n = (quiere[mej] - M.stock[mej] - (vien[mej] || 0)) / 5.5;
      if (mej === 'agua') { const z = M.sabe.aguaclara ? W.base.z - ent(M, 7, 10) : W.base.z + ent(M, -1, 5); return manda('agua', orilla(W, z), Math.min(n, 13)); }
      if (mej === 'carne') { const m = manadaCerca(M, M.bx, M.bz, 46); if (m) return manda('cazar', { x: m.x, z: m.z, man: m.id }, m.esp === 'mogro' ? 9 : 6); mej = fr ? 'madera' : 'frutos'; }
      const nd = { frutos: 'arbusto', madera: 'arbol', piedra: 'roca', arcilla: 'barro', hierbas: 'hierba' }[mej], o = lugarDe(M, W, nd); if (o) return manda(mej, { x: o.x, z: o.z }, Math.min(n, 11)); M.tExp = 0;
    }
    if (M.tExp <= 0 && l.length > 8 && M.prio.explorar && !noche(M)) { M.tExp = DIA * [9, 3, 1.5, 0.6][M.prio.explorar]; const o = sinVer(M, W); if (o) return manda('explorar', o, 3); }
  }
  function sinVer(M, W) { let b = null, bd = 1e9; for (const [k, q] of W.lugares.entries()) if (!M.lug[k] && seVe(M, q.x, q.z)) return { x: q.x, z: q.z, lug: k }; for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) if (!M.visto[j * NC + i]) { const x = (i + 0.5) * CEL - R, z = (j + 0.5) * CEL - R; if (W.altura(x, z) < 0.6 || Math.hypot(x, z) > 56) continue; const d = Math.hypot(x - M.bx, z - M.bz) + az(M) * 9; if (d < bd) { bd = d; b = { x, z }; } } return b; }

  // Empuja y afloja: después de una racha mala, viene algo bueno.
  function director(M, W) {
    if (M.calma || M.dec || M.t < M.prox) return; M.prox = M.t + DIA * ent(M, 0.9, 1.9); M.tens *= 0.55;
    const l = libres(M), mal = M.tens > 1.2 || animo(M) < 35 || dias(M) < 0.8, op = [];
    if (M.gente.length < 260 && l.length) op.push('forasteros'); if (l.length) op.push('sueno'); if (mal || az(M) < 0.45) op.push('MANADA');
    if (!mal) { if (l.length > 3) op.push('pelea'); if (M.t > DIA * 3) op.push('merodeo', 'merodeo'); if (M.t > DIA * 6 && M.sequia < M.t) op.push('SEQUIA'); if (M.t > DIA * 5) op.push('TORMENTA'); }
    let e = uno(M, op.filter((q) => q !== M.ultEv)); M.ultEv = e; if (!e) return;
    if (e === 'MANADA') { const a = az(M) * 6.283, x = M.bx + Math.cos(a) * 20, z = M.bz + Math.sin(a) * 20; if (W.altura(x, z) > 0.8) { M.man.push({ id: M.sig++, esp: 'mogro', x, z, dx: x, dz: z, n: 7, m: 0 }); nota(M, 'bien', 'Una manada de mogros pasa cerca del campamento.', -M.man[M.man.length - 1].id); } }
    else if (e === 'SEQUIA') { M.sequia = M.t + DIA * 3; nota(M, 'mal', 'No llueve. El río baja sucio y los frutos no crecen.'); }
    else if (e === 'TORMENTA') { M.stock.madera *= 0.75; M.tormenta = M.t + 16; nota(M, 'mal', 'Tormenta. Se mojó parte de la leña.'); }
    else if (e === 'pelea') { const p = l.find((q) => tiene(q, 'genio')) || uno(M, l), q = uno(M, l.filter((o) => o !== p)); if (q) preguntar(M, e, null, { p: p.id, q: q.id }); }
    else if (e === 'forasteros') preguntar(M, e, null, { n: 3 + ((az(M) * 4) | 0) });
    else preguntar(M, e, null, e === 'sueno' ? { p: l.reduce((a, b) => (b.st.i > a.st.i ? b : a)).id } : {});
  }

  function nuevoDia(M, W) {
    const e = estacion(M); if (e === 0) { suma(M, 'anos'); }
    const pod = M.stock.carne * (obra(M, 'secadero') ? 0.04 : 0.22); M.stock.carne -= pod; suma(M, 'podrida', pod); M.stock.frutos *= 0.93;
    M.man.forEach((m) => { if (m.n < FAUNA[m.esp].max && az(M) < 0.45) m.n++; });
    for (const esp of ['salton', 'salton', 'mogro']) if (M.man.filter((m) => m.esp === esp).length < (esp === 'salton' ? 5 : 4) && az(M) < 0.6) { const a = az(M) * 6.283, x = Math.cos(a) * 44, z = Math.sin(a) * 44; if (W.altura(x, z) > 0.8) M.man.push({ id: M.sig++, esp, x, z, dx: x, dz: z, n: 5, m: 0 }); }
    if (M.sabe.domar) { M.mogros = Math.min(14, M.mogros + 2); dar(M, 'frutos', M.mogros * 1.2); dar(M, 'cuero', M.mogros * 0.3); }
    if (M.sabe.trampas) { dar(M, 'carne', 10); dar(M, 'cuero', 1); }
    // Ideas: solo aparecen si la tribu vivió lo necesario.
    const ad = M.gente.filter(adulto); if (ad.length) for (const k of elegibles(M)) if (avance(M, k) >= 1 && !M.calma) { const p = ad.slice().sort((a, b) => b.st.i + (tiene(b, 'curiosidad') ? 3 : 0) - a.st.i - (tiene(a, 'curiosidad') ? 3 : 0))[(az(M) * Math.min(6, ad.length)) | 0]; if (az(M) < (M.pensar === k ? 0.95 : 0.3) * (0.6 + p.st.i * 0.06)) { aprender(M, k, p.n); recuerdo(M, p, `Tuvo la idea: ${IDEAS[k][0].toLowerCase()}`, 18, 12); break; } }
    if (!M.calma) { const pa = ad.filter((p) => p.edad < 20 && p.animo > 28), hay = dias(M) > 0.6 && M.gente.length < Math.min(300, techo(M) + 6); let n = hay ? pa.length * 0.075 * (0.4 + animo(M) / 90) : 0; n = Math.floor(n) + (az(M) < n % 1 ? 1 : 0); while (n-- > 0 && pa.length > 1) { const a = uno(M, pa), b = uno(M, pa.filter((q) => q !== a)), c = nacer(M, 0, [a, b]); M.idx.set(c.id, c); suma(M, 'nacidos'); recuerdo(M, a, `Nació ${c.n}`, 14, 6); recuerdo(M, b, `Nació ${c.n}`, 14, 6); nota(M, 'bien', `Nace ${c.n}, cría de ${a.n} y ${b.n}.`); } }
    M.gente.slice().forEach((p) => { p.edad += 0.25; if (p.edad > p.vida) morir(M, p, 'ya había vivido mucho'); });
  }

  function paso(M, dt) {
    const W = tierra(M.sem); if (!M.idx) indexar(M); M.t += dt; M.tExp -= dt;
    const d = Math.floor(M.t / DIA); if (d !== M.dia) { M.dia = d; nuevoDia(M, W); }
    const b = bocas(M), s = M.stock, q = dt / DIA, fr = estacion(M) === 3;
    let hambre = false, sed = false, frio = false;
    if (!M.calma) {
      if (s.agua <= 0) { sed = true; if (!M.sedia) { M.sedia = 1; suma(M, 'sed'); nota(M, 'mal', 'No queda agua.'); } } else if (s.agua > b * 0.3) M.sedia = 0;
      s.agua = Math.max(0, s.agua - b * q + obra(M, 'pozo') * 60 * q); if (obra(M, 'pozo')) M.sucia *= 1 - q * 0.6; s.agua = Math.min(s.agua, tope(M, 'agua'));
      const c = comida(M); if (c <= 0) { hambre = true; if (!M.hambreado) { M.hambreado = 1; nota(M, 'mal', 'No queda comida.'); } } else { if (c > b * 0.3) M.hambreado = 0; const k = Math.min(1, (b * q) / c); s.carne *= 1 - k; s.frutos *= 1 - k; if (c < 0.05) s.carne = s.frutos = 0; }
      s.madera = Math.max(0, s.madera - (fr ? 26 : 9) * (0.6 + M.gente.length / 110) * q); frio = s.madera <= 0 && (fr || noche(M)); if (frio && !M.friado) { M.friado = 1; suma(M, 'frio'); nota(M, 'mal', 'Se apagó el fuego.'); } if (s.madera > 10) M.friado = 0;
      if (!fr) dar(M, 'frutos', obra(M, 'huerta') * 34 * q);
      const v = obra(M, 'taller') ? 2 : 1, ad = M.gente.length * 0.55; M.tHace = (M.tHace || 0) + dt * v; if (M.tHace > 5) { M.tHace = 0; const enUso = M.inc.reduce((x, i) => x + i.lz, 0); if (M.sabe.lanza && M.lanzas + enUso < ad * 0.7 && s.piedra >= 1 && s.madera > 14) { M.lanzas++; s.piedra--; s.madera--; } if (M.sabe.abrigo && M.abrigos < M.gente.length && s.cuero >= 1.5) { M.abrigos++; s.cuero -= 1.5; } }
    }
    // El bosque y los frutos vuelven a crecer.
    const cr = (M.gk = ((M.gk || 0) + 1) % 40); for (let i = cr; i < W.nodos.length; i += 40) { const n = W.nodos[i], mx = NODOS[n.k][1], v = { arbusto: fr ? 0 : M.sequia > M.t ? 0.12 : 0.42, arbol: 0.05, hierba: 0.22, barro: 0.1, roca: 0.02 }[n.k]; if (M.nodos[n.id] < mx) M.nodos[n.id] = Math.min(mx, M.nodos[n.id] + mx * v * q * 40); }
    M.man.forEach((m) => {
      const F = FAUNA[m.esp], n = m.corre > 0; if (m.quieto > 0) { m.quieto -= dt; return; } if (n) m.corre -= dt;
      const dx = m.dx - m.x, dz = m.dz - m.z, D = Math.hypot(dx, dz); if (D < 0.3) { m.m -= dt; if (m.m <= 0) { m.m = ent(M, 4, 13); const a = az(M) * 6.283, x = m.x + Math.cos(a) * 7, z = m.z + Math.sin(a) * 7; if (W.altura(x, z) > 0.6 && W.altura(x, z) < 9 && Math.hypot(x, z) < 54 && Math.hypot(x - M.bx, z - M.bz) > 14) { m.dx = x; m.dz = z; } } } else { const k = Math.min(1, F.vel * (n ? 3.4 : 0.55) * dt / D); m.x += dx * k; m.z += dz * k; m.rot = Math.atan2(dx, dz); }
    });
    const ani = 60 + (M.sabe.musica ? 8 : 0) + (M.gente.length > techo(M) ? -12 : 0) + (hambre ? -35 : dias(M) > 2 ? 4 : 0) + (sed ? -40 : 0) + (frio ? -20 : 0) + (s.carne > 5 && s.frutos > 5 ? 5 : 0) + Math.min(8, M.gente.filter((p) => tiene(p, 'risa')).length * 0.7);
    const cob = M.abrigos / Math.max(1, M.gente.length), enferma = M.sucia * (M.sabe.hervir ? 0.12 : 1) * 0.55 + (frio ? 0.35 * (1 - cob) : 0) + (fr ? 0.05 * (1 - cob) : 0);
    for (const p of M.gente.slice()) {
      const mm = p.mem.reduce((x, m) => x + (m.h > M.t ? m.v * 0.6 : 0), 0); p.animo += (lim(ani + mm - (p.enf > 0 ? 12 : 0), 0, 100) - p.animo) * dt * 0.02;
      let ds = 0.16 * (p.enf > 0 ? 0 : 1) * (M.sabe.remedios && s.hierbas > 0 ? 3 : 1); if (hambre) ds -= 0.55; if (sed) ds -= 1.1; if (frio) ds -= 0.3 * (1 - cob);
      if (p.enf > 0) { p.enf -= q * (M.sabe.remedios && s.hierbas > 1 ? 2.2 : 1); ds -= p.edad < 2 || p.edad > 22 ? 0.75 : 0.42; } else if (!M.calma && az(M) < enferma * q) { p.enf = ent(M, 1, 2.2); suma(M, 'enfermos'); if (!M.avisoEnf || M.t - M.avisoEnf > DIA * 2) { M.avisoEnf = M.t; nota(M, 'mal', M.sucia > 0.12 ? `${p.n} se enfermó. El agua viene sucia.` : `${p.n} se enfermó.`); } }
      if (p.salud < 100 && M.sabe.remedios) s.hierbas = Math.max(0, s.hierbas - dt * 0.002);
      p.salud = Math.min(100, p.salud + ds * dt);
      if (p.salud <= 0) { morir(M, p, sed ? 'la sed' : hambre ? 'el hambre' : p.enf > 0 ? 'una enfermedad' : frio ? 'el frío' : 'las heridas'); continue; }
      if (!p.inc) { p.trab = 0; p.esp -= dt; if (mover(M, W, p, dt, p.edad < 2 ? 0.85 : 0.5) && p.esp <= 0) { p.esp = ent(M, 1.5, noche(M) ? 16 : 7); const a = az(M) * 6.283, r = noche(M) ? ent(M, 1.7, 4.4) : ent(M, 2, 9.5), x = M.bx + Math.cos(a) * r, z = M.bz + Math.sin(a) * r; if (W.altura(x, z) > 0.4) { p.dx = x; p.dz = z; } } }
    }
    for (const i of M.inc.slice()) if (M.inc.includes(i) && !(M.dec && M.dec.inc === i.id)) pasoInc(M, W, i, dt);
    M.tAuto -= dt; if (M.tAuto <= 0) { M.tAuto = 2.2; sola(M, W); }
    if (M.dec) { M.dec.rest -= dt; const D = decision(M); if (D && M.dec.rest <= 0) { const g = D.g; let k = 0; if (!g || g.st.n < 5.5) k = D.op.length - 1; else k = D.op.map((o, n) => [o.ch ?? 0.7, n]).sort((a, b) => b[0] - a[0])[0][1]; M.fx.push({ k: 'solo', r: decidir(M, k), q: g ? g.n : 'El grupo' }); } }
    director(M, W);
  }

  const API = { DIA, R, NC, CEL, PASO, NG, RAZAS, ST, HAB, RASGOS, REC, NODOS, TIPOS, FAUNA, OBRAS, IDEAS, VIV, LUGARES, ESTAC, tierra, crear, paso, indexar, salir, volver, reforzar, construir, estimar, mejores, guiaDe, apto, mando, nivel, adulto, libres, decision, decidir, elegibles, avance, dias, comida, bocas, animo, techo, tope, pureza, orilla, seVe, anio, estacion, hora, noche, centro, manadaCerca, lugarDe, G, lim };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.Tribu = API;
})(typeof self !== 'undefined' ? self : this);
