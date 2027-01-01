// node probar.js [años] [partidas] [desde]: juega solo y revisa que nada se rompa.
const T = require('./mundo.js'), [A, N, D] = [+process.argv[2] || 6, +process.argv[3] || 2, +process.argv[4] || 1], R = Object.keys(T.RAZAS);
for (let k = D; k < D + N; k++) {
  const t0 = Date.now(), juega = k % 2 === 0; let M = T.crear(R[k % 4], k * 7919), maxI = 0, dec = 0, enc = 0, bien = 0, peor = 0; M.calma = false; const vis = new Set(), fila = [];
  for (let s = 0; s < A * T.ANIO * 20; s++) {
    T.paso(M, 0.05); maxI = Math.max(maxI, M.inc.length); for (const f of M.fx.splice(0)) if (f.k === 'asunto') enc++;
    for (const i of M.inc) if (i.bien !== undefined && !vis.has(i.id)) { vis.add(i.id); if (i.bien) bien++; }
    if (juega) for (const a of M.as.slice()) { const L = T.leer(M, a); if (!L) continue; const v = L.op.map((o, i) => [i, o.ch === '' ? 0.75 : parseInt(o.ch)/100]).sort((x, y) => y[1] - x[1])[0][0]; T.resolver(M, a, v); dec++; }
    if (s % (T.ANIO * 20) === T.ANIO * 20 - 1) fila.push(`a${T.anio(M)} ${T.pob(M)}h ${M.pueblos.length}p á${T.animo(M) | 0} com${T.dias(M, 'comida').toFixed(1)} ag${T.dias(M, 'agua').toFixed(1)} le${T.dias(M, 'lena').toFixed(1)} inc${M.inc.length} id${Object.keys(M.sabe).length}`);
    if (s % 1600 === 0) { for (const p of M.pueblos) { let c = 0; for (let i = 0; i < M.P.n; i++) if (M.P.pu[i] === p.i) c++; if (c !== p.pob) throw `población ${p.n} ${c} ${p.pob}`; for (const r in p.st) if (!(p.st[r] >= -0.01)) throw `stock ${r} ${p.st[r]}`; } const ids = new Set(M.inc.map((i) => i.id)); for (let i = 0; i < M.P.n; i++) if (M.P.inc[i] && !ids.has(M.P.inc[i])) throw 'miembro huérfano'; const g = T.guardar(M), M2 = T.abrir(g); if (T.guardar(M2) !== g) throw 'guardar/abrir'; M = M2; peor = g.length; }
  }
  console.log(`#${k} ${M.raza} ${juega ? 'JUGANDO' : 'sola'} ${Date.now() - t0}ms incMax ${maxI} asuntos ${enc} dec ${dec} peleas ${vis.size} ganadas ${bien} guardado ${(peor / 1024) | 0}KB\n  ${fila.join('\n  ')}\n  muertes ${JSON.stringify(M.causas)} nac ${M.tot.na}\n  ideas ${Object.entries(M.sabe).map(([a, b]) => a + ':' + (b / 40).toFixed(1)).join(' ')}\n  últimas: ${M.cron.slice(0, 5).map((c) => c.x).join(' | ')}`);
}
