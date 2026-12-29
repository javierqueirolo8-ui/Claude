// Dibuja planetas al azar: continentes, hielo, nubes, ciudades de día y luces de noche.
{
  const SUELOS = [['#e9a15b', '#c9683f', '#8a3d35'], ['#9fc26a', '#5f9a55', '#7a6a4a'], ['#e6c878', '#b99a52', '#7d5b3c'], ['#e58f86', '#b85a6a', '#6d3550']];
  const MARES = [['#1f8f95', '#0d5f6d'], ['#2f7fb5', '#174d7f'], ['#2ba08a', '#12675f'], ['#4c86a8', '#26526f']];
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

  function ruido(sem) {
    const h = (x, y, z) => {
      let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ sem;
      n = Math.imul(n ^ (n >>> 13), 1103515245);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    };
    const s = (t) => t * t * (3 - 2 * t), m = (a, b, t) => a + (b - a) * t;
    const n3 = (x, y, z) => {
      const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = s(x - X), v = s(y - Y), w = s(z - Z);
      const p = (k) => m(m(h(X, Y, Z + k), h(X + 1, Y, Z + k), u), m(h(X, Y + 1, Z + k), h(X + 1, Y + 1, Z + k), u), v);
      return m(p(0), p(1), w);
    };
    return (x, y, z, o) => { let a = 0, f = 1, g = 0.5; for (let i = 0; i < o; i++) { a += n3(x * f + 9, y * f + 9, z * f + 9) * g; f *= 2.05; g *= 0.5; } return a; };
  }

  const mezcla = (q) => { q = Math.imul(q ^ (q >>> 15), 0x2c1b3c6d); q = Math.imul(q ^ (q >>> 12), 0x297a2d39); return (q ^ (q >>> 15)) >>> 0; };

  function crear(p, W = 720) {
    const H = W / 2;
    const n = ruido(p.semilla), nb = ruido(p.semilla ^ 0x5bd1e995), alt = new Float32Array(W * H), nube = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const la = (j / H - 0.5) * Math.PI, lo = i / W * 2 * Math.PI, c = Math.cos(la);
      const x = c * Math.cos(lo), y = Math.sin(la), z = c * Math.sin(lo);
      alt[j * W + i] = n(x * 1.7, y * 1.7, z * 1.7, 5);
      const q = nb(x * 2.4, y * 5, z * 2.4, 4);
      nube[j * W + i] = q > 0.54 ? Math.min(190, (q - 0.54) * 2300) : 0;
    }
    const mar = [...alt].filter((_, k) => k % 7 === 0).sort((a, b) => a - b)[Math.floor(alt.length / 7 * p.agua) - 1];
    const k = Math.abs(p.semilla) % 4, S = SUELOS[k].map(hex), M = MARES[(Math.abs(p.semilla) >> 3) % 4].map(hex);
    const rgb = new Uint8Array(W * H * 3), sitios = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i, d = alt[q] - mar, frio = Math.abs(j / H - 0.5) * 2 + (alt[q] - 0.5) * 0.3;
      let c;
      if (frio > 0.86) c = [238, 246, 245];
      else if (d < 0) c = d > -0.035 ? M[0] : M[1];
      else { c = d < 0.04 ? S[0] : d < 0.1 ? S[1] : S[2]; if (d < 0.05 && d > 0.004 && frio < 0.7) sitios.push(q); }
      rgb.set(c, q * 3);
    }
    // Las ciudades arrancan todas cerca de la primera y se van alejando.
    const ciudad = new Uint16Array(W * H).fill(65535);
    if (sitios.length) {
      const a = sitios[Math.abs(p.semilla) % sitios.length], ax = a % W, ay = (a / W) | 0;
      const d = (q) => { let x = Math.abs(q % W - ax); x = Math.min(x, W - x); return x + Math.abs(((q / W) | 0) - ay) + (mezcla(q) % 97) * W / 640; };
      sitios.filter((q) => mezcla(q) % (W > 400 ? 9 : 3) === 0).sort((x, y) => d(x) - d(y)).slice(0, 900).forEach((q, r) => { for (const v of W > 400 ? [q, q + 1, q + W, q + W + 1] : [q]) if (v < ciudad.length) ciudad[v] = Math.min(ciudad[v], r); });
      p = { lon: ax / W };
    } else p = { lon: 0 };
    return { W, H, rgb, nube, ciudad, lon: p.lon };
  }

  function dibujar(cv, T, giro, e = {}) {
    const { W, H } = T;
    const N = cv.width, cx = cv.getContext('2d'), R = N * 0.47, im = cx.createImageData(N, N), D = im.data, o = N / 2;
    const L = [-0.62, -0.5, 0.6], cuantas = e.pop ? Math.min(900, Math.pow(e.pop / 60, 0.48)) : 0, seca = e.sequia ? 0.3 : 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + 0.5 - o) / R, v = (y + 0.5 - o) / R, r2 = u * u + v * v, k = (y * N + x) * 4;
      if (r2 > 1) {
        const r = Math.sqrt(r2), a = 1 - (r - 1) / 0.055, luz = -0.62 * u - 0.5 * v;
        if (a > 0) { D[k] = 190; D[k + 1] = 240; D[k + 2] = 232; D[k + 3] = a * a * 120 * Math.max(0.12, Math.min(1, 0.5 + luz * 0.6)); }
        continue;
      }
      const z = Math.sqrt(1 - r2), j = Math.min(H - 1, ((Math.asin(v) / Math.PI + 0.5) * H) | 0);
      const lo = Math.atan2(u, z) / (2 * Math.PI), i = (((lo + giro) % 1 + 1) % 1 * W) | 0, q = j * W + i;
      const nl = u * L[0] + v * L[1] + z * L[2], luz = Math.max(0.13, Math.min(1.08, nl * 1.5 + 0.3));
      let r = T.rgb[q * 3], g = T.rgb[q * 3 + 1], b = T.rgb[q * 3 + 2];
      if (seca) { r += (214 - r) * seca; g += (170 - g) * seca; b += (100 - b) * seca; }
      const hay = T.ciudad[q] < cuantas;
      if (hay) { r = 250; g = 238; b = 214; }
      const n = T.nube[(j * W + ((i + ((giro * W / 6) | 0)) % W))] / 255;
      r += (255 - r) * n; g += (255 - g) * n; b += (255 - b) * n;
      r *= luz; g *= luz; b *= luz * 1.02 + 0.03;
      if (hay && luz < 0.4 && e.era > 1) { const f = e.era > 4 ? 1 : 0.55; r = 255 * f; g = 214 * f; b = 110 * f; }
      const borde = Math.pow(1 - z, 3) * 0.55 * luz;
      D[k] = r + (200 - r) * borde; D[k + 1] = g + (245 - g) * borde; D[k + 2] = b + (238 - b) * borde;
      D[k + 3] = Math.min(255, (1 - Math.sqrt(r2)) * R * 200);
    }
    cx.putImageData(im, 0, 0);
  }
  window.Globo = { crear, dibujar };
}
