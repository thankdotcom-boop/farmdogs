// Reads simple facts from a photo on the phone itself, without internet: light, sharpness, and how much of a leaf is yellow, spotted, white, orange or purple.
// It measures color only. It cannot name a problem. No country facts here.
const leafScan = (() => {
  const SIZE = 220;
  function pixels(src, size = SIZE) {
    const w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height, k = Math.min(1, size / Math.max(w0, h0)), c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w0 * k)); c.height = Math.max(8, Math.round(h0 * k));
    const g = c.getContext('2d', {willReadFrequently: true}); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); return {w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data};
  }
  // Too dark, too bright or blurred photos give wrong colors, so the farmer is asked to take them again.
  function quality({w, h, d}) {
    const L = new Float32Array(w * h); let sum = 0, edge = 0; for (let i = 0; i < L.length; i++) sum += L[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; edge += Math.abs(4 * L[i] - L[i - 1] - L[i + 1] - L[i - w] - L[i + w]) }
    const m = sum / L.length, e = edge / L.length / Math.max(20, m) * 100; return m < 42 ? 'dark' : m > 238 ? 'bright' : e < 1.1 ? 'blur' : '';
  }
  // g green, y yellow, o orange, b brown, k black, w white or gray, p purple
  function color(r, g, b) {
    const M = Math.max(r, g, b), m = Math.min(r, g, b), v = M / 255, s = M ? (M - m) / M : 0, c = M - m; if (v < .17) return 'k';
    let h = !c ? 0 : M === r ? 60 * (((g - b) / c + 6) % 6) : M === g ? 60 * ((b - r) / c + 2) : 60 * ((r - g) / c + 4);
    if (s < .14) return v > .68 ? 'w' : v > .3 ? 'n' : 'k'; if (h >= 64 && h <= 175) return 'g'; if (h >= 46 && h < 64) return s > .38 && v > .5 ? 'y' : s > .2 ? v > .5 ? 'n' : 'g' : 'n';
    if (h >= 18 && h < 46 && s > .68 && v > .6) return 'o'; if (h >= 255 && h <= 340) return 'p'; if (h < 46 || h > 340) return 'b'; return 'n';
  }
  function scan(src) {
    const P = pixels(src), {w, h, d} = P, N = w * h, q = quality(P), T = Array(N); let G = 0, Y = 0;
    for (let i = 0; i < N; i++) { T[i] = color(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); if (T[i] === 'g') G++; else if (T[i] === 'y') Y++ }
    const leaf = G + Y, out = {q, leaf: leaf / N, yellow: leaf ? Y / leaf : 0, n: {}, a: {}, big: 0}; if (q || out.leaf < .15) return out;
    // Spots: patches that are not green or yellow, with leaf all around them. Patches that touch the photo's edge are background.
    const seen = new Uint8Array(N), leafy = i => T[i] === 'g' || T[i] === 'y';
    for (let i = 0; i < N; i++) {
      if (seen[i] || leafy(i)) continue; const st = [i], has = {}; let n = 0, out0 = false; seen[i] = 1;
      while (st.length) { const j = st.pop(), x = j % w, y = j / w | 0; n++; has[T[j]] = (has[T[j]] || 0) + 1; if (!x || !y || x === w - 1 || y === h - 1) out0 = true; for (const [q, ok] of [[j - 1, x], [j + 1, x < w - 1], [j - w, y], [j + w, y < h - 1]]) if (ok && !seen[q] && !leafy(q)) { seen[q] = 1; st.push(q) } }
      if (out0 || n < 4 || n > leaf * .35) continue;
      const k = Object.entries(has).sort((a, b) => b[1] - a[1])[0][0], t = k === 'k' || k === 'n' ? 'b' : k; out.n[t] = (out.n[t] || 0) + 1; out.a[t] = (out.a[t] || 0) + n / leaf; if (t === 'b') out.big = Math.max(out.big, n / leaf);
    }
    return out;
  }
  // What stands out, as the names used in LOOK. part: whole plant, close-up, and so on.
  function clues(r, part) {
    const o = {}; if (r.q || r.leaf < .15) return o; const n = k => r.n[k] || 0, a = k => r.a[k] || 0;
    if (r.yellow >= .15) o.yellow = r.yellow; if (part === 'whole') return o;
    if (r.big >= .03) o.patch = r.big; else if (n('b') >= 4 && a('b') >= .006 || a('b') >= .015) o.spots = a('b');
    if (n('w') >= 5 && a('w') >= .01 || a('w') >= .03) o.white = a('w'); if (n('o') >= 3 && a('o') >= .004 || a('o') >= .015) o.orange = a('o'); if (a('p') >= .012) o.purple = a('p'); return o;
  }
  return {scan, clues};
})();
