// Todo lo que se ve en 3D: portada con planetas, terreno, bichos, animales, nubes sobre lo desconocido.
{
  const T3 = window.THREE, T = window.Tribu, { R, NC, CEL, PASO, NG } = T;
  const PAL = {
    vessari: { arena: '#f2c78d', pasto: '#4fb09a', pasto2: '#3a8f8a', alto: '#b9789a', roca: '#6f4f7c', nieve: '#ffeadf', hojas: ['#ff7f7a', '#ffa273', '#ea5c8a'], tronco: '#5a3550', agua: '#2fc3da', cielo: '#ffcfb4', piel: ['#ffb14e', '#ff9a6b', '#ffd06b'] },
    tarkos: { arena: '#f0c27c', pasto: '#cf8a45', pasto2: '#b56a38', alto: '#a24f3c', roca: '#6b3b3c', nieve: '#ffe6c4', hojas: ['#f4c64f', '#e99a35', '#c8522e'], tronco: '#4b2a26', agua: '#3aa6c4', cielo: '#ffdca6', piel: ['#7fa8d8', '#6b8fd0', '#93b9c9'] },
    ilmenes: { arena: '#b7a9dc', pasto: '#6c7bd0', pasto2: '#5564b6', alto: '#7a5fb0', roca: '#46407f', nieve: '#f4f2ff', hojas: ['#8ff2d2', '#5cd8c6', '#c3a8ff'], tronco: '#3a3266', agua: '#5a7cf0', cielo: '#d3e2ff', piel: ['#ff9fb8', '#ffb7a0', '#f58fd0'] },
    oruun: { arena: '#e3d694', pasto: '#74b356', pasto2: '#4f9150', alto: '#7f8f5a', roca: '#56645a', nieve: '#f3f7e8', hojas: ['#2f8a66', '#46a86c', '#a6d44e'], tronco: '#4d3d2c', agua: '#2f9db4', cielo: '#cfeee2', piel: ['#c98ae0', '#a884e6', '#e08ac0'] },
  };
  const C = (h) => new T3.Color(h), mez = (a, b, t) => a + (b - a) * t, lim = T.lim;
  const O = new T3.Object3D(), c0 = new T3.Color();

  // Une piezas simples en una sola malla con color por vértice.
  function pieza(g, col, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g; O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix(); g.applyMatrix4(O.matrix);
    const n = g.attributes.position.count, a = new Float32Array(n * 3), k = C(col); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T3.BufferAttribute(a, 3)); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); return g;
  }
  function unir(l, plano = true) {
    let n = 0; l.forEach((g) => (n += g.attributes.position.count)); const P = new Float32Array(n * 3), K = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    l.forEach((g) => { P.set(g.attributes.position.array, o); K.set(g.attributes.color.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; });
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('color', new T3.BufferAttribute(K, 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 3)); if (plano) g.computeVertexNormals(); return g;
  }
  const ico = (d = 0) => new T3.IcosahedronGeometry(1, d), esf = () => new T3.SphereGeometry(1, 12, 9), cil = (a, b, h, n = 6) => new T3.CylinderGeometry(a, b, h, n), con = (r0, h, n = 7) => new T3.ConeGeometry(r0, h, n);
  const mat = (o = {}) => new T3.MeshLambertMaterial({ vertexColors: true, ...o });

  // ---------- los bichos ----------
  function bicho(raza) {
    const b = '#ffffff', osc = '#e2d3dc', l = [], ojo = (x, y, z, s = 0.085) => { l.push(pieza(esf(), '#fffdf6', x, y, z, s, s * 1.15, s * 0.7)); l.push(pieza(esf(), '#1d1026', x, y, z + s * 0.52, s * 0.52, s * 0.62, s * 0.4)); };
    const pies = (x, s = 0.12) => { l.push(pieza(esf(), osc, -x, 0.07, 0.05, s, s * 0.65, s * 1.3)); l.push(pieza(esf(), osc, x, 0.07, 0.05, s, s * 0.65, s * 1.3)); };
    if (raza === 'tarkos') {
      l.push(pieza(esf(), b, 0, 0.52, 0, 0.42, 0.46, 0.36)); l.push(pieza(esf(), b, 0, 0.98, 0.1, 0.27, 0.24, 0.25)); ojo(-0.11, 1.02, 0.31); ojo(0.11, 1.02, 0.31); pies(0.2, 0.17);
      l.push(pieza(con(0.07, 0.32), '#fff1cf', -0.21, 1.22, 0.06, 1, 1, 1, 0, 0, 0.55)); l.push(pieza(con(0.07, 0.32), '#fff1cf', 0.21, 1.22, 0.06, 1, 1, 1, 0, 0, -0.55));
      l.push(pieza(esf(), osc, -0.44, 0.5, 0.06, 0.13, 0.27, 0.14)); l.push(pieza(esf(), osc, 0.44, 0.5, 0.06, 0.13, 0.27, 0.14));
    } else if (raza === 'ilmenes') {
      l.push(pieza(esf(), b, 0, 0.5, 0, 0.2, 0.43, 0.19)); l.push(pieza(esf(), b, 0, 1.14, 0.02, 0.32, 0.27, 0.27)); ojo(-0.14, 1.14, 0.25, 0.105); ojo(0.14, 1.14, 0.25, 0.105); pies(0.11);
      l.push(pieza(con(0.09, 0.4), osc, 0, 1.45, -0.12, 1, 1, 1, -0.6)); l.push(pieza(esf(), osc, -0.23, 0.5, 0.05, 0.055, 0.28, 0.06)); l.push(pieza(esf(), osc, 0.23, 0.5, 0.05, 0.055, 0.28, 0.06));
    } else if (raza === 'oruun') {
      l.push(pieza(esf(), b, 0, 0.46, 0, 0.29, 0.38, 0.27)); l.push(pieza(esf(), b, 0, 0.93, 0.05, 0.26, 0.23, 0.23)); ojo(-0.1, 0.96, 0.25, 0.075); ojo(0.1, 0.96, 0.25, 0.075); ojo(0, 1.08, 0.22, 0.055); pies(0.14);
      l.push(pieza(esf(), osc, -0.33, 1.12, 0, 0.1, 0.27, 0.06, 0, 0, 0.7)); l.push(pieza(esf(), osc, 0.33, 1.12, 0, 0.1, 0.27, 0.06, 0, 0, -0.7)); l.push(pieza(esf(), osc, 0, 0.4, -0.33, 0.1, 0.1, 0.24, 0.5));
    } else {
      l.push(pieza(esf(), b, 0, 0.48, 0, 0.33, 0.42, 0.3)); l.push(pieza(esf(), b, 0, 0.9, 0.05, 0.27, 0.24, 0.24)); ojo(-0.11, 0.94, 0.26, 0.09); ojo(0.11, 0.94, 0.26, 0.09); pies(0.15);
      for (const s of [-1, 1]) { l.push(pieza(cil(0.018, 0.022, 0.34, 5), osc, s * 0.14, 1.26, 0.02, 1, 1, 1, 0, 0, -s * 0.35)); l.push(pieza(esf(), '#fff7b8', s * 0.2, 1.43, 0.02, 0.065)); l.push(pieza(esf(), osc, s * 0.33, 0.46, 0.07, 0.07, 0.2, 0.08)); }
    }
    return unir(l, false);
  }
  function animal(k) {
    const l = [], pata = (x, z, h, r0, col) => l.push(pieza(cil(r0, r0 * 0.8, h, 6), col, x, h / 2, z));
    if (k === 'mogro') { l.push(pieza(ico(1), '#8a5a86', 0, 1.35, -0.1, 0.95, 0.85, 1.35)); l.push(pieza(ico(1), '#a06c94', 0, 1.95, -0.35, 0.62, 0.5, 0.75)); l.push(pieza(ico(1), '#6e4670', 0, 1.2, 1.3, 0.52, 0.55, 0.5)); for (const s of [-1, 1]) { pata(s * 0.5, 0.65, 0.9, 0.2, '#5c3a60'); pata(s * 0.5, -0.8, 0.9, 0.2, '#5c3a60'); l.push(pieza(con(0.12, 0.8), '#fff0cf', s * 0.42, 1.15, 1.72, 1, 1, 1, 1.1, 0, s * -0.5)); l.push(pieza(esf(), '#fff7d0', s * 0.3, 1.4, 1.68, 0.07)); } }
    else if (k === 'salton') { l.push(pieza(ico(1), '#ffe08a', 0, 0.48, 0, 0.3, 0.32, 0.4)); l.push(pieza(ico(1), '#ffeaa8', 0, 0.8, 0.3, 0.2, 0.19, 0.2)); for (const s of [-1, 1]) { l.push(pieza(esf(), '#ffb77a', s * 0.1, 1.12, 0.22, 0.05, 0.26, 0.05, -0.25, 0, -s * 0.2)); l.push(pieza(esf(), '#e8b45e', s * 0.2, 0.18, -0.1, 0.09, 0.19, 0.17)); l.push(pieza(esf(), '#1d1026', s * 0.13, 0.84, 0.45, 0.04)); } }
    else { l.push(pieza(ico(1), '#3c2b52', 0, 0.68, -0.1, 0.32, 0.32, 0.85)); l.push(pieza(ico(1), '#4a3565', 0, 0.9, 0.82, 0.24, 0.22, 0.36)); for (const s of [-1, 1]) { pata(s * 0.2, 0.42, 0.55, 0.075, '#2c1f3f'); pata(s * 0.2, -0.65, 0.55, 0.075, '#2c1f3f'); l.push(pieza(esf(), '#ff5a4d', s * 0.13, 0.99, 1.08, 0.055)); } for (let i = 0; i < 4; i++) l.push(pieza(con(0.09, 0.45, 5), '#e6d8f2', 0, 1.1, 0.35 - i * 0.32, 1, 1, 1, -0.6)); l.push(pieza(con(0.08, 0.8, 5), '#4a3565', 0, 0.8, -1.2, 1, 1, 1, -1.9)); }
    return unir(l);
  }
  function edificio(k, P) {
    const m = P.tronco, l = [];
    if (k === 'choza') { l.push(pieza(con(1.45, 2.1, 9), '#e8c39a', 0, 1.05, 0)); l.push(pieza(con(1.05, 1.5, 9), P.hojas[0], 0, 1.42, 0)); l.push(pieza(con(0.56, 0.8, 9), '#f7e3c2', 0, 1.82, 0)); l.push(pieza(esf(), '#2a1530', 0, 0.42, 1.0, 0.34, 0.55, 0.22)); for (let i = 0; i < 4; i++) l.push(pieza(cil(0.03, 0.03, 0.7, 4), m, Math.cos(i * 1.6) * 0.14, 2.25, Math.sin(i * 1.6) * 0.14, 1, 1, 1, Math.sin(i * 1.6) * 0.35, 0, -Math.cos(i * 1.6) * 0.35)); }
    else if (k === 'deposito') { for (const x of [-1, 1]) for (const z of [-0.7, 0.7]) l.push(pieza(cil(0.1, 0.1, 1.1), m, x, 0.5, z)); l.push(pieza(new T3.BoxGeometry(2.7, 1, 2), '#d9a56c', 0, 1.45, 0)); l.push(pieza(con(2.1, 1.2, 4), P.hojas[1], 0, 2.5, 0, 1, 1, 0.8, 0, 0.785)); }
    else if (k === 'secadero') { for (const x of [-1.2, 1.2]) { l.push(pieza(cil(0.07, 0.09, 1.9), m, x, 0.95, 0)); } l.push(pieza(cil(0.05, 0.05, 2.7), m, 0, 1.8, 0, 1, 1, 1, 0, 0, 1.571)); for (let i = 0; i < 6; i++) l.push(pieza(new T3.BoxGeometry(0.26, 0.8, 0.06), i % 2 ? '#d1524a' : '#a83c42', -0.9 + i * 0.36, 1.35, 0)); l.push(pieza(ico(), '#6b5570', 0, 0.12, 0, 0.45, 0.16, 0.4)); }
    else if (k === 'taller') { l.push(pieza(new T3.BoxGeometry(2.5, 0.16, 1.7), P.hojas[2], 0, 1.7, 0, 1, 1, 1, 0.18)); for (const x of [-1.1, 1.1]) for (const z of [-0.7, 0.7]) l.push(pieza(cil(0.08, 0.09, 1.65), m, x, 0.8, z)); l.push(pieza(new T3.BoxGeometry(1.3, 0.5, 0.6), '#b98556', 0, 0.3, 0)); l.push(pieza(ico(), '#8f86a0', 0.25, 0.68, 0, 0.24)); }
    else if (k === 'pozo') { for (let i = 0; i < 10; i++) l.push(pieza(ico(), i % 2 ? '#9a8fae' : '#857a9c', Math.cos(i * 0.628) * 0.85, 0.3, Math.sin(i * 0.628) * 0.85, 0.32, 0.36, 0.3)); l.push(pieza(cil(0.72, 0.72, 0.1, 12), P.agua, 0, 0.34, 0)); for (const x of [-0.9, 0.9]) l.push(pieza(cil(0.06, 0.07, 1.8), m, x, 0.9, 0)); l.push(pieza(cil(0.07, 0.07, 2), m, 0, 1.75, 0, 1, 1, 1, 0, 0, 1.571)); }
    else { l.push(pieza(new T3.BoxGeometry(3, 0.16, 2.6), '#7a4a3c', 0, 0.08, 0)); for (let i = 0; i < 15; i++) l.push(pieza(ico(), P.hojas[i % 3], -1.15 + (i % 5) * 0.57, 0.36, -0.8 + Math.floor(i / 5) * 0.8, 0.2, 0.28, 0.2)); }
    return unir(l);
  }
  function lugar(k, P) {
    const l = [], g = P.roca;
    if (k === 'cueva') { l.push(pieza(ico(1), g, 0, 1.1, -0.6, 3, 2.4, 2.4)); l.push(pieza(ico(1), P.alto, -2, 0.6, 0.2, 1.4, 1.3, 1.3)); l.push(pieza(esf(), '#150a1c', 0.2, 0.9, 1.25, 1, 1.2, 0.6)); }
    else if (k === 'huesos') { for (let i = 0; i < 6; i++) l.push(pieza(new T3.TorusGeometry(1.5 - Math.abs(i - 2) * 0.17, 0.11, 5, 12, Math.PI), '#fff2d8', 0, 0, -2.4 + i * 0.95)); l.push(pieza(cil(0.16, 0.12, 6), '#f4e2c2', 0, 1.5, 0, 1, 1, 1, 1.571)); l.push(pieza(ico(1), '#fff2d8', 0, 0.9, 3.7, 0.8, 0.75, 1.05)); for (const s of [-1, 1]) l.push(pieza(esf(), '#2a1530', s * 0.4, 1.1, 4.4, 0.2)); }
    else if (k === 'cielo') { l.push(pieza(new T3.TorusGeometry(2.1, 0.55, 5, 14), P.alto, 0, 0.1, 0, 1, 1, 1, 1.571)); l.push(pieza(new T3.OctahedronGeometry(1.1), '#2e2350', 0, 0.9, 0, 1, 1.3, 1, 0.3, 0.4)); for (let i = 0; i < 5; i++) l.push(pieza(new T3.OctahedronGeometry(0.24), '#8dffe0', Math.cos(i * 1.26) * 0.95, 0.9 + (i % 3) * 0.4, Math.sin(i * 1.26) * 0.95)); }
    else if (k === 'manantial') { for (let i = 0; i < 8; i++) l.push(pieza(ico(), g, Math.cos(i * 0.785) * 1.7, 0.3, Math.sin(i * 0.785) * 1.7, 0.6 + (i % 3) * 0.25)); l.push(pieza(cil(1.5, 1.5, 0.1, 14), P.agua, 0, 0.4, 0)); l.push(pieza(cil(0.2, 0.45, 1.5, 7), '#eafcff', -0.9, 1, -0.9)); }
    else if (k === 'ruina') { for (let i = 0; i < 8; i++) l.push(pieza(new T3.BoxGeometry(0.7, 1.6 + (i % 3) * 0.7, 0.45), i % 2 ? '#a99bb8' : '#8d7fa2', Math.cos(i * 0.785) * 2.5, 0.9, Math.sin(i * 0.785) * 2.5, 1, 1, 1, 0, -i * 0.785 + 1.57, (i % 3 - 1) * 0.12)); l.push(pieza(cil(0.9, 1, 0.35, 8), '#8d7fa2', 0, 0.17, 0)); }
    else if (k === 'nido') { l.push(pieza(new T3.TorusGeometry(1.5, 0.5, 5, 12), P.tronco, 0, 0.4, 0, 1, 1, 1, 1.571)); for (let i = 0; i < 4; i++) l.push(pieza(esf(), '#d6f4ff', Math.cos(i * 1.57) * 0.55, 0.65, Math.sin(i * 1.57) * 0.55, 0.38, 0.52, 0.38)); }
    else { l.push(pieza(cil(0.75, 1.5, 5, 8), P.tronco, 0, 2.4, 0)); for (let i = 0; i < 9; i++) l.push(pieza(ico(1), P.hojas[i % 3], Math.cos(i * 0.9) * 2.3, 5.2 + (i % 3) * 0.8, Math.sin(i * 0.9) * 2.3, 1.9, 1.3, 1.9)); }
    return unir(l);
  }

  // ---------- portada: cuatro mundos ----------
  function planeta(P, s) {
    const g = new T3.IcosahedronGeometry(1, 16), p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), v = new T3.Vector3();
    const h = (x, y, z) => { let a = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ s; a = Math.imul(a ^ (a >>> 13), 1103515245); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; }, q = (t) => t * t * (3 - 2 * t);
    const n3 = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = q(x - X), w = q(y - Y), t = q(z - Z), f = (k) => mez(mez(h(X, Y, Z + k), h(X + 1, Y, Z + k), u), mez(h(X, Y + 1, Z + k), h(X + 1, Y + 1, Z + k), u), w); return mez(f(0), f(1), t); };
    const e = (v0) => n3(v0.x * 1.8 + 9, v0.y * 1.8 + 9, v0.z * 1.8 + 9) * 0.6 + n3(v0.x * 4 + 9, v0.y * 4 + 9, v0.z * 4 + 9) * 0.28 + n3(v0.x * 9 + 9, v0.y * 9 + 9, v0.z * 9 + 9) * 0.12;
    const K = { agua: C(P.agua), hondo: C(P.agua).multiplyScalar(0.62), arena: C(P.arena), pasto: C(P.pasto), pasto2: C(P.pasto2), alto: C(P.alto), nieve: C(P.nieve) };
    for (let i = 0; i < n; i += 3) { let m = 0, lat = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, i + k); const a = e(v); m += a / 3; lat += Math.abs(v.y) / 3; v.multiplyScalar(a > 0.5 ? 1 + (a - 0.5) * 0.42 : 1); p.setXYZ(i + k, v.x, v.y, v.z); } const c = lat > 0.9 ? K.nieve : m < 0.43 ? K.hondo : m < 0.5 ? K.agua : m < 0.525 ? K.arena : m < 0.58 ? K.pasto : m < 0.64 ? K.pasto2 : m < 0.71 ? K.alto : K.nieve; for (let k = 0; k < 3; k++) c.toArray(col, (i + k) * 3); }
    g.setAttribute('color', new T3.BufferAttribute(col, 3)); g.computeVertexNormals();
    const G = new T3.Group(), cu = new T3.Group(); cu.add(new T3.Mesh(g, mat())); G.add(cu); G.cuerpo = cu;
    const nu = []; for (let i = 0; i < 26; i++) { const a = h(i, 1, 1) * 6.283, b = (h(i, 2, 2) - 0.5) * 1.9, r = Math.sqrt(1 - b * b * 0.8), sc = 0.06 + h(i, 3, 3) * 0.08; for (let k = 0; k < 3; k++) nu.push(pieza(ico(), '#ffffff', Math.cos(a + k * 0.1) * r * 1.13, b * 0.9 + (k - 1) * 0.02, Math.sin(a + k * 0.1) * r * 1.13, sc * (1.7 - k * 0.3), sc * 0.8, sc * 0.35, 0, Math.PI / 2 - a - k * 0.1)); } G.nubes = new T3.Mesh(unir(nu), mat({ transparent: true, opacity: 0.93 })); G.add(G.nubes);
    G.add(new T3.Mesh(new T3.SphereGeometry(1.24, 40, 30), new T3.ShaderMaterial({ transparent: true, side: T3.BackSide, depthWrite: false, blending: T3.AdditiveBlending, uniforms: { c: { value: C(P.cielo) } }, vertexShader: 'varying vec3 n;varying vec3 e;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;varying vec3 n;varying vec3 e;void main(){float f=pow(clamp(-dot(n,e)*1.75,0.,1.),2.6);gl_FragColor=vec4(c,f*.85);}' })));
    return G;
  }
  const E = { PAL, RAZAS: ['vessari', 'tarkos', 'ilmenes', 'oruun'] };
  let rend, cam, port, mundo = null, mini = 0, dibP = null;

  E.iniciar = (cv) => {
    rend = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); rend.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); rend.shadowMap.enabled = true; rend.shadowMap.type = T3.PCFSoftShadowMap;
    cam = new T3.PerspectiveCamera(40, 1, 0.3, 900);
    const s = new T3.Scene(); s.background = C('#160b22'); const luz = new T3.DirectionalLight('#fff0dc', 1.25); luz.position.set(-6, 4, 7); s.add(luz, new T3.AmbientLight('#7a5fae', 0.42));
    const st = [], sc = []; for (let i = 0; i < 1900; i++) { const v = new T3.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(260 + Math.random() * 120); v.x += 30; st.push(v.x, v.y, v.z); c0.set(['#ffffff', '#ffd9b0', '#c9d6ff', '#ffb3c8'][i % 4]).multiplyScalar(0.45 + Math.random() * 0.55).toArray(sc, i * 3); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(st, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(sc, 3)); s.add(new T3.Points(g, new T3.PointsMaterial({ size: 1.9, vertexColors: true })));
    const pl = E.RAZAS.map((r, i) => { const p = planeta(PAL[r], 1234 + i * 777); p.position.set(i * 26, 0, 0); s.add(p); return p; });
    const an = new T3.Mesh(new T3.RingGeometry(1.5, 2.15, 60), new T3.MeshBasicMaterial({ color: '#d9c9ff', side: T3.DoubleSide, transparent: true, opacity: 0.55 })); an.rotation.set(1.25, 0.25, 0); pl[2].add(an);
    const lu = (i, x, y, z, e, c) => { const m = new T3.Mesh(new T3.IcosahedronGeometry(e, 2), new T3.MeshLambertMaterial({ color: c, flatShading: true })); m.position.set(x, y, z); pl[i].add(m); }; lu(0, 1.75, 0.75, -0.6, 0.2, '#ffd9c9'); lu(1, -1.6, 0.9, -0.9, 0.3, '#c98a7a'); lu(1, 1.9, -0.7, 0.2, 0.13, '#ffe0a8'); lu(3, 1.6, 1, -1, 0.25, '#dfe9c9');
    port = { s, pl, i: 0, x: 0, z: 0 }; E.medir();
  };
  E.medir = () => { const w = innerWidth, h = innerHeight; rend.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  E.portada = (dt, i, caida) => {
    port.x += (i * 26 - port.x) * Math.min(1, dt * 2.6); port.pl.forEach((p, k) => { p.cuerpo.rotation.y += dt * 0.07; p.nubes.rotation.y += dt * 0.1; p.position.y = Math.sin(performance.now() / 2600 + k) * 0.05; });
    const an = cam.aspect > 1, lejos = Math.abs(i * 26 - port.x) / 26, k = caida * caida, d = mez(an ? 4.6 : 6.6, 1.35, k) + lejos * (1 - lejos) * 10;
    cam.fov = mez(40, 62, k); cam.position.set(port.x + mez(an ? 1.05 : 0, 0, k), mez(an ? 0.12 : -0.75, 0.1, k), d); cam.lookAt(port.x + mez(an ? 1.05 : 0, 0, k), mez(an ? 0 : -0.75, 0, k), 0); cam.rotation.z += k * 0.5; cam.updateProjectionMatrix(); rend.render(port.s, cam);
  };

  // ---------- el mundo ----------
  E.crear = (M) => {
    if (mundo) { mundo.s.traverse((o) => { o.geometry && o.geometry.dispose(); }); }
    const W = T.tierra(M.sem), P = PAL[M.raza], s = new T3.Scene(); s.fog = new T3.Fog(P.cielo, 60, 190); s.background = C(P.cielo);
    const m = (mundo = { M, W, P, s, cx: M.bx, cz: M.bz, d: 27, giro: 0.35, obj: { x: M.bx, z: M.bz, d: 27 }, t: 0, nubes: [], sel: null });
    // terreno
    const pos = [], col = [], K = { hondo: C(P.agua).multiplyScalar(0.5), arena: C(P.arena), pasto: C(P.pasto), pasto2: C(P.pasto2), alto: C(P.alto), roca: C(P.roca), nieve: C(P.nieve), tierra: C(P.arena).lerp(C(P.tronco), 0.28) };
    const A = (i, j) => W.alt[j * NG + i], tri = (a, b, c) => { const h = (a[1] + b[1] + c[1]) / 3, mx = Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]), x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3, r = Math.sin(x * 12.9 + z * 78.2) * 43758.5, f = r - Math.floor(r), fg = Math.hypot(x - M.bx, z - M.bz); const k = fg < 5.4 + f * 1.4 ? K.tierra : h > 13.5 ? K.nieve : h > 7 ? K.alto : h + f * 0.8 > 3 ? K.pasto2 : K.pasto; c0.copy(K.arena).lerp(k, lim((h - 0.45) / 0.55, 0, 1)); if (h > 0.2) c0.lerp(K.roca, lim((mx - 1.1) / 0.8, 0, 1) * lim(h / 1.6, 0, 1) * 0.85); if (h < 0.25) c0.lerp(K.hondo, lim((0.25 - h) / 1.1, 0, 1)); c0.multiplyScalar(0.93 + f * 0.12); for (const v of [a, b, c]) { pos.push(...v); col.push(c0.r, c0.g, c0.b); } };
    for (let j = 0; j < NG - 1; j++) for (let i = 0; i < NG - 1; i++) { const x = i * PASO - R, z = j * PASO - R, a = [x, A(i, j), z], b = [x + PASO, A(i + 1, j), z], c = [x, A(i, j + 1), z + PASO], d = [x + PASO, A(i + 1, j + 1), z + PASO]; tri(a, c, b); tri(b, c, d); }
    const tg = new T3.BufferGeometry(); tg.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); tg.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); tg.computeVertexNormals(); const te = new T3.Mesh(tg, mat()); te.receiveShadow = true; s.add(te);
    // agua
    const ag = new T3.PlaneGeometry(150, 150, 74, 74).toNonIndexed(); ag.rotateX(-Math.PI / 2); m.agua = new T3.Mesh(ag, new T3.MeshPhongMaterial({ color: C(P.agua).multiplyScalar(0.72), transparent: true, opacity: 0.74, flatShading: true, shininess: 90, specular: '#6f7f8c' })); s.add(m.agua); m.ag0 = ag.attributes.position.array.slice();
    const mar = new T3.Mesh(new T3.PlaneGeometry(900, 900), new T3.MeshLambertMaterial({ color: C(P.agua).multiplyScalar(0.8) })); mar.rotation.x = -Math.PI / 2; mar.position.y = -0.55; s.add(mar);
    // luces
    m.sol = new T3.DirectionalLight('#fff2dd', 1); m.sol.castShadow = true; m.sol.shadow.mapSize.set(2048, 2048); m.sol.shadow.bias = -0.0012; m.sol.shadow.normalBias = 0.05; s.add(m.sol, m.sol.target); m.hem = new T3.HemisphereLight(P.cielo, P.roca, 0.6); s.add(m.hem);
    m.fuego = new T3.PointLight('#ff8b45', 1, 30, 1.6); m.fuego.position.set(M.bx, W.altura(M.bx, M.bz) + 1.7, M.bz); s.add(m.fuego);
    // plantas y piedras
    const inst = (g, n, sombra = true, o = {}) => { const q = new T3.InstancedMesh(g, mat(o), n); q.castShadow = sombra; q.receiveShadow = false; q.frustumCulled = false; s.add(q); return q; };
    const G0 = {
      arbol: unir([pieza(cil(0.1, 0.17, 1.2), P.tronco, 0, 0.6, 0), pieza(ico(1), '#ffffff', 0, 1.75, 0, 0.8, 0.72, 0.8), pieza(ico(), '#f0e4ea', 0.42, 1.35, 0.25, 0.46), pieza(ico(), '#fff6f0', -0.35, 2.2, -0.1, 0.42)]),
      arbusto: unir([pieza(ico(1), P.pasto2, 0, 0.3, 0, 0.55, 0.42, 0.55), ...[0, 1, 2, 3, 4, 5].map((i) => pieza(ico(), '#ff3f6c', Math.cos(i * 1.05) * 0.42, 0.42 + (i % 2) * 0.2, Math.sin(i * 1.05) * 0.42, 0.115))]),
      roca: unir([pieza(ico(), '#b3a7c4', 0, 0.36, 0, 0.75, 0.6, 0.62, 0.2, 0.5), pieza(ico(), '#958aab', 0.55, 0.2, 0.3, 0.36), pieza(ico(), '#d3cadf', -0.2, 0.75, 0, 0.3)]),
      barro: unir([pieza(ico(1), '#c0603f', 0, 0.08, 0, 1.1, 0.3, 0.95), pieza(ico(), '#dc7f55', 0.3, 0.25, 0.1, 0.42, 0.24, 0.36)]),
      hierba: unir([0, 1, 2, 3, 4].map((i) => pieza(con(0.07, 0.75, 4), i % 2 ? '#b8ff9a' : '#7df0b0', Math.cos(i * 1.26) * 0.14, 0.36, Math.sin(i * 1.26) * 0.14, 1, 1, 1, Math.sin(i * 1.26) * 0.4, 0, -Math.cos(i * 1.26) * 0.4)).concat([pieza(ico(), '#fff4a8', 0, 0.75, 0, 0.09)])),
    };
    m.pl = {}; for (const k in G0) { const l = W.nodos.filter((n) => n.k === k), q = inst(G0[k], Math.max(1, l.length), k !== 'hierba'); m.pl[k] = { q, l, v: new Float32Array(l.length).fill(-1) }; if (k === 'arbol') l.forEach((n, i) => q.setColorAt(i, c0.set(P.hojas[(n.g * 3) | 0]).multiplyScalar(0.92 + n.g * 0.14))); else l.forEach((n, i) => q.setColorAt(i, c0.set('#ffffff'))); }
    const mat0 = []; for (let i = 0; i < 2600; i++) { const x = (Math.random() * 2 - 1) * 60, z = (Math.random() * 2 - 1) * 60, h = W.altura(x, z); if (h > 0.6 && h < 6 && Math.hypot(x - M.bx, z - M.bz) > 5.5) mat0.push([x, h, z]); }
    const ps = inst(unir([0, 1, 2].map((i) => pieza(con(0.045, 0.42, 3), '#ffffff', (i - 1) * 0.09, 0.2, 0, 1, 1, 1, 0, 0, (1 - i) * 0.35))), mat0.length, false); mat0.forEach(([x, h, z], i) => { O.position.set(x, h, z); O.rotation.set(0, x * 9, 0); O.scale.setScalar(0.7 + (i % 5) * 0.17); O.updateMatrix(); ps.setMatrixAt(i, O.matrix); ps.setColorAt(i, c0.set(i % 9 ? P.pasto2 : P.hojas[1]).multiplyScalar(1.12)); });
    // gente, animales, cosas que llevan
    m.gente = inst(bicho(M.raza), 420); m.gente.receiveShadow = true; m.bulto = inst(unir([pieza(ico(1), '#ffffff', 0, 0, 0, 0.2, 0.17, 0.2)]), 420, false); m.lanza = inst(unir([pieza(cil(0.022, 0.022, 1.5, 5), '#7a4a35', 0, 0, 0), pieza(con(0.055, 0.24, 5), '#f1ecff', 0, 0.86, 0)]), 200, false);
    for (let i = 0; i < 420; i++) { m.gente.setColorAt(i, c0.set('#ffffff')); m.bulto.setColorAt(i, c0); } m.fauna = {}; for (const k in T.FAUNA) m.fauna[k] = inst(animal(k), 90);
    m.obras = new Map(); m.geo = {}; for (const k in T.OBRAS) m.geo[k] = edificio(k, P);
    W.lugares.forEach((l) => { const q = new T3.Mesh(lugar(l.k, P), mat()); q.position.set(l.x, W.altura(l.x, l.z) - 0.1, l.z); q.rotation.y = l.x; q.castShadow = true; s.add(q); });
    // fogata
    const fg = [], y0 = W.altura(M.bx, M.bz); for (let i = 0; i < 9; i++) fg.push(pieza(ico(), '#8d7fa2', Math.cos(i * 0.7) * 0.85, 0.1, Math.sin(i * 0.7) * 0.85, 0.24)); for (let i = 0; i < 4; i++) fg.push(pieza(cil(0.09, 0.09, 1.3), P.tronco, 0, 0.22, 0, 1, 1, 1, 1.25, i * 0.8, 0)); const fo = new T3.Mesh(unir(fg), mat()); fo.position.set(M.bx, y0, M.bz); s.add(fo);
    m.llama = ['#ff6a2b', '#ffb13b', '#fff0a0'].map((c, i) => { const q = new T3.Mesh(con(0.48 - i * 0.13, 1.35 - i * 0.32, 6), new T3.MeshBasicMaterial({ color: c, fog: false })); q.position.set(M.bx, y0 + 0.72 - i * 0.12, M.bz); s.add(q); return q; });
    m.humo = inst(unir([pieza(ico(1), '#ffffff', 0, 0, 0)]), 12, false, { transparent: true, opacity: 0.32, depthWrite: false });
    // nubes sobre lo que nadie vio
    const nl = []; for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const x = (i + 0.5) * CEL - R, z = (j + 0.5) * CEL - R; if (Math.hypot(x, z) > 74) continue; let h = 0; for (const [a, b] of [[0, 0], [2, 2], [-2, 2], [2, -2], [-2, -2]]) h = Math.max(h, W.altura(x + a, z + b)); nl.push({ k: j * NC + i, x, z, y: h + 2.7, e: M.visto[j * NC + i] ? 0 : 1, r: Math.random() }); }
    m.nub = inst(unir([pieza(ico(1), '#ffffff', 0, 0, 0, 3.5, 1.7, 3.4), pieza(ico(1), '#fff4f0', 1.6, 0.9, 0.8, 2, 1.3, 1.9), pieza(ico(1), '#fffafa', -1.6, 0.5, -1, 2.1, 1.3, 2.1)]), nl.length, false); m.nl = nl; m.nubSucio = true; nl.forEach((n, i) => m.nub.setColorAt(i, c0.set('#cfc4dc').lerp(C(P.cielo).multiplyScalar(0.8), n.r * 0.6)));
    // marcas
    m.aro = new T3.Mesh(new T3.TorusGeometry(1, 0.07, 6, 40), new T3.MeshBasicMaterial({ color: '#fff3b0', fog: false })); m.aro.rotation.x = Math.PI / 2; m.aro.visible = false; s.add(m.aro);
    m.ruta = new T3.InstancedMesh(new T3.SphereGeometry(0.17, 7, 5), new T3.MeshBasicMaterial({ color: '#fff3b0', fog: false }), 90); m.ruta.count = 0; m.ruta.frustumCulled = false; s.add(m.ruta);
    m.fan = new T3.Mesh(m.geo.choza, new T3.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.6 })); m.fan.visible = false; s.add(m.fan);
    const ll = []; for (let i = 0; i < 500; i++) { const x = (Math.random() - 0.5) * 60, y = Math.random() * 26, z = (Math.random() - 0.5) * 60; ll.push(x, y, z, x + 0.15, y + 1.1, z); } const lg = new T3.BufferGeometry(); lg.setAttribute('position', new T3.Float32BufferAttribute(ll, 3)); m.lluvia = new T3.LineSegments(lg, new T3.LineBasicMaterial({ color: '#dfeaff', transparent: true, opacity: 0.5 })); m.lluvia.visible = false; m.lluvia.frustumCulled = false; s.add(m.lluvia);
    m.golpes = []; return m;
  };
  const DIA1 = C('#fff2dd'), TARDE = C('#ff9a62'), LUNA = C('#8fa4ff'), NOCHE = C('#241a4d'), RCOL = { agua: '#4fd0ff', frutos: '#ff4a77', carne: '#e0574c', madera: '#9a6238', piedra: '#cfc6de', cuero: '#c98a55', arcilla: '#d0693f', hierbas: '#8df0a0' };
  E.RCOL = RCOL;
  E.cuadro = (dt, M) => {
    const m = mundo, W = m.W; m.t += dt; const t = m.t, o = m.obj, k = 1 - Math.exp(-dt * 7);
    if (m.sigue) { const p = m.sigue(); if (p) { o.x = p.x; o.z = p.z; } else m.sigue = null; }
    const rr = Math.hypot(o.x, o.z); if (rr > 62) { o.x *= 62 / rr; o.z *= 62 / rr; } o.d = lim(o.d, 9, 92); m.cx += (o.x - m.cx) * k; m.cz += (o.z - m.cz) * k; m.d += (o.d - m.d) * (m.entra > 0 ? 1 - Math.exp(-dt * 1.6) : k); if (m.entra > 0) m.entra -= dt;
    const inc = mez(0.62, 1.12, lim((m.d - 10) / 70, 0, 1)), cy = Math.max(0.3, W.altura(m.cx, m.cz)); m.cy = m.cy === undefined ? cy : m.cy + (cy - m.cy) * Math.min(1, dt * 3);
    cam.fov = 40; cam.position.set(m.cx + Math.sin(m.giro) * Math.cos(inc) * m.d, m.cy + Math.sin(inc) * m.d, m.cz + Math.cos(m.giro) * Math.cos(inc) * m.d); const pk = W.altura(cam.position.x, cam.position.z) + 2; if (cam.position.y < pk) cam.position.y = pk; cam.lookAt(m.cx, m.cy + 0.6, m.cz); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // sol, luna, cielo
    const h = T.hora(M), dia = lim(Math.min(h / 0.08, (0.72 - h) / 0.1) + 0.25, 0, 1), an = h < 0.72 ? h / 0.72 : (h - 0.72) / 0.28, tor = M.tormenta > M.t ? 0.55 : 1;
    m.sol.color.copy(TARDE).lerp(DIA1, lim(Math.sin(an * Math.PI) * 1.7, 0, 1)).lerp(LUNA, 1 - dia); m.sol.intensity = mez(0.36, 0.9, dia) * tor; m.hem.intensity = mez(0.3, 0.56, dia) * mez(0.75, 1, tor);
    const al = Math.sin(an * Math.PI) * 34 + 14; m.sol.position.set(m.cx + Math.cos(an * Math.PI) * 42, m.cy + al, m.cz + 20); m.sol.target.position.set(m.cx, m.cy, m.cz); const am = lim(m.d * 0.95, 16, 60), sc = m.sol.shadow.camera; if (Math.abs((m.am || 0) - am) > 1.5) { m.am = am; sc.left = sc.bottom = -am; sc.right = sc.top = am; sc.near = 1; sc.far = 140; sc.updateProjectionMatrix(); }
    c0.set(m.P.cielo).lerp(TARDE, (1 - Math.sin(an * Math.PI)) * 0.35 * dia).lerp(NOCHE, (1 - dia) * 0.9).multiplyScalar(mez(0.7, 1, tor)); m.s.background.copy(c0); m.s.fog.color.copy(c0); m.s.fog.near = m.d + 34; m.s.fog.far = m.d + 150;
    // fuego
    const viva = M.stock.madera > 0 ? 1 : 0.12, tit = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17.3) * 0.06; m.fuego.intensity = mez(1.9, 0.35, dia) * tit * viva; m.llama.forEach((q, i) => { q.scale.set(viva * (1 + Math.sin(t * 9 + i) * 0.1), viva * (1 + Math.sin(t * 13 + i * 2) * 0.16), viva); q.rotation.y = t * (1.3 + i); });
    for (let i = 0; i < 12; i++) { const f = (t * 0.16 + i / 12) % 1; O.position.set(M.bx + f * 2.2 + Math.sin(i * 3 + t) * 0.2, m.fuego.position.y + f * 7, M.bz + Math.cos(i) * 0.3); O.rotation.set(0, i, 0); O.scale.setScalar((0.16 + f * 0.7) * viva * (1 - f * 0.55)); O.updateMatrix(); m.humo.setMatrixAt(i, O.matrix); } m.humo.instanceMatrix.needsUpdate = true;
    // agua en movimiento
    if (!m.lento || (m.fr = (m.fr || 0) + 1) % 3 === 0) { const a = m.agua.geometry.attributes.position, b = a.array, z0 = m.ag0; for (let i = 0; i < b.length; i += 3) b[i + 1] = Math.sin(z0[i] * 0.7 + t * 1.3) * 0.07 + Math.cos(z0[i + 2] * 0.9 - t * 1.7) * 0.07; a.needsUpdate = true; }
    // plantas: crecen y se gastan
    if (t - (m.tp || -1) > 0.35) { m.tp = t; for (const kk in m.pl) { const { q, l, v } = m.pl[kk], mx = T.NODOS[kk][1]; let c = false; l.forEach((n, i) => { const x = Math.round((M.nodos[n.id] / mx) * 12) / 12; if (x === v[i]) return; v[i] = x; c = true; O.position.set(n.x, W.altura(n.x, n.z) - 0.05, n.z); O.rotation.set(0, n.g * 6.3, 0); const e = (kk === 'arbol' ? 1.05 + n.g * 0.75 : 0.85 + n.g * 0.4) * (x < 0.05 ? 0.12 : 0.4 + 0.6 * x); O.scale.set(e, e * (kk === 'arbol' ? 0.9 + ((n.g * 7) % 1) * 0.35 : 1), e); O.updateMatrix(); q.setMatrixAt(i, O.matrix); }); if (c) q.instanceMatrix.needsUpdate = true; } }
    // gente
    let nb = 0, nz = 0; const g = M.gente, piel = m.P.piel, n = Math.min(420, g.length), ti = {}; M.inc.forEach((i) => (ti[i.id] = i)); m.gente.count = n;
    for (let i = 0; i < n; i++) {
      const p = g[i], e = (p.edad < 2 ? 0.46 + p.edad * 0.24 : 0.9 + (p.st.f - 5) * 0.022) * 0.92, y = W.altura(p.x, p.z), f = t * 9 + p.id * 1.7, an1 = p.and, tr = p.trab && !an1, q = ti[p.inc];
      if (p.gr === undefined) p.gr = p.rot; let dr = p.rot - p.gr; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.gr += dr * Math.min(1, dt * 9);
      O.position.set(p.x, Math.max(y, -0.45) + (an1 ? Math.abs(Math.sin(f)) * 0.17 : tr ? Math.abs(Math.sin(f * 0.8)) * 0.07 : Math.sin(t * 1.8 + p.id) * 0.012), p.z); O.rotation.set(tr ? 0.22 + Math.sin(f * 0.8) * 0.2 : 0, p.gr, an1 ? Math.sin(f) * 0.09 : 0, 'YXZ'); O.scale.set(e, e * (1 + (an1 ? Math.sin(f * 2) * 0.03 : 0)), e); O.updateMatrix(); m.gente.setMatrixAt(i, O.matrix);
      c0.set(piel[(p.tono * 3) | 0]); if (p.enf > 0) c0.lerp(C('#a9d67c'), 0.6); if (p.salud < 40) c0.multiplyScalar(0.72); if (p.edad > 21) c0.lerp(C('#cfc6d8'), 0.42); m.gente.setColorAt(i, c0);
      const llev = q && (p.lleva > 0.8) && nb < 420; if (llev) { const r = T.TIPOS[q.tipo].rec; O.position.y += 1.42 * e; O.position.x -= Math.sin(p.gr) * 0.12; O.position.z -= Math.cos(p.gr) * 0.12; O.rotation.set(0, p.gr, 0); O.scale.setScalar(0.7 + Math.min(1, p.lleva / 6) * 0.75); O.updateMatrix(); m.bulto.setMatrixAt(nb, O.matrix); m.bulto.setColorAt(nb++, c0.set(RCOL[r] || '#fff')); }
      if (q && q.lz && p.k < q.lz && nz < 200) { O.position.set(p.x + Math.cos(p.gr) * 0.4 * e, y + 0.8, p.z - Math.sin(p.gr) * 0.4 * e); O.rotation.set(q.fase === 'tarea' ? 1.1 + Math.sin(f) * 0.35 : 0.18, p.gr, 0, 'YXZ'); O.scale.setScalar(1); O.updateMatrix(); m.lanza.setMatrixAt(nz++, O.matrix); }
    }
    O.rotation.order = 'XYZ'; m.gente.instanceMatrix.needsUpdate = true; m.gente.instanceColor.needsUpdate = true; m.bulto.count = nb; m.bulto.instanceMatrix.needsUpdate = true; m.bulto.instanceColor.needsUpdate = true; m.lanza.count = nz; m.lanza.instanceMatrix.needsUpdate = true;
    // animales
    const na = { mogro: 0, salton: 0, filo: 0 }; for (const a of M.man) { const q = m.fauna[a.esp], se = a.esp === 'mogro' ? 1.5 : 0.95, w = a.corre > 0; if (a.gr === undefined) a.gr = a.rot || 0; let dr = (a.rot || 0) - a.gr; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); a.gr += dr * Math.min(1, dt * 3); for (let i = 0; i < a.n && na[a.esp] < 90; i++) { const an2 = i * 2.4 + a.id, r = se * Math.sqrt(i) * 1.15, x = a.x + Math.cos(an2) * r + Math.sin(t * 0.25 + i * 2) * 0.4, z = a.z + Math.sin(an2) * r + Math.cos(t * 0.21 + i) * 0.4, f = t * (w ? 13 : 4) + i * 2; O.position.set(x, W.altura(x, z) + (a.esp === 'salton' ? Math.max(0, Math.sin(f)) * (w ? 0.6 : 0.22) : w ? Math.abs(Math.sin(f)) * 0.14 : 0), z); O.rotation.set(0, a.gr + Math.sin(i * 5 + t * 0.2) * (w ? 0.1 : 0.7), 0); O.scale.setScalar(0.85 + ((i * 7) % 5) * 0.06); O.updateMatrix(); q.setMatrixAt(na[a.esp]++, O.matrix); } } for (const kk in na) { m.fauna[kk].count = na[kk]; m.fauna[kk].instanceMatrix.needsUpdate = true; }
    // obras
    for (const b of M.obras) { let q = m.obras.get(b.id); if (!q) { q = new T3.Mesh(m.geo[b.k], mat()); q.castShadow = q.receiveShadow = true; q.position.set(b.x, W.altura(b.x, b.z) - 0.06, b.z); q.rotation.y = Math.atan2(M.bx - b.x, M.bz - b.z); m.s.add(q); m.obras.set(b.id, q); } const v = b.ok ? 1 : 0.12 + b.av * 0.88; q.scale.set(1, v, 1); }
    // nubes
    let mv = m.nubSucio; const libre = T.seVe(M, m.cx, m.cz), px = cam.position.x - m.cx, py = cam.position.y - m.cy, pz = cam.position.z - m.cz, L2 = px * px + py * py + pz * pz;
    m.nl.forEach((q, i) => {
      // se corre si queda entre la cámara y lo que se mira
      let co = 0; if (libre) { const x = q.x - m.cx, y = q.y - m.cy, z = q.z - m.cz, u = lim((x * px + y * py + z * pz) / L2, 0, 1); if (u > 0.12) co = lim(2 - Math.hypot(x - px * u, y - py * u, z - pz * u) / (6 + m.d * 0.12), 0, 1); }
      const f = M.visto[q.k] ? 0 : 1 - co; if (q.e === f && !m.nubSucio) return; q.e = Math.abs(q.e - f) < 0.02 ? f : q.e + (f - q.e) * Math.min(1, dt * 3.5); mv = true;
      O.position.set(q.x + (1 - q.e) * 2, q.y + (1 - q.e) * 3 + q.r, q.z); O.rotation.set(0, q.r * 6.3, 0); O.scale.setScalar(Math.max(0.0001, q.e * (0.95 + q.r * 0.25))); O.updateMatrix(); m.nub.setMatrixAt(i, O.matrix);
    }); m.nubSucio = false; if (mv) m.nub.instanceMatrix.needsUpdate = true;
    // golpes y chispas de color
    m.lluvia.visible = tor < 1; if (tor < 1) { m.lluvia.position.set(m.cx, m.cy + 4 - ((t * 26) % 12), m.cz); }
    if (m.aro.visible) { const z = 1 + Math.sin(t * 5) * 0.06; m.aro.scale.set(m.aro.r * z, m.aro.r * z, 1); }
    rend.render(m.s, cam);
    // si el equipo no da, baja la calidad en vez de trabarse
    m.lt = mez(m.lt || 0.02, dt, 0.03); if (!m.lento && t > 6 && m.lt > 0.042) { m.lento = true; rend.setPixelRatio(1); m.sol.shadow.mapSize.set(1024, 1024); if (m.sol.shadow.map) { m.sol.shadow.map.dispose(); m.sol.shadow.map = null; } E.medir(); }
  };
  E.marcar = (x, z, r) => { const a = mundo.aro; if (x === null) { a.visible = false; return; } a.visible = true; a.r = r; a.position.set(x, Math.max(0.1, mundo.W.altura(x, z)) + 0.16, z); };
  E.ruta = (a, b) => { const q = mundo.ruta; if (!a) { q.count = 0; return; } const d = Math.hypot(a.x - b.x, a.z - b.z), n = Math.min(90, Math.floor(d / 1.15)), f = (mundo.t * 0.9) % 1; for (let i = 0; i < n; i++) { const k = (i + f) / Math.max(1, n), x = mez(a.x, b.x, k), z = mez(a.z, b.z, k); O.position.set(x, Math.max(0, mundo.W.altura(x, z)) + 0.35, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); q.setMatrixAt(i, O.matrix); } q.count = n; q.instanceMatrix.needsUpdate = true; };
  E.fantasma = (k, x, z, ok) => { const f = mundo.fan; f.visible = !!k; if (!k) return; f.geometry = mundo.geo[k]; f.position.set(x, mundo.W.altura(x, z), z); f.rotation.y = Math.atan2(mundo.M.bx - x, mundo.M.bz - z); f.material.color.set(ok ? '#ffffff' : '#ff5a4d'); };
  const V = new T3.Vector3();
  E.aPantalla = (x, z, y = 0) => { V.set(x, Math.max(0, mundo.W.altura(x, z)) + y, z).project(cam); return { x: (V.x * 0.5 + 0.5) * innerWidth, y: (-V.y * 0.5 + 0.5) * innerHeight, ve: V.z < 1 && Math.abs(V.x) < 1.1 && Math.abs(V.y) < 1.1 }; };
  E.aSuelo = (sx, sy) => { V.set((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize(); const o = cam.position; for (let d = 2; d < 260; d += 0.35) { const x = o.x + V.x * d, z = o.z + V.z * d, y = o.y + V.y * d; if (y < Math.max(0, mundo.W.altura(x, z))) return { x, z }; } return null; };
  E.camara = () => mundo; E.medida = () => mundo.d;
  window.Escena = E;
}
