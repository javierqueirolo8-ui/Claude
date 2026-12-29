// Juega partidas enteras sin pantalla. Uso: node probar.js [años] [partidas] [desde]
// Alterna: partidas donde nadie toca nada y partidas donde "alguien" arma buenas incursiones.
const T = require('./tribu.js'), anos = +process.argv[2] || 12, n = +process.argv[3] || 4, d0 = +process.argv[4] || 1;
for (let k = d0; k < d0 + n; k++) {
  const M = T.crear(Object.keys(T.RAZAS)[k % 4], k * 7717), W = T.tierra(M.sem), activo = k % 2 === 0, ini = Date.now(), m = [], hitos = {}, ev = {};
  M.calma = false; let av = 0, ult = 0;
  for (let i = 0; i < anos * 4 * T.DIA * 10 && M.gente.length; i++) {
    T.paso(M, 0.1);
    if (M.dec && M.dec !== ult) { ult = M.dec; ev[M.dec.ev] = (ev[M.dec.ev] || 0) + 1; }
    if (activo && i % 50 === 0) {
      if (M.dec) { const D = T.decision(M); if (D) T.decidir(M, D.op.map((o, q) => [o.ch ?? 0.75, q]).sort((a, b) => b[0] - a[0])[0][1]); }
      const l = T.libres(M).length;
      if (!M.inc.some((q) => q.tipo === 'agua' && q.rep) && l > 12) T.salir(M, { tipo: 'agua', ...T.orilla(W, W.base.z - 8), ids: T.mejores(M, 'agua', 8), rep: true });
      const h = T.manadaCerca(M, M.bx, M.bz, 40); if (h && l > 14 && !M.inc.some((q) => q.tipo === 'cazar' && !q.auto)) T.salir(M, { tipo: 'cazar', x: h.x, z: h.z, man: h.id, ids: T.mejores(M, 'cazar', 10), act: 1, rep: true });
      for (const o of ['deposito', 'secadero', 'pozo', 'huerta', 'taller']) if (!M.obras.some((q) => q.k === o)) for (let a = 0; a < 6; a++) if (!T.construir(M, o, M.bx + Math.cos(a) * 12, M.bz + Math.sin(a) * 12)) break;
    }
    for (const q in M.sabe) hitos[q] ??= +(M.t / 240).toFixed(1);
    for (const p of M.gente) if (![p.x, p.z, p.salud, p.animo].every(Number.isFinite)) throw new Error('NaN en ' + JSON.stringify(p));
    for (const r in M.stock) if (!(M.stock[r] >= -1e-6)) throw new Error(r + '=' + M.stock[r]);
    for (const p of M.gente) if (p.inc && !M.inc.some((q) => q.id === p.inc && q.ms.includes(p.id))) throw new Error('persona colgada ' + p.n);
    M.fx.length = 0;
    if (i % (4 * T.DIA * 10 * Math.max(1, anos / 6)) === 0) m.push(`a${T.anio(M)} ${M.gente.length}g á${T.animo(M) | 0} ` + Object.entries(M.stock).map(([a, b]) => a.slice(0, 2) + (b | 0)).join(' '));
  }
  const vuelta = T.indexar(JSON.parse(JSON.stringify(M))); T.paso(vuelta, 0.1);
  console.log(`\n#${k} ${M.raza} ${activo ? 'JUGANDO' : 'solos'} ${Date.now() - ini}ms gente ${M.gente.length} muertes ${M.cta.muertos || 0} nacidos ${M.cta.nacidos | 0}\n ` + m.join('\n ') + `\n ideas ${Object.keys(M.sabe).length}/${Object.keys(T.IDEAS).length} ${JSON.stringify(hitos)}\n eventos ${JSON.stringify(ev)}\n vivido ${JSON.stringify(Object.fromEntries(Object.entries(M.cta).map(([a, b]) => [a, Math.round(b)])))}\n causas ${JSON.stringify(M.not.filter((x) => /^Muere/.test(x.x)).reduce((o, x) => { const c = x.x.split(': ')[1]; o[c] = (o[c] || 0) + 1; return o; }, {}))}`);
}
