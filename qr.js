/* QR-код без библиотек: ссылка до 106 знаков, исправление ошибок уровня M. Проверка чтением: tools/test/qr.py */
const QR = (() => {
  const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
  const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
  const M = [[10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27]];   // версии 1–6: проверочных байт, блоков, байт данных в блоке
  function check(data, n) {
    let g = [1]; for (let i = 0; i < n; i++) { const h = Array(g.length + 1).fill(0); g.forEach((c, j) => { h[j] ^= c; h[j + 1] ^= mul(c, EXP[i]); }); g = h; }
    const r = data.concat(Array(n).fill(0));
    for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) g.forEach((x, j) => { r[i + j] ^= mul(x, c); }); }
    return r.slice(data.length);
  }
  const MASK = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + (x / 3 | 0)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
  // чем меньше одинаковых полос и квадратов, тем легче камере
  function ugly(m) {
    const n = m.length; let s = 0, dark = 0;
    for (const at of [(i, j) => m[i][j], (i, j) => m[j][i]]) for (let i = 0; i < n; i++) {
      let run = 0, last = -1, line = "";
      for (let j = 0; j < n; j++) { const v = at(i, j); line += v; if (v === last) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { run = 1; last = v; } }
      for (const p of ["10111010000", "00001011101"]) for (let k = line.indexOf(p); k >= 0; k = line.indexOf(p, k + 1)) s += 40;
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { dark += m[y][x]; if (y && x && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) s += 3; }
    return s + Math.floor(Math.abs(dark * 100 / n / n - 50) / 5) * 10;
  }
  function make(text) {
    const b = [...new TextEncoder().encode(text)], v = M.findIndex(([, n, k]) => n * k >= b.length + 2) + 1; if (!v) throw new Error("длинная ссылка");
    const [ec, blocks, k] = M[v - 1], n = 17 + 4 * v;
    let bits = "0100" + b.length.toString(2).padStart(8, "0") + b.map(x => x.toString(2).padStart(8, "0")).join("") + "0000";
    const data = bits.match(/.{1,8}/g).map(x => parseInt(x.padEnd(8, "0"), 2)).slice(0, blocks * k); for (let i = 0; data.length < blocks * k; i++) data.push(i % 2 ? 17 : 236);
    const D = Array.from({ length: blocks }, (_, i) => data.slice(i * k, i * k + k)), E = D.map(d => check(d, ec)), all = [];
    for (let i = 0; i < k; i++) D.forEach(d => all.push(d[i])); for (let i = 0; i < ec; i++) E.forEach(e => all.push(e[i]));
    bits = all.map(x => x.toString(2).padStart(8, "0")).join("");
    // неподвижные узоры: три угла, пунктир, малый квадрат
    const m = Array.from({ length: n }, () => Array(n).fill(0)), fix = m.map(r => r.slice()), set = (y, x, c) => { if (y >= 0 && x >= 0 && y < n && x < n) { m[y][x] = c ? 1 : 0; fix[y][x] = 1; } };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cy, cx] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.max(Math.abs(y), Math.abs(x)); set(cy + y, cx + x, r !== 2 && r !== 4); }
    if (v > 1) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(n - 7 + y, n - 7 + x, Math.max(Math.abs(y), Math.abs(x)) !== 1);
    const form = mask => {
      let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 1335); const f = (mask << 10 | r) ^ 21522, bit = i => f >> i & 1;
      for (let i = 0; i < 6; i++) set(i, 8, bit(i)); set(7, 8, bit(6)); set(8, 8, bit(7)); set(8, 7, bit(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
      for (let i = 0; i < 8; i++) set(8, n - 1 - i, bit(i)); for (let i = 8; i < 15; i++) set(n - 15 + i, 8, bit(i)); set(n - 8, 8, 1);
    };
    form(0);
    let i = 0, up = true; const free = [];
    for (let x = n - 1; x > 0; x -= 2, up = !up) { if (x === 6) x--; for (let q = 0; q < n; q++) for (const c of [x, x - 1]) { const y = up ? n - 1 - q : q; if (!fix[y][c]) { m[y][c] = +(bits[i++] || 0); free.push([y, c]); } } }
    const flip = k => free.forEach(([y, x]) => { if (MASK[k](y, x) === 0) m[y][x] ^= 1; });
    let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { form(k); flip(k); const s = ugly(m); if (s < low) { low = s; best = k; } flip(k); }
    form(best); flip(best); return m;
  }
  // вокруг нужно белое поле в четыре клетки, иначе камера не находит код
  const svg = text => { const m = make(text), n = m.length + 8; return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#000" d="${m.flatMap((r, y) => r.map((c, x) => c ? `M${x + 4} ${y + 4}h1v1h-1z` : "")).join("")}"/></svg>`; };
  return { make, svg };
})();
