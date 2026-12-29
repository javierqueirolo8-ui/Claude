// Juega partidas enteras sin pantalla para revisar que no se rompa y ver el ritmo.
// Uso: node juego/probar.js [años] [partidas]
const fs = require('fs'), path = require('path'), S = require('./sim.js');
const csv = fs.readFileSync(path.join(__dirname, 'arbol_tecnologico.csv'), 'utf8');
const A = S.leerArbol(csv), anos = +process.argv[2] || 3000, partidas = +process.argv[3] || 6;
const t0 = Date.now();
let mal = 0;
for (let s = 1; s <= partidas; s++) {
  const raza = Object.keys(S.RAZAS)[s % 4];
  const G = S.crearPartida(A, { semilla: s * 7919, raza, nombre: 'Prueba' }), p = G.planetas[0];
  const era = {}, c = { plagas: 0, sed: 0, hambre: 0 };
  const marca = [], hitos = {}; let guerra = 0;
  for (let i = 0; i < anos; i++) {
    const pl = p.plaga;
    S.paso(G, A);
    guerra += G.log.filter((l) => l.a === G.ano && /conquista|invade|resiste/.test(l.x)).length;
    for (const t of ['opt_telescopio', 'tra_radio', 'esp_etapas']) if (p.sabe[t]) hitos[t] ??= G.ano;
    if (p.niv && A.techs.every((t) => p.sabe[t.id])) hitos.todo ??= G.ano;
    era[p.era] ??= G.ano;
    if (!pl && p.plaga) c.plagas++;
    if (p.ult.sed > 0.03) c.sed++;
    if (p.ult.hambre > 0.03) c.hambre++;
    if ([100, 300, 600, 1000, 1500, 2000, 2500].includes(G.ano)) marca.push(`${G.ano}: ${S.fmt(p.pop)} h, cont ${p.cont | 0}, pur ${(p.ult.pureza * 100) | 0}%, mat ${S.fmt(p.mat)} (+${S.fmt(p.ult.prodMat)})`);
    for (const q of G.planetas) for (const k of ['pop', 'cont', 'comida', 'mat', 'saber']) if (!Number.isFinite(q[k]) || q[k] < 0) { mal++; throw new Error(`${k}=${q[k]} en ${q.nombre}, año ${G.ano}`); }
    const suma = S.TRABAJOS.reduce((x, t) => x + p.alloc[t], 0);
    if (Math.abs(suma - 1) > 0.01) throw new Error('El reparto no suma 1: ' + suma);
  }
  const n = (q) => A.techs.filter((t) => q.sabe[t.id]).length;
  console.log(`\n#${s} ${raza} eras ${JSON.stringify(era)} ${JSON.stringify(c)} ${JSON.stringify(hitos)} guerras ${guerra}`);
  console.log('  ' + marca.join('\n  '));
  console.log('  techs ' + G.planetas.map((q) => `${n(q)}${q.dueno >= 0 ? '(de ' + q.dueno + ')' : ''}`).join(' ') + ' naves ' + G.planetas.map((q) => q.naves).join(' ') + ' alianzas ' + Object.keys(G.alianza).join(' '));
}
console.log(`\n${partidas} partidas de ${anos} años en ${Date.now() - t0} ms`);
