// Drawings for the Diagnose tab: each plant or animal, and what each sign looks like on it. Not country facts.
// A drawing has parts (at). A sign (MARKS) names the parts it can show on, best first, and draws the damage there.
const SKYBG = '#e4f1f5', SOILC = '#a9825a', GREEN = '#5a9e3a', DEEP = '#3c7a2a';
const PARTS = {old: 'Old, lower leaves', new: 'Young leaves', leaf: 'Leaves', leaf2: 'Leaves', leaf3: 'Leaves', top: 'Growing tip', stem: 'Stem', base: 'Base of the stem', neck: 'Neck of the panicle', grain: 'Panicle', flower: 'Flowers', fruit: 'Fruit', fruit2: 'Fruit', tuber: 'Root crop', root: 'Roots',
  ear: 'Ears', eye: 'Eyes', nose: 'Nose', mouth: 'Mouth', jaw: 'Under the jaw', throat: 'Throat', nape: 'Neck', back: 'Back', flank: 'Left side of the belly', chest: 'Chest', belly: 'Belly', leg: 'Legs', joint: 'Joints', hoof: 'Feet', udder: 'Udder', rear: 'Rear end', comb: 'Comb and wattles', vent: 'Vent'};
const r1 = n => Math.round(n * 10) / 10;
const leafPath = (L, W, b) => `M0 0C${r1(.3 * L)} ${r1(-W - b)} ${r1(.75 * L)} ${r1(-.8 * W - b)} ${r1(L)} 0C${r1(.75 * L)} ${r1(.8 * W - b)} ${r1(.3 * L)} ${r1(W - b)} 0 0z`;
const midrib = (L, b) => `M0 0C${r1(.3 * L)} ${r1(-b)} ${r1(.75 * L)} ${r1(-b)} ${r1(L * .96)} ${r1(-b * .1)}`;
// A point on a leaf: t from base to tip, s from edge (-1) to edge (1).
const onLeaf = (l, t, s = 0) => { const u = 1 - t, k = 3 * u * t; return [r1(k * u * .3 * l.L + k * t * .75 * l.L + t * t * t * l.L), r1(-k * l.b + s * k * l.W * .9)] };
const circ = (x, y, r, c, more = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${c}" ${more}/>`;
const oval = (x, y, a, b, c, more = '') => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${c}" ${more}/>`;
const line = (d, c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

/* ---------- pen for plants ---------- */
function pen(wilt) {
  const out = [], at = {}, SOIL = `<rect x="-400" y="214" width="1120" height="300" fill="${SOILC}"/>`, P = {at,
    add: s => out.push(s),
    leaf(name, x, y, L, W, rot, b = 0, c = GREEN) {
      if (wilt) { if (rot < -90) rot += 360; rot += (90 - rot) * .62; b = rot > 90 ? -L * .1 : L * .1; c = '#8a9a55' }
      out.push(`<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})"><path d="${leafPath(L, W, b)}" fill="${c}"/>${line(midrib(L, b), '#fff8', Math.max(1, W * .07))}</g>`);
      if (name) at[name] = {k: 'leaf', x, y, L, W, rot, b, c};
    },
    stem(name, x1, y1, x2, y2, w, c = DEEP) { out.push(line(`M${x1} ${y1}L${x2} ${y2}`, c, w)); if (name) P.spot(name, 'stem', (x1 + x2) / 2, (y1 + y2) / 2, w, Math.hypot(x2 - x1, y2 - y1), Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI + 90) },
    spot(name, k, x, y, w, h = w, rot = 0) { at[name] = {k, x, y, w, h, rot} },
    fruit(name, x, y, a, b, c, more = '') { out.push(oval(x, y, a, b, c) + more); if (name) at[name] = {k: 'fruit', x, y, w: a, h: b, rot: 0, c} },
    flower(x, y, c, r = 6) { out.push([0, 72, 144, 216, 288].map(a => oval(x + r * .8 * Math.cos(a / 57.3), y + r * .8 * Math.sin(a / 57.3), r * .7, r * .7, c)).join('') + circ(x, y, r * .5, '#ffc72e')); at.flower = {k: 'flower', x, y, w: r, h: r, rot: 0} },
    roots(x, s = 1) { out.push([-34, -18, 0, 18, 34].map((d, i) => line(`M${x} 214q${d * s * .3} 14 ${d * s} ${24 + (i % 2) * 10}`, '#f1e3c8', 3)).join('')); at.root = {k: 'root', x, y: 230, w: 34 * s, h: 18, rot: 0} },
    end: () => ({art: SOIL + out.join(''), plain: out.join(''), at})};
  return P;
}
/* ---------- plants ---------- */
const PLANT = {
  rice(p) {
    p.roots(160, .9);
    for (const [x, tx] of [[150, 112], [170, 208], [160, 160]]) p.stem(x === 160 ? 'stem' : '', x, 214, tx, 84, 6, '#6fa83f');
    p.leaf('old', 152, 196, 92, 9, -158, 14, '#7db648'); p.leaf('', 168, 196, 92, 9, -22, 14, '#7db648'); p.leaf('leaf', 180, 158, 112, 11, -38, 18); p.leaf('leaf2', 140, 158, 112, 11, -142, -18); p.leaf('leaf3', 160, 130, 96, 11, -58, 10); p.leaf('new', 160, 122, 92, 9, -116, -8, '#86c155');
    for (const [x, d] of [[112, -1], [208, 1], [160, 1]]) { const y = 84; p.add(line(`M${x} ${y}q${d * 6} -38 ${d * 40} -30`, '#9a8a3a', 2.5) + Array.from({length: 9}, (_, i) => oval(x + d * (6 + i * 4.2), y - 16 - Math.sin((i + 2) / 3.6) * 17 + (i % 2) * 6, 4.4, 2.8, '#e0b53c')).join('')) }
    p.spot('neck', 'stem', 161, 82, 6, 22); p.spot('grain', 'grain', 182, 54, 22, 12); p.spot('top', 'top', 160, 104, 12); p.spot('base', 'stem', 160, 200, 22, 26); return {names: {fruit: 'Grains', stem: 'Stem near the water'}};
  },
  corn(p) {
    p.roots(160); p.stem('stem', 160, 214, 160, 50, 12, '#6fa83f'); p.spot('stem', 'stem', 160, 118, 12, 40);
    p.leaf('old', 158, 186, 112, 20, -165, -26, '#7db648'); p.leaf('leaf3', 162, 176, 116, 21, -18, 28); p.leaf('leaf2', 158, 140, 122, 22, -148, -28); p.leaf('leaf', 162, 126, 122, 22, -34, 28); p.leaf('', 158, 92, 86, 17, -132, -16); p.leaf('new', 162, 84, 84, 16, -54, 16, '#86c155');
    p.add(['-22 -24', '-10 -32', '0 -36', '10 -32', '22 -24'].map(q => line(`M160 52l${q}`, '#c9a13b', 3)).join('')); p.spot('top', 'top', 160, 72, 14); p.spot('base', 'stem', 160, 202, 14, 24);
    p.fruit('fruit', 176, 142, 10, 24, '#f2c230', '<path d="M167 172c-6-22 0-34 4-42 4 12 6 24 10 42z" fill="#86c155"/>' + line('M176 120q6-10 12-8', '#a55a2a', 2)); return {names: {fruit: 'Ear of corn', top: 'Leaf funnel'}};
  },
  bush(p, o = {}) {
    p.roots(160, .9); p.stem('stem', 160, 214, 160, 62, 9); p.spot('stem', 'stem', 160, 132, 9, 36); p.stem('', 160, 158, 108, 112, 6); p.stem('', 160, 142, 214, 96, 6); p.spot('base', 'stem', 160, 202, 10, 24);
    const W = o.w || 30, g = o.g || GREEN; p.leaf('old', 156, 184, 76, W, -172, 0, g); p.leaf('', 164, 182, 76, W, -8, 0, g); p.leaf('leaf2', 112, 116, 78, W, -160, 6, g); p.leaf('leaf', 210, 100, 82, W + 2, -22, -4, g); p.leaf('leaf3', 130, 130, 72, W, -104, 4, g); p.leaf('', 192, 112, 66, W, -78, 0, g); p.leaf('', 158, 78, 58, W * .8, -146, 0, '#77b84b'); p.leaf('new', 162, 74, 60, W * .8, -52, 0, '#86c155');
    p.flower(160, 58, o.fl || '#fff3b0'); p.spot('top', 'top', 160, 66, 12);
    if (o.tuber) { for (const [x, y, a, b] of [[122, 236, 17, 12], [200, 238, 18, 12]]) p.fruit('', x, y, a, b, o.tuber); p.fruit('tuber', 160, 240, 20, 13, o.tuber) }
    else { const F = (n, x, y) => { p.add(line(`M${x} ${y - o.b - 10}v12`, DEEP, 3)); p.fruit(n, x, y, o.a, o.b, o.c, (o.lobes ? `<path d="M${x - 6} ${y - o.b + 4}q-5 ${o.b} 1 ${o.b * 2 - 6}M${x + 6} ${y - o.b + 4}q5 ${o.b} -1 ${o.b * 2 - 6}" stroke="#0003" stroke-width="2" fill="none"/>` : '') + oval(x, y - o.b + 1, o.a * .6, 4, DEEP)) }; F('fruit', 216, 138 + (o.dy || 0)); F('fruit2', 108, 150 + (o.dy || 0)) }
  },
  legume(p, o = {}) {
    p.roots(160, .9); p.stem('stem', 160, 214, 160, 70, 7); p.spot('stem', 'stem', 160, 126, 7, 34); p.spot('base', 'stem', 160, 202, 9, 24); p.stem('', 160, 166, 104, 128, 4); p.stem('', 160, 150, 218, 112, 4); p.stem('', 160, 112, 118, 74, 4); p.stem('', 160, 96, 206, 60, 4);
    const T = (n, x, y, d, c) => { p.leaf('', x, y, 44, 22, d - 62, 0, c); p.leaf('', x, y, 44, 22, d + 62, 0, c); p.leaf(n, x, y, 60, 28, d, 0, c) };
    T('old', 104, 130, -176); T('leaf', 218, 114, -10); T('leaf2', 118, 76, -160); T('new', 206, 62, -28, '#86c155'); p.flower(160, 62, o.fl || '#ffe37a');
    p.spot('top', 'top', 160, 74, 10);
    if (o.under) for (const [n, x] of [['fruit', 192], ['fruit2', 128]]) { p.add(line(`M160 206Q${x} 206 ${x} 226`, DEEP, 2)); p.fruit(n, x, 236, 11, 15, '#dcb878', line(`M${x - 8} 235h16`, '#b98e4e', 1.5)) }
    else for (const [n, x, y] of [['fruit', 182, 146], ['fruit2', 138, 158]]) { const l = o.long || 24; p.add(line(`M${x < 160 ? 158 : 162} ${y - 14}L${x} ${y - 6}`, DEEP, 3)); p.fruit(n, x, y + l - 6, 6, l, '#8fc24d', Array.from({length: 4}, (_, i) => circ(x, y - 2 + i * l * .45, 2.6, '#6fa83f')).join('')) }
    return {names: {fruit: 'Pods', fruit2: 'Pods'}};
  },
  gourd(p, o = {}) {
    p.roots(64, .8); p.add('<path d="M24 62h280M30 62v152M298 62v152" stroke="#8a6b45" stroke-width="5" fill="none"/>'); p.add(line('M64 214C70 150 56 96 92 66S230 44 288 60', DEEP, 7)); p.spot('stem', 'stem', 65, 130, 7, 36, -4); p.spot('base', 'stem', 65, 200, 9, 26); p.spot('top', 'top', 284, 58, 10);
    p.leaf('old', 64, 158, 62, 42, 24); p.leaf('leaf2', 112, 64, 70, 46, 82); p.leaf('leaf', 172, 56, 72, 48, 58); p.leaf('leaf3', 226, 56, 62, 42, 108); p.leaf('new', 268, 58, 42, 28, 62, 0, '#86c155'); p.flower(146, 46, '#ffd02e', 8);
    p.add(line('M152 60v46M276 60v40', DEEP, 3));
    if (o.round) { p.fruit('fruit', 150, 190, 36, 25, '#e08a2e', line('M150 166v48M132 169q-10 21 0 42M168 169q10 21 0 42', '#b9661a', 2)); p.add(line('M152 104q-14 30 -2 62', DEEP, 4)); p.fruit('fruit2', 276, 112, 15, 12, '#e6a04a') }
    else { p.fruit('fruit', 152, 138, 14, 36, '#7fbf4d', line('M147 108v60M157 108v60', '#5a9e3a', 3, 'stroke-dasharray="1 7"')); p.fruit('fruit2', 276, 124, 11, 28, '#7fbf4d') }
    return {names: {stem: 'Vine', base: 'Base of the vine'}};
  },
  head(p, o = {}) {
    p.roots(160); p.stem('base', 160, 216, 160, 196, 24, '#cfe0a8');
    const W = o.w || 64, g = o.g || '#6bab4c', L = o.L || 108;
    p.leaf('old', 156, 202, L, W, -172, 0, g); p.leaf('', 164, 202, L, W, -8, 0, g); p.leaf('leaf2', 156, 200, L, W, -146, 0, o.g2 || '#7ab957'); p.leaf('leaf', 164, 200, L, W, -34, 0, o.g2 || '#7ab957'); p.leaf('leaf3', 158, 198, L, W, -116, 0, g); p.leaf('', 162, 198, L, W, -64, 0, g);
    if (o.ball) { p.fruit('tuber', 160, 150, 48, 44, '#b7dc8c', line('M160 108q-10 40 0 84M126 122q14 18 30 40M196 124q-16 20 -32 40', '#8fbf62', 3)); p.leaf('new', 160, 182, 62, 52, -90, 0, '#c8e6a0') } else p.leaf('new', 160, 198, L * .95, W * .9, -90, 0, '#a5d070');
    p.spot('stem', 'stem', 160, 204, 22, 16); p.spot('top', 'top', 160, 130, 14); return {names: {base: 'Base of the plant', stem: 'Base of the plant', tuber: 'Head', top: 'Center'}, use: {smell: o.ball ? 'tuber' : 'base'}};
  },
  carrot(p) {
    for (const [n, r, L] of [['old', -160, 92], ['', -20, 92], ['leaf2', -134, 112], ['leaf', -46, 112], ['leaf3', -110, 126], ['new', -72, 126]]) { p.leaf(n, 160, 212, L, 14, r, 0, n === 'new' ? '#86c155' : GREEN) }
    p.add('<path d="M142 212h36c2 20-10 46-18 62-8-16-20-42-18-62z" fill="#f08a2c"/>'); p.add(line('M148 226h10M164 236h8M150 246h8', '#c8661a', 2)); p.spot('tuber', 'fruit', 160, 234, 15, 20); p.spot('root', 'root', 160, 246, 14, 12); p.spot('base', 'stem', 160, 208, 26, 14); p.spot('stem', 'stem', 160, 200, 20, 14); p.spot('top', 'top', 160, 186, 12); return {names: {root: 'Carrot and roots', tuber: 'Carrot'}};
  },
  allium(p, o = {}) {
    p.add([-16, -6, 6, 16].map(d => line(`M${160 + d} 232q${d * .3} 12 ${d} 22`, '#f1e3c8', 2.5)).join('')); p.spot('root', 'root', 160, 244, 20, 10);
    for (const [n, r, L, b] of [['old', -152, 110, -16], ['', -28, 110, 16], ['leaf2', -126, 136, -12], ['leaf', -54, 136, 12], ['leaf3', -104, 152, -6], ['new', -78, 150, 6]]) p.leaf(n, 160, 200, L, 13, r, b, n === 'new' ? '#86c155' : '#5d9f5a');
    p.fruit('tuber', 160, 214, 27, 23, o.c, line('M160 190v46M146 196q-8 18 2 38M174 196q8 18 -2 38', '#0003', 2)); p.spot('base', 'stem', 160, 196, 18, 14); p.spot('stem', 'stem', 160, 192, 16, 14); p.spot('top', 'top', 160, 180, 10); return {names: {tuber: 'Bulb', base: 'Neck of the bulb'}};
  },
  camote(p) {
    p.roots(160, 1.2); p.add(line('M160 212C120 190 76 206 30 184M160 212C200 184 250 204 296 176M160 212C150 170 176 150 168 112', '#7a4a6a', 6)); p.spot('stem', 'stem', 226, 191, 6, 30, 78); p.spot('base', 'stem', 160, 206, 10, 18); p.spot('top', 'top', 168, 112, 10);
    for (const [n, x, y, r] of [['old', 82, 196, -122], ['', 122, 196, -106], ['leaf2', 44, 188, -60], ['leaf', 250, 192, -96], ['leaf3', 204, 194, -70], ['', 164, 156, -168]]) p.leaf(n, x, y, 62, 44, r); p.leaf('new', 168, 118, 52, 36, -60, 0, '#86c155');
    p.fruit('', 116, 238, 24, 11, '#b5485f'); p.fruit('tuber', 196, 238, 30, 13, '#b5485f'); return {names: {stem: 'Vine', base: 'Base of the vine'}};
  },
  cassava(p) {
    p.stem('stem', 160, 214, 160, 66, 9, '#9a7a52'); p.spot('stem', 'stem', 160, 160, 9, 40); p.spot('base', 'stem', 160, 202, 11, 24); p.spot('top', 'top', 160, 66, 12);
    const H = (n, x, y, d, c) => { p.stem('', 160, y + 20, x, y, 3, '#b5485f'); for (const a of [-76, -40, 40, 76]) p.leaf('', x, y, 42, 13, d + a, 0, c); p.leaf(n, x, y, 58, 17, d, 0, c) };
    H('old', 100, 140, -176); H('leaf', 222, 126, -6); H('leaf2', 104, 84, -150); H('new', 206, 66, -42, '#86c155'); H('', 158, 56, -92, '#86c155');
    for (const [x1, r] of [[-1, 24], [1, 24]]) p.add(`<ellipse cx="${160 + x1 * 42}" cy="234" rx="38" ry="10" fill="#8a5a36" transform="rotate(${x1 * r} ${160 + x1 * 42} 234)"/>`); p.fruit('tuber', 160, 240, 11, 24, '#8a5a36'); p.spot('root', 'fruit', 196, 232, 24, 9); return {names: {root: 'Roots'}};
  },
  ginger(p) {
    for (const [x, y] of [[120, 90], [160, 62], [200, 88]]) { p.stem('', x, 214, x, y, 7, '#6fa83f') } p.spot('stem', 'stem', 160, 168, 7, 34); p.spot('base', 'stem', 160, 204, 10, 20); p.spot('top', 'top', 160, 66, 10);
    for (const [n, x, y, r] of [['old', 120, 186, -158], ['', 120, 150, -150], ['leaf2', 120, 112, -142], ['', 200, 186, -22], ['leaf3', 200, 150, -28], ['leaf', 200, 108, -36], ['', 160, 120, -140], ['', 160, 120, -40]]) p.leaf(n, x, y, 78, 17, r); p.leaf('new', 160, 70, 64, 14, -66, 0, '#86c155');
    for (const [x, y, a, b] of [[120, 230, 20, 12], [198, 232, 22, 12], [182, 246, 12, 9]]) p.fruit('', x, y, a, b, '#d9b070'); p.fruit('tuber', 158, 234, 26, 14, '#d9b070'); p.spot('root', 'root', 158, 246, 26, 8);
  },
  papaya(p) {
    p.roots(160); p.add('<path d="M150 214 154 84h14l6 130z" fill="#a89a78"/>' + line('M154 190h16M155 166h14M155 142h13', '#8a7c5c', 2)); p.spot('stem', 'stem', 161, 152, 16, 40); p.spot('base', 'stem', 161, 202, 22, 26); p.spot('top', 'top', 161, 78, 12);
    const H = (n, x, y, d, c) => { p.add(line(`M161 84L${x} ${y}`, '#8fbf62', 4)); for (const a of [-80, -42, 42, 80]) p.leaf('', x, y, 42, 20, d + a, 0, c); p.leaf(n, x, y, 52, 25, d, 0, c) };
    H('old', 94, 112, 164); H('leaf', 226, 104, 12); H('leaf2', 98, 58, -158); H('new', 176, 44, -66, '#86c155'); H('leaf3', 224, 54, -24);
    p.fruit('fruit2', 142, 112, 12, 18, '#7fb04a'); p.fruit('', 180, 112, 12, 18, '#7fb04a'); p.fruit('fruit', 161, 122, 14, 21, '#e9a93a'); return {names: {stem: 'Trunk', base: 'Base of the trunk'}};
  },
  pineapple(p) {
    p.roots(160, .8); const G = '#5f9a6a'; for (const [n, r, L] of [['old', -170, 112], ['', -10, 112], ['leaf2', -150, 124], ['leaf', -30, 124], ['', -130, 120], ['leaf3', -50, 120], ['', -110, 92], ['', -70, 92]]) p.leaf(n, 160, 208, L, 15, r, 0, G);
    p.fruit('fruit', 160, 124, 25, 34, '#e0a02e', line('M140 108l38 38M138 126l28 28M152 96l32 32M180 108l-38 38M182 126l-28 28M168 96l-32 32', '#b9741a', 2)); for (const r of [-130, -110, -70, -50]) p.leaf('', 160, 94, 40, 10, r, 0, G); p.leaf('new', 160, 94, 46, 11, -90, 0, '#86c155');
    p.spot('base', 'stem', 160, 200, 30, 20); p.spot('stem', 'stem', 160, 192, 18, 18); p.spot('top', 'top', 160, 176, 14); return {names: {base: 'Base of the leaves', top: 'Heart of the plant'}, use: {cotton: 'base', smell: 'base'}};
  },
  banana(p) {
    p.roots(160); p.add('<path d="M142 214 150 84h20l10 130z" fill="#a3bf6a"/>' + line('M152 210 156 92M168 210 165 92', '#86a350', 2)); p.spot('stem', 'stem', 160, 156, 24, 44); p.spot('base', 'stem', 161, 198, 32, 30); p.spot('top', 'top', 160, 76, 14);
    p.leaf('old', 154, 92, 116, 36, 158, 8, '#62a040'); p.leaf('leaf3', 166, 92, 116, 36, 18, -8, '#62a040'); p.leaf('leaf2', 156, 86, 124, 40, -158, -16); p.leaf('leaf', 164, 86, 124, 40, -24, 16); p.leaf('', 158, 80, 92, 32, -122, 0); p.leaf('new', 162, 78, 86, 26, -72, 0, '#86c155');
    p.add(line('M168 88q30 10 30 46', '#8a9a3a', 6)); p.add([0, 14, 28].map(y => [-10, -3, 4, 11].map(x => `<ellipse cx="${198 + x}" cy="${134 + y}" rx="4.500" ry="10" fill="#f0c93a" stroke="#b9921e" stroke-width="1"/>`).join('')).join('') + '<path d="M192 172q6 26 12 0z" fill="#8a2f4f"/>'); p.spot('fruit', 'fruit', 198, 148, 16, 22); p.spot('fruit2', 'fruit', 198, 148, 16, 22); p.spot('flower', 'flower', 198, 180, 8, 8); return {names: {stem: 'Trunk', base: 'Base of the trunk', top: 'Top of the plant'}, use: {tunnel: 'base', smell: 'fruit'}};
  },
  coconut(p) {
    p.roots(150, .9); p.add('<path d="M138 214q16-60 18-132h12q2 76 2 132z" fill="#a08a6a"/>' + line('M146 190h22M150 166h20M153 142h17M155 118h14', '#806a4a', 2)); p.spot('stem', 'stem', 160, 146, 16, 40); p.spot('base', 'stem', 155, 202, 28, 24); p.spot('top', 'top', 162, 72, 13);
    for (const [n, r, L, b] of [['old', 168, 116, 12], ['', 12, 116, -12], ['leaf2', -164, 124, -26], ['leaf', -16, 124, 26], ['', -138, 104, -16], ['leaf3', -42, 104, 16], ['', -112, 74, 0], ['new', -74, 78, 0]]) p.leaf(n, 162, 78, L, 24, r, b, n === 'new' ? '#86c155' : GREEN);
    p.fruit('fruit2', 146, 96, 12, 13, '#8a9a3a'); p.fruit('', 180, 96, 12, 13, '#8a6b3a'); p.fruit('fruit', 163, 104, 13, 14, '#8a9a3a'); return {names: {stem: 'Trunk', base: 'Base of the trunk', top: 'Bud at the top', fruit: 'Nuts'}, use: {smell: 'top', wetpatch: 'new', bore: 'top'}};
  },
  tree(p, o) {
    p.roots(160, 1.2); p.add('<path d="M148 214q6-40 4-84h18q-2 44 6 84z" fill="#8a6442"/>' + line('M160 150 104 104M162 142 220 100M161 132V70', '#8a6442', 9)); p.spot('stem', 'stem', 161, 158, 20, 36); p.spot('base', 'stem', 161, 200, 26, 26);
    p.add([[96, 92, 44], [224, 90, 44], [160, 62, 50], [128, 70, 40], [194, 70, 40]].map(([x, y, r]) => circ(x, y, r, o.g || '#4a8a36')).join('')); const G = o.l || '#6fb04a', W = o.w || 26;
    p.leaf('old', 110, 120, 66, W, 166, 0, G); p.leaf('leaf', 214, 92, 72, W, -14, 0, G); p.leaf('leaf2', 108, 78, 68, W, -162, 0, G); p.leaf('leaf3', 208, 124, 62, W, 16, 0, G); p.leaf('', 142, 58, 56, W, -130, 0, G); p.leaf('new', 176, 50, 58, W * .9, -44, 0, o.n || '#a9d86a');
    p.flower(150, 34, o.fl || '#fff', 6); p.spot('top', 'top', 184, 38, 13);
    if (o.trunk) { p.fruit('fruit', 184, 152, 13, 23, o.c, line('M184 132v40M177 136q-4 16 1 32M191 136q4 16 -1 32', '#0003', 2)); p.fruit('fruit2', 138, 160, 11, 20, o.c) }
    else if (o.small) { for (const [x, y] of [[136, 98], [146, 106], [156, 98], [186, 106], [176, 98]]) p.fruit('', x, y, 7, 7, o.c); p.fruit('fruit', 166, 106, 9, 9, o.c); p.spot('fruit2', 'fruit', 146, 106, 7, 7) }
    else { p.add(line('M180 84v20M134 88v16', DEEP, 3)); p.fruit('fruit', 180, 104 + o.b, o.a, o.b, o.c); p.fruit('fruit2', 134, 100 + o.b, o.a, o.b, o.c) }
    return {names: {stem: 'Trunk', base: 'Base of the trunk', top: 'Shoot tips', ...(o.names || {})}};
  },
};
const PICT = {
  rice: ['rice'], 'upland-rice': ['rice'], corn: ['corn'], 'green-corn': ['corn'], mungbean: ['legume'], peanut: ['legume', {under: 1}], sitao: ['legume', {long: 36, fl: '#c9a0e0'}],
  eggplant: ['bush', {a: 12, b: 27, c: '#5d3a7e', fl: '#b48ad8', w: 34, dy: 6}], tomato: ['bush', {a: 17, b: 16, c: '#e0432e', fl: '#ffe37a'}], chili: ['bush', {a: 6, b: 18, c: '#d8301f', fl: '#fff', w: 24}], 'bell-pepper': ['bush', {a: 17, b: 20, c: '#d8301f', fl: '#fff', w: 32, lobes: 1}], okra: ['bush', {a: 7, b: 24, c: '#8fc24d', fl: '#fff3b0', w: 36}], potato: ['bush', {tuber: '#d9b070', fl: '#fff'}],
  ampalaya: ['gourd'], squash: ['gourd', {round: 1}], pechay: ['head', {w: 46, L: 118, g: '#4f9440', g2: '#5fa74c'}], lettuce: ['head', {w: 70, g: '#8cc957', g2: '#9bd468'}], cabbage: ['head', {ball: 1}], carrot: ['carrot'], onion: ['allium', {c: '#a8405a'}], garlic: ['allium', {c: '#efe6dc'}], camote: ['camote'], cassava: ['cassava'], ginger: ['ginger'],
  papaya: ['papaya'], pineapple: ['pineapple'], banana: ['banana'], coconut: ['coconut'], coffee: ['tree', {small: 1, c: '#c8342a', names: {fruit: 'Cherries', fruit2: 'Cherries'}}], cacao: ['tree', {trunk: 1, c: '#c9702a', w: 30, n: '#d9906a', fl: '#f6c6d0', names: {fruit: 'Pods', fruit2: 'Pods'}}], mango: ['tree', {a: 15, b: 20, c: '#f0b83a', w: 18, n: '#d99a6a', fl: '#ffe9a8'}], calamansi: ['tree', {a: 13, b: 13, c: '#8fbf3a'}],
};
/* ---------- animals, all facing left so the left side shows ---------- */
const ANIMAL = {
  bird(o) {
    const c = o.c, d = o.d, duck = o.duck, at = {eye: [97, 60, 5], nose: [78, 62, 5], mouth: [74, 70, 7], throat: [110, 92, 13], nape: [120, 82, 14], chest: [142, 138, 20], back: [186, 92, 18], belly: [180, 176, 16], leg: [168, 196, 10], joint: [168, 200, 7], hoof: [164, 221, 10], vent: [240, 150, 10], comb: [104, 36, 14]};
    if (duck) delete at.comb;
    return {at, names: {nape: 'Neck', back: 'Feathers and skin', joint: 'Leg joints'}, art: `<path d="M150 170v48M198 172v46" stroke="${duck ? '#e08a2e' : '#e0a33a'}" stroke-width="6"/>${[150, 198].map(x => duck ? `<path d="M${x} 214l-20 11h26z" fill="#e08a2e"/>` : line(`M${x} 218l-16 6M${x} 218l-4 7M${x} 218l10 6`, '#e0a33a', 5)).join('')}
     <path d="${duck ? 'M232 120q34-18 42-10-2 26-30 44z' : 'M218 112q16-50 52-52 14 24 4 52-12 26-40 42z'}" fill="${d}"/><path d="M84 58c4-20 34-22 38 2 2 18 2 24 18 30 34 8 74-6 102 18 14 22-4 56-34 66-34 10-74 4-92-18-16-20-8-44-12-66-2-14-22-14-20-32z" fill="${c}"/>
     <path d="M150 122q40-20 76 6-10 34-44 32-26-4-32-38z" fill="${d}"/>${line('M168 128q18 20 44 12', '#0003', 3)}
     ${duck ? '<path d="M86 56q-26 2-30 12 14 6 32 2z" fill="#e6a62e"/>' : '<path d="M85 58 66 66l20 6z" fill="#e6a62e"/><path d="M86 42q-2-14 8-12 2-10 10-6 6-8 12 0 8 0 4 18z" fill="#d8342a"/><path d="M88 72q-6 16 4 18 8-4 4-18z" fill="#d8342a"/>'}${circ(97, 60, 4, '#1c1c1c')}${circ(95.8, 58.8, 1.2, '#fff')}`};
  },
  pig() {
    return {at: {ear: [102, 92, 15], eye: [76, 106, 6], nose: [40, 126, 8], mouth: [56, 146, 9], jaw: [84, 152, 12], throat: [108, 150, 16], nape: [122, 106, 16], back: [184, 92, 20], chest: [138, 138, 20], flank: [222, 124, 28], belly: [184, 172, 20], leg: [136, 190, 11], joint: [226, 190, 10], hoof: [136, 218, 11], udder: [206, 182, 12], rear: [272, 140, 11]},
      art: `${line('M270 112q16-10 12 4t10 2', '#d98a8a', 5)}<g fill="#d98a8a"><rect x="152" y="160" width="20" height="56" rx="6"/><rect x="240" y="156" width="20" height="60" rx="6"/></g><ellipse cx="186" cy="130" rx="90" ry="53" fill="#f0aaa6"/><g fill="#eda09c"><rect x="125" y="160" width="22" height="56" rx="6"/><rect x="215" y="160" width="22" height="56" rx="6"/></g><g fill="#5a3a36"><path d="M125 212h22v12h-22zM152 212h20v12h-20zM215 212h22v12h-22zM240 212h20v12h-20z"/></g>${[176, 192, 208].map(x => circ(x, 183, 3.5, '#d98a8a')).join('')}
      <path d="M118 84c-30-8-60 6-66 32l-12 2c-8 4-8 20 0 24l14 4c12 18 44 20 62 2z" fill="#f4b8b2"/>${oval(40, 130, 9, 13, '#e08f8c')}${circ(38, 126, 2, '#8a4a48')}${circ(38, 134, 2, '#8a4a48')}<path d="M92 76q28-2 30 34-16 4-28-8z" fill="#e08f8c"/>${circ(76, 106, 4, '#2a1a1a')}${circ(75, 105, 1.2, '#fff')}${line('M52 144q10 8 22 4', '#a85a58', 2.5)}`};
  },
  quad(o) {
    const c = o.c, d = o.d, legs = [[124, 1], [146, 0], [222, 1], [244, 0]], top = o.small ? 1 : 0;
    const at = {ear: [104, 68, 12], eye: [76, 76, 5], nose: [48, 104, 7], mouth: [60, 114, 9], jaw: [80, 108, 12], throat: [104, 128, 16], nape: [116, 92, 16], back: [224, 86, 20], chest: [146, 134, 20], flank: [224, 112, 28], belly: [182, 168, 20], leg: [133, 190, 11], joint: [231, 190, 10], hoof: [133, 217, 11], udder: [212, 176, o.ud ? 18 : 12], rear: [272, 128, 11]};
    return {at, art: `${line(top ? 'M264 92q14-10 16 2' : 'M266 92q16 30 10 72', d, top ? 9 : 5)}${top ? '' : oval(276, 168, 5, 10, '#3a2a20')}${legs.filter(l => !l[1]).map(([x]) => `<rect x="${x}" y="150" width="17" height="66" rx="5" fill="${d}"/>`).join('')}
     ${oval(212, 174, o.ud ? 24 : 15, o.ud ? 15 : 9, '#eab0a4')}${circ(206, o.ud ? 189 : 183, 3, '#d98a7e')}${circ(218, o.ud ? 189 : 183, 3, '#d98a7e')}
     <path d="M108 84c36-12 120-10 154 0 16 12 16 62 2 78-34 16-116 18-148 4-20-14-24-62-8-82z" fill="${c}"/><path d="M92 62C108 64 126 74 140 82v70c-24-2-44-18-54-46z" fill="${c}"/>
     ${o.patch ? '<path d="M166 79c22-3 36 0 42 1 2 26-8 40-26 38-18-4-26-24-16-39zM236 124c18-6 34 0 35 8-1 16-6 30-16 34-20-4-30-24-19-42zM118 120c14 0 22 10 18 24l-14 6c-8-8-12-20-4-30z" fill="#2c2c30"/>' : ''}
     ${o.wool ? [[116, 92], [136, 84], [160, 80], [184, 78], [208, 80], [232, 84], [254, 92], [266, 112], [268, 136], [256, 156], [232, 164], [206, 168], [180, 168], [154, 166], [130, 156], [116, 136], [112, 112]].map(([x, y]) => circ(x, y, 15, c)).join('') : ''}
     ${legs.filter(l => l[1]).map(([x]) => `<rect x="${x}" y="150" width="18" height="66" rx="5" fill="${o.wool ? d : c}"/>`).join('')}${legs.map(([x]) => `<path d="M${x} 210h18l2 14h-22z" fill="#3a2f2a"/>`).join('')}
     ${o.horn === 'back' ? line('M92 58q6-28 30-26', '#b9a68a', 7) : o.horn === 'wide' ? line('M94 62q34-8 44-38M88 60q-10-22 8-38', '#4a4a4e', 9) : o.horn ? line('M88 58q-10-10-4-22', '#e9dcc0', 6) : ''}<path d="M94 58C78 54 66 64 56 84c-6 10-14 16-14 24 0 10 10 14 22 12 18-2 34-14 40-34 2-12 0-24-10-28z" fill="${o.face || c}"/><path d="M42 102c-2 12 6 20 20 18 6-4 6-16-4-20-6-2-14-2-16 2z" fill="${o.muz || '#e6c3ae'}"/>
     <path d="M92 62q22-8 30 8-12 12-28 4z" fill="${d}"/>${circ(76, 76, 4, '#1c1410')}${circ(75, 75, 1.2, '#fff')}${circ(47, 105, 2, '#5a3a30')}${line('M50 115q8 2 14-2', '#5a3a30', 2)}${o.beard ? `<path d="M64 118q2 20-4 26 16-4 18-28z" fill="${d}"/>` : ''}`};
  },
};
const APICT = {'native-chicken': ['bird', {c: '#b5652e', d: '#7a3a1c'}], broiler: ['bird', {c: '#fbf6ec', d: '#e0d8c8'}], layer: ['bird', {c: '#cf8242', d: '#a85f28'}], duck: ['bird', {c: '#f4efe2', d: '#d3c8ae', duck: 1}], pig: ['pig'], goat: ['quad', {c: '#c9966a', d: '#8a5a38', horn: 'back', beard: 1, small: 1}], sheep: ['quad', {c: '#f2ecdf', d: '#8a7a68', face: '#b8a894', wool: 1, small: 1}], cattle: ['quad', {c: '#b8784a', d: '#8a5430', horn: 1}], dairy: ['quad', {c: '#f6f3ee', d: '#2c2c30', patch: 1, ud: 1}], carabao: ['quad', {c: '#74757c', d: '#55565c', horn: 'wide', muz: '#9a9aa0'}]};
// id: the plant or animal. Returns the drawing and where its parts are.
const figMemo = {};
function figOf(id, wilt = false) {
  const key = id + wilt; if (figMemo[key]) return figMemo[key];
  if (APICT[id]) { const [k, o] = APICT[id], F = ANIMAL[k](o || {}), at = {}; for (const n in F.at) { const [x, y, r] = F.at[n]; at[n] = {k: 'body', x, y, r} } return figMemo[key] = {names: {}, use: {}, ...F, at, art: `<rect x="-200" y="222" width="720" height="200" fill="#9dbb6c"/>${F.art}`, animal: true} }
  if (!PICT[id]) return null;
  const [k, o] = PICT[id], p = pen(wilt), m = PLANT[k](p, o || {}) || {}; return figMemo[key] = {names: {}, use: {}, ...m, ...p.end()};
}

/* ---------- what each sign looks like ---------- */
let clipN = 0;
const inLeaf = (l, s) => { const id = 'lc' + ++clipN; return `<clipPath id="${id}"><path d="${leafPath(l.L, l.W, l.b)}"/></clipPath><g clip-path="url(#${id})">${s}</g>` };
const tint = (l, c) => `<path d="${leafPath(l.L, l.W, l.b)}" fill="${c}"/>${line(midrib(l.L, l.b), '#fff8', 1.5)}`;
const SPOTS = [[.22, -.3], [.34, .4], [.44, -.55], [.52, .1], [.6, .6], [.66, -.35], [.76, .25], [.82, -.4]];
const sprinkle = (l, n, f, j = 0) => SPOTS.slice(j, j + n).map(([t, s], i) => f(...onLeaf(l, t, s), i)).join('');
const size = l => Math.max(1.6, Math.min(5, l.W * .16));
const grub = (x, y, k, c, rot = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot}) scale(${k})">${[-8, -4, 0, 4].map((d, i) => circ(d, i % 2 ? -1.5 : 0, 3.2, c)).join('')}${circ(8, 0, 3, '#5a3a20')}</g>`;
const fly = (x, y, k, c) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})">${oval(-2, -1, 3, 1.6, c, 'transform="rotate(30)"')}${oval(2, -1, 3, 1.6, c, 'transform="rotate(-30)"')}</g>`;
const bug = (x, y, k, c) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})">${line('M-3 -2l6 4M-3 2l6 -4M0 -3v6', c, .7)}${oval(0, 0, 2.2, 1.5, c)}${circ(2.6, 0, 1.1, c)}</g>`;
const crumbs = (x, y, k, c) => [[0, 0], [4, 2], [-4, 3], [2, 6], [-2, 7], [6, 7], [-7, 7]].map(([a, b]) => circ(x + a * k, y + b * k, 1.7 * k, c)).join('');
const blob = (w, h, c) => `<path d="M${-w} 0C${-w} ${-h} ${-w * .2} ${-h * 1.2} ${w * .3} ${-h * .8}S${w * 1.1} ${-h * .2} ${w * .9} ${h * .4} ${w * .1} ${h * 1.1} ${-w * .4} ${h * .9} ${-w} ${h * .5} ${-w} 0z" fill="${c}"/>`;
const puff = (x, y, k) => [[0, 0, 5], [-9, -4, 4], [-16, 2, 3]].map(([a, b, r]) => circ(x + a * k, y + b * k, r * k, '#fff', 'stroke="#7aa6b5" stroke-width="1.500"')).join('');
const drop = (x, y, k, c) => `<path d="M${x} ${y}q${4 * k} ${6 * k} 0 ${9 * k}q${-4 * k} ${-3 * k} 0 ${-9 * k}z" fill="${c}"/>`;
const swell = c => a => `<circle r="${a.r}" fill="${c}" opacity=".85"/>${line(`M${-a.r * .5} ${-a.r * .5}q${a.r * .3} ${-a.r * .3} ${a.r * .7} ${-a.r * .1}`, '#fff9', 2)}`;
const poop = c => a => `${drop(4, 0, 1.3, c)}${drop(9, 10, 1.1, c)}<g transform="translate(14 ${219 - a.y})">${oval(0, 0, 20, 5, c)}${oval(-3, -3, 10, 4, c)}</g>`;
const LEAVES = ['leaf', 'leaf2', 'leaf3'], FRUITS = ['fruit', 'tuber'];
// sign: [parts to try, how to draw it, true to mark every part listed]
const MARKS = {
  yellowOld: [['old'], l => tint(l, '#f2cf35')], yellowNew: [['new'], l => tint(l, '#f3ee9a')], orange: [LEAVES, l => tint(l, '#f0a437')],
  mottled: [['leaf', 'leaf2'], l => inLeaf(l, sprinkle(l, 8, (x, y, i) => oval(x, y, size(l) * 1.9, size(l) * 1.3, i % 2 ? '#f2e36a' : '#d6e27a')))],
  veins: [['leaf'], l => inLeaf(l, line(midrib(l.L, l.b), '#ffe12e', 3.5) + [.18, .32, .46, .6, .74].map(t => { const [x, y] = onLeaf(l, t), [a, b] = onLeaf(l, t + .14, -1), [c, d] = onLeaf(l, t + .14, 1); return line(`M${a} ${b}L${x} ${y}L${c} ${d}`, '#ffe12e', 2.2) }).join(''))],
  curl: [['new', 'leaf2'], l => Array.from({length: 7}, (_, i) => { const t = .14 + i * .12; return [-1, 1].map(s => { const [x, y] = onLeaf(l, t, s * .95); return circ(x, y, Math.max(2.5, l.W * .17), i % 2 ? '#a9c94a' : '#8fb83c', 'stroke="#4f7a22" stroke-width="1"') }).join('') }).join('') + line(midrib(l.L, l.b), '#4f7a22', 2, 'stroke-dasharray="4 3"')],
  rings: [['leaf', 'old'], l => inLeaf(l, sprinkle(l, 5, (x, y) => circ(x, y, size(l) * 1.7, '#8a5a2a') + circ(x, y, size(l) * 1.2, '#c9975a') + circ(x, y, size(l) * .75, '#8a5a2a') + circ(x, y, size(l) * .3, '#c9975a'), 1))],
  diamond: [['leaf', 'leaf3'], l => inLeaf(l, [.25, .42, .6, .76].map(t => { const [x, y] = onLeaf(l, t, t > .5 ? -.15 : .15), a = Math.max(5, l.L * .055), b = a * .5; return `<path d="M${x - a} ${y}L${x} ${y - b}L${x + a} ${y}L${x} ${y + b}z" fill="#d8d3c6" stroke="#8a4a22" stroke-width="1.500"/>` }).join(''))],
  dots: [['leaf2', 'leaf'], l => inLeaf(l, sprinkle(l, 8, (x, y) => circ(x, y, size(l) * .75, '#5a3418', 'stroke="#e6c34a" stroke-width=".8"')))],
  wetpatch: [['leaf', 'new'], l => inLeaf(l, [[.35, -.6, 1.2], [.68, .6, 1]].map(([t, s, k]) => { const [x, y] = onLeaf(l, t, s); return `<g transform="translate(${x} ${y})">${blob(l.L * .17 * k, l.W * .4 * k, '#3f3a22')}</g>` }).join(''))],
  edge: [['leaf', 'leaf2'], l => inLeaf(l, `<path d="${leafPath(l.L, l.W, l.b)}" fill="none" stroke="#f0d24a" stroke-width="${r1(l.W * .55)}"/><path d="${leafPath(l.L, l.W, l.b)}" fill="none" stroke="#b9854a" stroke-width="${r1(l.W * .25)}"/>`)],
  powder: [['leaf2', 'leaf'], l => inLeaf(l, sprinkle(l, 8, (x, y) => circ(x, y, size(l) * 1.7, '#ffffffd9')))], rust: [['leaf3', 'leaf2'], l => inLeaf(l, sprinkle(l, 8, (x, y) => circ(x, y, size(l), '#e8791e') + circ(x + size(l) * 1.5, y + 2, size(l) * .5, '#e8791e')))],
  holes: [['leaf2', 'leaf3'], l => sprinkle(l, 4, (x, y, i) => `<g transform="translate(${x} ${y})">${blob(size(l) * (1.5 + i % 2 * .5), size(l) * 1.1, SKYBG)}</g>`, 1) + [[.5, -1], [.7, 1]].map(([t, s]) => { const [x, y] = onLeaf(l, t, s * .85); return circ(x, y, size(l) * 1.5, SKYBG) }).join('')],
  windows: [['leaf3', 'leaf2', 'leaf'], l => inLeaf(l, sprinkle(l, 5, (x, y) => `<rect x="${x - size(l) * 1.8}" y="${y - size(l) * .8}" width="${size(l) * 3.6}" height="${size(l) * 1.6}" rx="2" fill="#f2f8e0dd" stroke="#a9b86a" stroke-width=".8"/>`))],
  trails: [['new', 'leaf2'], l => inLeaf(l, line(SPOTS.map(([t, s], i) => (i ? 'L' : 'M') + onLeaf(l, t, i % 2 ? .5 : -.5).join(' ')).join(''), '#f4f6ee', Math.max(2, size(l) * .7)))],
  tips: [['leaf', 'old'], l => inLeaf(l, `<rect x="${l.L * .72}" y="${-l.L}" width="${l.L}" height="${l.L * 2}" fill="#a8703a"/><rect x="${l.L * .68}" y="${-l.L}" width="${l.L * .05}" height="${l.L * 2}" fill="#e6c34a"/>`)],
  purple: [['leaf', 'leaf2'], l => inLeaf(l, [.3, .52, .74].map(t => { const [x, y] = onLeaf(l, t); return oval(x, y, l.L * .07, l.W * .42, '#7a3a72') + oval(x, y, l.L * .035, l.W * .2, '#d9b8c8') }).join(''))],
  redtips: [['leaf', 'leaf2'], l => inLeaf(l, `<rect x="${l.L * .45}" y="${-l.L}" width="${l.L}" height="${l.L * 2}" fill="#d8583a"/><rect x="${l.L * .8}" y="${-l.L}" width="${l.L}" height="${l.L * 2}" fill="#a8703a"/>`)],
  vcut: [['leaf', 'leaf3'], l => [.38, .54, .7].map(t => [-1, 1].map(s => { const [a, b] = onLeaf(l, t - .07, s * 1.15), [c, d] = onLeaf(l, t + .07, s * 1.15), [x, y] = onLeaf(l, t, s * .2); return `<path d="M${a} ${b}L${x} ${y}L${c} ${d}z" fill="${SKYBG}"/>` }).join('')).join('')],
  bunched: [['top'], () => [-24, -14, -5, 5, 14, 24].map(d => `<g transform="rotate(${d - 90})"><path d="${leafPath(46, 8, 0)}" fill="#b9c84a" stroke="#6a8a2a" stroke-width="1"/></g>`).join('')],
  sheath: [['stem'], a => [-.3, .02, .32].map((t, i) => oval(i % 2 ? 2 : -2, a.h * t, 5.5, 8, '#cfc8b4', 'stroke="#7a4a22" stroke-width="2"')).join('')],
  neck: [['neck'], a => `<rect x="-5" y="${-a.h / 2}" width="10" height="${a.h}" rx="4" fill="#4a2e1a"/>${line('M-7 -3l14 6', SKYBG, 2)}`],
  bore: [['stem'], a => circ(0, 0, Math.max(3.5, Math.min(7, a.w * .32)), '#2e1c10', 'stroke="#c99a5a" stroke-width="1.500"') + `<g transform="rotate(${-a.rot || 0})">${crumbs(a.w * .5 + 3, 5, 1, '#e0b878')}</g>`],
  baserot: [['base'], a => `<g opacity=".95">${blob(Math.max(9, a.w * .62), a.h * .5, '#5f3d22')}</g>${blob(Math.max(5, a.w * .3), a.h * .25, '#3a2412')}`],
  split: [['base'], a => `<path d="M0 ${-a.h * .7}l5 ${a.h * .4}-3 ${a.h * .4} 4 ${a.h * .5}-9-${a.h * .4} 2-${a.h * .4}z" fill="#3a2412"/>`],
  dead: [['top'], () => [-30, -8, 16].map(d => `<g transform="rotate(${d - 90})"><path d="${leafPath(38, 9, 6)}" fill="#a8783e" stroke="#6a4420" stroke-width="1"/></g>`).join('')],
  white: [['grain'], () => Array.from({length: 9}, (_, i) => oval(-18 + i * 4.3, 2 - Math.sin((i + 2) / 3.6) * 9 + (i % 2) * 6, 5.4, 3.5, '#fffdf2', 'stroke="#a8a890" stroke-width="1"')).join('')],
  tiny: [['new', 'leaf'], l => sprinkle(l, 8, (x, y) => [[0, 0], [3, 2], [-3, 2]].map(([a, b]) => oval(x + a, y + b, 1.6, 1.1, '#233018')).join(''))],
  fly: [['leaf2', 'leaf3'], l => sprinkle(l, 7, (x, y, i) => fly(x, y - (i % 3) * 7, 1.1, '#fff') + circ(x, y - (i % 3) * 7, .8, '#8a8a6a'))], worm: [['leaf', 'leaf2'], l => { const [x, y] = onLeaf(l, .5); return grub(x, y, Math.max(.9, l.W * .035), '#c4d84a') }],
  frass: [['top'], a => crumbs(0, -4, 1.3, '#c9a25a') + crumbs(3, 3, 1, '#a87f3a')],
  cotton: [['stem', 'base'], a => [[0, 0], [5, 4], [-5, 5], [1, 9], [4, -5], [-4, -6]].map(([x, y]) => circ(x, y, 4, '#fff', 'stroke="#c8ccd0" stroke-width=".8"')).join('')],
  scale: [['leaf2', 'leaf'], l => sprinkle(l, 8, (x, y) => circ(x, y, size(l) * .8, '#f6efc0', 'stroke="#b9a23a" stroke-width=".8"'))], sticky: [['leaf3', 'leaf2', 'leaf'], l => inLeaf(l, sprinkle(l, 6, (x, y) => `<g transform="translate(${x} ${y})" opacity=".8">${blob(size(l) * 2, size(l) * 1.3, '#26261f')}</g>`))],
  webs: [['leaf', 'leaf2'], l => { const e = [.25, .45, .65, .85].map(t => [onLeaf(l, t, -1), onLeaf(l, t, 1)]); return e.map(([a, b], i) => line(`M${a.join(' ')}L${b.join(' ')}${e[i + 1] ? `M${a.join(' ')}L${e[i + 1][1].join(' ')}M${b.join(' ')}L${e[i + 1][0].join(' ')}` : ''}`, '#fff', 1)).join('') + sprinkle(l, 6, (x, y) => circ(x, y, 1.1, '#b5301e')) }],
  ants: [['stem'], a => [-.35, -.1, .15, .4].map((t, i) => `<g transform="rotate(90)">${bug(a.h * t, i % 2 ? 3 : -3, 1.1, '#3a1c10')}</g>`).join('')],
  fhole: [FRUITS, a => circ(0, 0, Math.max(3, Math.min(a.w, a.h) * .36), '#2e1c10', 'stroke="#d9b070" stroke-width="1.500"') + crumbs(2, Math.min(a.w, a.h) * .5, .6, '#c9a25a')],
  maggot: [['fruit'], a => oval(0, a.h * .1, a.w * .72, Math.min(a.h * .5, a.w), '#8a5a2a') + [[-.3, 0, 20], [.25, .15, -30], [0, -.15, 70], [-.1, .3, 0]].map(([x, y, r]) => oval(a.w * x, a.w * y + a.h * .1, a.w * .2, a.w * .08, '#fffbe6', `transform="rotate(${r} ${r1(a.w * x)} ${r1(a.w * y + a.h * .1)})"`)).join('')],
  fspot: [FRUITS, a => [[-.25, -.35, .34], [.25, .1, .42], [-.2, .5, .28]].map(([x, y, k]) => circ(a.w * x, a.h * y, a.w * k, '#33200f', 'stroke="#8a5a2a" stroke-width="1.200"')).join('')],
  fring: [['fruit'], a => [[-.2, -.35], [.25, .05], [-.25, .45]].map(([x, y]) => circ(a.w * x, a.h * y, a.w * .32, 'none', 'stroke="#4f6a22" stroke-width="1.800"') + circ(a.w * x, a.h * y, a.w * .12, 'none', 'stroke="#4f6a22" stroke-width="1.200"')).join('')],
  flower: [['flower'], a => [[0, 0], [5, 4], [-5, 4], [4, -5], [-4, -5]].map(([x, y]) => circ(x, y, a.w * .6, '#2e2018')).join('') + oval(10, 20, 3, 2, '#2e2018') + oval(-8, 26, 3, 2, '#2e2018')],
  bottom: [['fruit'], a => `<path d="M${-a.w * .75} ${a.h * .55}Q0 ${a.h * .2} ${a.w * .75} ${a.h * .55}Q${a.w * .4} ${a.h} 0 ${a.h}T${-a.w * .75} ${a.h * .55}z" fill="#33200f"/>`],
  lopsided: [['fruit2', 'fruit'], a => `<path d="M${-a.w * .5} ${-a.h * 1.1}Q${a.w * 1.5} ${-a.h * 1.1} ${a.w * 1.1} ${-a.h * .1}T${a.w * .9} ${a.h * 1.1}Q${-a.w * 1.2} ${a.h * 1.35} ${-a.w * 1.1} ${a.h * .3}T${-a.w * .5} ${-a.h * 1.1}z" fill="#9dc25a" stroke="#4f7a22" stroke-width="1.500"/><path d="M${-a.w * .6} ${a.h * .4}q${a.w * .8} ${-a.h * .3} ${a.w * 1.3} ${a.h * .2}q${-a.w * .1} ${a.h * .5} ${-a.w * .7} ${a.h * .45}t${-a.w * .6} ${-a.h * .65}z" fill="#e6b43a"/>`],
  uneven: [['fruit'], a => oval(-a.w * .3, -a.h * .4, a.w * .45, a.h * .3, '#7aa83a') + oval(a.w * .3, a.h * .3, a.w * .45, a.h * .35, '#7aa83a') + oval(0, a.h * .05, a.w * .3, a.h * .16, '#5a3418')],
  tunnel: [['tuber'], a => line(`M${-a.w * .7} ${-a.h * .1}q${a.w * .2} ${-a.h * .5} ${a.w * .4} 0t${a.w * .4} 0t${a.w * .5} ${a.h * .1}`, '#2e1c10', 3.5) + circ(-a.w * .7, -a.h * .1, 2.8, '#2e1c10') + crumbs(a.w * .2, a.h * .35, .6, '#e6cf9a')],
  smell: [['tuber', 'fruit', 'base'], a => blob(a.w * .7, a.h * .6, '#5a4022cc') + [-.5, 0, .5].map(t => line(`M${a.w * t} ${-a.h * .7 - 4}q5 -5 0 -10t0 -10`, '#7a8a3a', 2)).join('')],
  pinhole: [['fruit'], a => circ(0, -a.h * .45, a.w * .24, '#1c0f08') + crumbs(3, -a.h * .2, .4, '#e6cf9a')],
  ooze: [['stem', 'base'], a => `<rect x="${-a.w * .6}" y="-3" width="${a.w * 1.2}" height="6" fill="#d8c48a"/>${[-.35, 0, .35].map((t, i) => line(`M${a.w * t} 3q-2 7 1 ${12 + i * 3}`, '#fffef4', 2.6)).join('')}`],
  brownin: [['stem', 'base'], a => `<rect x="${-a.w * .42}" y="${-a.h * .4}" width="${a.w * .84}" height="${a.h * .8}" rx="3" fill="#efe3bd"/><rect x="${-a.w * .17}" y="${-a.h * .4}" width="${a.w * .34}" height="${a.h * .8}" fill="#8a4a1c"/>`],
  hopper: [['base'], a => [[-10, -4], [-3, 3], [5, -6], [9, 5], [-7, 10], [2, -12]].map(([x, y]) => bug(x, y, 1, '#7a4a20')).join('')], egg: [['stem'], a => `<rect x="${-a.w * .4}" y="-12" width="${a.w * .8}" height="24" rx="3" fill="#efe3bd"/>${grub(0, 0, Math.max(.45, a.w * .05), '#f3e0b0', 90)}`],
  roots: [['root'], a => line(`M0 ${-a.h * .7}q${-a.w * .3} ${a.h * .5} ${-a.w * .8} ${a.h}M0 ${-a.h * .7}q${a.w * .3} ${a.h * .5} ${a.w * .8} ${a.h}M0 ${-a.h * .7}v${a.h * 1.5}`, '#4a2a14', 5)],
  knots: [['root'], a => [[-.75, .55], [-.4, .1], [0, .4], [.35, .05], [.7, .6], [.1, .9]].map(([x, y], i) => circ(a.w * x, a.h * y, 5 - i % 2, '#e6cb94', 'stroke="#8a6434" stroke-width="1.500"')).join('')],
  fuzz: [['leaf', 'leaf2'], l => inLeaf(l, sprinkle(l, 5, (x, y) => [0, 60, 120].map(d => line(`M${x - size(l)} ${y}h${size(l) * 2}`, '#fff', 1.5, `transform="rotate(${d} ${x} ${y})"`)).join(''), 2))],
  // animals
  twist: [['nape'], a => line('M-15 8C-22 -16 14 -22 16 0', '#b3261e', 4) + '<path d="M9 -4h14l-7 11z" fill="#b3261e"/>'], itch: [['back'], a => line('M-16 -4l9 12M-8 -8l9 14M0 -8l9 14M8 -8l9 12', '#b3261e', 2.5)], stagger: [['leg'], a => line('M-16 -14q-6 8 0 16t0 16M16 -14q6 8 0 16t0 16', '#b3261e', 3)],
  cough: [['mouth'], a => puff(-14, 0, 1.1)], nose: [['nose'], a => drop(-2, 4, 1.2, '#7ac0d8') + drop(-5, 13, 1, '#7ac0d8')], hard: [['chest'], a => [6, 12, 18].map(r => line(`M${-r} ${r * .6}q${-r * .5} ${-r * .6} 0 ${-r * 1.2}M${r} ${r * .6}q${r * .5} ${-r * .6} 0 ${-r * 1.2}`, '#b3261e', 2.5)).join('')],
  pant: [['mouth'], a => `<path d="M2 -3q-8 2 -8 10 6 2 9-3z" fill="#e0607a"/>${puff(-16, -2, 1)}`],
  runs: [['rear', 'vent'], poop('#9a8a3a')], blood: [['rear', 'vent'], poop('#a31d1d')], green: [['rear', 'vent'], poop('#4f9a2e')], wormsout: [['rear', 'vent'], a => poop('#7a5a2e')(a) + `<g transform="translate(14 ${216 - a.y})">${line('M-10 0q4 -5 8 0t8 0M-4 4q4 -4 8 0', '#fff3d8', 2.2)}</g>`],
  vomit: [['mouth'], a => drop(-6, 6, 1.4, '#c9b24a') + `<g transform="translate(-10 ${219 - a.y})">${oval(0, 0, 18, 5, '#c9b24a')}</g>`],
  red: [['ear', 'belly', 'leg'], a => blob(a.r * .9, a.r * .6, '#a8204ab8'), true], diam: [['back', 'flank'], a => [[-14, 0], [2, 8], [14, -4], [0, -10]].map(([x, y]) => `<path d="M${x - 7} ${y}l7-7 7 7-7 7z" fill="#c22a2a" stroke="#8a1414" stroke-width="1"/>`).join(''), true],
  crust: [['nape', 'back'], a => [[-8, -4, 8], [6, 4, 9], [-4, 9, 6], [10, -8, 5]].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${blob(r, r * .8, '#b9a890')}</g>${line(`M${x - r * .5} ${y}l${r * .4} -3 ${r * .5} 4`, '#6a5a48', 1.2)}`).join(''), true], ticks: [['ear', 'nape'], a => [[-5, 0], [3, 5], [5, -4], [-2, -7], [0, 1]].map(([x, y]) => oval(x, y, 2.6, 2, '#3a2a30', 'stroke="#d8c8c0" stroke-width=".8"')).join(''), true],
  thin: [['chest'], a => [-14, -5, 4, 13, 22].map(x => line(`M${x} -20q-7 20 2 38`, '#0006', 3)).join('')], belly: [['flank'], a => oval(0, 0, a.r, a.r * .95, '#d8583a66', 'stroke="#b3261e" stroke-width="3"') + line('M-10 -12q10 -8 20 0', '#fff9', 3)],
  jaw: [['jaw'], swell('#e6b8a0')], throat: [['throat'], swell('#d8483a')], face: [['eye'], a => oval(0, 1, a.r * 2.3, a.r * 1.9, '#d8685ab8') + line(`M${-a.r} 0q${a.r} 4 ${a.r * 2} 0`, '#3a1414', 2)],
  comb: [['comb'], a => '<path d="M-18 6q-2-14 8-12 2-10 10-6 6-8 12 0 8 0 4 18z" fill="#5a2a72"/><path d="M-16 36q-6 16 4 18 8-4 4-18z" fill="#5a2a72"/>'], scab: [['comb', 'eye'], a => [[-8, -4], [2, -7], [9, 0], [-10, 25], [0, 20]].slice(0, a.r > 8 ? 5 : 3).map(([x, y]) => circ(x, y, 3.2, '#3a2010', 'stroke="#c99a5a" stroke-width="1"')).join('')],
  blister: [['mouth'], a => [[-4, -3], [2, 1], [-2, 4]].map(([x, y]) => circ(x, y, 3.2, '#ffe9e0', 'stroke="#c22a2a" stroke-width="1.600"')).join('')], lips: [['mouth'], a => [[-6, -3], [0, 0], [5, 2], [-3, 4]].map(([x, y]) => circ(x, y, 3.2, '#4a2a18', 'stroke="#c99a5a" stroke-width="1"')).join('')],
  drool: [['mouth'], a => line('M-5 3v22M0 5v30M5 4v16', '#9ad0e2', 2.6)], limp: [['leg'], a => `<path d="M2 -16l-9 15h7l-5 16 14-19h-8l6-12z" fill="#ffc72e" stroke="#8a5a00" stroke-width="1.500"/>`],
  hoofsore: [['hoof'], a => [[-7, -6], [0, -7], [7, -6], [0, 2]].map(([x, y]) => circ(x, y, 3, '#ffe0d8', 'stroke="#c22a2a" stroke-width="1.800"')).join('')], footsmell: [['hoof'], a => line('M0 -6v12', '#c22a2a', 4) + [-13, 13].map(x => line(`M${x} -6q4 -5 0 -10t0 -10`, '#7a8a3a', 2.2)).join('')],
  joint: [['joint'], swell('#d8583a')], udder: [['udder'], a => oval(0, 0, a.r * 1.25, a.r * .8, '#d8382ab8')], clots: [['udder'], a => drop(-6, 12, 1.2, '#fffdf0') + drop(6, 12, 1.2, '#f0c0b8') + circ(-6, 30, 3, '#fff6d0', 'stroke="#c9a25a"') + circ(5, 32, 2.6, '#c22a2a')],
  eggs: [['vent'], a => `<g transform="translate(18 ${212 - a.y})">${oval(0, 0, 9, 11, '#f6e6d0', 'stroke="#b9854a" stroke-width="1.500" stroke-dasharray="3 3"')}</g>`], abort: [['rear'], a => drop(4, 2, 1.5, '#a31d1d')], urine: [['rear'], a => line('M-4 8q10 40 8 70', '#a3381d', 3.5)],
  eyelid: [['eye'], a => oval(0, 3, a.r * 1.4, a.r * .8, '#fff4f0', 'stroke="#c99a90" stroke-width="1"') + circ(0, -1, a.r * .6, '#1c1410')], skinlook: [['back', 'nape'], a => [[-10, -2], [-2, 5], [6, -4], [12, 4], [0, -8]].map(([x, y]) => bug(x, y, .9, '#3a2a20')).join('')],
  tapbelly: [['flank'], a => [10, 17, 24].map(r => circ(0, 0, r, 'none', 'stroke="#b3261e" stroke-width="2.200" stroke-dasharray="5 4"')).join('')], milktest: [['udder'], a => drop(-6, 12, 1.2, '#fffdf0') + circ(-6, 30, 3, '#fff6d0', 'stroke="#c9a25a"') + circ(1, 32, 2.5, '#fff6d0', 'stroke="#c9a25a"')],
};
const WHOLE = ['wilt', 'noon', 'stunt', 'lodge', 'circles'];
// Parts of this plant or animal where a sign shows.
function partsOf(F, s) { const m = MARKS[s]; if (!F || !m) return []; if (m[2]) return m[0].filter(p => F.at[p]); const u = F.use[s], p = u && F.at[u] ? u : m[0].find(p => F.at[p]); return p ? [p] : [] }
const mid = a => { if (a.k !== 'leaf') return [a.x, a.y]; const [x, y] = onLeaf(a, .52), r = a.rot / 57.2958; return [r1(a.x + x * Math.cos(r) - y * Math.sin(r)), r1(a.y + x * Math.sin(r) + y * Math.cos(r))] };
const reach = a => a.k === 'leaf' ? Math.max(20, a.L * .4) : a.k === 'body' ? a.r + 5 : Math.max(13, Math.min(34, Math.max(a.w, a.h * .6) + 4));
const stamp = (F, s) => partsOf(F, s).map(p => { const a = F.at[p]; return `<g transform="translate(${a.x} ${a.y})${a.rot ? ` rotate(${r1(a.rot)})` : ''}">${MARKS[s][1](a)}</g>` }).join('');
const partName = (F, p) => F.names[p] || PARTS[p];
const canDraw = (id, s) => { const F = figOf(id); return !!F && (partsOf(F, s).length > 0 || !F.animal && WHOLE.includes(s)) };
// Hidden copies of the drawing, so every picture on the screen can reuse them.
const figDefs = id => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="dxf">${figOf(id).art}</g>${figOf(id).animal ? '' : `<g id="dxp">${figOf(id).plain}</g><g id="dxw">${figOf(id, true).art}</g>`}</defs></svg>`;
function wholeArt(s) {
  const use = (i, t = '', o = 1) => `<use href="#${i}"${t ? ` transform="${t}"` : ''}${o < 1 ? ` opacity="${o}"` : ''}/>`;
  if (s === 'circles') return `<rect x="-100" y="-100" width="520" height="500" fill="#86b552"/>${Array.from({length: 130}, (_, i) => { const x = 8 + i % 13 * 25, y = 14 + Math.floor(i / 13) * 25, d = Math.hypot(x - 190, y - 130); return circ(x, y, d < 75 ? 7 : 9, d < 50 ? '#8a5a2a' : d < 75 ? '#d9a94a' : '#4f8f34') }).join('')}`;
  if (s === 'stunt') return `<rect x="-200" y="214" width="720" height="200" fill="${SOILC}"/><svg x="-40" y="0" width="320" height="260" viewBox="0 0 320 260">${use('dxf', '', .35)}</svg><svg x="150" y="111" width="154" height="125" viewBox="0 0 320 260">${use('dxf')}</svg>`;
  if (s === 'lodge') return `<rect x="-200" y="214" width="720" height="200" fill="${SOILC}"/><g transform="translate(-60 0)">${use('dxp', 'rotate(62 160 212) scale(.9) translate(18 24)')}</g>`;
  return use('dxw') + (s === 'noon' ? circ(284, 30, 17, '#ffb81c') + [0, 45, 90, 135, 180, 225, 270, 315].map(d => line('M284 6v-8', '#ffb81c', 4, `transform="rotate(${d} 284 30)"`)).join('') : '');
}
// Close picture of one sign.
function signPic(id, s) {
  const F = figOf(id); if (WHOLE.includes(s)) return `<svg viewBox="-20 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${wholeArt(s)}</svg>`;
  const ps = partsOf(F, s), P = ps.map(p => F.at[p]), M = P.map(mid), R = P[0].k === 'leaf' ? reach(P[0]) * 1.2 : Math.max({body: 36, top: 42, grain: 30}[P[0].k] || 0, Math.max(...P.map(reach)) * 1.5); let x0 = Math.min(...M.map(m => m[0])) - R, x1 = Math.max(...M.map(m => m[0])) + R, y0 = Math.min(...M.map(m => m[1])) - R, y1 = Math.max(...M.map(m => m[1])) + R;
  if (['runs', 'blood', 'green', 'wormsout', 'vomit', 'eggs', 'urine'].includes(s)) y1 = 236; if (s === 'comb') y1 += 26; if (['drool', 'clots', 'milktest', 'nose'].includes(s)) y1 += 20;
  if (['mouth', 'nose'].includes(ps[0])) x0 -= 22;
  // Same 3 by 2 shape for every picture, so nothing is cut off.
  const h = Math.max(y1 - y0, (x1 - x0) / 1.5), w = h * 1.5, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `<svg viewBox="${r1(cx - w / 2)} ${r1(cy - h / 2)} ${r1(w)} ${r1(h)}" aria-hidden="true"><use href="#dxf"/>${stamp(F, s)}</svg>`;
}
// Whole drawing with the damage of several signs, a ring and a number on each part.
function damageMap(id, signs, say) {
  const F0 = figOf(id), wilt = !F0.animal && signs.some(s => s === 'wilt' || s === 'noon'), F = figOf(id, wilt), G = [];
  for (const s of signs) for (const p of partsOf(F, s)) { const n = partName(F, p); let g = G.find(q => q.n === n); if (!g) G.push(g = {n, at: [], s: []}); if (!g.at.includes(p)) g.at.push(p); if (!g.s.includes(s)) g.s.push(s) }
  const rest = signs.filter(s => !partsOf(F, s).length), used = [];
  const pins = G.map((g, i) => g.at.map(p => { const a = F.at[p], [x, y] = mid(a), R = reach(a); let best = null;
    for (const d of [-45, -135, 0, 180, 45, 135, -90, 90]) { const X = x + (R + 9) * Math.cos(d / 57.3), Y = y + (R + 9) * Math.sin(d / 57.3), out = X < 14 || X > 306 || Y < 14 || Y > 246 ? 500 : 0, c = out + used.reduce((t, u) => t + Math.max(0, 27 - Math.hypot(u[0] - X, u[1] - Y)) * 10, 0); if (!best || c < best[2]) best = [X, Y, c] }
    used.push(best); return circ(x, y, R, 'none', 'stroke="#fff" stroke-width="4.500"') + circ(x, y, R, 'none', 'stroke="#c2201a" stroke-width="2.500" stroke-dasharray="6 4"') + circ(best[0], best[1], 11.5, '#c2201a', 'stroke="#fff" stroke-width="2"') + `<text x="${r1(best[0])}" y="${r1(best[1] + 5)}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${i + 1}</text>` }).join('')).join('');
  const low = s => SEE[s][1].replace(/\?$/, ''), item = s => SEE[s][0] === 'test' ? `Check: ${SEE[s][1]}` : low(s), all = [...G.map((g, i) => `${i + 1}, ${g.n}: ${g.s.map(item).join('; ')}`)];
  return `<div class="dmap"><svg viewBox="0 0 320 260" role="img" aria-label="${esc2(say + '. ' + (all.join('. ') || 'No damage marked'))}"><use href="#${wilt ? 'dxw' : 'dxf'}"/>${[...new Set(signs)].map(s => stamp(F, s)).join('')}${pins}</svg>${G.length || rest.length ? `<ol>${G.map((g, i) => `<li><i>${i + 1}</i><span><b>${g.n}</b> ${g.s.map(item).join('; ')}</span></li>`).join('')}${rest.length ? `<li><i class="w"></i><span><b>${F.animal ? 'Whole animal or herd' : 'Whole plant or field'}</b> ${rest.map(item).join('; ')}</span></li>` : ''}</ol>` : ''}</div>`;
}
const esc2 = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
