// Motor del juego. No toca la pantalla: recibe un estado (JSON plano) y lo avanza.
// Corre igual en el navegador y en Node, para poder pasarlo a un servidor.
(function (raiz) {
  'use strict';

  const TRABAJOS = ['agua', 'comida', 'materiales', 'salud', 'ciencia'];
  const PESO_ERA = [0, 1, 1.2, 1.5, 1.8, 2.2, 2.6];
  const COSTO_ERA = [0, 9, 16, 26, 42, 66, 95];
  const GRUPOS = {
    comida: ['alimentacion', 'agricultura'],
    materiales: ['materiales', 'metalurgia', 'mineria', 'supervivencia', 'textil', 'construccion'],
    energia: ['energia', 'industria', 'quimica'],
    saber: ['ciencia', 'instrumentos', 'optica', 'computacion', 'software', 'electronica'],
    salud: ['medicina'],
    comercio: ['transporte', 'comunicaciones', 'economia'],
    fuerza: ['militar'],
    espacio: ['espacio'],
  };
  // Tecnologías de agua: cuánta cantidad suman y cuánta suciedad quitan.
  const AGUA_CANTIDAD = ['ali_pozos', 'ali_riego', 'ali_acueducto', 'min_bomba_atmosferica', 'ene_motor_electrico', 'con_presa', 'quim_osmosis'];
  const AGUA_LIMPIA = { ali_hervir: 0.3, ali_filtro: 0.35, ali_cloro: 0.6, quim_osmosis: 0.5 };
  const CLOACAS = { ali_letrinas: 0.5, ali_cloacas: 0.8, ali_cloro: 0.95 };

  const RAZAS = {
    tarkos: { nombre: 'Tarkos', nota: 'Enormes y resistentes. Trabajan y pelean mejor, pero les cuesta investigar.', fuerza: 1.35, intuicion: 1, inteligencia: 0.85, comunicacion: 0.9 },
    ilmenes: { nombre: 'Ilmenes', nota: 'Curiosos y pacientes. Investigan más rápido, con cuerpos frágiles.', fuerza: 0.8, intuicion: 1, inteligencia: 1.25, comunicacion: 1 },
    vessari: { nombre: 'Vessari', nota: 'Viven en grandes grupos. Se contentan fácil y se entienden con cualquiera.', fuerza: 0.95, intuicion: 0.95, inteligencia: 1, comunicacion: 1.4 },
    oruun: { nombre: 'Oruun', nota: 'Perciben el peligro antes que nadie. Enferman menos y cuidan el agua.', fuerza: 1, intuicion: 1.4, inteligencia: 0.95, comunicacion: 0.95 },
  };

  const OBRAS = {
    viviendas: { nombre: 'Viviendas', pide: null, cap: 180, costo: 45, da: 'Techo. Sin lugar, nacen menos y baja el contento.' },
    granero: { nombre: 'Graneros', pide: 'ali_graneros', cap: 200, costo: 35, da: 'Guarda comida para las sequías.' },
    pozos: { nombre: 'Pozos', pide: 'ali_pozos', cap: 200, costo: 40, da: 'Agua estable, también en sequía.' },
    cloacas: { nombre: 'Letrinas y cloacas', pide: 'ali_letrinas', cap: 200, costo: 50, da: 'Evita que la gente ensucie su propia agua.' },
    taller: { nombre: 'Talleres', pide: 'sup_piedra_pulida', cap: 200, costo: 45, da: 'Más materiales por trabajador.' },
    escuela: { nombre: 'Escuelas', pide: 'cie_escritura', cap: 250, costo: 60, da: 'Más saber por investigador.' },
    hospital: { nombre: 'Hospitales', pide: 'med_hospitales', cap: 400, costo: 110, da: 'Las plagas matan menos.' },
    defensa: { nombre: 'Defensas', pide: 'mil_escudo', cap: 0, costo: 90, da: 'Resiste invasiones de otros planetas.' },
    puerto: { nombre: 'Puerto espacial', pide: 'esp_etapas', cap: 0, costo: 4000000, da: 'Permite construir naves.' },
  };
  const PASO_OBRA = 1.5;

  // ---------- azar reproducible ----------
  function azar(G) {
    G.semilla = (G.semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(G.semilla ^ (G.semilla >>> 15), 1 | G.semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const entre = (G, a, b) => a + (b - a) * azar(G);
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- árbol ----------
  function leerArbol(csv) {
    const filas = csv.trim().split(/\r?\n/).slice(1).map((l) => {
      const [id, area, nombre, era, req] = l.split(',');
      return { id, area, nombre, era: +era, req: req ? req.split(';') : [], abre: [] };
    });
    const por = Object.fromEntries(filas.map((t) => [t.id, t]));
    filas.forEach((t) => t.req.forEach((r) => por[r].abre.push(t.id)));
    const techs = filas.filter((t) => t.area !== 'recursos');
    const grupoDe = {}, total = {};
    for (const g in GRUPOS) for (const a of GRUPOS[g]) grupoDe[a] = g;
    for (const t of techs) {
      t.grupo = grupoDe[t.area];
      if (!t.grupo) throw new Error('Área sin grupo: ' + t.area);
      total[t.grupo] = (total[t.grupo] || 0) + PESO_ERA[t.era];
    }
    const porEra = {};
    techs.forEach((t) => (porEra[t.era] = (porEra[t.era] || 0) + 1));
    return { techs, por, total, porEra, recursos: filas.filter((t) => t.area === 'recursos').map((t) => t.id) };
  }

  // Todo lo que falta descubrir para llegar a una tecnología (ella incluida).
  function camino(A, p, id) {
    const falta = new Set(), pila = [id];
    while (pila.length) {
      const x = pila.pop();
      if (p.sabe[x] || falta.has(x)) continue;
      falta.add(x);
      pila.push(...A.por[x].req);
    }
    return falta;
  }

  // ---------- creación ----------
  const NOMBRES = ['Kelthar', 'Ombra', 'Yssa', 'Dorane', 'Mirvel', 'Tauric', 'Senn', 'Arkadel', 'Belun', 'Quorra'];
  function crearPlaneta(G, A, i, nombre, raza) {
    const p = {
      i, nombre, raza, semilla: (azar(G) * 1e9) | 0,
      agua: entre(G, 0.35, 0.75), fertil: entre(G, 0.85, 1.2), rio: entre(G, 0.55, 0.75),
      pop: 120, cont: 60, comida: 60, mat: 40, saber: 0, naves: 0,
      sabe: {}, cuenta: {}, niv: {}, obras: {}, alloc: {}, autoGente: true, autoObras: true,
      foco: '', objetivo: '', plaga: 0, plagaMata: 0, sequia: 0,
      memoria: { enfermo: 0, hambre: 0, sed: 0, ataque: 0, apretado: 0 },
      agresivo: i === 0 ? 0 : azar(G), dueno: -1, ocupadoHasta: 0, ult: {}, era: 1, hist: [],
    };
    for (const g in GRUPOS) p.niv[g] = 0;
    for (const o in OBRAS) p.obras[o] = 0;
    TRABAJOS.forEach((t) => (p.alloc[t] = 0.2));
    A.recursos.forEach((r) => (p.sabe[r] = 1));
    ['sup_piedras', 'ali_agua_basica', 'ali_recoleccion'].forEach((t) => aprender(A, p, t));
    return p;
  }

  function crearPartida(A, op) {
    const G = { v: 1, semilla: op.semilla | 0, ano: 1, planetas: [], rel: [], alianza: {}, vuelos: [], log: [], charla: {} };
    const nombres = NOMBRES.filter((n) => n !== op.nombre);
    G.planetas.push(crearPlaneta(G, A, 0, op.nombre || 'Kelthar', op.raza || 'vessari'));
    const razas = Object.keys(RAZAS);
    for (let i = 1; i <= 4; i++) {
      const n = nombres.splice((azar(G) * nombres.length) | 0, 1)[0];
      G.planetas.push(crearPlaneta(G, A, i, n, razas[(azar(G) * razas.length) | 0]));
    }
    G.rel = G.planetas.map(() => G.planetas.map(() => 50));
    G.dist = G.planetas.map(() => G.planetas.map(() => 0));
    G.planetas.forEach((a, i) => G.planetas.forEach((b, j) => {
      if (i < j) G.dist[i][j] = G.dist[j][i] = Math.round(entre(G, 4, 14));
    }));
    G.planetas.forEach((p) => { autoGente(p); calcular(G, p); });
    anotar(G, 'inicio', `Un grupo de ${RAZAS[G.planetas[0].raza].nombre} se asienta junto a un río de ${G.planetas[0].nombre}.`);
    return G;
  }

  function anotar(G, tipo, texto) {
    G.log.unshift({ a: G.ano, k: tipo, x: texto });
    if (G.log.length > 150) G.log.length = 150;
  }

  function aprender(A, p, id) {
    if (p.sabe[id]) return;
    const t = A.por[id];
    p.sabe[id] = 1;
    p.niv[t.grupo] = Math.min(1, p.niv[t.grupo] + PESO_ERA[t.era] / A.total[t.grupo]);
    // Se entra en una era al saber un quinto de sus tecnologías.
    p.cuenta[t.era] = (p.cuenta[t.era] || 0) + 1;
    while (p.era < 6 && (p.cuenta[p.era + 1] || 0) >= A.porEra[p.era + 1] * 0.2) p.era++;
  }

  // ---------- cuentas de un planeta ----------
  const capObra = (p, o) => (p.obras[o] ? OBRAS[o].cap * Math.pow(PASO_OBRA, p.obras[o]) : 0);
  const cobertura = (p, o) => lim(capObra(p, o) / p.pop, 0, 1);
  const costoObra = (p, o) => Math.round(OBRAS[o].costo * Math.pow(o === 'puerto' || o === 'defensa' ? 2 : PASO_OBRA, p.obras[o]));
  const puedeObra = (p, o) => !OBRAS[o].pide || !!p.sabe[OBRAS[o].pide];
  const costoNave = (p) => Math.round(1500000 * Math.pow(1.35, p.naves));
  const ocupado = (G, p) => p.dueno >= 0 && (p.i !== 0 || p.ocupadoHasta > G.ano);

  function calcular(G, p) {
    const r = RAZAS[p.raza], n = p.niv, u = {};
    const trabajo = p.pop * 0.6 * (0.6 + p.cont / 200) * (0.7 + 0.3 * r.fuerza) * (p.plaga ? 0.85 : 1);
    const seco = p.sequia ? 0.55 + 0.45 * cobertura(p, 'pozos') : 1;
    const satura = (x, tope) => (x * tope) / (x + tope);

    u.topeComida = 4500 * p.fertil * Math.pow(4000, n.comida) * (p.sequia ? 0.7 : 1);
    u.porComida = 5.5 * Math.pow(25, n.comida);
    u.prodComida = satura(trabajo * p.alloc.comida * u.porComida, u.topeComida);

    const na = AGUA_CANTIDAD.filter((t) => p.sabe[t]).length / AGUA_CANTIDAD.length;
    u.topeAgua = 9000 * p.agua * Math.pow(6000, na) * seco * (1 + cobertura(p, 'pozos'));
    u.porAgua = 9 * Math.pow(30, na) * (1 + 0.6 * cobertura(p, 'pozos'));
    u.agua = lim(satura(trabajo * p.alloc.agua * u.porAgua, u.topeAgua) / p.pop, 0, 2);

    // Pureza: la del río, menos lo que ensucia la gente, más lo que limpia la técnica.
    let efCloaca = 0;
    for (const t in CLOACAS) if (p.sabe[t]) efCloaca = Math.max(efCloaca, CLOACAS[t]);
    u.sanea = lim(cobertura(p, 'cloacas') * efCloaca + p.alloc.salud * 1.4, 0, 0.97);
    u.ensucia = 0.45 * (p.pop / (p.pop + 1200)) * (1 - u.sanea) / (0.6 + 0.4 * r.intuicion);
    let queda = 1;
    for (const t in AGUA_LIMPIA) if (p.sabe[t]) queda *= 1 - AGUA_LIMPIA[t];
    u.pureza = 1 - lim(1 - p.rio + u.ensucia, 0, 0.98) * queda;
    u.salud = lim(0.8 * n.salud + 0.12 * cobertura(p, 'hospital') + p.alloc.salud * 0.5, 0, 0.93);
    u.riesgo = lim((0.001 + 0.075 * Math.pow(1 - u.pureza, 1.4)) * (1 - 0.7 * u.salud) / r.intuicion, 0, 0.2);

    u.prodMat = trabajo * p.alloc.materiales * 0.55 * (1 + 0.5 * cobertura(p, 'taller')) * Math.pow(5, n.materiales) * Math.pow(4, n.energia);
    u.lena = p.sabe.ali_hervir && !p.sabe.ene_red_electrica ? p.pop * 0.006 : 0;

    u.apretado = p.pop / Math.max(capObra(p, 'viviendas'), 140);
    u.prodSaber = (0.2 + 4 * p.alloc.ciencia) * r.inteligencia * (1 + 0.8 * cobertura(p, 'escuela')) *
      Math.log10(p.pop + 10) * (0.5 + p.cont / 100) * (1 + 1.6 * n.saber) * (p.plaga ? 0.8 : 1);
    const aliados = G.planetas.filter((q) => esAliado(G, p.i, q.i)).length;
    const mios = G.planetas.filter((q) => q.dueno === p.i).length;
    u.prodSaber *= 1 + 0.12 * aliados + 0.08 * mios;
    if (ocupado(G, p)) { u.prodMat *= 0.8; u.prodSaber *= 0.9; }

    u.trabajo = trabajo;
    u.defensa = (2 + 1.5 * p.obras.defensa + p.naves) * (1 + 6 * n.fuerza) * r.fuerza * (0.6 + p.cont / 250);
    u.ataque = p.naves * (1 + 6 * n.fuerza) * r.fuerza * (0.6 + p.cont / 250);
    u.velocidad = 0.6 * Math.pow(25, n.espacio);
    Object.assign(p.ult, u);
    return u;
  }

  // Reparto automático: primero que alcancen el agua y la comida, después el resto.
  function autoGente(p) {
    const u = p.ult, a = {};
    const tr = u.trabajo || p.pop * 0.5;
    const pide = (meta, tope, por) => {
      const m = Math.min(p.pop * meta, (tope || 1e9) * 0.88);
      return (m / (1 - m / (tope || 1e9))) / (tr * (por || 6));
    };
    a.comida = lim(pide(p.comida < p.pop * 0.3 ? 1.2 : 1.06, u.topeComida, u.porComida), 0.08, 0.6);
    a.agua = lim(pide(1.08, u.topeAgua, u.porAgua), 0.04, 0.4);
    a.salud = 0.04 + 0.12 * (1 - (u.pureza || 0.6)) + (p.plaga ? 0.08 : 0);
    const resto = Math.max(0.12, 1 - a.comida - a.agua - a.salud);
    a.ciencia = resto * 0.45;
    a.materiales = resto * 0.55;
    const s = TRABAJOS.reduce((x, t) => x + a[t], 0);
    TRABAJOS.forEach((t) => { p.alloc[t] += (a[t] / s - p.alloc[t]) * 0.35; });
  }

  function autoObras(G, p) {
    const orden = ['viviendas', 'cloacas', 'pozos', 'granero', 'taller', 'escuela', 'hospital'];
    let mejor = null, peor = 1.15;
    for (const o of orden) {
      if (!puedeObra(p, o)) continue;
      const c = capObra(p, o) / p.pop * (o === 'viviendas' ? 0.9 : 1);
      if (c < peor) { peor = c; mejor = o; }
    }
    if (mejor) { if (p.mat >= costoObra(p, mejor)) construir(p, mejor); return; }
    if (puedeObra(p, 'defensa') && p.obras.defensa < p.era && p.mat > costoObra(p, 'defensa') * 2) return void construir(p, 'defensa');
    if (puedeObra(p, 'puerto') && !p.obras.puerto && p.mat > costoObra(p, 'puerto')) return void construir(p, 'puerto');
    if (p.i && p.obras.puerto && p.naves < 4 + 14 * p.agresivo && p.mat > costoNave(p) * 3) { p.mat -= costoNave(p); p.naves++; }
  }

  function construir(p, o) {
    const c = costoObra(p, o);
    if (!puedeObra(p, o) || p.mat < c) return false;
    p.mat -= c; p.obras[o]++;
    return true;
  }

  // ---------- investigación: azar sin reposición, con pesos ----------
  function candidatas(G, A, p) {
    const m = p.memoria, ruta = p.objetivo && !p.sabe[p.objetivo] ? camino(A, p, p.objetivo) : null;
    const abiertas = A.techs.filter((t) => !p.sabe[t.id] && t.req.every((r) => p.sabe[r]));
    const minEra = Math.min(...abiertas.map((t) => t.era));
    const aliados = G.planetas.filter((q) => esAliado(G, p.i, q.i));
    let suma = 0;
    const l = abiertas.map((t) => {
      let w = 1 / (1 + 0.8 * (t.era - minEra)), por = '';
      const agua = t.id in AGUA_LIMPIA || t.id in CLOACAS || AGUA_CANTIDAD.includes(t.id);
      if (m.enfermo > 0 && (t.area === 'medicina' || t.id in AGUA_LIMPIA || t.id in CLOACAS)) { w *= 5; por = 'por la enfermedad'; }
      if (m.sed > 0 && agua) { w *= 5; por = 'por la falta de agua'; }
      if (m.hambre > 0 && t.grupo === 'comida') { w *= 4; por = 'por el hambre'; }
      if (m.ataque > 0 && t.area === 'militar') { w *= 5; por = 'por el ataque'; }
      if (aliados.some((q) => q.sabe[t.id])) { w *= 3; por = 'lo sabe un aliado'; }
      if (p.foco && t.area === p.foco) { w *= 6; por = 'por tu prioridad'; }
      if (ruta && ruta.has(t.id)) { w *= 25; por = 'camino al objetivo'; }
      suma += w;
      return { t, w, por };
    });
    l.forEach((c) => (c.p = c.w / suma));
    return l.sort((a, b) => b.p - a.p);
  }
  function costoSaber(A, p) {
    // El precio sale de cuánto sabés: cada descubrimiento cuesta un poco más.
    const e = 1 + 5 * Math.min(1, Object.keys(p.sabe).length / (A.techs.length + A.recursos.length));
    const b = Math.floor(e), f = e - b;
    return COSTO_ERA[b] * (1 - f) + COSTO_ERA[Math.min(6, b + 1)] * f;
  }
  function investigar(G, A, p) {
    p.saber += p.ult.prodSaber;
    for (let k = 0; k < 4; k++) {
      const c = costoSaber(A, p);
      if (p.saber < c) return;
      const l = candidatas(G, A, p);
      if (!l.length) { p.saber = 0; return; }
      p.saber -= c;
      let x = azar(G), e = l[l.length - 1];
      for (const q of l) { x -= q.p; if (x <= 0) { e = q; break; } }
      const antes = p.era;
      aprender(A, p, e.t.id);
      if (p.i === 0) {
        anotar(G, 'saber', `Descubren ${e.t.nombre.charAt(0).toLowerCase() + e.t.nombre.slice(1)}${e.por ? ', ' + e.por : ''}.`);
        G.ultimo = e.t.id;
        if (p.era > antes) anotar(G, 'era', `${p.nombre} entra en una nueva era: ${ERAS[p.era]}.`);
        if (p.objetivo === e.t.id) { anotar(G, 'era', `Objetivo cumplido: ${e.t.nombre}.`); p.objetivo = ''; }
      }
    }
  }
  const ERAS = ['', 'Prehistoria', 'Antigüedad', 'Hierro y Medioevo', 'Industrial', 'Eléctrica', 'Digital y espacial'];

  // ---------- un año de un planeta ----------
  function vivir(G, A, p) {
    const m = p.memoria, r = RAZAS[p.raza], yo = p.i === 0;
    if (p.autoGente) autoGente(p);
    const u = calcular(G, p);

    // comida
    const cabe = p.pop * 0.25 + capObra(p, 'granero') * 1.5;
    const saldo = p.comida + u.prodComida - p.pop;
    const hambre = saldo < 0 ? lim(-saldo / p.pop, 0, 1) : 0;
    p.comida = lim(saldo, 0, cabe);
    const sed = lim(1 - u.agua, 0, 1);

    // materiales
    u.gasto = p.mat * 0.03; // lo guardado se gasta y se rompe
    p.mat = Math.max(0, p.mat + u.prodMat - u.lena - u.gasto);
    if (ocupado(G, p)) G.planetas[p.dueno].mat += u.prodMat * 0.2;

    // sequías y plagas
    if (p.sequia) { p.sequia--; if (!p.sequia && yo) anotar(G, 'bien', 'Vuelven las lluvias.'); }
    else if (azar(G) < 0.006) {
      p.sequia = 4 + ((azar(G) * 6) | 0);
      if (yo) anotar(G, 'mal', 'Sequía: hay menos agua y peores cosechas.');
    }
    if (p.plaga) { p.plaga--; if (!p.plaga && yo) anotar(G, 'bien', `Termina la plaga. Murieron ${fmt(p.plagaMata)}.`); }
    else if (p.pop > 80 && azar(G) < u.riesgo) {
      p.plaga = 3 + ((azar(G) * 5) | 0); p.plagaMata = 0;
      if (yo) anotar(G, 'mal', `Se desata una plaga. El agua está al ${Math.round(u.pureza * 100)}% de pureza.`);
    }

    // contento
    const meta = 62 - 45 * hambre - 45 * sed - 22 * lim(u.apretado - 1, 0, 1) - (p.plaga ? 14 : 0) -
      12 * (1 - u.pureza) + 10 * p.niv.comercio + 8 * u.salud + 6 * lim(u.agua - 1, 0, 1) +
      14 * (r.comunicacion - 1) - (ocupado(G, p) ? 15 : 0);
    p.cont = lim(p.cont + (meta - p.cont) * 0.12, 0, 100);

    // nacimientos y muertes
    const nacen = p.pop * 0.036 * (0.35 + p.cont / 100) * lim((u.prodComida / p.pop - 0.97) * 10, 0.1, 1) * (u.apretado > 1 ? 1 / (u.apretado * u.apretado) : 1);
    const vejez = p.pop * 0.018 * (1 - 0.35 * u.salud);
    const mHambre = p.pop * 0.14 * hambre, mSed = p.pop * 0.18 * sed;
    const mAgua = p.pop * 0.012 * (1 - u.pureza) * (1 - u.salud);
    const mPlaga = p.plaga ? p.pop * 0.03 * (1 - u.salud) : 0;
    const mTristeza = p.cont < 25 ? p.pop * 0.012 * (25 - p.cont) / 25 : 0;
    p.plagaMata += mPlaga;
    p.pop = Math.max(20, p.pop + nacen - vejez - mHambre - mSed - mAgua - mPlaga - mTristeza);
    Object.assign(u, { hambre, sed, nacen, vejez, mHambre, mSed, mAgua, mPlaga, mTristeza });
    Object.assign(p.ult, u);

    // La experiencia queda en la memoria unos años y empuja la investigación.
    m.enfermo = p.plaga || mAgua > p.pop * 0.0045 ? 12 : Math.max(0, m.enfermo - 1);
    if (hambre > 0.03) { if (yo && !m.hambre) anotar(G, 'mal', 'No alcanza la comida.'); m.hambre = 12; } else m.hambre = Math.max(0, m.hambre - 1);
    if (sed > 0.03) { if (yo && !m.sed) anotar(G, 'mal', 'No alcanza el agua.'); m.sed = 12; } else m.sed = Math.max(0, m.sed - 1);
    m.ataque = Math.max(0, m.ataque - 1);

    if (p.autoObras) autoObras(G, p);
    investigar(G, A, p);
    if (yo && G.ano % 10 === 0) { p.hist.push(Math.round(p.pop)); if (p.hist.length > 400) p.hist.shift(); }
  }

  // ---------- entre planetas ----------
  const esAliado = (G, i, j) => i !== j && !!G.alianza[i < j ? i + '-' + j : j + '-' + i];
  const ve = (G, i) => !!G.planetas[i].sabe.opt_telescopio;
  const habla = (G, i, j) => !!(G.planetas[i].sabe.tra_radio && G.planetas[j].sabe.tra_radio);
  const viaja = (G, i) => !!(G.planetas[i].sabe.esp_etapas && G.planetas[i].obras.puerto);
  const anosViaje = (G, i, j) => Math.max(1, Math.round(G.dist[i][j] / calcular(G, G.planetas[i]).velocidad));
  function cambiarRel(G, i, j, d) { G.rel[i][j] = G.rel[j][i] = lim(G.rel[i][j] + d, 0, 100); }
  const chance = (a, d) => (a <= 0 ? 0 : Math.pow(a, 1.5) / (Math.pow(a, 1.5) + Math.pow(d, 1.5)));

  // Todo lo que un jugador puede ordenar pasa por acá. Devuelve '' si salió bien o el motivo si no.
  function ordenar(G, A, i, o) {
    const p = G.planetas[i], q = G.planetas[o.a], par = i + '-' + o.a;
    switch (o.tipo) {
      case 'reparto': {
        const v = lim(o.valor, 0, 1), otros = TRABAJOS.filter((t) => t !== o.trabajo);
        const s = otros.reduce((x, t) => x + p.alloc[t], 0);
        otros.forEach((t) => (p.alloc[t] = s > 0.001 ? p.alloc[t] / s * (1 - v) : (1 - v) / 4));
        p.alloc[o.trabajo] = v; p.autoGente = false; calcular(G, p); return '';
      }
      case 'autoGente': p.autoGente = !!o.si; return '';
      case 'autoObras': p.autoObras = !!o.si; return '';
      case 'construir': return construir(p, o.obra) ? '' : 'No alcanzan los materiales.';
      case 'nave':
        if (!viaja(G, i)) return 'Falta un puerto espacial.';
        if (p.mat < costoNave(p)) return 'No alcanzan los materiales.';
        p.mat -= costoNave(p); p.naves++; return '';
      case 'foco': p.foco = o.area || ''; return '';
      case 'objetivo': if (o.id && (!A.por[o.id] || p.sabe[o.id])) return 'Esa tecnología ya está.'; p.objetivo = o.id || ''; return '';
      case 'mensaje':
        if (!habla(G, i, o.a)) return 'Los dos planetas necesitan radio.';
        if ((G.charla[par] || 0) > G.ano) return 'Todavía esperan respuesta.';
        G.charla[par] = G.ano + 20; cambiarRel(G, i, o.a, 7 * RAZAS[p.raza].comunicacion);
        p.saber += costoSaber(A, p) * 0.5; q.saber += costoSaber(A, q) * 0.5;
        aviso(G, i, o.a, 'bien', `${p.nombre} y ${q.nombre} intercambian saber por radio.`); return '';
      case 'alianza':
        if (!habla(G, i, o.a)) return 'Los dos planetas necesitan radio.';
        if (G.rel[i][o.a] < 70) return 'La relación tiene que llegar a 70.';
        G.alianza[i < o.a ? i + '-' + o.a : o.a + '-' + i] = 1;
        aviso(G, i, o.a, 'era', `${p.nombre} y ${q.nombre} firman una alianza.`); return '';
      case 'comercio':
        if (!viaja(G, i)) return 'Falta un puerto espacial.';
        if (p.naves < 1) return 'Hace falta una nave.';
        p.naves--; G.vuelos.push({ de: i, a: o.a, tipo: 'comercio', naves: 1, llega: G.ano + anosViaje(G, i, o.a) }); return '';
      case 'atacar': {
        if (!viaja(G, i)) return 'Falta un puerto espacial.';
        if (p.naves < 1) return 'Hace falta una nave.';
        if (esAliado(G, i, o.a)) return 'Es tu aliado.';
        if (q.dueno === i) return 'Ya es tuyo.';
        const fuerza = calcular(G, p).ataque;
        G.vuelos.push({ de: i, a: o.a, tipo: 'ataque', naves: p.naves, fuerza, llega: G.ano + anosViaje(G, i, o.a) });
        p.naves = 0; cambiarRel(G, i, o.a, -40);
        if (o.a === 0) anotar(G, 'mal', `${p.nombre} lanza una flota contra vos.`);
        return '';
      }
    }
    return 'Orden desconocida.';
  }
  function aviso(G, i, j, k, x) { if (i === 0 || j === 0 || ve(G, 0)) anotar(G, k, x); }

  function llegar(G, v) {
    const p = G.planetas[v.de], q = G.planetas[v.a];
    if (v.tipo === 'comercio') {
      const g = 1000000 + 0.8 * (p.ult.prodMat + q.ult.prodMat);
      p.mat += g; q.mat += g * 0.7; p.naves++; p.cont = lim(p.cont + 4, 0, 100); q.cont = lim(q.cont + 4, 0, 100);
      cambiarRel(G, v.de, v.a, 6);
      aviso(G, v.de, v.a, 'bien', `Un convoy de ${p.nombre} comercia con ${q.nombre}${v.de === 0 ? `: +${fmt(g)} materiales` : ''}.`);
      return;
    }
    const gana = azar(G) < chance(v.fuerza, calcular(G, q).defensa);
    q.memoria.ataque = 40;
    if (gana) {
      p.naves += Math.ceil(v.naves * 0.6); q.naves = 0; q.pop *= 0.92; q.cont = lim(q.cont - 20, 0, 100);
      q.dueno = v.de; q.ocupadoHasta = G.ano + 80;
      for (const k in G.alianza) if (k.split('-').includes(String(v.a))) delete G.alianza[k];
      aviso(G, v.de, v.a, v.de === 0 ? 'era' : 'mal', v.a === 0 ? `${p.nombre} te invade. Le vas a pagar tributo durante 80 años.` : `${p.nombre} conquista ${q.nombre}.`);
    } else {
      p.naves += Math.floor(v.naves * 0.25); q.naves = Math.floor(q.naves * 0.7);
      aviso(G, v.de, v.a, v.a === 0 ? 'bien' : 'mal', `${q.nombre} resiste el ataque de ${p.nombre}.`);
    }
  }

  function diplomacia(G, A, p) {
    if (azar(G) > 0.05) return;
    const j = (azar(G) * G.planetas.length) | 0;
    if (j === p.i || ocupado(G, p)) return;
    const q = G.planetas[j];
    if (viaja(G, p.i) && p.naves > 3 && p.agresivo > 0.5 && G.rel[p.i][j] < 60 && q.dueno !== p.i && !esAliado(G, p.i, j) &&
      chance(calcular(G, p).ataque, calcular(G, q).defensa) > 0.4) return void ordenar(G, A, p.i, { tipo: 'atacar', a: j });
    if (viaja(G, p.i) && p.naves > 0 && p.agresivo < 0.7 && azar(G) < 0.5) return void ordenar(G, A, p.i, { tipo: 'comercio', a: j });
    if (habla(G, p.i, j)) {
      if (p.agresivo > 0.6) return cambiarRel(G, p.i, j, -4);
      if (j !== 0 && G.rel[p.i][j] >= 70 && !esAliado(G, p.i, j)) return void ordenar(G, A, p.i, { tipo: 'alianza', a: j });
      ordenar(G, A, p.i, { tipo: 'mensaje', a: j });
    }
  }

  function paso(G, A) {
    G.ano++;
    for (const p of G.planetas) { vivir(G, A, p); if (p.i) diplomacia(G, A, p); }
    const yo = G.planetas[0];
    if (yo.dueno >= 0 && yo.ocupadoHasta <= G.ano) { yo.dueno = -1; anotar(G, 'bien', 'Termina la ocupación. Volvés a mandar sin pagar tributo.'); }
    const llegan = G.vuelos.filter((v) => v.llega <= G.ano);
    G.vuelos = G.vuelos.filter((v) => v.llega > G.ano);
    llegan.forEach((v) => llegar(G, v));
  }

  function fmt(n) {
    n = Math.round(n);
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace('.', ',') + ' mil M';
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',') + ' M';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  const API = { TRABAJOS, RAZAS, OBRAS, ERAS, NOMBRES, leerArbol, crearPartida, paso, ordenar, candidatas, camino, costoSaber, costoObra, costoNave, puedeObra, capObra, cobertura, calcular, esAliado, ve, habla, viaja, anosViaje, chance, ocupado, fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.Sim = API;
})(typeof self !== 'undefined' ? self : this);
