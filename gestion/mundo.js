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
  const REC = { agua: 'Agua', frutos: 'Frutos', carne: 'Carne', pescado: 'Pescado', lena: 'Leña', piedra: 'Piedra', arcilla: 'Arcilla', arena: 'Arena', cuero: 'Cuero', hierbas: 'Hierbas', grano: 'Grano', odres: 'Odres', filtros: 'Filtros', cisternas: 'Cisternas', canal: 'Tramos de canal', seco: 'Comida seca', carbon: 'Carbón', filos: 'Herramientas', vasijas: 'Vasijas', ropa: 'Abrigos', remedio: 'Remedios', mena: 'Mineral de cobre', cobre: 'Cobre', estano: 'Mineral de estaño', bronce: 'Bronce', mhierro: 'Mineral de hierro', hierro: 'Hierro' };
  const GRUPOS = [['Agua y fuego', ['agua', 'odres', 'filtros', 'cisternas', 'canal', 'lena', 'carbon']], ['Comida', ['frutos', 'carne', 'pescado', 'grano', 'seco']], ['Piedra y barro', ['piedra', 'filos', 'arcilla', 'vasijas', 'arena']], ['Pieles y plantas', ['cuero', 'ropa', 'hierbas', 'remedio']], ['Metales', ['mena', 'cobre', 'estano', 'bronce', 'mhierro', 'hierro']]];
  const COMIDA = ['frutos', 'carne', 'pescado', 'grano', 'seco'];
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
    arena: { n: 'Sacar arena', rec: 'arena', lug: 'arenal', rol: 'carga', rinde: 4, pel: 0.15, pide: 'vasija' },
    hierbas: { n: 'Juntar hierbas', rec: 'hierbas', lug: 'prado', rol: 'cura', rinde: 1.5, pel: 0.25 },
    mena: { n: 'Sacar mineral de cobre', rec: 'mena', lug: 'veta', rol: 'lanza', rinde: 2.2, pel: 0.5, pide: 'cobre' },
    estano: { n: 'Sacar mineral de estaño', rec: 'estano', lug: 'vetae', rol: 'lanza', rinde: 1.2, pel: 0.5, pide: 'bronce' },
    mhierro: { n: 'Sacar mineral de hierro', rec: 'mhierro', lug: 'vetah', rol: 'lanza', rinde: 3, pel: 0.5, pide: 'hierro' },
    explorar: { n: 'Explorar', rol: 'rast', pel: 0.9 },
    caravana: { n: 'Llevar provisiones', rol: 'carga', pel: 0.3 },
    defensa: { n: 'Defender el pueblo', rol: 'lanza', pel: 1 },
    asalto: { n: 'Atacar a un clan', rol: 'lanza', pel: 1 },
  };
  const LUG = { rio: ['Río', 30000, 2600], frutal: ['Frutales', 5200, 150], campo: ['Campo sembrado', 9000, 1150], laguna: ['Laguna', 4200, 120], bosque: ['Bosque', 9000, 130], cantera: ['Cantera', 16000, 8], barrial: ['Barrial', 9000, 30], arenal: ['Arenal', 9000, 60], prado: ['Prado de hierbas', 700, 20], veta: ['Veta verde', 9000, 4], vetae: ['Veta gris', 5000, 3], vetah: ['Veta roja', 14000, 6], manantial: ['Manantial', 800, 230], pozoa: ['Pozo', 1300, 420] };
  const TRAE = { vasija: 'arenal', siembra: 'campo', cobre: 'veta', bronce: 'vetae', hierro: 'vetah', excava: 'pozoa' }, CERCA = { siembra: 0.15, excava: 0.06 };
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
    secado: ['Secar la carne', 'Fuego', [], { podrido: 400 }, 'Lo que sobra se vuelve comida seca, que dura meses.'],
    aguaclara: ['Elegir el agua', 'Agua', [], { enfermos: 25 }, 'Sacan agua río arriba. Baja la fiebre.'],
    remedio: ['Hierbas que curan', 'Cuerpo', [], { hierbas: 60, heridos: 15 }, 'Salen más remedios de las mismas hierbas, y los grupos llevan vendas.'],
    arco: ['Arco', 'Caza', ['cuerda'], { cazas: 20, heridos: 25 }, 'Los tiradores pegan el doble.'],
    red: ['Redes', 'Oficios', ['cuerda'], { pescado: 1500 }, 'Se pesca la mitad más.'],
    trineo: ['Trineos', 'Oficios', ['cuerda'], { viajes: 250, piedra: 400 }, 'Cada persona carga un tercio más de lo pesado.'],
    vasija: ['Vasijas', 'Fuego', ['cesta'], { arcilla: 350 }, 'La arcilla se vuelve vasijas: se guarda más y el agua rinde. Empiezan a buscar arena para la mezcla.'],
    lavarse: ['Lavarse con agua limpia', 'Agua', ['aguaclara'], { enfermos: 80 }, 'Notan que se enferma menos quien se lava lejos del río. Aparece un uso nuevo del agua.'],
    hervir: ['Hervir el agua', 'Agua', ['vasija', 'aguaclara'], { enfermos: 120 }, 'Casi nadie se enferma por el agua.'],
    jefatura: ['Consejo de líderes', 'Saber', ['conteo'], { dilemas: 10, viajes: 200 }, 'Los líderes aprenden entre ellos y forman mejor.'],
    semilla: ['Guardar semillas', 'Campo', ['cesta'], { frutos: 12000, anios: 1 }, 'Los frutales se recuperan el doble de rápido.'],
    siembra: ['Sembrar', 'Campo', ['semilla', 'conteo'], { frutos: 30000, anios: 2 }, 'Cada pueblo abre su campo y cosecha grano.'],
    letrina: ['Letrinas', 'Agua', ['aguaclara', 'jefatura'], { enfermos: 300, nacidos: 500 }, 'El río de cada pueblo se ensucia la mitad.'],
    pulido: ['Piedra pulida', 'Oficios', ['trineo', 'vasija'], { piedra: 2500 }, 'Las herramientas rinden el doble que las de piedra partida.'],
    domar: ['Domar saltones', 'Campo', ['siembra', 'rastreo'], { cazas: 90 }, 'Los cargan: todos los viajes son más rápidos.'],
    riego: ['Canales', 'Campo', ['siembra', 'pulido'], { grano: 15000 }, 'Los campos dan el doble.'],
    casa: ['Casas de barro', 'Oficios', ['vasija', 'pulido'], { arcilla: 3500, frio: 1 }, 'Viven más juntos sin pelearse y gastan menos leña.'],
    filtro: ['Colar el agua', 'Agua', ['aguaclara', 'vasija', 'carbon'], { enfermos: 60 }, 'Arman filtros con una vasija, arena y carbón. Se enferma menos de la mitad.'],
    excava: ['Pozos de agua', 'Agua', ['pulido'], { piedra: 1200, agua: 30000 }, 'Agua a un paso de casa, bastante limpia, que no falta en la sequía.'],
    cisterna: ['Cisternas', 'Agua', ['vasija', 'pulido'], { agua: 60000 }, 'Juntan la lluvia y guardan agua para una sequía entera.'],
    ahumado: ['Ahumar', 'Fuego', ['secado'], { seco: 400 }, 'La comida seca rinde más y los abrigos duran el doble.'],
    carbon: ['Carbón de leña', 'Fuego', ['antorcha'], { lena: 9000 }, 'Un recurso nuevo: quema mucho más fuerte que la leña.'],
    aguja: ['Aguja de hueso', 'Cuerpo', ['cuerda'], { cuero: 250 }, 'Cosen abrigos en vez de atarse cueros.'],
    horno: ['Horno cerrado', 'Fuego', ['vasija', 'carbon'], { vasijas: 300 }, 'El doble de vasijas con la mitad de la leña.'],
    molienda: ['Moler', 'Campo', ['siembra'], { grano: 3000 }, 'El mismo grano da de comer a un tercio más de gente.'],
    pozo: ['Pozos de guarda', 'Campo', ['siembra'], { grano: 1500, podrido: 2000 }, 'El grano casi no se pierde.'],
    aislar: ['Casa de enfermos', 'Cuerpo', ['remedio'], { enfermos: 200 }, 'Los que tienen fiebre no contagian al resto.'],
    cobre: ['Cobre', 'Metales', ['horno', 'pulido'], { carbon: 200, piedra: 3500 }, 'Una piedra verde se derrite. Aparece el primer metal.'],
    bronce: ['Bronce', 'Metales', ['cobre'], { cobre: 150 }, 'Cobre con un poco de estaño: herramientas más duras.'],
    hierro: ['Hierro', 'Metales', ['bronce'], { bronce: 200, carbon: 2500 }, 'Está en casi todas las tierras y corta mejor que nada.'],
  };
  const VIV = { cazas: 'Cacerías', frutos: 'Frutos traídos', lena: 'Leña traída', cuero: 'Cueros', viajes: 'Viajes terminados', explorados: 'Lugares nuevos', filos: 'Peleas con filos', podrido: 'Comida podrida', enfermos: 'Gente enferma', hierbas: 'Hierbas traídas', heridos: 'Gente herida', pescado: 'Pescado traído', piedra: 'Piedra traída', arcilla: 'Arcilla traída', dilemas: 'Asuntos resueltos', anios: 'Años vividos', nacidos: 'Nacimientos', grano: 'Grano cosechado', agua: 'Agua traída', seco: 'Comida secada', vasijas: 'Vasijas hechas', carbon: 'Carbón hecho', cobre: 'Cobre fundido', bronce: 'Bronce fundido', frio: 'Inviernos con frío' };

  // ---------- azar con semilla ----------
  const rnd = (M) => { M.r = (M.r + 0x6d2b79f5) | 0; let t = Math.imul(M.r ^ (M.r >>> 15), 1 | M.r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ent = (M, a, b) => a + Math.floor(rnd(M) * (b - a + 1)), de = (M, l) => l[Math.floor(rnd(M) * l.length)];
  const pois = (r, m) => { if (m > 30) return Math.max(0, Math.round(m + (r() + r() + r() - 1.5) * 2 * Math.sqrt(m))); const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; };

  // ---------- habitantes en columnas ----------
  const COL = { id: Uint32Array, pu: Uint8Array, nac: Float32Array, sal: Uint8Array, fie: Uint8Array, inc: Uint32Array, x0: Uint8Array, x1: Uint8Array, x2: Uint8Array, x3: Uint8Array, x4: Uint8Array, man: Uint8Array, muj: Uint8Array, of: Uint8Array };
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
  // Cada pueblo vive en una tierra distinta. m: cuánto hay de cada lugar (0 es nada), caza: cuántas manadas pasan.
  const TERR = {
    ribera: { n: 'Ribera', x: 'Lagunas y barro de sobra. Piedra no hay.', m: { manantial: 0.5, frutal: 1, laguna: 2, bosque: 0.8, cantera: 0, barrial: 1.8, arenal: 1.8, prado: 0.8, campo: 1.3, veta: 0, vetae: 0, vetah: 1 }, caza: 0.8 },
    sierra: { n: 'Sierra', x: 'Piedra, manadas y manantiales. Poca fruta y ninguna laguna.', m: { manantial: 1.8, frutal: 0.75, laguna: 0, bosque: 1, cantera: 2, barrial: 0.5, arenal: 0.5, prado: 1, campo: 0.6, veta: 2, vetae: 0.8, vetah: 1 }, caza: 1.7 },
    monte: { n: 'Monte', x: 'Leña, fruta y hierbas. Barro no hay.', m: { manantial: 1.2, frutal: 1.5, laguna: 0.6, bosque: 2, cantera: 0.5, barrial: 0, arenal: 0.5, prado: 1.6, campo: 0.7, veta: 0.6, vetae: 1, vetah: 1 }, caza: 1 },
    llano: { n: 'Llano', x: 'Manadas y tierra buena para sembrar. Poca leña.', m: { manantial: 0.3, frutal: 1.2, laguna: 0.7, bosque: 0.6, cantera: 0.5, barrial: 1.2, arenal: 1.2, prado: 1.2, campo: 1.7, veta: 0.4, vetae: 0, vetah: 0.6 }, caza: 1.5 },
  };
  const hay = (p, k) => (p.ter && TERR[p.ter].m[k] !== undefined ? TERR[p.ter].m[k] : 1), cazaDe = (p) => (p.ter ? TERR[p.ter].caza : 1);
  const rica = (p, q) => (q === 'agua' || q === 'explorar' ? 1 : q === 'carne' ? cazaDe(p) : hay(p, TIPO[tipoDe(q)].lug));
  // El agua se guarda en cuatro niveles: limpia, algo turbia, turbia y mala. p.q tiene cuánto hay de cada uno y p.mala es el promedio pesado.
  const NIVEL = ['Limpia', 'Algo turbia', 'Turbia', 'Mala'], enNiveles = (n, m) => { m = lim(m || 0, 0, 1); const s = 1 - m; return [n * s * s * s, 3 * n * s * s * m, 3 * n * s * m * m, n * m * m * m]; };
  const pesa = (p) => { p.mala = p.q[1] / 3 + (p.q[2] * 2) / 3 + p.q[3]; }, cuadra = (p) => { const t = p.q[0] + p.q[1] + p.q[2] + p.q[3], a = p.st.agua; if (a <= 0) p.q = [0, 0, 0, 0]; else if (t <= 0) p.q = enNiveles(a, p.sucia); else if (Math.abs(t - a) > 1e-6) p.q = p.q.map((z) => (z * a) / t); pesa(p); };
  // Cada día que pasa guardada, una parte de cada nivel baja al siguiente. f: 1 en cueros, la mitad con vasijas, menos en cisterna.
  const RANCIO = 0.055, baja = (q, f) => { let r = 0; for (let i = 2; i >= 0; i--) { const v = q[i] * RANCIO * f; q[i] -= v; q[i + 1] += v; r += v / 3; } return r; };
  const envejece = (f, m = 0.03, D = 30) => { const q = enNiveles(1, m), o = [m]; for (let d = 0; d < D; d++) { baja(q, f); o.push(q[1] / 3 + (q[2] * 2) / 3 + q[3]); } return o; };
  const agu0 = (p) => { p.mala ??= (p.st.agua || 0) * (p.sucia || 0.05); p.q ??= enNiveles(p.st.agua || 0, p.st.agua > 0 ? p.mala / p.st.agua : 0); p.ranA ??= 0; p.malaEA ??= 0; p.peorA ??= 0; p.peorE ??= 0; p.malaE ??= 0; p.limA ??= 0; p.turb ??= p.sucia; p.us ||= {}; p.usA ||= {}; p.vi ||= {}; p.viA ||= {}; p.ti ||= {}; p.tiA ||= {}; p.ha ||= []; };
  function pueblo(M, x, y, n) {
    const h = mezcla(M.sem, 900 + M.pueblos.length * 13), r = RAZAS[M.raza]; let nom = r.sil[h % 10] + r.sil[(h >>> 5) % 10].toLowerCase() + r.fin[(h >>> 9) % 10]; if (M.pueblos.some((p) => p.n === nom)) nom += ' ' + TOPO[(h >>> 13) % 8];
    const p = { i: M.pueblos.length, n: nom, x, y, pob: 0, st: {}, lider: 0, animo: 62, sucia: 0.05, lug: [], hp: [], man: [], ult: 0, ham: 0, sed: 0, nace: M.t, ent: {}, sal: {}, entA: {}, salA: {} };
    for (const k in REC) p.st[k] = p.ent[k] = p.sal[k] = p.entA[k] = p.salA[k] = 0; agu0(p); { const c = Object.keys(TERR).map((k, z) => [k, M.pueblos.filter((q) => q.ter === k).length + (mezcla(M.sem, 70 + z + M.pueblos.length) % 100) / 101]); c.sort((a, b) => a[1] - b[1]); p.ter = c[0][0]; } M.pueblos.push(p);
    for (const k of ['rio', 'frutal', 'frutal', 'laguna', 'bosque', 'bosque', 'cantera', 'barrial', 'prado']) { const m = hay(p, k), u = rnd(M); if (m) sitio(M, p, k, k === 'rio' ? 0.05 + u * 0.27 : 0.15 + (u * 0.55) / Math.sqrt(m)); } for (const k in TRAE) if (M.sabe[k] && hay(p, TRAE[k])) sitio(M, p, TRAE[k], CERCA[k] || 0.5); for (const c of [0.35 + 0.35 * hay(p, 'manantial'), 0.2 * hay(p, 'manantial')]) if (rnd(M) < c) sitio(M, p, 'manantial', 0.04 + rnd(M) * 0.6);
    for (let i = 0; i < n; i++) { nace(M, p.i, rnd(M) < 0.3 ? rnd(M) * 3 : 3 + rnd(M) * 15); p.pob++; } return p;
  }
  function sitio(M, p, k, d) { const L = LUG[k], m = hay(p, k) || 0.5, f = (0.7 + rnd(M) * 0.7) * Math.max(0.6, m) * (k === 'manantial' ? 0.5 + 2.2 * Math.pow(rnd(M), 2) : 1), l = { f: lim(0.55 + m * 0.45, 0.75, 1.45), id: ++M.nid, k, n: k === 'campo' ? L[0] : `${L[0]} ${de(M, APELLIDO)}`, d, max: Math.round(L[1] * f), ab: Math.round(L[1] * f), reg: L[2] * f }; if (p.lug.some((q) => q.n === l.n)) l.n = `${L[0]} ${de(M, APELLIDO)}`; p.lug.push(l); return tierraDe(p, l); }
  // Cada fuente tiene lo suyo según la tierra: qué tan clara nace (cl) y, en los ríos, cuánto hay que caminar para pasar el pueblo (up). Siempre sale lo mismo para la misma fuente.
  const tierraDe = (p, l) => { if (!FUENTE[l.k]) return l; const h = mezcla(l.id * 31 + 7, l.max), u = (h % 1000) / 1000, w = ((h >>> 10) % 1000) / 1000; l.cl ??= l.k === 'rio' ? ({ ribera: 0.07, llano: 0.05, monte: 0.03, sierra: 0.015 }[p.ter] || 0.04) * (0.5 + u) : l.k === 'manantial' ? 0.01 + 0.05 * u * u : 0.04 + 0.04 * u; if (l.k === 'rio') l.up ??= 0.02 + 0.1 * w; return l; };
  const rumbo = (l) => l.an ?? (mezcla(l.id, 21) % 6283) / 1000;
  function crear(raza, sem) {
    const M = { v: 1, raza, sem, r: sem | 0, t: 0.25, pid: 0, nid: 0, pueblos: [], inc: [], as: [], sabe: {}, viv: { anios: 0 }, plan: {}, cad: {}, usos: usosDe({}), ofi: OFI.join(), ens: {}, solo: true, clanes: [], cron: [], hist: { paso: 1, d: [] }, hoy: { na: 0, mu: 0, en: 0 }, tot: { na: 0, mu: 0, inc: 0 }, causas: {}, geo: 1, mat: 1, dia: 0, fx: [], proxAs: 1.2, calma: true, sequia: 0, ret: 0.3 };
    armarIndices(M, tabla(1024)); for (const q in PLAN) M.plan[q] = { peso: PLAN[q], como: '', hora: 'libre', eq: 0 };
    const ns = [190, 130, 100]; ns.forEach((n, i) => { const a = i * 2.1 + rnd(M) * 0.8, d = i ? 2 + rnd(M) * 1.2 : 0, p = pueblo(M, Math.cos(a) * d, Math.sin(a) * d, n); for (const [k, q] of Object.entries({ agua: 3, frutos: 3.2, carne: 0.8, pescado: 0.6, lena: 1.1, piedra: 0.25, arcilla: 0.1, cuero: 0.12, hierbas: 0.06, odres: 1 })) p.st[k] = Math.round(q * n); });
    for (let i = 0; i < 3; i++) { const h = mezcla(sem, 300 + i); M.clanes.push({ id: i + 1, n: ['Los Umbríos', 'Los de la Sal', 'Hijos del Risco', 'Los Sin Fuego', 'Gente del Ocaso', 'Los Mudos'][(h + i * 2) % 6], gente: ent(M, 90, 260), trato: ent(M, -25, 20), ve: false, d: 1.1 + rnd(M) }); }
    const nn = new Set(); M.clanes.forEach((c) => { while (nn.has(c.n)) c.n = de(M, ['Los Umbríos', 'Los de la Sal', 'Hijos del Risco', 'Los Sin Fuego', 'Gente del Ocaso', 'Los Mudos']); nn.add(c.n); });
    M.pueblos.forEach((p) => elegirLider(M, p)); for (let i = 0; i < 4; i++) manadas(M); foto(M); return M;
  }
  const oculto = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, writable: true, configurable: true });
  function armarIndices(M, P) { oculto(M, 'P', P); oculto(M, 'idx', new Map()); for (let i = 0; i < P.n; i++) M.idx.set(P.id[i], i); return M; }
  const B = typeof Buffer !== 'undefined' ? { a: (u) => Buffer.from(u.buffer, u.byteOffset, u.byteLength).toString('base64'), d: (s) => { const b = Buffer.from(s, 'base64'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } }
    : { a: (u) => { const b = new Uint8Array(u.buffer, u.byteOffset, u.byteLength); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }, d: (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer };
  function guardar(M) { const c = {}; for (const k in COL) c[k] = B.a(M.P[k].subarray(0, M.P.n)); return JSON.stringify({ ...M, fx: [], gente: { n: M.P.n, c } }); }
  function abrir(s) { const M = typeof s === 'string' ? JSON.parse(s) : s, g = M.gente; delete M.gente; const P = tabla(Math.max(1024, Math.ceil(g.n * 1.5))); P.n = g.n; for (const k in COL) if (g.c[k]) P[k].set(new COL[k](B.d(g.c[k]))); if (!M.plan) { const d = { ...PLAN }; M.plan = {}; for (const q in d) M.plan[q] = { peso: Math.min(7, Math.round(d[q] * [0, 0.5, 1, 1.7][M.prio?.[q] ?? 2])), como: '', hora: 'libre', eq: 0 }; delete M.prio; } for (const p of M.pueblos) for (const k in REC) for (const c of ['st', 'ent', 'sal', 'entA', 'salA']) p[c][k] ??= 0; if (!M.cad) { M.cad = {}; for (const p of M.pueblos) { if (M.sabe.vasija) p.st.vasijas = p.pob; if (M.sabe.pulido) p.st.filos = p.pob * 0.4; } } for (const q in PLAN) M.plan[q] ||= { peso: PLAN[q], como: '', hora: 'libre', eq: 0 }; for (const p of M.pueblos) agu0(p); usosDe(M); if (M.ofi !== OFI.join()) { for (let i = 0; i < P.n; i++) if (P.of[i] > CALLE.length) P.of[i] = 0; M.ofi = OFI.join(); } M.ens ||= {}; M.solo ??= true; for (const p of M.pueblos) for (const l of p.lug) if (l.k === 'rio' && l.d > 0.35) l.d = 0.3; for (const p of M.pueblos) { p.suc ??= p.sucia * (M.sabe.aguaclara ? 2 : 1); if (!M.geo) { /* partidas de antes: los manantiales quedaban siempre lejos */ for (const l of p.lug) if (l.k === 'manantial') l.d = 0.04 + ((mezcla(l.id, 5) % 1000) / 1000) * 0.6; if (!p.lug.some((l) => l.k === 'manantial') && mezcla(M.sem, p.i + 50) % 100 < 35 + 35 * hay(p, 'manantial')) sitio(M, p, 'manantial', 0.04 + rnd(M) * 0.6); } for (const l of p.lug) tierraDe(p, l); } M.geo = 1; if (!M.mat) { /* partidas de antes: ya tenían esto sin haberlo hecho */ if (M.sabe.filtro) M.sabe.carbon ??= 1; if (M.sabe.pulido || M.sabe.filtro) M.sabe.vasija ??= 1; for (const p of M.pueblos) { if (p.rep) p.rep.arena ??= 1; p.st.odres = p.pob; if (M.sabe.filtro) p.st.filtros = p.pob * 0.05; if (M.sabe.cisterna) p.st.cisternas = p.pob * 0.025; if (M.cad['agua.servir']?.m === 'canal') p.st.canal = p.pob * 0.033; if (M.sabe.vasija && hay(p, 'arenal')) sitio(M, p, 'arenal', 0.3); } M.mat = 1; } return armarIndices(M, P); }
  function elegirLider(M, p) { let b = -1, bv = 0; const P = M.P; for (let i = 0; i < P.n; i++) if (P.pu[i] === p.i && edad(M, i) > 5) { const v = mando(M, i); if (v > bv) { bv = v; b = i; } } p.lider = b < 0 ? 0 : P.id[b]; }
  function manadas(M) { for (const p of M.pueblos) { p.man = p.man.filter((m) => m.n > 0 && m.fin > M.t); const mx = Math.round(((M.sabe.rastreo ? 4 : 3) + Math.floor(p.pob / 900)) * cazaDe(p)); if (p.man.length >= mx) continue; const f = Math.max(1, Math.sqrt(p.pob / 160)), u = rnd(M), esp = u < 0.47 ? 'salton' : u < 0.84 ? 'mogro' : u < 0.975 || p.pob < 250 ? 'filo' : 'coloso'; if (p.man.some((m) => m.esp === 'coloso') && esp === 'coloso') continue; p.man.push({ id: ++M.nid, esp, n: esp === 'coloso' ? 1 : Math.max(1, Math.round({ salton: ent(M, 8, 20), mogro: ent(M, 1, 4), filo: ent(M, 3, 7) }[esp] * f)), d: 0.25 + rnd(M) * 0.8, fin: M.t + 6 + rnd(M) * 12 }); } }

  // ---------- cuentas de pueblo ----------
  const comida = (p) => COMIDA.reduce((s, k) => s + p.st[k], 0), suma = (M, k) => M.pueblos.reduce((s, p) => s + p.st[k], 0), pob = (M) => M.P.n;
  const estacion = (M) => Math.floor((M.t % ANIO) / (ANIO / 4)), anio = (M) => Math.floor(M.t / ANIO) + 1, hora = (M) => M.t % 1;
  const gastoLena = (M, p) => (estacion(M) === 3 ? 0.34 : 0.13) * (M.sabe.casa ? 0.65 : 1) * ef(M, p, 'lena', 'preparar', 'calor') * ef(M, p, 'lena', 'fuego', 'calor');
  const NEC = { agua: () => 1, lena: gastoLena, frutos: () => 0.95 };
  const diasDe = (M, p, k) => (k === 'comida' ? comida(p) / Math.max(1, p.pob * 0.95) : k === 'agua' ? p.st.agua / Math.max(1, p.pob) : k === 'lena' ? p.st.lena / Math.max(0.1, p.pob * gastoLena(M, p)) : 99);
  const dias = (M, k) => { const n = pob(M) || 1; return k === 'agua' ? suma(M, 'agua') / n : k === 'lena' ? suma(M, 'lena') / (n * gastoLena(M)) : COMIDA.reduce((s, c) => s + suma(M, c), 0) / (n * 0.95); };
  const animo = (M) => M.pueblos.reduce((s, p) => s + p.animo * p.pob, 0) / Math.max(1, pob(M));
  const cabeA = (p) => 4 + 8 * llena(p, 'odres') + 12 * llena(p, 'vasijas'), tope = (M, p, k) => (k === 'agua' ? cabeA(p) * ef(M, p, 'agua', 'guardar', 'cabe') : 12 * (1 + llena(p, 'vasijas'))) * Math.max(60, p.pob);
  function libres(M, pu, tipo) { const P = M.P, l = [], z = M.pueblos[pu], sm = z && (z.sed > 0.1 || z.ham > 0.1) ? 8 : 45; /* con sed o hambre salen también los débiles y quienes están por ser adultos */ const mio = tipo ? OFI.indexOf(deTipo(tipo)) + 1 : 0; for (let i = 0; i < P.n; i++) if (P.pu[i] === pu && !P.inc[i] && P.sal[i] > sm && !P.fie[i] && (!P.of[i] || P.of[i] === mio || sm < 45)) { const e = (M.t - P.nac[i]) / ANIO; if (e >= (sm < 45 ? ADULTO - 1.2 : ADULTO) && e < 26) l.push(i); } return l; }

  // ---------- lo que se encarga ----------
  // De 0 a 7: cuánto trabajo se le destina a cada cosa. Lo que se consigue depende de la tierra, el camino y la gente.
  const PLAN = { agua: 4, frutos: 6, carne: 4, pescado: 3, lena: 3, piedra: 1, arcilla: 1, hierbas: 1, grano: 4, explorar: 1, arena: 1, mena: 2, estano: 1, mhierro: 2 }, CALLE = Object.keys(PLAN);
  const deTipo = (t) => ({ cazar: 'carne', pescar: 'pescado' }[t] || t), tipoDe = (q) => ({ carne: 'cazar', pescado: 'pescar' }[q] || q);
  // Maneras de conseguirlo. r: cuánto traen, g: cuánto se gasta el lugar, p: peligro, d: camino, pide: idea que hace falta.
  const COMO = {
    agua: { orilla: { n: 'De donde quede más cerca', x: 'Río, manantial o pozo: lo que esté a mano. Si es el río, sacan de la orilla donde también se bañan.' }, arriba: { n: 'Río arriba, donde corre limpia', x: 'Sacan antes de que el río pase por el pueblo. Cuánto más se camina depende de cada río.', pide: 'aguaclara' }, limpia: { n: 'De la fuente más limpia', x: 'La mejor que conozcan, cerca o lejos. En algunos pueblos es también la que queda más a mano.', pide: 'aguaclara' } },
    frutos: { maduro: { n: 'Solo lo que está maduro', x: 'Traen menos y la planta sigue dando.', r: 0.8, g: 0.55 }, todo: { n: 'Lo que haya a mano', x: 'Ni cuidan ni arrasan.' }, rama: { n: 'Quebrar las ramas', x: 'Vuelven cargados y dejan el lugar pelado.', r: 1.35, g: 2 } },
    carne: { chica: { n: 'Presas chicas', x: 'Poca carne y casi nadie vuelve con heridas.' }, grande: { n: 'Presas grandes', x: 'Comen muchos días si sale bien. Hay quien no vuelve.' }, coloso: { n: 'También los colosos', x: 'Carne para todo el pueblo, y el riesgo también es de todo el pueblo.' } },
    pescado: { orilla: { n: 'Desde la orilla', x: 'Tranquilo y lento.' }, hondo: { n: 'Entrar a lo hondo', x: 'Hay más peces, y también otras cosas.', r: 1.3, p: 2.2 }, red: { n: 'Con redes', x: 'Sacan mucho más. La laguna se vacía antes.', pide: 'red', r: 1.5, g: 1.3 } },
    lena: { caida: { n: 'Juntar ramas caídas', x: 'Traen menos y el bosque queda en pie.', r: 0.75, g: 0.3 }, cortar: { n: 'Cortar árboles', x: 'Rinde más. El bosque tarda en volver.' }, rebrote: { n: 'Podar y dejar rebrotar', x: 'Cortan solo las varas. El bosque no se termina.', pide: 'pulido', r: 0.9, g: 0.15 } },
    piedra: { suelta: { n: 'Piedras sueltas', x: 'Poca piedra, sin sustos.', r: 0.7, g: 0.4, p: 0.5 }, picar: { n: 'Picar la cantera', x: 'Trabajo pesado que trae más.' }, fuego: { n: 'Partirla con fuego y agua', x: 'Calientan la roca y la mojan de golpe. Trae mucho más, y salta.', pide: 'antorcha', r: 1.4, p: 2 } },
    arcilla: { orilla: { n: 'De la superficie', x: 'La que se ve.' }, hondo: { n: 'Cavar hondo', x: 'Traen más y agotan el barrial.', r: 1.3, g: 1.5 } },
    hierbas: { hoja: { n: 'Cortar solo las hojas', x: 'Menos hierbas, y el prado vuelve a dar.', r: 0.75, g: 0.45 }, raiz: { n: 'Arrancarlas de raíz', x: 'Más por viaje y menos la próxima vez.', r: 1.2, g: 1.8 } },
    grano: { parte: { n: 'Dejar parte para semilla', x: 'Cosechan menos y el campo rinde parejo.', r: 0.85, g: 0.6 }, todo: { n: 'Cosechar todo', x: 'Más grano ahora.' } },
    explorar: {}, arena: {}, mena: {}, estano: {}, mhierro: {},
  };
  // La cadena de cada recurso después de traerlo. ge: una persona cada tantos habitantes. hace: recurso nuevo que sale de ahí, rec: con qué, u: cuánto por persona y día.
  const CAD = {
    agua: {
      limpiar: { n: 'Limpiarla', op: { nada: { n: 'Tomarla como viene', x: 'La que llega sucia se toma sucia.' }, asentar: { n: 'Dejarla asentar', x: 'El barro baja al fondo y se tira. Saca lo que se ve, pero no lo que enferma. Ocupa odres quietos todo el día.', usa: { odres: 0.3 }, ge: 160, fie: 0.72, tarda: 12, pierde: 0.06 }, colar: { n: 'Colarla con arena y carbón', x: 'Cada filtro es una vasija agujereada con capas de arena y carbón, y limpia para 20 personas. Se tapa y hay que rehacerlo.', pide: 'filtro', usa: { filtros: 0.05 }, ge: 100, fie: 0.4, tarda: 4, pierde: 0.1 }, hervir: { n: 'Hervirla', x: 'El calor mata lo que enferma. Hacen falta vasijas que aguanten el fuego, y leña todo el día.', pide: 'hervir', usa: { vasijas: 0.25 }, ge: 70, fie: 0.13, tarda: 2, pierde: 0.05, ga: { lena: 0.035, vasijas: 0.002 } } } },
      guardar: { n: 'Guardarla', op: { cuero: { n: 'En odres y vasijas', x: 'Lo que entra depende de cuántos odres y vasijas tengan. En odres el sol la calienta y se pone rancia rápido. En vasijas dura el doble.' }, cisterna: { n: 'En cisternas de piedra', x: 'Un pozo forrado y tapado, a la sombra. Junta la lluvia y la conserva. Cada una sirve a 40 personas y hay que construirla.', pide: 'cisterna', usa: { cisternas: 0.025 }, ge: 250, cabe: 3, lluvia: 0.35, rancia: 0.4 } } },
      servir: { n: 'Repartirla', auto: 'cada', op: { cada: { n: 'Cada uno va a buscar la suya', x: 'Los enfermos y los viejos quedan para el final.' }, mano: { n: 'Aguateros casa por casa', x: 'Los enfermos se curan antes y la gente está más contenta.', ge: 60, cuida: 0.35, ani: 5 }, canal: { n: 'Por un canal hasta el pueblo', x: 'Poca gente para mucha agua. Rinde el doble. Hay que construirlo por tramos, y cada uno sirve a 30 personas.', pide: 'riego', usa: { canal: 0.033 }, ge: 180, cuida: 0.35, ani: 6, rinde: 2 } } },
    },
    frutos: {
      conservar: { n: 'Conservarlos', op: { nada: { n: 'Comerlos frescos', x: 'Lo que no se come en pocos días se pudre.' }, sol: { n: 'Secarlos al sol', x: 'Lo que sobra se vuelve comida seca.', pide: 'secado', ge: 130, hace: 'seco', rec: { frutos: 1.3 }, u: 22 } } },
      comer: { n: 'Comer', auto: 'cada', op: { cada: { n: 'Cada familia come lo suyo', x: 'Nadie se mete con nadie.' }, olla: { n: 'Una olla para todos', x: 'Se desperdicia menos y se pelean menos. Alguien tiene que cocinar.', pide: 'vasija', ge: 90, come: 0.9, ani: 4 } } },
    },
    carne: {
      faenar: { n: 'Faenar', auto: 'rapido', op: { rapido: { n: 'Lo que puedan cargar', x: 'Vuelven enseguida y dejan parte tirada.' }, entero: { n: 'Aprovechar todo el animal', x: 'Un cuarto más de carne y de cuero.', ge: 120, saca: 1.25 } } },
      conservar: { n: 'Conservarla', op: { nada: { n: 'Comerla fresca', x: 'En una semana ya no sirve.' }, secar: { n: 'Secarla en tiras', x: 'Lo que sobra se vuelve comida seca.', pide: 'secado', ge: 110, hace: 'seco', rec: { carne: 1.3 }, u: 22 }, ahumar: { n: 'Ahumarla', x: 'Se pierde menos que al sol. Pide leña.', pide: 'ahumado', ge: 110, hace: 'seco', rec: { carne: 1.05, lena: 0.06 }, u: 28 } } },
      repartir: { n: 'Repartirla', auto: 'igual', op: { igual: { n: 'Partes iguales', x: 'Como se hizo siempre.' }, caza: { n: 'Quien caza come primero', x: 'Cazan con más ganas. El resto lo nota.', rinde: 1.15, ani: -6 }, chicos: { n: 'Primero las crías y quienes crían', x: 'Nacen y llegan a grandes más. Los cazadores rinden menos.', rinde: 0.9, cria: 1.12, ani: 2 } } },
    },
    pescado: { conservar: { n: 'Conservarlo', op: { nada: { n: 'Comerlo fresco', x: 'Es lo que más rápido se pudre.' }, secar: { n: 'Abrirlo y secarlo', x: 'Lo que sobra se vuelve comida seca.', pide: 'secado', ge: 140, hace: 'seco', rec: { pescado: 1.3 }, u: 22 }, ahumar: { n: 'Ahumarlo', x: 'Se pierde menos. Pide leña.', pide: 'ahumado', ge: 140, hace: 'seco', rec: { pescado: 1.05, lena: 0.06 }, u: 28 } } } },
    grano: {
      guardar: { n: 'Guardarlo', op: { monton: { n: 'En montones bajo techo', x: 'Los bichos se llevan su parte.' }, pozo: { n: 'En pozos sellados con barro', x: 'Casi no se pierde. Alguien los cuida.', pide: 'pozo', ge: 300, rot: 0.2 } } },
      moler: { n: 'Molerlo', op: { entero: { n: 'Comerlo entero', x: 'Llena poco y cuesta masticarlo.' }, mano: { n: 'Molerlo entre piedras', x: 'El mismo grano alimenta a un tercio más.', pide: 'molienda', ge: 90, llena: 1.33 } } },
    },
    lena: {
      preparar: { n: 'Prepararla', op: { verde: { n: 'Quemarla como llega', x: 'Mucho humo y poco calor.' }, seca: { n: 'Apilarla hasta que seque', x: 'Se gasta menos para el mismo calor.', ge: 220, calor: 0.85 } } },
      carbon: { n: 'Hacer carbón', op: { no: { n: 'No hacer', x: 'Toda la leña va al fuego.' }, pila: { n: 'Quemarla tapada con tierra', x: 'Sale carbón: lo piden el horno y los metales.', pide: 'carbon', ge: 150, hace: 'carbon', rec: { lena: 4 }, u: 6 } } },
      fuego: { n: 'Usarla', auto: 'casa', op: { casa: { n: 'Un fuego por familia', x: 'Cada casa caliente, mucha leña.' }, comun: { n: 'Pocos fuegos, grandes y compartidos', x: 'Gasta bastante menos. A nadie le gusta dormir amontonado.', calor: 0.75, ani: -5 } } },
    },
    piedra: { tallar: { n: 'Tallarla', op: { golpe: { n: 'Partirla a golpes', x: 'Salen filos rápidos que se rompen pronto.', ge: 110, hace: 'filos', rec: { piedra: 0.8, lena: 0.2 }, u: 1.4, cal: 0.25 }, pulir: { n: 'Pulirla con arena y agua', x: 'Lleva días. Las hachas rinden el doble.', pide: 'pulido', ge: 90, hace: 'filos', rec: { piedra: 1.2, lena: 0.2, arena: 0.5, agua: 0.5 }, u: 1, cal: 0.5 } } },
      cisterna: { n: 'Construir cisternas', op: { forrada: { n: 'Cavarla y forrarla', x: 'Se cava con herramientas, se forra con piedra y se sella con barro y arena para que no pierda.', pide: 'cisterna', ge: 120, hace: 'cisternas', rec: { piedra: 40, arcilla: 20, arena: 10, filos: 2 }, u: 0.05 } } },
      canal: { n: 'Abrir el canal', op: { tramo: { n: 'Por tramos', x: 'Una zanja desde la fuente, con lecho de piedra y barro para que el agua no se pierda en la tierra.', pide: 'riego', ge: 120, hace: 'canal', rec: { piedra: 30, arcilla: 15, filos: 2 }, u: 0.06 } } } },
    arena: { filtro: { n: 'Armar filtros', op: { capas: { n: 'Con arena y carbón por capas', x: 'Una vasija con agujeros abajo. Encima van piedritas, arena y carbón molido. Cuando se tapa se tira todo y se arma de nuevo.', pide: 'filtro', ge: 150, hace: 'filtros', rec: { vasijas: 1, piedra: 1, arena: 5, carbon: 2 }, u: 2 } } } },
    arcilla: {
      amasar: { n: 'Amasarla', op: { pura: { n: 'Usarla como sale', x: 'Muchas vasijas se rajan.' }, arena: { n: 'Mezclarla con arena y paja', x: 'Las vasijas duran el doble.', pide: 'vasija', ge: 260, dura: 0.5, ga: { arena: 0.006 } } } },
      cocer: { n: 'Cocerla', op: { no: { n: 'Dejarla secar', x: 'Sirve para tapar huecos y nada más.' }, hoguera: { n: 'En una hoguera abierta', x: 'Salen vasijas. Se come mucha leña.', pide: 'vasija', ge: 120, hace: 'vasijas', rec: { arcilla: 1.4, lena: 1, agua: 0.6 }, u: 3 }, horno: { n: 'En el horno cerrado', x: 'El doble de vasijas con la mitad de la leña.', pide: 'horno', ge: 120, hace: 'vasijas', rec: { arcilla: 1, lena: 0.5, agua: 0.5 }, u: 6 } } },
    },
    cuero: {
      curtir: { n: 'Curtirlo', op: { aire: { n: 'Rasparlo y secarlo', x: 'Queda duro y se pudre con la lluvia.' }, humo: { n: 'Con sesos y humo', x: 'Blando, y los abrigos duran el doble.', pide: 'ahumado', ge: 220, dura: 0.5 } } },
      odres: { n: 'Hacer odres', op: { atado: { n: 'Atar cueros con tendón', x: 'Una bolsa cerrada para cargar y guardar agua. Con uno por persona los viajes traen todo lo que se puede.', ge: 150, hace: 'odres', rec: { cuero: 0.2 }, u: 1.5 } } },
      vestir: { n: 'Hacer abrigos', op: { manta: { n: 'Mantas atadas', x: 'Abrigan poco para lo que gastan.', ge: 150, hace: 'ropa', rec: { cuero: 1.1 }, u: 0.8, cal: 0.5 }, cosida: { n: 'Ropa cosida', x: 'Menos cuero por persona y mucho más calor.', pide: 'aguja', ge: 130, hace: 'ropa', rec: { cuero: 0.7 }, u: 0.9, cal: 1 } } },
    },
    hierbas: {
      preparar: { n: 'Prepararlas', op: { atado: { n: 'Secarlas en atados', x: 'Salen pocos remedios.', ge: 260, hace: 'remedio', rec: { hierbas: 1.5 }, u: 1.2 }, cocer: { n: 'Cocerlas', x: 'El doble de remedios con las mismas hierbas.', pide: 'remedio', ge: 200, hace: 'remedio', rec: { hierbas: 0.75, lena: 0.2 }, u: 2 } } },
      cuidar: { n: 'Cuidar a los enfermos', auto: 'familia', op: { familia: { n: 'Cada familia cuida a los suyos', x: 'El que está solo se las arregla.' }, quedan: { n: 'Gente que se queda curando', x: 'No salen: se quedan con los enfermos. Se levantan antes y mueren menos.', ge: 80, cuida: 0.5 }, casa: { n: 'En una casa aparte', x: 'Además no contagian al resto. Pide más gente.', pide: 'aislar', ge: 60, cuida: 0.6, fie: 0.7 } } },
    },
    mena: { fundir: { n: 'Fundirlo', op: { horno: { n: 'En el horno, con carbón', x: 'Sale cobre: mejores hachas y picos.', pide: 'cobre', ge: 160, hace: 'cobre', rec: { mena: 3, carbon: 2 }, u: 2, cal: 0.35 } } } },
    estano: { alear: { n: 'Mezclarlo con cobre', op: { bronce: { n: 'Nueve partes de cobre y una de estaño', x: 'Sale bronce, mucho más duro.', pide: 'bronce', ge: 180, hace: 'bronce', rec: { cobre: 0.9, estano: 0.3, carbon: 1 }, u: 2, cal: 0.5 } } } },
    mhierro: { fundir: { n: 'Fundirlo y golpearlo', op: { fragua: { n: 'Horno con fuelles y martillo', x: 'Sale hierro. Se come muchísimo carbón.', pide: 'hierro', ge: 130, hace: 'hierro', rec: { mhierro: 3, carbon: 4 }, u: 2, cal: 0.8 } } } },
  };
  // Cuánto quiere tener cada pueblo por habitante, y cuánto se gasta o se rompe por día.
  const QUIERE = { odres: 1, filtros: 0.05, cisternas: 0.025, canal: 0.033, seco: 4, carbon: 0.8, filos: 0.4, vasijas: 1, ropa: 0.8, remedio: 0.15, cobre: 0.3, bronce: 0.3, hierro: 0.5 }, ROMPE = { odres: 0.007, filtros: 0.07, cisternas: 0.0005, canal: 0.001, seco: 0.006, filos: 0.02, vasijas: 0.007, ropa: 0.006, remedio: 0.015, cobre: 0.003, bronce: 0.002, hierro: 0.003 };
  const MANDA = ['piedra', 'arcilla', 'arena', 'odres', 'filtros', 'hierbas', 'mena', 'estano', 'mhierro', 'carbon', 'hierro', 'bronce', 'cobre', 'vasijas', 'filos', 'ropa', 'remedio'];
  // En qué se usa el agua además de tomarla. pp: medidas por persona y por día cuando se da todo.
  const USOS = {
    cocinar: { n: 'Cocinar', x: 'Guisos en vasija: la misma comida llena más, porque el caldo también se come.', pide: 'vasija', pp: 1, ini: 30, ef: [['Comida que hace falta', -0.1], ['Ánimo', 2]] },
    lavarse: { n: 'Lavarse en el pueblo', x: 'Sin esto se bañan en el río: no gasta nada, pero ahí se contagian y ensucian lo que después toman.', pide: 'lavarse', pp: 2, ini: 25, ef: [['Contagios', -0.35], ['Mugre en el río', -0.15], ['Ánimo', 4]] },
    baldear: { n: 'Limpiar letrinas y calles', x: 'Lo que se tira lejos no vuelve por el río. Gasta la peor agua que haya.', pide: 'letrina', pp: 0.6, ini: 0, ef: [['Mugre en el río', -0.3]] },
    curtir: { n: 'Remojar los cueros', x: 'Bien remojado, el cuero queda flexible y no se raja. Gasta la peor agua que haya.', pide: 'aguja', pp: 0.3, ini: 30, ef: [['Abrigos que se gastan', -0.4]] },
    animales: { n: 'Dar de beber a los saltones', x: 'Con sed cargan menos y hay que parar a cada rato.', pide: 'domar', pp: 0.4, ini: 100, ef: [['Tiempo de viaje', -0.18]] },
    regar: { n: 'Regar los campos', x: 'El campo da más, sobre todo cuando no llueve. Gasta la peor agua que haya.', pide: 'riego', pp: 0.8, ini: 60, ef: [['Lo que da el campo', 1.5]] },
  };
  const usosDe = (M) => { M.usos ||= {}; M.usos.reserva ??= 5; for (const k in USOS) M.usos[k] ??= USOS[k].ini; return M.usos; }, us = (p, k) => p.uso?.[k] || 0;
  // Primero se toma. Si queda más que la reserva, lo que sobra se reparte entre los demás usos.
  function usar(M, p, n) {
    const U = M.usos, l = Object.keys(USOS).filter((k) => M.sabe[USOS[k].pide] && U[k] > 0), pi = l.map((k) => (USOS[k].pp * n * U[k]) / 100), tot = pi.reduce((a, b) => a + b, 0), f = tot ? lim((p.st.agua - n * U.reserva) / tot, 0, 1) : 0;
    p.uso = {}; l.forEach((k, i) => { gasta(p, 'agua', pi[i] * f, 'u:' + k); p.uso[k] = (U[k] / 100) * f; }); p.usoF = tot ? f : 1;
  }
  const PASOS = Object.keys(CAD).flatMap((q) => Object.keys(CAD[q]).map((e) => `${q}.${e}`)), OFI = [...CALLE, 'pensar', ...PASOS], SALE = {}, ROLP = { conservar: 'carga', tallar: 'lanza', cuidar: 'cura', preparar: 'cura', limpiar: 'carga' };
  for (const k of PASOS) { const [q, e] = k.split('.'); for (const o of Object.values(CAD[q][e].op)) if (o.hace) (SALE[o.hace] ||= []).includes(k) || SALE[o.hace].push(k); }
  // Lo que una forma de trabajar necesita tener hecho de antes: filtros, vasijas, cisternas. Sin eso llega a menos gente.
  const tieneP = (p, o) => { let v = 1; for (const r in o.usa || {}) v = Math.min(v, (p.st[r] || 0) / Math.max(1, o.usa[r] * p.pob)); return v; };
  const tiene = (M, o) => { let v = 1; for (const r in o.usa || {}) v = Math.min(v, suma(M, r) / Math.max(1, o.usa[r] * pob(M))); return v; };
  // Cosas que solo se hacen si sirven para la forma que eligieron.
  const SIRVEP = { filtros: ['limpiar', 'colar'], cisternas: ['guardar', 'cisterna'], canal: ['servir', 'canal'] };
  const hacenFalta = (M, k) => { const z = SIRVEP[k]; if (!z) return true; const m = M.cad?.['agua.' + z[0]]?.m, E = CAD.agua[z[0]]; return m ? m === z[1] : E.auto ? false : k !== 'filtros' || opDe(M, 'agua', 'limpiar') !== 'hervir'; };
  const quiere = (M, p, k) => (hacenFalta(M, k) ? p.pob * QUIERE[k] : 0);
  const opDe = (M, q, e) => { const E = CAD[q][e], m = M.cad?.[q + '.' + e]?.m; if (m) return m; if (E.auto) return E.auto; let z = ''; for (const k in E.op) if (z && E.op[k].usa && M.pueblos && (!E.op[k].pide || M.sabe[E.op[k].pide]) && E.op[k].usa.cisternas === undefined && tiene(M, E.op[k]) < 0.35) continue; else if (!z || (!E.op[k].pide && !E.op[k].ge) || (E.op[k].pide && M.sabe[E.op[k].pide]) || E.op[k].hace && !E.op[k].pide) z = k; return z; };
  const paso1 = (M, q, e) => CAD[q][e].op[opDe(M, q, e)], sirve = (M, o) => !o.pide || !!M.sabe[o.pide];
  // Efecto de un paso en un pueblo: vale según cuánta gente de la que hace falta está puesta.
  const ef = (M, p, q, e, c, d = 1) => { const o = paso1(M, q, e); return o[c] === undefined || !sirve(M, o) ? d : d + (o[c] - d) * (o.ge ? (p?.cob?.[q + '.' + e] ?? 0) : 1); };
  const llena = (p, k) => lim(p.st[k] / Math.max(1, p.pob * QUIERE[k]), 0, 1), filo = (M, p) => 1 + llena(p, 'filos') * (paso1(M, 'piedra', 'tallar').cal || 0) + llena(p, 'cobre') * 0.35 + llena(p, 'bronce') * 0.5 + llena(p, 'hierro') * 0.8;
  const existe = (M, k) => (SALE[k] ? SALE[k].some((z) => { const [q, e] = z.split('.'); return Object.values(CAD[q][e].op).some((o) => o.hace === k && sirve(M, o)); }) : !(TIPO[k]?.pide && !M.sabe[TIPO[k].pide]));
  // Cada cosa que entra o se gasta queda anotada con su motivo. El agua lleva además cuánta es mala.
  const PEOR = { 'u:regar': 1, 'u:baldear': 1, 'u:curtir': 1 };
  const gasta = (p, k, n, c) => { if (!(n > 0)) return 0; if (k === 'agua') { cuadra(p); if (PEOR[c]) { const m0 = p.mala; let r = n; for (let i = 3; i >= 0 && r > 0; i--) { const v = Math.min(r, p.q[i]); p.q[i] -= v; r -= v; } pesa(p); p.peorE += m0 - p.mala; } else { const f = Math.max(0, 1 - n / p.st.agua); p.q = p.q.map((z) => z * f); pesa(p); } } p.st[k] -= n; p.sal[k] += n; const u = (p.us[k] ||= {}); u[c] = (u[c] || 0) + n; return n; };
  const entra = (p, k, n, c, m = 0) => { if (!(n > 0)) return 0; if (k === 'agua') cuadra(p); p.st[k] += n; p.ent[k] += n; const u = (p.vi[k] ||= {}); u[c] = (u[c] || 0) + n; if (k === 'agua') { p.traeE = (p.traeE || 0) + n; enNiveles(n, m).forEach((z, i) => { p.q[i] += z; }); pesa(p); p.malaE += n * m; } return n; };
  const suaviza = (a, b) => { for (const k in a) for (const c in a[k]) { (b[k] ||= {})[c] ??= 0; } for (const k in b) for (const c in b[k]) { b[k][c] += ((a[k]?.[c] || 0) - b[k][c]) * 0.3; if (b[k][c] < 0.05) delete b[k][c]; } for (const k in a) delete a[k]; };
  // Qué parte del agua de una fuente es mala.
  const mugre = (p, l) => (!l ? p.sucia : l.k === 'rio' ? Math.min(0.95, (l.cl || 0) + p.sucia) : l.k === 'pozoa' ? (l.cl ?? 0.05) + p.sucia * 0.2 : (l.cl ?? 0.03)), FUENTE = { rio: 1, manantial: 1, pozoa: 1 };
  // Qué agua traería cada forma de buscarla: sirve para compararlas antes de elegir.
  // Horas de camino hasta una fuente: del río, si no sacan en la orilla, hay que sumar lo que cuesta pasar el pueblo.
  const largo = (M, l, c) => viaje(M, l.d + (l.k === 'rio' && c !== 'orilla' ? l.up || 0 : 0));
  // Cómo llegaría el agua a ese pueblo eligiendo de otra forma.
  const mugreCon = (M, p, l, c) => mugre({ sucia: lim((p.suc ?? p.sucia) * (c === 'orilla' ? 1 : 0.5), 0.02, 0.9) }, l);
  function fuenteDe(M, p, c = comoDe(M, 'agua', p), rep) {
    const F = p.lug.filter((l) => FUENTE[l.k]), va = {}; if (!F.length) return null; if (!rep) for (const i of M.inc) if (i.pu === p.i && i.tipo === 'agua' && (i.fase === 'ida' || i.fase === 'tarea')) va[i.lug] = (va[i.lug] || 0) + i.ms.length * TIPO.agua.rinde;
    const se = !rep && diasDe(M, p, 'agua') < 1.2, nec = Math.max(150, p.pob * (se ? 1.5 : 0.8)), /* un manantial casi vacío no sirve para un grupo grande */ R = c === 'arriba' ? F.filter((l) => l.k === 'rio') : F; let b = null, bv = -1;
    for (const l of R.length ? R : F) { const a = rep ? nec : Math.min(Math.max(1, l.ab - (va[l.id] || 0)), nec), h = largo(M, l, c), v = c === 'limpia' && !se ? (a * Math.pow(1 - mugreCon(M, p, l, c), 9)) / (0.3 + h * 0.5) : a / (0.08 + h); if (v > bv) { bv = v; b = l; } } return b;
  }
  // Lo que más le conviene a un pueblo: calidad contra camino. Si la limpian bien o tienen poca guardada, pesa más la cercanía.
  function convieneAgua(M, p) {
    if (!M.sabe.aguaclara) return 'orilla'; const fi = 1 - (1 - ef(M, p, 'agua', 'limpiar', 'fie')) * (p.cob?.['agua.limpiar'] || 0); let b = 'orilla', bv = -1;
    for (const c of Object.keys(COMO.agua)) { const l = fuenteDe(M, p, c); if (!l) continue; const v = (Math.pow(1 - mugreCon(M, p, l, c) * fi, diasDe(M, p, 'agua') < 2 ? 3 : 5) / (0.2 + largo(M, l, c))) * (c === p.cag ? 1.12 : 1); if (v > bv) { bv = v; b = c; } } return b;
  }
  function fuentesCon(M, c) { const o = []; let m = 0, h = 0, n = 0; for (const p of M.pueblos) { const k = c || comoDe(M, 'agua', p), l = fuenteDe(M, p, k, true); if (!l || !p.pob) continue; const z = { p, l, como: k, mala: mugreCon(M, p, l, k), horas: largo(M, l, k) * 24 }; o.push(z); m += z.mala * p.pob; h += z.horas * p.pob; n += p.pob; } return n ? { mala: m / n, horas: h / n, l: o } : null; }
  const queda = (M, p, k) => (k === 'agua' ? p.st.agua - p.pob * 1.5 : k === 'lena' ? p.st.lena - p.pob * gastoLena(M, p) * 2 : ['frutos', 'carne', 'pescado'].includes(k) ? p.st[k] - p.pob * 0.45 : p.st[k]);
  const puedeHacer = (M, p, o) => { let n = quiere(M, p, o.hace) - p.st[o.hace]; for (const k in o.rec) n = Math.min(n, queda(M, p, k) / o.rec[k]); return Math.max(0, n); };
  const HORA = { libre: { n: 'Cuando haya gente libre', x: 'Salen a cualquier hora.' }, alba: { n: 'Al alba', x: 'Vuelven con luz y corren menos peligro. Es un solo viaje por día.', de: 4, a: 9.5, p: 0.7 }, tarde: { n: 'A la tarde', x: 'La mañana queda para otras cosas. Algunos vuelven de noche.', de: 13, a: 18.5, p: 1.3 }, noche: { n: 'De noche', x: 'Con el calor cargan más. Con el frío, menos. Los filos cazan a esa hora.', de: 20, a: 25.5, p: 2 } };
  const AUTO = { agua: (s) => (s.aguaclara ? 'arriba' : 'orilla'), pescado: (s) => (s.red ? 'red' : 'orilla'), frutos: () => 'todo', lena: () => 'cortar', piedra: () => 'picar', arcilla: () => 'orilla', grano: () => 'todo' };
  // El agua la resuelve cada pueblo: primero lo que fijó el jugador ahí, después la orden general, después lo que les conviene.
  const comoDe = (M, q, p) => (q === 'agua' && p ? M.plan.agua.cp?.[p.i] || M.plan.agua.como || (M.sabe.aguaclara && p.cag) || AUTO.agua(M.sabe) : null) || M.plan[q]?.como || AUTO[q]?.(M.sabe) || '', metodo = (M, q) => COMO[q]?.[comoDe(M, q)] || {};
  const peligroHora = (M, q) => { const h = M.plan[q]?.hora || 'libre'; return h === 'noche' && M.sabe.antorcha ? 1.3 : HORA[h].p || 1; };
  function esHora(M, p, q) { const H = HORA[M.plan[q].hora]; if (H.de === undefined || apuro(M, p, q) > 2) return true; const h = (M.t % 1) * 24; return (h >= H.de && h < H.a) || h + 24 < H.a; }
  // Equipos fijos: siempre las mismas personas para lo mismo. Las de purificar, repartir y pensar se quedan en el pueblo.
  // Gente para una tarea en un pueblo: lo que fijó el jugador ahí, si no el total repartido, si no lo que haga falta.
  function ponerPu(M, k, pu, v) { const t = k.includes('.') ? (M.cad[k] ||= { m: '', n: -1 }) : M.plan[k]; t.pp ||= {}; if (v < 0) delete t.pp[pu]; else t.pp[pu] = v; oficios(M); if (!k.includes('.')) ya(M); }
  function cupo(M, p, k, tot, auto) {
    if (k.includes('.')) { const [q, e] = k.split('.'), o = paso1(M, q, e), f = M.cad[k]?.n ?? -1; if (!o.ge || !sirve(M, o)) return 0; if (!auto && M.cad[k]?.pp?.[p.i] >= 0) return M.cad[k].pp[p.i]; if (f >= 0) return Math.round((f * p.pob) / tot); const mx = Math.ceil(p.pob / o.ge); return o.hace ? Math.min(mx, Math.ceil(puedeHacer(M, p, o) / (o.u * 2.5))) : mx; }
    if (!auto && M.plan[k]?.pp?.[p.i] >= 0) return M.plan[k].pp[p.i]; const n = k === 'pensar' ? Object.values(M.ens).reduce((s, e) => s + e.n, 0) : M.plan[k].eq; return n ? Math.max(k === 'pensar' ? 0 : 1, Math.round((n * p.pob) / tot)) : 0;
  }
  function oficios(M) {
    const P = M.P, tot = pob(M) || 1, val = (i, k) => (k === 'pensar' ? stat(M, P.id[i], 3) + (rasgo(P.id[i]) === 4 ? 3 : 0) : apto(M, i, k.includes('.') ? ROLP[k.split('.')[1]] || 'carga' : TIPO[tipoDe(k)].rol)), g = M.pueblos.map(() => ({ l: OFI.map(() => []), li: [] }));
    for (let i = 0; i < P.n; i++) { const e = edad(M, i), q = g[P.pu[i]]; if (e < ADULTO || e > 22) P.of[i] = 0; else if (P.of[i]) q.l[P.of[i] - 1].push(i); else if (P.id[i] !== M.pueblos[P.pu[i]].lider) q.li.push(i); }
    for (const p of M.pueblos) { const { l, li } = g[p.i]; OFI.forEach((k, z) => { const n = cupo(M, p, k, tot), a = l[z]; if (a.length > n) { a.sort((x, y) => val(y, k) - val(x, k)); for (const i of a.splice(n)) { P.of[i] = 0; li.push(i); } } else if (a.length < n && li.length) { li.sort((x, y) => val(y, k) - val(x, k)); for (const i of li.splice(0, n - a.length)) { P.of[i] = z + 1; a.push(i); } } }); }
  }
  const equipo = (M, q) => { const P = M.P, z = OFI.indexOf(q) + 1, l = []; for (let i = 0; i < P.n; i++) if (P.of[i] === z) l.push(P.id[i]); return l; };
  const ya = (M) => { for (const p of M.pueblos) p.ult = 0; };
  function poner(M, k, c, v) { (M.cad[k] ||= { m: '', n: -1 })[c] = v; oficios(M); }
  function encargar(M, q, c, v) { M.plan[q][c] = v; if (q === 'agua' && c === 'como') M.plan.agua.cp = {}; if (c === 'eq') oficios(M); ya(M); }
  // El peso vale para todos los pueblos, salvo los que tienen su propio reparto.
  function pesar(M, q, v, pu = -1) { if (pu < 0) M.plan[q].peso = v; else { const p = M.pueblos[pu]; p.rep ||= Object.fromEntries(CALLE.map((k) => [k, M.plan[k].peso])); p.rep[q] = v; } ya(M); }
  const puede = (M, p, q) => (!TIPO[tipoDe(q)].pide || !!M.sabe[TIPO[tipoDe(q)].pide]) && rica(p, q) > 0;
  const pesoDe = (M, p, q) => (puede(M, p, q) ? (p.rep ? p.rep[q] : M.plan[q].peso) : 0);
  // Qué parte del trabajo va a cada recurso, en un pueblo o en general.
  function partes(M, p) { const o = {}; let W = 0; for (const q of CALLE) W += o[q] = p ? pesoDe(M, p, q) : TIPO[tipoDe(q)].pide && !M.sabe[TIPO[tipoDe(q)].pide] ? 0 : M.plan[q].peso; for (const q of CALLE) o[q] = W ? o[q] / W : 0; return o; }
  // Si algo falta de verdad el pueblo corre gente por su cuenta, y si sobra mucho afloja.
  function apuro(M, p, q) { if (q === 'explorar') return 1; const d = COMIDA.includes(q) ? diasDe(M, p, 'comida') : q === 'agua' || q === 'lena' ? diasDe(M, p, q) : null; if (q === 'arena') return p.st.arena > p.pob * 0.8 ? 0 : p.st.arena > p.pob * 0.3 ? 0.4 : 1; if (d === null) return p.st[q] > tope(M, p) * 0.5 ? 0 : p.st[q] > p.pob * 2 ? 0.3 : 1; const [a, b, c, e] = q === 'agua' ? [1.1, 2, 6, 9] : q === 'lena' ? [1.5, 3, 14, 20] : [1.2, 2.2, 8, 12]; if (q === 'agua' && d < 2) return d < 0.6 ? 14 : d < 1.1 ? 8 : 2.5; if (q === 'agua' && d < (M.usos?.reserva || 5)) return lim((p.salA.agua / Math.max(1, p.pob)) * 1.25, 1.25, 2.5); if (q === 'agua' && p.usoF < 0.95 && d < M.usos.reserva + 4) return 1.25; /* la sed mata antes que el hambre */ return d < a ? 3 : d < b ? 1.5 : d > e ? 0 : d > c ? 0.35 : 1; }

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
  function elegir(M, pu, tipo, n) { const r = TIPO[tipo].rol, pel = TIPO[tipo].pel >= 0.9, of = OFI.indexOf(deTipo(tipo)) + 1, l = libres(M, pu, tipo).map((i) => [i, (pel ? Math.max(apto(M, i, 'lanza'), apto(M, i, 'tiro')) + mando(M, i) * 0.12 : apto(M, i, r)) + (of && M.P.of[i] === of ? 100 : 0)]); l.sort((a, b) => b[1] - a[1]); return (pel || l.length <= n ? l.slice(0, n) : l.slice(0, n)).map((x) => M.P.id[x[0]]); }
  const enemigo = (M, p, o) => { if (o.man) { const m = p.man.find((q) => q.id === o.man); return m && { esp: m.esp, n: m.n }; } if (o.clan) { const c = M.clanes.find((q) => q.id === o.clan); return c && { esp: 'gente', n: Math.max(4, Math.round(c.gente * 0.35)), clan: c.id }; } return null; };
  function lugarPara(M, p, k) { let b = null, bv = -1; if (k === 'rio') return fuenteDe(M, p); for (const l of p.lug) if (l.k === k) { const v = Math.min(l.ab, 2500) / (0.25 + l.d) * (l.ab < l.max * 0.06 ? 0.1 : 1); if (v > bv) { bv = v; b = l; } } return b; }
  const ritmo = (M, t, p) => { const s = M.sabe; let f = 1; if (t === 'frutos' || t === 'hierbas') f *= s.cesta ? 1.35 : 1; if (t === 'agua') f *= (s.cesta ? 1.1 : 1) * (0.5 + 0.5 * llena(p, 'odres')) * (1 + 0.5 * llena(p, 'vasijas')) * ef(M, p, 'agua', 'servir', 'rinde'); const q = deTipo(t), me = M.plan[q] && metodo(M, q); if (me) f *= (me.r || 1) * (M.plan[q].hora === 'noche' ? [1, 1.15, 1, 0.8][estacion(M)] : 1); if (['lena', 'piedra', 'arcilla', 'arena', 'mena', 'estano', 'mhierro'].includes(t)) f *= (s.trineo ? 1.35 : 1) * filo(M, p); if (t === 'frutos') f *= [1, 1.2, 1.1, 0.5][estacion(M)]; if (t === 'pescar' && estacion(M) === 3) f *= 0.75; if (t === 'grano') f *= [0.5, 1.1, 1.5, 0.3][estacion(M)]; return f; };
  const viaje = (M, d) => d * (M.sabe.domar ? 1 - 0.3 * (0.4 + 0.6 * (M.beb ?? 1)) : 1);
  function lanzar(M, o) {
    const p = M.pueblos[o.pu], T = TIPO[o.tipo], ids = (o.ids || elegir(M, o.pu, o.tipo, o.n)).filter((id) => { const i = idx(M, id); return i >= 0 && !M.P.inc[i]; }); if (!ids.length) return null;
    const en = enemigo(M, p, o), lug = o.lug ? p.lug.find((l) => l.id === o.lug) : T.lug ? lugarPara(M, p, T.lug) : null; if (T.lug && !lug) return null; if (o.tipo === 'cazar' && !en) return null; const m = o.man && p.man.find((q) => q.id === o.man), clan = o.clan && M.clanes.find((c) => c.id === o.clan);
    const i = { id: ++M.nid, pu: o.pu, tipo: o.tipo, fase: o.arma ? 'arma' : 'ida', t: 0, pel: T.pel * (metodo(M, deTipo(o.tipo)).p || 1) * (M.plan[deTipo(o.tipo)] ? peligroHora(M, deTipo(o.tipo)) : 1), d: (T.lug ? metodo(M, deTipo(o.tipo)).d || 1 : 1) * viaje(M, o.tipo === 'defensa' ? 0.03 : lug ? lug.d + (lug.k === 'rio' && comoDe(M, 'agua', p) !== 'orilla' ? lug.up || 0 : 0) : m ? m.d : clan ? clan.d : o.a !== undefined ? 0.3 + Math.hypot(p.x - M.pueblos[o.a].x, p.y - M.pueblos[o.a].y) * 0.35 : 0.5 + rnd(M) * 0.7), lug: lug ? lug.id : 0, man: o.man || 0, clan: o.clan || 0, a: o.a ?? -1, ms: [], n0: ids.length, lider: 0, form: 'linea', tac: 'esperar', ret: o.ret ?? M.ret, eq: [], carga: {}, en: null, log: [], manual: !!o.manual, mia: !!o.mia, trab: T.lug ? 0.55 : 0.3, sale: M.t, h: 0, mu: 0, obj: '' };
    i.ms = ids.map((id) => [id, T.rol, 0]); i.lider = o.lider || mejorLider(M, i.ms); if (o.ms) i.ms = o.ms.filter((q) => ids.includes(q[0])).map((q) => q.slice()); else repartir(M, i.ms, i.lider, o.tipo);
    i.obj = en ? (o.clan ? `${clan.n}` : `${en.n} ${en.n === 1 ? ESP[en.esp].uno : ESP[en.esp].n}`) : lug ? lug.n : o.a !== undefined ? M.pueblos[o.a].n : 'Tierra desconocida'; if (en) i.en = { ...en, pv: en.n * ESP[en.esp].pv, pv0: en.n * ESP[en.esp].pv, n0: en.n };
    const pl = plan(M, i.lider, en ? ESP[en.esp].cl : 'jauria'); i.form = o.form || pl.form; i.tac = o.tac || pl.tac; for (const e of o.eq || Object.keys(EQ)) equipar(M, p, i, e);
    if (o.tipo === 'caravana') for (const k of o.que) { const q = Math.min(p.st[k] * 0.45, ids.length * 45); if (k === 'agua' && p.st.agua > 0) i.mug = p.mala / p.st.agua; gasta(p, k, q, 'manda'); i.carga[k] = q; }
    for (const q of i.ms) M.P.inc[idx(M, q[0])] = i.id; i.riesgo = T.pel >= 0.9 ? estimar(M, i, 24).riesgo : T.pel * 0.05; M.inc.push(i); M.tot.inc++; return i;
  }
  function equipar(M, p, i, e) { const Q = EQ[e]; if (!M.sabe[Q.pide] || i.eq.includes(e) || (TIPO[i.tipo].pel < 0.9 && e !== 'vendas')) return false; for (const r in Q.rec) if (p.st[r] < Q.rec[r] * i.ms.length) return false; for (const r in Q.rec) gasta(p, r, Q.rec[r] * i.ms.length, 'grupos'); i.eq.push(e); return true; }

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
  function rendir(M, i) { const T = TIPO[i.tipo], l = M.pueblos[i.pu].lug.find((q) => q.id === i.lug); let w = 0; for (const m of i.ms) { const j = idx(M, m[0]); if (j >= 0) w += 0.55 + apto(M, j, T.rol) * 0.085; } const li = idx(M, i.lider); return Math.min(l ? l.ab : 1e9, (l?.f || 1) * w * T.rinde * ritmo(M, i.tipo, M.pueblos[i.pu]) * (0.92 + (li < 0 ? 0 : mando(M, li) * 0.022)) * (l ? 0.45 + 0.55 * Math.min(1, l.ab / (l.max * 0.35)) : 1)); }
  const dice = (M, i, x, k) => { i.log.unshift({ t: M.t, x, k }); if (i.log.length > 40) i.log.length = 40; };
  const importante = (M, i) => i.manual || i.mia || (i.en && ((i.riesgo || 0) > 0.28 || i.ms.length >= Math.max(30, pob(M) * 0.05)));

  function encontrar(M, i, en) { i.en = { ...en, pv: en.n * ESP[en.esp].pv, pv0: en.n * ESP[en.esp].pv, n0: en.n }; i.fase = 'encuentro'; i.t = 0; i.esperaMax = i.manual ? 2.5 : 1.3; i.riesgo = estimar(M, i, 24).riesgo; const li = idx(M, i.lider); dice(M, i, `${en.n === 1 ? 'Aparece' : 'Aparecen'} ${en.n === 1 ? ESP[en.esp].un : `${en.n} ${ESP[en.esp].n}`}.`, 'ojo'); i.preg = i.manual || i.mia || (importante(M, i) && !M.as.some((z) => z.k === 'grupo') && M.t - (M.ultE ?? -9) > 1.5); if (i.preg) M.ultE = M.t; if (i.preg) { asuntoEnc(M, i); } else if (li >= 0) dice(M, i, `${nombre(M, i.lider)} ordena: ${TACT[i.tac].n.toLowerCase()}, ${FORM[i.form].n.toLowerCase()}.`); else dice(M, i, 'Nadie manda. Cada uno hace lo que puede.', 'mal'); }
  function atacar(M, i) { i.preg = false; i.fase = 'prepara'; i.t = 0; M.as = M.as.filter((a) => a.inc !== i.id); }
  function bajar(M, i, s, x) {
    const P = M.P; for (const [k, , f] of x.golpes) { const id = s.id[k], j = idx(M, id); if (j < 0) continue; const v = Math.round(s.sal[k]); if (v <= 0) { const nn = nombre(M, id); i.mu++; dice(M, i, `Muere ${nn}${f === 2 ? ', que estaba atrás' : ''}.`, 'mal'); muere(M, id, ESP[i.en.esp].cl === 'gente' ? 'peleas' : 'animales'); } else { if (P.sal[j] >= 60 && v < 60) { i.h++; cuenta(M, 'heridos', 1); if (i.ms.length < 80 || i.h % 5 === 1) dice(M, i, `${nombre(M, id)} queda con heridas.`, 'mal'); } P.sal[j] = v; } }
  }
  function volver(M, i, por) { if (i.fase === 'vuelta') return; i.fase = 'vuelta'; i.t = 0; i.preg = false; if (por) dice(M, i, por); M.as = M.as.filter((a) => a.inc !== i.id); }
  function llegar(M, i) {
    const P = M.P, p = M.pueblos[i.pu], des = i.tipo === 'caravana' ? M.pueblos[i.a] : p, tr = []; for (const k in i.carga) { if (i.tipo === 'cazar') i.carga[k] *= ef(M, p, 'carne', 'faenar', 'saca') * (k === 'carne' ? ef(M, p, 'carne', 'repartir', 'rinde') : 1); const q = Math.min(i.carga[k], Math.max(0, tope(M, des, k) - des.st[k])); entra(des, k, q, k === 'agua' ? i.fte || 'rio' : 'viajes', i.mug ?? des.sucia); if (i.carga[k] > q + 0.5) des.ti[k] = (des.ti[k] || 0) + i.carga[k] - q; if (i.carga[k] >= 1) tr.push([k, Math.round(i.carga[k])]); if (i.tipo !== 'caravana') cuenta(M, { lena: 'lena' }[k] || k, i.carga[k]); }
    const T = TIPO[i.tipo]; for (const m of i.ms) { const j = idx(M, m[0]); if (j < 0) continue; P.inc[j] = 0; const c = P['x' + ROLES.indexOf(m[1])]; c[j] = Math.min(255, c[j] + (T.pel >= 0.9 ? 9 : 3) * (P.of[j] ? 2 : 1)); } const l = idx(M, i.lider); if (l >= 0) P.man[l] = Math.min(255, P.man[l] + (T.pel >= 0.9 ? 8 : 2)); cuenta(M, 'viajes', 1);
    i.fin = true; if (importante(M, i) || i.mu || i.mia) { const x = `${i.ms.length} de ${i.n0} ${i.ms.length === 1 ? 'volvió' : 'volvieron'} a ${p.n}${tr.length ? ` con ${tr.map(([k, q]) => `${q} de ${REC[k].toLowerCase()}`).join(' y ')}` : ''}.`; nota(M, i.mu > i.n0 * 0.12 ? 'mal' : 'bien', x); M.fx.push({ k: i.mu > 2 ? 'mal' : 'vuelve', x }); }
  }
  const cuenta = (M, k, n) => { M.viv[k] = (M.viv[k] || 0) + n; };

  function avanzar(M, i, dt) {
    const p = M.pueblos[i.pu]; i.t += dt; if (!i.ms.length) { i.fin = true; nota(M, 'mal', `Nadie volvió de la incursión a ${i.obj}.`); M.fx.push({ k: 'mal', x: `Nadie volvió de ${i.obj}.` }); M.as = M.as.filter((a) => a.inc !== i.id); return; } if (!i.lider && !i.sinL) { i.lider = mejorLider(M, i.ms); if (!i.lider) i.sinL = true; else if (i.fase !== 'ida') dice(M, i, `${nombre(M, i.lider)} toma el mando.`, 'ojo'); }
    if (i.fase === 'arma') { if (i.t > 4) { i.fase = 'ida'; i.t = 0; dice(M, i, 'Se cansaron de esperar y salieron.', 'ojo'); } return; }
    if (i.fase === 'ida') {
      if (!M.calma && !i.en && !i.susto && i.tipo !== 'defensa' && rnd(M) < dt * 0.035 * (i.pel ?? TIPO[i.tipo].pel) * (1 + i.d) * 2.2) { i.susto = true; i.camino = true; const f = Math.sqrt(i.ms.length / 10); return encontrar(M, i, rnd(M) < 0.75 ? { esp: 'filo', n: Math.max(2, Math.round(ent(M, 2, 5) * f)) } : { esp: 'mogro', n: Math.max(1, Math.round(ent(M, 1, 2) * f * 0.6)) }); }
      if (i.t >= i.d) { if (i.en) { if (i.man && !p.man.some((m) => m.id === i.man)) return volver(M, i, 'Cuando llegaron, ya no había nada.'); return encontrar(M, i, { esp: i.en.esp, n: i.en.n, clan: i.en.clan }); } if (i.tipo === 'caravana') { i.fase = 'vuelta'; i.t = 0; i.entrego = true; const q = i.carga; llegarCarga(M, i); i.carga = {}; dice(M, i, `Entregaron todo en ${M.pueblos[i.a].n}.`, 'bien'); return q; } i.fase = 'tarea'; i.t = 0; dice(M, i, `Llegan: ${i.obj}.`); }
    } else if (i.fase === 'tarea') {
      if (i.t >= i.trab) { if (i.tipo === 'explorar') hallar(M, i); else { const q = rendir(M, i), l = p.lug.find((z) => z.id === i.lug); if (l) l.ab = Math.max(0, l.ab - q * (metodo(M, deTipo(i.tipo)).g || 1)); i.carga[TIPO[i.tipo].rec] = q; if (l) { i.fte = l.k; i.mug = mugre(p, l); } dice(M, i, `Juntaron ${Math.round(q)} de ${REC[TIPO[i.tipo].rec].toLowerCase()}.`, 'bien'); } if (i.fase === 'tarea') volver(M, i); }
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
  function llegarCarga(M, i) { const d = M.pueblos[i.a]; for (const k in i.carga) entra(d, k, i.carga[k], 'otros', i.mug ?? 0.1); }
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
    else if (u < 0.86) { const fal = Object.keys(LUG).filter((k) => k !== 'campo' && k !== 'rio' && k !== 'pozoa' && hay(p, k) && !Object.keys(TRAE).some((z) => TRAE[z] === k && !M.sabe[z])), k = rnd(M) < 0.6 ? fal.map((q) => [q, p.lug.filter((l) => l.k === q).reduce((s, l) => s + l.ab / l.max / (0.3 + l.d), 0)]).sort((a, b) => a[1] - b[1])[0][0] : de(M, fal), l = sitio(M, p, k, lim((k === 'manantial' ? 0.06 + rnd(M) * 0.6 : 0.25 + rnd(M) * 0.5) - r * 0.02, k === 'manantial' ? 0.04 : 0.15, 1)); l.max = l.ab = Math.round(l.max * 1.3); dice(M, i, `Encuentran un lugar nuevo: ${l.n}.`, 'bien'); nota(M, 'bien', `${p.n} ahora conoce ${l.n}.`); }
    else dice(M, i, 'Caminaron mucho y no encontraron nada.');
  }

  // ---------- el pueblo se organiza solo ----------
  // ---------- mudar un pueblo ----------
  // Todo lo que conocen queda donde está: cambia la distancia desde el lugar nuevo.
  const desde = (l, z) => { const x = Math.cos(rumbo(z)) * z.d - Math.cos(rumbo(l)) * l.d, y = Math.sin(rumbo(z)) * z.d - Math.sin(rumbo(l)) * l.d; return z === l ? { d: 0.03, an: rumbo(l) } : { d: Math.max(0.03, Math.hypot(x, y)), an: Math.atan2(y, x) }; };
  const FIJO = { cisternas: 1, canal: 1 }, PIERDE = { ...FIJO, filtros: 0.3, odres: 0.05, arena: 0.6, agua: 0.4, vasijas: 0.2, lena: 0.5, piedra: 0.5, arcilla: 0.5, mena: 0.5, estano: 0.5, mhierro: 0.5, carbon: 0.3, frutos: 0.1, carne: 0.1, pescado: 0.1, grano: 0.15, seco: 0.05 }, OBRA = { campo: 'siembra', pozoa: 'excava' };
  function mudanza(M, p, l) {
    const f = M.sabe.trineo ? 0.6 : 1, pi = {}; for (const k in PIERDE) { const v = p.st[k] * (FIJO[k] || PIERDE[k] * f); if (v >= 1) pi[k] = v; }
    const lug = p.lug.filter((z) => !OBRA[z.k]).map((z) => ({ l: z, antes: z.d, ...desde(l, z) })), da = lug.filter((z) => FUENTE[z.l.k] && z.d < 0.5).reduce((a, z) => a + z.l.reg, 0);
    return { dias: Math.ceil(1 + viaje(M, l.d) * 4), pierde: pi, lug, da, alcanza: da >= p.pob * 1.15, animo: -10 };
  }
  function mudar(M, p, id) { const l = p.lug.find((z) => z.id === id); if (!l || p.mud || l.d < 0.05) return false; const m = mudanza(M, p, l); if (!m.alcanza) return false; p.mud = { l: id, t: M.t, h: M.t + m.dias }; nota(M, 'ojo', `${p.n} empieza a mudarse junto a ${l.n}.`); return true; }
  function asentar(M, p) {
    const l = p.lug.find((z) => z.id === p.mud.l); delete p.mud; if (!l) return; const m = mudanza(M, p, l); for (const k in m.pierde) gasta(p, k, m.pierde[k], 'mudar'); p.x += Math.cos(rumbo(l)) * l.d * 1.4; p.y += Math.sin(rumbo(l)) * l.d * 1.4; for (const z of m.lug) { z.l.d = Math.min(1.3, z.d); z.l.an = z.an; }
    p.lug = p.lug.filter((z) => !OBRA[z.k]); for (const k in OBRA) if (M.sabe[OBRA[k]] && hay(p, k)) { const z = sitio(M, p, k, CERCA[OBRA[k]]); z.ab = z.max * 0.25; }
    p.suc = 0.03; p.animo = Math.max(0, p.animo + m.animo); p.cag = convieneAgua(M, p); nota(M, 'bien', `${p.n} ya vive junto a ${l.n}.`);
  }

  function organizar(M, p) {
    if (p.mud && diasDe(M, p, 'agua') > 1.1 && diasDe(M, p, 'comida') > 1) return; // mientras se mudan nadie sale, salvo por hambre o sed
    let lib = libres(M, p.i).length, fuera = 0, W = 0, A = lib; const fx = {}, va = {}, w = {}, n = p.pob; for (let i = 0; i < M.P.n; i++) if (M.P.of[i] && M.P.of[i] <= CALLE.length && M.P.pu[i] === p.i && !M.P.inc[i] && !M.P.fie[i] && M.P.sal[i] > 45) { const k = tipoDe(OFI[M.P.of[i] - 1]); fx[k] = (fx[k] || 0) + 1; A++; }
    for (const i of M.inc) if (i.pu === p.i && i.fase !== 'fin') { va[i.tipo] = (va[i.tipo] || 0) + i.ms.length; fuera += i.ms.length; } A += fuera; if (lib < 4 && !Object.keys(fx).length) return;
    for (const q of CALLE) { const t = tipoDe(q), u = apuro(M, p, q); let b = pesoDe(M, p, q); if (!b && u > 2 && (q === 'agua' || (q === 'frutos' && diasDe(M, p, 'comida') < 0.6))) b = 1; if (!b) continue; if (TIPO[t].lug) { const L = lugarPara(M, p, TIPO[t].lug); if (!L || L.ab < L.max * 0.04) continue; } else if (q === 'carne' && !p.man.length) continue; W += w[q] = b * u; }
    const cap = Math.max(8, Math.round(n * 0.13)), q = Object.keys(w).map((k) => { const t = tipoDe(k), m = Math.max((A * 0.92 * w[k]) / W, fx[t] || 0); return [k, t, m, (m - (va[t] || 0)) / m + (apuro(M, p, k) > 2 ? 2 : 0)]; }).sort((a, b) => b[3] - a[3]);
    for (const [k, t, m] of q) {
      const f = fx[t] || 0, falta = Math.round(m - (va[t] || 0)), tope = Math.max(0, lib - 2) + f; if (!esHora(M, p, k)) continue;
      if (k === 'explorar') { if (!va.explorar && tope > 4 && rnd(M) < 0.05 + m * 0.02 && lanzar(M, { pu: p.i, tipo: t, n: Math.min(tope, Math.max(4, Math.min(8, Math.round(m)))) })) lib -= Math.max(0, 5 - f); continue; }
      if (k === 'carne') { // cazar: una presa a la medida del grupo
        const cc = comoDe(M, 'carne'), mx = Math.min(tope, Math.max(falta * 1.6, falta > 0 ? 9 : 0)); if (mx < 6) continue; const l = p.man.filter((z) => z.esp !== 'filo' && (!cc || (cc === 'chica' ? z.esp === 'salton' : z.esp !== 'salton')) && !M.inc.some((i) => i.man === z.id)).map((z) => { const E = ESP[z.esp], nec = Math.ceil(z.esp === 'salton' ? z.n * 0.7 : z.esp === 'mogro' ? 5 + Math.ceil(z.n * 3.6) : 90); return [z, nec, Math.min(E.carne * z.n, nec * 20) / nec / (0.5 + z.d)]; }).filter((z) => z[1] <= mx).sort((a, b) => b[2] - a[2]);
        for (const z of l.slice(0, 3)) { if (z[0].esp === 'coloso' && cc !== 'coloso') continue; const i = lanzar(M, { pu: p.i, tipo: 'cazar', n: z[1], man: z[0].id, arma: true }); if (!i) continue; /* quien guía mira las chances antes de salir */ if (estimar(M, i, 16).exito < 0.5) { deshacer(M, i); M.tot.inc--; continue; } partir(M, i); lib -= Math.max(0, z[1] - f); break; } continue; }
      if (m < 3 && rnd(M) > m * 0.1) continue; const c = Math.min(Math.max(3, falta), Math.max(apuro(M, p, k) > 2 ? cap * 2 : cap, f), tope); if (falta < Math.min(3, m) || falta < m * 0.2 || c < 3) continue; if (lanzar(M, { pu: p.i, tipo: t, n: c })) { lib -= Math.max(0, c - f); fx[t] = Math.max(0, f - c); }
    }
    // Lo que una tierra no da, otro pueblo lo manda.
    if (rnd(M) < 0.35 && !M.inc.some((i) => i.tipo === 'caravana' && i.a === p.i)) for (const k of MANDA) { const ne = QUIERE[k] ? QUIERE[k] * 0.3 : 0.1; if (!existe(M, k) || p.st[k] > n * ne || (!SALE[k] && rica(p, k))) continue; const o = M.pueblos.filter((z) => z !== p && z.st[k] > 15 + z.pob * ne * 2 && libres(M, z.i).length > 12).sort((a, b) => b.st[k] - a.st[k])[0]; if (o) { lanzar(M, { pu: o.i, tipo: 'caravana', n: 6, a: p.i, que: [k] }); break; } }
    if (diasDe(M, p, 'comida') < 1 && !M.inc.some((i) => i.tipo === 'caravana' && i.a === p.i)) { const o = M.pueblos.filter((z) => z !== p && diasDe(M, z, 'comida') > (diasDe(M, p, 'comida') < 0.4 ? 2 : 3.5) && libres(M, z.i).length > 14).sort((a, b) => comida(b) - comida(a))[0]; if (o) lanzar(M, { pu: o.i, tipo: 'caravana', n: Math.min(40, Math.max(8, Math.round(o.pob * 0.06))), a: p.i, que: COMIDA.filter((k) => o.st[k] > 20) }); }
  }

  // ---------- un día ----------
  // Lo que se trabaja dentro de cada pueblo: limpiar, conservar, tallar, cocer, fundir.
  const guardaF = (M, p) => (1 - 0.5 * llena(p, 'vasijas')) * ef(M, p, 'agua', 'guardar', 'rancia');
  // RIESGO: chance de enfermarse en un día tomando solo agua mala. Con mejor agua baja en proporción.
  const RIESGO = 0.028, PUDRE = { carne: 0.14, pescado: 0.17, frutos: 0.05, grano: 0.008 };
  // De qué está hecho el ánimo al que tiende cada pueblo. La guía muestra estas mismas partes.
  const animoDe = (M, p) => [['Base', 50], ['Comida', (p.ham || 0) < 0.05 ? 16 : -p.ham * 60], ['Agua', (p.sed || 0) < 0.05 ? 6 + ef(M, p, 'agua', 'servir', 'ani', 0) : -p.sed * 45], ['Frío', -(p.frio || 0) * 20], ['Lavarse y cocinar', 4 * us(p, 'lavarse') + 2 * us(p, 'cocinar')], ['Costumbres', ef(M, p, 'frutos', 'comer', 'ani', 0) + ef(M, p, 'carne', 'repartir', 'ani', 0) + ef(M, p, 'lena', 'fuego', 'ani', 0)], ['Viven amontonados', -lim((p.pob - (M.sabe.casa ? 2600 : 1300)) / 40, 0, 30)], ['Quien lidera', p.lider && idx(M, p.lider) >= 0 ? mando(M, idx(M, p.lider)) * 1.6 : -6]];
  // ---------- cómo está cada pueblo ----------
  // Cada parte va de 0 a 100 y pesa distinto. Una parte muy mala arrastra todo: sin agua no importa que el resto esté bien.
  const ESTADO = ['Grave', 'Mal', 'Justo', 'Bien'], grado = (v) => (v < 35 ? 0 : v < 55 ? 1 : v < 75 ? 2 : 3);
  const junta = (l) => { const t = l.reduce((a, z) => a + z.v * z.w, 0), v = Math.round(Math.min(t, Math.min(...l.map((z) => z.v)) + 20)); return { v, g: grado(v), l: l.map((z) => ({ ...z, v: Math.round(z.v), g: grado(z.v) })) }; };
  const enfA = (p) => (p.fi ?? p.ha.at(-1)?.f ?? 0) / Math.max(1, p.pob);
  function estadoAgua(M, p) {
    const d = diasDe(M, p, 'agua'), s = (p.salA.agua - p.entA.agua) / Math.max(1, p.pob), baja = s > 0.1 && d / s < 6 ? 20 : 0;
    return junta([{ k: 'can', n: 'Cantidad', w: 0.4, v: lim((d / 4) * 100 - baja, 0, 100), x: d }, { k: 'cal', n: 'Calidad', w: 0.3, v: lim(100 - ((p.turb || 0) / 0.35) * 100, 0, 100), x: 1 - (p.turb || 0) }, { k: 'enf', n: 'Enfermos', w: 0.3, v: lim(100 - (enfA(p) / 0.05) * 100, 0, 100), x: enfA(p) }]);
  }
  function estado(M, p) {
    const a = estadoAgua(M, p), c = diasDe(M, p, 'comida'), l = diasDe(M, p, 'lena');
    return junta([{ k: 'agua', n: 'Agua', w: 0.3, v: a.v }, { k: 'comida', n: 'Comida', w: 0.3, v: lim((c / 4) * 100, 0, 100), x: c }, { k: 'lena', n: 'Leña', w: 0.1, v: estacion(M) === 3 ? lim((l / 5) * 100, 0, 100) : lim(40 + l * 12, 0, 100), x: l }, { k: 'animo', n: 'Ánimo', w: 0.15, v: lim((p.animo - 10) * 1.6, 0, 100), x: p.animo }, { k: 'salud', n: 'Salud', w: 0.15, v: lim(100 - (p.deb || 0) * 500, 0, 100), x: p.deb || 0 }]);
  }
  function taller(M) {
    const P = M.P, c = M.pueblos.map(() => ({})); for (let i = 0; i < P.n; i++) if (P.of[i] > CALLE.length + 1 && !P.inc[i] && !P.fie[i]) { const k = OFI[P.of[i] - 1], z = c[P.pu[i]]; z[k] = (z[k] || 0) + 1; }
    for (const p of M.pueblos) { p.cob = {}; p.hizo = {}; if (!p.pob) continue; for (const k of PASOS) { const [q, e] = k.split('.'), o = paso1(M, q, e), w = c[p.i][k] || 0; if (!o.ge || !w || !sirve(M, o)) continue;
      if (o.hace) { const n = Math.min(w * o.u * (M.raza === 'ilmenes' ? 1.15 : 1), puedeHacer(M, p, o)); if (n <= 0) continue; for (const r in o.rec) gasta(p, r, n * o.rec[r], 'h:' + o.hace); entra(p, o.hace, n, 'hecho'); p.hizo[k] = n; cuenta(M, o.hace, n); }
      else { let b = Math.min(1, (w * o.ge) / p.pob, tieneP(p, o)); for (const r in o.ga || {}) { const g = o.ga[r] * p.pob * b, h = Math.min(g, Math.max(0, p.st[r])); if (g) b *= h / g; gasta(p, r, h, 'p:' + k); } p.cob[k] = b; } }
      for (const k in ROMPE) { const q = p.st[k] * ROMPE[k] * (k === 'vasijas' ? ef(M, p, 'arcilla', 'amasar', 'dura') : k === 'ropa' ? ef(M, p, 'cuero', 'curtir', 'dura') * (1 - 0.4 * us(p, 'curtir')) : 1); gasta(p, k, q, 'rompe'); }
      // El agua: se limpia la que entró ayer, la lluvia suma y la guardada se va poniendo rancia.
      cuadra(p); const ca = p.cob['agua.limpiar'] || 0, lo = paso1(M, 'agua', 'limpiar'), tr = Math.min(p.st.agua, (p.traeE || 0) * ca), qu = tr * ((lo.tarda || 0) / 24), ap = qu > 1 ? lim((p.pob - (p.st.agua - qu)) / qu, 0, 1) : 0, li = p.malaE * (1 - ef(M, p, 'agua', 'limpiar', 'fie')) * (1 - ap); p.repo = qu * (1 - ap); p.traeE = 0; if (lo.pierde && sirve(M, lo) && p.st.agua > p.pob * 1.5) gasta(p, 'agua', tr * lo.pierde * (1 - ap), 'p:agua.limpiar'); const pa = p.mala > 0 ? Math.min(1, li / p.mala) : 0; for (let i = 1; i < 4; i++) { const v = p.q[i] * pa; p.q[i] -= v; p.q[0] += v; } pesa(p); p.limA += (Math.min(li, p.malaE) - p.limA) * 0.3; p.malaEA += (p.malaE - p.malaEA) * 0.3; p.malaE = 0;
      p.ranA += (baja(p.q, guardaF(M, p)) - p.ranA) * 0.3; pesa(p); p.peorA += (p.peorE - p.peorA) * 0.3; p.peorE = 0; const ll = ef(M, p, 'agua', 'guardar', 'lluvia', 0); if (ll && M.sequia <= M.t) entra(p, 'agua', Math.min(p.pob * ll * [1, 0.4, 1.3, 0.5][estacion(M)], Math.max(0, tope(M, p, 'agua') - p.st.agua)), 'lluvia', 0.02); }
  }
  function diario(M) {
    const P = M.P, est = estacion(M), S = M.pueblos, A = S.map(() => ({ ad: 0, po: 0, fi: 0, de: 0 })), mu = []; M.dia = Math.floor(M.t); if (M.dia % ANIO === 0 && M.dia) { M.viv.anios = M.dia / ANIO; nota(M, 'ojo', `Empieza el año ${anio(M)}. Son ${pob(M)}.`); }
    M.beb = M.pueblos.reduce((a, p) => a + us(p, 'animales') * p.pob, 0) / Math.max(1, pob(M)); taller(M); for (const p of S) {
      const n = p.pob, ag = Math.min(p.st.agua, n); p.turb = p.st.agua > 0 ? p.mala / p.st.agua : p.sucia; gasta(p, 'agua', ag, 'tomar'); p.sed = n ? 1 - ag / n : 0; p.turb += (p.sucia - p.turb) * p.sed * 0.5; usar(M, p, n); const fa0 = n * 0.95 * ef(M, p, 'frutos', 'comer', 'come') * (1 - 0.1 * us(p, 'cocinar')); let falta = fa0; for (const k of ['carne', 'pescado', 'frutos', 'grano', 'seco']) { const al = k === 'grano' ? ef(M, p, 'grano', 'moler', 'llena') : 1, q = Math.min(p.st[k], falta / al); gasta(p, k, q, 'comer'); falta -= q * al; } p.ham = n ? falta / fa0 : 0;
      const le = Math.min(p.st.lena, n * gastoLena(M, p)), frio = n ? 1 - le / (n * gastoLena(M, p)) : 0; gasta(p, 'lena', le, 'quemar'); if (est === 3 && frio > 0.4 && M.viv.fa !== anio(M)) { M.viv.fa = anio(M); cuenta(M, 'frio', 1); } p.frio = est === 3 ? frio * (1 - llena(p, 'ropa') * 0.7 * (paso1(M, 'cuero', 'vestir').cal || 0.5)) : 0;
      for (const [k, v] of Object.entries(PUDRE)) { const q = p.st[k] * v * (k === 'grano' ? ef(M, p, 'grano', 'guardar', 'rot') : 1); gasta(p, k, q, 'pudre'); cuenta(M, 'podrido', q); }
      // El río se va ensuciando de a poco con la gente que vive ahí. En un lugar nuevo empieza casi limpio.
      p.suc ??= p.sucia; p.suc += ((n / 1400) * (M.sabe.letrina ? 0.5 : 1) * (1 - 0.3 * us(p, 'baldear')) * (1 - 0.15 * us(p, 'lavarse')) - p.suc) * 0.08; p.cag = convieneAgua(M, p); p.sucia = lim(p.suc * (M.sequia > M.t ? 1.7 : 1) * (comoDe(M, 'agua', p) !== 'orilla' ? 0.5 : 1), 0.02, 0.9); if (p.mud && M.t >= p.mud.h) asentar(M, p);
      for (const l of p.lug) l.ab = Math.min(l.max, l.ab + l.reg * (l.k === 'frutal' ? (M.sabe.semilla ? 2 : 1) * [1.3, 1.5, 1, 0.2][est] * (M.sequia > M.t ? 0.4 : 1) : l.k === 'campo' ? (1 + 1.5 * us(p, 'regar')) * [1, 1.4, 1.4, 0.2][est] * (M.sequia > M.t ? 0.5 : 1) : 1)); p.fm = ef(M, p, 'hierbas', 'cuidar', 'fie') * (1 - 0.35 * us(p, 'lavarse')); p.cu = Math.min(0.9, ef(M, p, 'agua', 'servir', 'cuida', 0) + ef(M, p, 'hierbas', 'cuidar', 'cuida', 0)); const mt = animoDe(M, p).reduce((a, z) => a + z[1], 0); p.animo = lim(p.animo + (mt - p.animo) * 0.12, 0, 100); for (const k in REC) { p.entA[k] += (p.ent[k] - p.entA[k]) * 0.3; p.salA[k] += (p.sal[k] - p.salA[k]) * 0.3; p.ent[k] = p.sal[k] = 0; } suaviza(p.us, p.usA); suaviza(p.vi, p.viA); for (const k in REC) { const z = (p.tiA[k] || 0) * 0.7 + (p.ti[k] || 0) * 0.3; if (z > 0.5) p.tiA[k] = z; else delete p.tiA[k]; } p.ti = {};
    }
    let en = 0; for (let i = 0; i < P.n; i++) {
      const p = S[P.pu[i]], e = (M.t - P.nac[i]) / ANIO, a = A[P.pu[i]]; a.po++; if (e >= ADULTO && e < 18) a.ad++; let d = 0; if (p.ham > 0.15) d += p.ham * 9; if (p.sed > 0.15) d += p.sed * 16; if (p.frio > 0.3) d += p.frio * 5; const id = P.id[i];
      if (P.fie[i]) { en++; a.fi++; P.fie[i]--; if (P.fie[i] && p.cu && rnd(M) < p.cu) P.fie[i]--; const re = p.st.remedio >= 0.15; if (re) gasta(p, 'remedio', 0.15, 'curar'); d += (re ? 4 : 8) * (1 - p.cu * 0.4); } else if (!M.calma && rnd(M) < p.turb * (p.fm ?? 1) * RIESGO * (rasgo(id) === 7 ? 0.3 : 1)) { P.fie[i] = ent(M, 3, 7); cuenta(M, 'enfermos', 1); } else if (!d) d = -9; const v = P.sal[i] - d * (e < 1 || e > 20 ? 1.35 : 1); if (v < 60) a.de++; if (v <= 0) mu.push([id, P.fie[i] ? 'fiebre' : p.sed > 0.15 ? 'sed' : p.ham > 0.15 ? 'hambre' : p.frio > 0.3 ? 'frío' : 'heridas']); else P.sal[i] = Math.min(100, v); if (e > 19 && rnd(M) < (e - 18) * 0.0016) mu.push([id, 'vejez']);
    }
    M.hoy.en = en; oficios(M); for (const [id, c] of mu) muere(M, id, c);
    for (const p of S) { const na = pois(() => rnd(M), A[p.i].ad * 0.0235 * lim(1 - p.ham * 3, 0, 1) * lim(0.25 + Math.min(diasDe(M, p, 'comida'), diasDe(M, p, 'agua') * 1.5) * 0.5, 0.25, 1) * ef(M, p, 'carne', 'repartir', 'cria') * lim((p.animo - 18) / 45, 0.05, 1.25) * (est === 0 ? 1.3 : 1)); for (let k = 0; k < na; k++) nace(M, p.i, 0); p.pob += na; M.hoy.na += na; M.tot.na += na; cuenta(M, 'nacidos', na); if (!p.lider || idx(M, p.lider) < 0) elegirLider(M, p); p.ad = A[p.i].ad; p.fi = A[p.i].fi; p.deb = A[p.i].de / Math.max(1, p.pob); p.hp.push(p.pob); if (p.hp.length > 80) p.hp = p.hp.filter((_, z) => z % 2); p.ha.push({ t: Math.round(M.t), a: Math.round(p.st.agua), m: Math.round(p.mala), q: p.q.map(Math.round), e: Math.round(p.entA.agua), s: Math.round(p.salA.agua), x: +(p.turb || 0).toFixed(3), f: A[p.i].fi }); if (p.ha.length > 80) p.ha = p.ha.filter((_, z) => z % 2); }
    manadas(M); for (const c of M.clanes) c.gente *= 1.0035; pensar(M); foto(M); M.hoy.na = M.hoy.mu = 0;
  }
  const flujo = (M, c) => { const o = {}; for (const k in REC) { const v = Math.round(M.pueblos.reduce((s, p) => s + p[c][k], 0)); if (v) o[k] = v; } return o; };
  function foto(M) { const r = {}; for (const k in REC) r[k] = Math.round(suma(M, k)); const h = M.hist; h.d.push({ t: Math.round(M.t * 10) / 10, p: pob(M), c: +dias(M, 'comida').toFixed(2), a: +dias(M, 'agua').toFixed(2), m: Math.round(animo(M)), na: M.hoy.na, mu: M.hoy.mu, en: M.hoy.en, r, w: Math.round(M.pueblos.reduce((s, p) => s + p.mala, 0)), q: [0, 1, 2, 3].map((i) => Math.round(M.pueblos.reduce((s, p) => s + p.q[i], 0))), x: +(M.pueblos.reduce((s, p) => s + (p.turb || 0) * p.pob, 0) / Math.max(1, pob(M))).toFixed(3), e: flujo(M, 'entA'), s: flujo(M, 'salA') }); if (h.d.length > 240) h.d = h.d.filter((_, i) => i % 2 === 1 || i > 200); }
  const avance = (M, k) => { const v = IDEAS[k][3]; let s = 0, n = 0; for (const q in v) { s += Math.min(1, (M.viv[q] || 0) / v[q]); n++; } return s / n; };
  const posibles = (M) => Object.keys(IDEAS).filter((k) => !M.sabe[k] && IDEAS[k][2].every((r) => M.sabe[r]));
  // Lo que se aparta para probar cada idea. Las que no piden nada son solo de pensar.
  const COSTO = { lanza: { lena: 30, piedra: 15 }, cesta: { hierbas: 10 }, cuerda: { cuero: 30 }, conteo: {}, rastreo: {}, antorcha: { lena: 60 }, secado: { carne: 60, lena: 40 }, aguaclara: {}, lavarse: {}, remedio: { hierbas: 30 }, arco: { lena: 40, cuero: 20 }, red: { cuero: 50 }, trineo: { lena: 80, cuero: 30 }, vasija: { arcilla: 80, lena: 60 }, hervir: { lena: 120, vasijas: 10 }, jefatura: {}, semilla: { frutos: 150 }, siembra: { frutos: 300 }, letrina: { piedra: 80 }, pulido: { piedra: 150 }, domar: { frutos: 300, cuero: 40 }, riego: { piedra: 200, arcilla: 100 }, casa: { arcilla: 400, lena: 200 }, filtro: { arena: 40, carbon: 20, vasijas: 5 }, excava: { piedra: 150, lena: 100 }, cisterna: { piedra: 300, arcilla: 150 }, ahumado: { lena: 100, seco: 40 }, carbon: { lena: 250 }, aguja: { cuero: 60 }, horno: { arcilla: 200, carbon: 40 }, molienda: { piedra: 120, grano: 100 }, pozo: { arcilla: 150, grano: 100 }, aislar: { lena: 150, remedio: 20 }, cobre: { carbon: 80, piedra: 100 }, bronce: { cobre: 40, carbon: 80 }, hierro: { bronce: 30, carbon: 200 } };
  const hondo = (k) => IDEAS[k][2].reduce((m, r) => Math.max(m, 1 + hondo(r)), 0), esfuerzo = (k) => 45 + Math.pow(hondo(k), 1.7) * 45;
  const faltaPara = (M, k) => Object.entries(COSTO[k]).filter(([q, v]) => suma(M, q) < v);
  function aPensar(M, k, n, auto) { let e = M.ens[k]; if (!e || !e.pago) { if (faltaPara(M, k).length) return false; for (const q in COSTO[k]) { const T = suma(M, q), v = COSTO[k][q]; for (const p of M.pueblos) { gasta(p, q, (p.st[q] / T) * v, 'ideas'); } } e = M.ens[k] = { n: 0, av: 0, pago: true }; } e.n = Math.max(0, n); e.auto = !!auto; oficios(M); return true; }
  // Cuánto avanza por día: las cabezas que lo piensan, y cuánto de eso ya vivió el pueblo.
  function ritmoIdea(M, k) { const e = M.ens[k]; if (!e?.n) return 0; const l = equipo(M, 'pensar'), N = Object.values(M.ens).reduce((s, q) => s + q.n, 0), c = l.reduce((s, id) => s + 0.5 + stat(M, id, 3) * 0.1 + (rasgo(id) === 4 ? 0.3 : 0), 0); return (c * (e.n / N) * (0.3 + 0.7 * avance(M, k)) * (M.raza === 'ilmenes' ? 1.5 : 1)) / esfuerzo(k); }
  function ocurre(M, k, b) { M.sabe[k] = Math.round(M.t); delete M.ens[k]; const w = nombre(M, M.P.id[b]); M.sabeQ = { ...(M.sabeQ || {}), [k]: w }; nota(M, 'idea', `A ${w}, de ${M.pueblos[M.P.pu[b]].n}, se le ocurrió algo: ${IDEAS[k][0].toLowerCase()}.`); M.fx.push({ k: 'idea', id: k, q: w }); if (TRAE[k]) M.pueblos.forEach((p) => hay(p, TRAE[k]) && sitio(M, p, TRAE[k], CERCA[k] || 0.3 + rnd(M) * 0.4)); oficios(M); }
  function pensar(M) {
    const P = M.P, l = equipo(M, 'pensar'), po = posibles(M); for (const k of Object.keys(M.ens)) { const e = M.ens[k]; e.av += ritmoIdea(M, k); if (e.av >= 1) { ocurre(M, k, l.length ? idx(M, de(M, l)) : ent(M, 0, P.n - 1)); return; } }
    if (M.solo && !Object.values(M.ens).some((e) => e.n)) { const k = po.filter((q) => avance(M, q) > 0.3 && !faltaPara(M, q).length).sort((a, b) => avance(M, b) - avance(M, a))[0]; if (k) aPensar(M, k, Math.max(2, Math.round(pob(M) / 160)), true); }
    for (const k of po) if (avance(M, k) >= 1 && rnd(M) < 0.05 / (1 + hondo(k))) { let b = ent(M, 0, P.n - 1); for (let z = 0; z < 60; z++) { const q = ent(M, 0, P.n - 1); if (edad(M, q) > 3 && stat(M, P.id[q], 3) > stat(M, P.id[b], 3)) b = q; } ocurre(M, k, b); return; }
  }

  // ---------- asuntos ----------
  const min = (s) => s.charAt(0).toLowerCase() + s.slice(1), may = (s) => s.charAt(0).toUpperCase() + s.slice(1), pct = (x) => Math.round(x * 100) + '%';
  const dar = (M, p, k, q) => { if (q > 0) entra(p, k, Math.min(q, Math.max(0, tope(M, p) - p.st[k])), 'asuntos', 0.1); else gasta(p, k, Math.min(-q, p.st[k]), 'asuntos'); };
  const enfermar = (M, p, f) => { const P = M.P; let n = 0; for (let i = 0; i < P.n; i++) if (P.pu[i] === p.i && !P.fie[i] && rnd(M) < f) { P.fie[i] = ent(M, 3, 7); n++; } cuenta(M, 'enfermos', n); return n; };
  const migrar = (M, a, b, n) => { const P = M.P, ad = [], ot = []; for (let i = 0; i < P.n; i++) if (P.pu[i] === a.i && !P.inc[i] && P.id[i] !== a.lider) { const e = edad(M, i); (e >= ADULTO && e < 19 && P.sal[i] > 50 ? ad : ot).push(i); } const na = Math.min(ad.length, n, Math.ceil(ad.length * lim((n / Math.max(1, a.pob)) * 1.15, 0.1, 0.6))), l = ad.slice(0, na).concat(ot.slice(0, Math.min(n - na, Math.ceil(na * 3)))), k = l.length; for (const i of l) P.pu[i] = b.i; a.pob -= k; b.pob += k; return k; };
  // si: cuándo puede aparecer · d: datos · x: texto · op: [texto, chance, si sale bien, si sale mal]
  const AS = {
    extranos: { de: 'Gente que llega', si: (M, p) => diasDe(M, p, 'comida') > 1.2, d: (M, p) => ({ n: Math.max(6, Math.round(p.pob * (0.05 + rnd(M) * 0.06))) }), t: (d) => `${d.n} extraños piden quedarse`, x: (d, p) => `Llegaron a ${p.n} con hambre. Dicen que huyen del frío. Traen brazos y también bocas.`, op: (M, p, d) => [['Que se queden', 0.8, () => { for (let i = 0; i < d.n; i++) { const j = nace(M, p.i, 3 + rnd(M) * 12); M.P.sal[j] = 75; } p.pob += d.n; return `${d.n} personas nuevas en ${p.n}.`; }, () => { for (let i = 0; i < d.n; i++) nace(M, p.i, 3 + rnd(M) * 12); p.pob += d.n; return `Se quedaron, pero traían fiebre: ${enfermar(M, p, 0.12)} se contagiaron.`; }], ['Darles comida y que sigan', 1, () => { dar(M, p, 'frutos', -d.n * 4); p.animo += 4; return 'Se fueron agradecidos. En el pueblo se habla bien de vos.'; }], ['Echarlos', 0.7, () => 'Se fueron sin pelear.', () => { p.animo -= 9; return 'Hubo golpes y mucha gente quedó avergonzada.'; }]] },
    pelea: { de: 'Disputa', si: (M, p) => p.pob > 90, d: (M, p) => ({ q: de(M, ['una cacería mal repartida', 'quién usa la mejor orilla del río', 'una choza que los dos dicen haber levantado', 'una deuda de cueros']) }), t: (d, p) => `Dos familias pelean en ${p.n}`, x: (d) => `Es por ${d.q}. Nadie quiere ceder y ya hay quien afila piedras.`, op: (M, p) => { const l = idx(M, p.lider), q = l < 0 ? 0.35 : lim(mando(M, l) / 11, 0.2, 0.92); return [[l < 0 ? 'Que lo arregle el más viejo' : `Que decida ${nombre(M, p.lider)}`, q, () => { p.animo += 5; if (l >= 0) M.P.man[l] = Math.min(255, M.P.man[l] + 15); return 'Los escuchó a los dos y quedaron en paz.'; }, () => { p.animo -= 8; return 'Ninguno aceptó. Ahora las dos familias están enojadas con quien manda.'; }], ['Repartir por partes iguales', 0.75, () => { p.animo += 2; return 'Nadie quedó contento, pero nadie siguió peleando.'; }, () => { p.animo -= 5; return 'Los dos se sienten robados.'; }], ['Que lo resuelvan peleando', 0.5, () => { p.animo += 1; return 'Ganó uno, perdió el otro y se terminó.'; }, () => { const P = M.P; for (let z = 0, k = 0; z < P.n && k < 6; z++) if (P.pu[z] === p.i && edad(M, z) > 4 && !P.inc[z]) { P.sal[z] = Math.min(P.sal[z], 35); k++; } cuenta(M, 'heridos', 6); p.animo -= 10; return 'Se metieron los primos. Hay seis personas con heridas.'; }]]; } },
    filos: { de: 'Peligro', si: (M, p) => p.pob > 60, d: (M, p) => ({ n: Math.max(3, Math.round(ent(M, 3, 6) * Math.sqrt(p.pob / 170))) }), t: (d, p) => `${d.n} filos rondan ${p.n}`, x: () => 'Huelen la carne guardada. Hace dos noches que nadie duerme.', op: (M, p, d) => { const k = Math.min(libres(M, p.i).length, Math.max(8, d.n * 4)); return [[`Salir a buscarlos con ${k}`, null, () => { const q = { id: ++M.nid, esp: 'filo', n: d.n, d: 0.2, fin: M.t + 5 }; p.man.push(q); const i = lanzar(M, { pu: p.i, tipo: 'cazar', man: q.id, n: k, mia: true }); return i ? 'El grupo ya salió. Lo ves en Incursiones.' : 'No había nadie para mandar.'; }], ['Encender fuegos toda la noche', M.sabe.antorcha ? 0.9 : 0.65, () => { dar(M, p, 'lena', -p.pob * 0.5); return 'El fuego los mantuvo lejos.'; }, () => { dar(M, p, 'lena', -p.pob * 0.5); dar(M, p, 'carne', -p.pob * 0.8); p.animo -= 5; return 'Entraron igual y se llevaron carne.'; }], ['Tirarles carne lejos', 0.75, () => { dar(M, p, 'carne', -d.n * 9); return 'Comieron y se fueron.'; }, () => { dar(M, p, 'carne', -d.n * 9); p.animo -= 4; return 'Comieron. Y ahora saben dónde hay más.'; }]]; } },
    agua: { de: 'Salud', si: (M, p) => p.turb > 0.14 && p.sucia > 0.1 && p.lug.some((q) => q.k === 'rio' && q.d < 0.26), d: () => ({}), t: (d, p) => `El agua de ${p.n} huele mal`, x: (d, p) => `Son ${p.pob} y todo termina en el río. Las crías son las primeras en caer.`, op: (M, p) => [['Mover el lugar donde sacan agua', 0.85, () => { const l = p.lug.filter((q) => q.k === 'rio').sort((a, b) => a.d - b.d)[0]; l.d = Math.max(l.d, Math.min(0.3, l.d + 0.06)); p.animo += 3; return 'Caminan más, pero el agua es clara.'; }, () => { enfermar(M, p, 0.05); return 'Tarde: la fiebre ya había empezado.'; }], ['Que cada familia se arregle', 0.4, () => 'Por ahora no pasó nada.', () => `${enfermar(M, p, 0.14)} personas con fiebre en ${p.n}.`]] },
    fundar: { de: 'Crecimiento', si: (M, p) => p.pob > 520 && M.pueblos.length < 24 && p.ad > p.pob * 0.13 && libres(M, p.i).length > 40, peso: (M, p) => 1 + p.pob / 500, d: (M, p) => ({ n: Math.round(p.pob * 0.36) }), t: (d, p) => `Quieren fundar otro pueblo`, x: (d, p) => `En ${p.n} ya no entran. ${d.n} personas quieren irse a un valle que encontraron los rastreadores, con río propio y sin tanta gente.`, op: (M, p, d) => [[`Que vayan los ${d.n}`, 0.88, () => fundar(M, p, d.n, 1), () => { const r = fundar(M, p, d.n, 0.5); return `${r} El viaje fue duro: llegaron con la mitad de las provisiones.`; }], ['Que vaya la mitad', 0.94, () => fundar(M, p, Math.round(d.n / 2), 1), () => fundar(M, p, Math.round(d.n / 2), 0.5)], ['Que se queden', 1, () => { p.animo -= 6; return 'Se quedan, apretados y de mal humor.'; }]] },
    sequia: { de: 'Clima', si: (M) => M.sequia < M.t - 30 && estacion(M) === 1, peso: () => 1.5, d: () => ({}), t: () => 'Hace días que no llueve', x: () => 'El río bajó y los frutos se secan en la rama. Los viejos dicen que puede durar.', op: (M) => [['Guardar agua y comer menos', 0.8, () => { M.sequia = M.t + 7; M.pueblos.forEach((p) => { dar(M, p, 'agua', p.pob * 1.5); p.animo -= 4; }); return 'Ajustaron todo. Va a doler menos.'; }, () => { M.sequia = M.t + 10; M.pueblos.forEach((p) => (p.animo -= 6)); return 'Cuesta que todos cumplan.'; }], ['Seguir como siempre', 0.35, () => { M.sequia = M.t + 4; return 'Volvió a llover antes de lo pensado.'; }, () => { M.sequia = M.t + 13; M.pueblos.forEach((p) => dar(M, p, 'frutos', -p.st.frutos * 0.3)); return 'La sequía se queda. Se perdió un tercio de los frutos.'; }]] },
    fiesta: { de: 'Ánimo', si: (M, p) => diasDe(M, p, 'comida') > 4, d: () => ({}), t: (d, p) => `${p.n} quiere hacer una fiesta`, x: () => 'Hay comida guardada y hace mucho que nadie canta.', op: (M, p) => [['Que coman y canten', 0.9, () => { dar(M, p, 'carne', -p.pob * 0.5); dar(M, p, 'frutos', -p.pob * 0.9); p.animo += 14; return 'Duró tres noches. Nacieron canciones y, seguro, más crías.'; }, () => { dar(M, p, 'frutos', -p.pob * 1.8); p.animo += 7; return 'Se les fue la mano con la comida.'; }], ['Mejor guardar', 1, () => { p.animo -= 3; return 'Nadie protesta en voz alta.'; }]] },
    lider: { de: 'Mando', si: (M, p) => p.lider && p.pob > 120, d: (M, p) => { let b = -1, bv = 0; for (let z = 0; z < 80; z++) { const i = ent(M, 0, M.P.n - 1); if (M.P.pu[i] === p.i && edad(M, i) > 3 && edad(M, i) < 9 && M.P.id[i] !== p.lider) { const v = mando(M, i); if (v > bv) { bv = v; b = i; } } } return { q: b < 0 ? p.lider : M.P.id[b] }; }, t: (d, p, M) => `${nombre(M, d.q)} quiere liderar ${p.n}`, x: (d, p, M) => `Dice que ${nombre(M, p.lider)} ya no escucha a nadie. Tiene gente que le cree.`, op: (M, p, d) => { const a = idx(M, p.lider), b = idx(M, d.q), ma = a < 0 ? 3 : mando(M, a), mb = b < 0 ? 3 : mando(M, b); return [[`Que lidere ${nombre(M, d.q)} (mando ${mb.toFixed(0)})`, lim(0.45 + mb / 20, 0, 0.95), () => { p.lider = d.q; p.animo += 5; return 'El cambio fue tranquilo.'; }, () => { p.lider = d.q; p.animo -= 8; return 'Tomó el mando, pero la mitad del pueblo no le habla.'; }], [`Sostener a ${nombre(M, p.lider)} (mando ${ma.toFixed(0)})`, lim(0.35 + ma / 16, 0, 0.95), () => { p.animo += 2; return 'Quedó claro quién manda.'; }, () => { p.animo -= 7; return 'Los enojos siguen, ahora en voz baja.'; }]]; } },
    encuentro: { de: 'Otro clan', si: () => false, d: () => ({}), t: (d, p, M) => `Encontraron a ${clan(M, d).n}`, x: (d, p, M) => `Son unos ${Math.round(clan(M, d).gente / 10) * 10}. Se miraron de lejos y nadie levantó un arma. Todavía.`, op: (M, p, d) => { const c = clan(M, d); return [['Mandarles un regalo', 0.8, () => { dar(M, p, 'cuero', -Math.min(20, p.st.cuero)); dar(M, p, 'carne', -Math.min(120, p.st.carne)); c.trato = lim(c.trato + 35, -100, 100); return `${c.n} aceptaron. Es un buen comienzo.`; }, () => { c.trato += 5; return 'Lo tomaron y se fueron sin decir nada.'; }], ['Mostrar las lanzas', 0.55, () => { c.trato -= 8; c.miedo = M.t + 40; return 'Entendieron. Por un tiempo no van a acercarse.'; }, () => { c.trato -= 30; return 'Lo tomaron como una amenaza.'; }], ['Dejarlos en paz', 1, () => 'Cada uno siguió su camino.']]; } },
    asalto: { de: 'Ataque', peso: () => 2.2, si: (M, p) => M.t > 30 && M.clanes.some((c) => c.trato < -12 && !(c.miedo > M.t)), d: (M, p) => { const c = de(M, M.clanes.filter((q) => q.trato < -12 && !(q.miedo > M.t))); c.ve = true; return { c: c.id, n: Math.max(6, Math.round(Math.min(c.gente * 0.35, p.pob * 0.2))) }; }, t: (d, p, M) => `${clan(M, d).n} vienen hacia ${p.n}`, x: (d, p) => `Son ${d.n} y vienen armados. Llegan antes de la noche.`, op: (M, p, d) => { const c = clan(M, d), L = libres(M, p.i).length, k = Math.min(L, Math.round(d.n * 1.6)); return [[`Defender con ${k} de los ${L} que están`, null, () => { const i = lanzar(M, { pu: p.i, tipo: 'defensa', n: Math.max(4, k), mia: true, clan: c.id }); if (!i) return 'No había nadie para defender.'; i.en = { esp: 'gente', n: d.n, n0: d.n, pv: d.n * 27, pv0: d.n * 27, clan: c.id }; return 'Se están juntando. Los ves en Incursiones.'; }], ['Pagarles para que se vayan', 0.85, () => { dar(M, p, 'carne', -p.st.carne * 0.5); dar(M, p, 'frutos', -p.st.frutos * 0.35); c.trato += 8; p.animo -= 6; return 'Se llevaron comida y se fueron riendo.'; }, () => { dar(M, p, 'frutos', -p.st.frutos * 0.6); p.animo -= 12; return 'Tomaron el pago y además saquearon.'; }], ['Esconderse en el monte', 0.6, () => { for (const r in REC) p.st[r] *= 0.75; p.animo -= 5; return 'Encontraron el pueblo vacío y se llevaron lo que pudieron.'; }, () => { for (const r in REC) p.st[r] *= 0.5; p.animo -= 14; return 'Se llevaron la mitad de todo.'; }]]; } },
    trueque: { de: 'Otro clan', si: (M) => M.clanes.some((c) => c.ve && c.trato > -10), d: (M, p) => { const c = de(M, M.clanes.filter((q) => q.ve && q.trato > -10)), ks = Object.keys(REC).filter((k) => existe(M, k) && !COMIDA.includes(k) && k !== 'agua' && !FIJO[k]), da = ks.sort((a, b) => p.st[a] - p.st[b])[0], pi = ['frutos', 'carne', 'lena', 'pescado'].sort((a, b) => p.st[b] - p.st[a])[0], q = Math.round(p.pob * 0.22) + 5; return { c: c.id, da, pi, q, qp: Math.round(q * 3.2) }; }, t: (d, p, M) => `${clan(M, d).n} quieren cambiar cosas`, x: (d, p) => `Ofrecen ${d.q} de ${REC[d.da].toLowerCase()} por ${d.qp} de ${REC[d.pi].toLowerCase()} de ${p.n}.`, op: (M, p, d) => { const c = clan(M, d); return [['Aceptar', 1, () => { if (p.st[d.pi] < d.qp) { c.trato -= 4; return 'No alcanzó para pagar. Se fueron molestos.'; } dar(M, p, d.pi, -d.qp); dar(M, p, d.da, d.q); c.trato = lim(c.trato + 14, -100, 100); return 'Trato hecho. Confían un poco más.'; }], ['Pedir el doble', 0.35, () => { dar(M, p, d.pi, -Math.min(d.qp, p.st[d.pi])); dar(M, p, d.da, d.q * 2); return 'Protestaron, pero aceptaron.'; }, () => { c.trato -= 10; return 'Se ofendieron y levantaron todo.'; }], ['No, gracias', 1, () => 'Otra vez será.']]; } },
    fiebre: { de: 'Salud', si: (M, p) => p.pob > 200 && p.sucia > 0.1, d: (M, p) => ({ n: enfermar(M, p, 0.05) }), t: (d, p) => `Fiebre en ${p.n}`, x: (d) => `${d.n} cayeron en una noche. Hay que decidir rápido.`, op: (M, p) => [['Separar a los enfermos', 0.8, () => { p.animo -= 4; return 'Duele, pero la fiebre no siguió.'; }, () => { p.animo -= 8; return `No alcanzó: ${enfermar(M, p, 0.06)} más.`; }], ['Gastar las hierbas', M.sabe.remedio ? 0.92 : 0.55, () => { dar(M, p, 'hierbas', -p.st.hierbas * 0.7); const P = M.P; let n = 0; for (let i = 0; i < P.n; i++) if (P.pu[i] === p.i && P.fie[i]) { P.fie[i] = 0; n++; } return `${n} se levantaron.`; }, () => { dar(M, p, 'hierbas', -p.st.hierbas * 0.7); return 'No hicieron nada.'; }], ['Esperar que pase', 0.45, () => 'Pasó.', () => `Siguió: ${enfermar(M, p, 0.12)} más con fiebre.`]] },
  };
  const clan = (M, d) => M.clanes.find((c) => c.id === d.c);
  function fundar(M, p, n, f) { if (libres(M, p.i).length < 30) return `Casi todos los adultos de ${p.n} andan afuera. Lo dejan para más adelante.`; const a = rnd(M) * 6.283, d = 2 + rnd(M) * 1.6, q = pueblo(M, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 0), k = migrar(M, p, q, n), r = k / (p.pob + k); for (const z in REC) { if (FIJO[z]) continue; const v = p.st[z] * r; p.st[z] -= v; q.st[z] += v * f; } q.animo = 72; q.st.agua = Math.max(q.st.agua, k * 2.5); q.st.frutos = Math.max(q.st.frutos, k * 1.5 * f); elegirLider(M, q); nota(M, 'bien', `${k} personas de ${p.n} fundaron ${q.n}.`); return `Nace ${q.n}, con ${k} habitantes.`; }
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
    const conHora = CALLE.some((k) => M.plan[k].hora !== 'libre'); for (const p of M.pueblos) if (M.t >= p.ult && p.pob) { p.ult = M.t + (conHora ? 0.15 : 0.3) + (p.i % 7) * 0.01; organizar(M, p); } for (const a of M.as.slice()) if (M.t > a.v) vencer(M, a); narrar(M);
  }

  // ---------- manejo manual ----------
  const enCurso = (M) => M.inc.slice().sort((a, b) => peso(M, b) - peso(M, a)), peso = (M, i) => (i.preg ? 100 : 0) + (i.fase === 'pelea' || i.fase === 'prepara' ? 40 : 0) + (i.mia ? 8 : 0) + (i.riesgo || 0) * 60 * (i.fase === 'vuelta' ? 0.15 : 1) + (i.ms.length / Math.max(50, pob(M))) * 60;
  function cambiar(M, i, sale, entra) { const P = M.P, k = i.ms.findIndex((m) => m[0] === sale), j = idx(M, entra); if (j < 0 || P.inc[j] || i.fase === 'pelea' || i.fase === 'vuelta') return false; const pue = P.pu[j] === i.pu; if (!pue) return false; if (k >= 0) { const o = idx(M, sale); if (o >= 0) P.inc[o] = 0; i.ms[k] = [entra, i.ms[k][1], i.ms[k][2]]; if (i.lider === sale) i.lider = mejorLider(M, i.ms); } else { i.ms.push([entra, 'lanza', 0]); i.n0++; } P.inc[j] = i.id; i.sinL = false; return true; }
  function sacar(M, i, id) { if (i.ms.length < 2 || i.fase === 'pelea') return false; const k = i.ms.findIndex((m) => m[0] === id), o = idx(M, id); if (k < 0) return false; i.ms.splice(k, 1); i.n0--; if (o >= 0) M.P.inc[o] = 0; if (i.lider === id) i.lider = mejorLider(M, i.ms); return true; }
  function partir(M, i) { if (i.fase !== 'arma') return; i.fase = 'ida'; i.t = 0; i.n0 = i.ms.length; i.riesgo = TIPO[i.tipo].pel >= 0.9 ? estimar(M, i, 40).riesgo : TIPO[i.tipo].pel * 0.05; }
  function deshacer(M, i) { if (i.fase !== 'arma') return; const p = M.pueblos[i.pu]; for (const e of i.eq) for (const k in EQ[e].rec) p.st[k] += EQ[e].rec[k] * i.ms.length; for (const k in i.carga) p.st[k] += i.carga[k]; for (const m of i.ms) { const j = idx(M, m[0]); if (j >= 0) M.P.inc[j] = 0; } M.inc = M.inc.filter((q) => q !== i); }
  function tamano(M, i, n) { if (i.fase !== 'arma') return; n = Math.max(1, n); if (n < i.ms.length) { const v = i.ms.filter((m) => m[0] !== i.lider).map((m) => [m[0], apto(M, idx(M, m[0]), m[1])]).sort((a, b) => a[1] - b[1]); for (const q of v.slice(0, i.ms.length - n)) sacar(M, i, q[0]); } else { const nu = elegir(M, i.pu, i.tipo, n - i.ms.length).map((id) => [id, TIPO[i.tipo].rol, 0]); for (const m of nu) M.P.inc[idx(M, m[0])] = i.id; if (!i.lider) i.lider = mejorLider(M, i.ms.concat(nu)); repartir(M, nu, i.lider, i.tipo); i.ms.push(...nu); } i.n0 = i.ms.length; }
  const persona = (M, id) => { const j = idx(M, id); if (j < 0) return null; const P = M.P, r = rasgo(id); return { id, n: nombre(M, id), edad: edad(M, j), sal: P.sal[j], fie: P.fie[j], pu: P.pu[j], inc: P.inc[j], st: ST.map((_, s) => stat(M, id, s)), xp: ROLES.map((q) => nivel(exper(P, j, q))), apt: ROLES.map((q) => apto(M, j, q)), man: mando(M, j), ras: r < 0 ? null : RASGOS[r] }; };

  const api = { ANIO, EST, RAZAS, ST, ROL, ROLES, FILA, RASGOS, REC, COMIDA, TIPO, LUG, ESP, FORM, TACT, EQ, IDEAS, VIV, CL, crear, paso, guardar, abrir, lanzar, estimar, elegir, libres, repartir, mejorLider, plan, enemigo, equipar, atacar, volver, cambiar, sacar, partir, deshacer, tamano, persona, nombre, idx, edad, mando, apto, enCurso, leer, resolver, suma, pob, dias, diasDe, comida, animo, estacion, anio, hora, tope, avance, posibles, lugarPara, asunto, lim, rendir, gastoLena, PLAN, CALLE, OFI, COMO, HORA, TERR, GRUPOS, CAD, PASOS, SALE, QUIERE, opDe, paso1, sirve, existe, llena, tope, cupo, ponerPu, USOS, usosDe, fuentesCon, NIVEL, enNiveles, envejece, guardaF, rumbo, tieneP, tiene, quiere, cabeA, ESTADO, estado, estadoAgua, fuenteDe, mugreCon, largo, mudanza, mudar, RANCIO, RIESGO, PUDRE, animoDe, mando, filo, ROMPE, estacion, apuro, mugre, FUENTE, hondo, hay, metodo, COSTO, comoDe, tipoDe, deTipo, rica, puede, equipo, encargar, poner, cupo, pesar, pesoDe, partes, apuro, aPensar, ritmoIdea, faltaPara, oficios };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Mundo = api;
})(typeof window === 'undefined' ? globalThis : window);
