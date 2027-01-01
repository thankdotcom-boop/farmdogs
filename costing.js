// The Costing tab: harvest prediction, costs, income and the fertilizer calculator. No country facts here.
// app.js calls makeCosting(H) and gives it the helpers it needs, because its own names are private.
function makeCosting(H) {
  const {esc, fmt, clamp, plus, dstr, scoreCrop, chosenVar, region, areaSqm, plantOn, kilos} = H;
  const M$ = n => `${n < 0 ? 'minus ' : ''}${COUNTRY.money}${fmt(Math.abs(Math.round(n)))}`;
  const KEYS = [['seed', 'Seed or planting material'], ['fert', 'Fertilizer'], ['pest', 'Pest and disease control'], ['labor', 'Hired labor'], ['run', 'Machines, fuel, water, transport and others'], ['rent', 'Land rent or landowner’s share'], ['extra', 'Anything else']];
  const S = () => H.state(), C = () => { const s = S(); s.calc ||= {}; s.calc.by ||= {}; s.calc.fp ||= {}; return s.calc };
  const num = v => v === '' || v === undefined || v === null ? null : +v;
  const cropNow = () => CROPS.find(c => c.id === C().id) || (() => { const p = S().plan.find(p => p.kind === 'crop'); return CROPS.find(c => c.id === p?.id) || H.best() })();
  const rec = c => C().by[c.id] ||= {cost: {}, soil: {}};
  const peek = c => C().by[c.id] || {cost: {}, soil: {}};
  const planOf = c => S().plan.find(p => p.kind === 'crop' && p.id === c.id);
  const varOf = c => { const r = peek(c); return c.v[r.v] ? r.v : planOf(c) ? planOf(c).v : chosenVar(c) };
  const sqmOf = c => Math.max(1, num(peek(c).sqm) ?? planOf(c)?.sqm ?? areaSqm(S().farm));
  const isTree = c => !!c.per && c.id !== 'pineapple';
  const dateOf = c => { const p = planOf(c); return p ? H.parse(p.start) : plantOn(c, S().farm.month) };

  /* ---------- fertilizer ---------- */
  const fertKey = ['comp', 'urea', 'ammo', 'sul', 'mop'];
  const bagPrice = k => num(C().fp[k]) ?? (FERTPRICE[region(S().farm.prov)] || FERTPRICE[''])[fertKey.indexOf(k)];
  const SOIL = {'': 1, low: 1, mid: .7, high: .4}, AGE = {1: .25, 2: .5, 3: 1}, LEVEL = {full: 1, half: .5, none: 0};
  function need(c, sqm = sqmOf(c)) {
    const r = peek(c), b = NPK[c.id], ha = sqm / 1e4, age = isTree(c) ? AGE[r.age || 3] : 1, man = MANURES[r.man || 'none'], mk = num(r.mkg) || 0;
    const full = ['n', 'p', 'k'].map((k, i) => b[i] * ha * age * SOIL[r.soil?.[k] || '']), org = [1, 2, 3].map(i => man[i] / 100 * mk), lv = LEVEL[r.lvl || 'full'];
    const left = full.map((x, i) => Math.max(0, x - org[i])), buy = left.map(x => x * lv);
    const cover = full.reduce((a, x, i) => a + Math.min(1, (org[i] + buy[i]) / Math.max(x, .001)), 0) / 3;
    return {full, org, left, buy, cover};
  }
  // Kilos of each product that give the needed N, P and K.
  function mixes(N) {
    const [n, p, k] = N, r = (o) => { const q = Object.fromEntries(Object.entries(o).filter(([, v]) => v > .005)), g = [1, 2, 3].map(i => Object.entries(q).reduce((a, [f, v]) => a + v * FERTS[f][i] / 100, 0)); return {q, g, cost: Object.entries(q).reduce((a, [f, v]) => a + v / 50 * bagPrice(f), 0)} };
    const fill = (base, nf) => { const g = [1, 2, 3].map(i => Object.entries(base).reduce((a, [f, v]) => a + v * FERTS[f][i] / 100, 0)), dp = Math.max(0, p - g[1]), am = dp / .2, dn = Math.max(0, n - g[0] - am * .16); return r({...base, ammo: (base.ammo || 0) + am, [nf]: dn / (FERTS[nf][1] / 100), mop: Math.max(0, k - g[2]) / .6}) };
    const L = [{id: 'comp', n: 'Complete first', ...fill({comp: Math.min(n, p, k) / .14}, 'urea')}, {id: 'ammo', n: 'Ammophos first', ...fill({}, 'urea')}, {id: 'sul', n: 'Ammosul instead of urea', ...fill({comp: Math.min(n, p, k) / .14}, 'sul')}];
    const U = L.filter(x => x.id !== 'sul' || x.q.sul), low = Math.min(...U.map(x => x.cost)); return U.map(x => ({...x, low: x.cost <= low + .5}));
  }
  const bags = kg => kg < 10 ? `${fmt(Math.max(.1, Math.round(kg * 10) / 10))} kg` : `${fmt(Math.round(kg))} kg, or ${fmt(Math.round(kg / 50 * 10) / 10)} ${Math.round(kg / 5) === 10 ? 'bag' : 'bags'}`;
  function plants(c, sqm) {
    if (!c.seed[1].includes('kg')) return {n: c.seed[0] * sqm / 1e4, w: c.seed[1].includes('hills') ? 'hill' : 'plant'};
    const m = c.space.match(/([\d.]+) × ([\d.]+) (cm|m)/); if (m) { const u = m[3] === 'cm' ? 100 : 1; return {n: sqm / (m[1] / u * m[2] / u), w: 'hill'} }
    const w = c.space.match(/([\d.]+) cm rows/); return {n: sqm / (w[1] / 100), w: 'meter of row'};
  }
  function schedule(c, mix, sqm) {
    const d0 = dateOf(c), P = plants(c, sqm), out = [], tree = isTree(c) && !DOSES[c.id], days = tree ? [] : DOSES[c.id];
    if (tree) { const y = d0.getFullYear(), two = (peek(c).age || 3) == 1 ? [plus(d0, 45), plus(d0, 180)] : [new Date(y, 5, 1), new Date(y, 9, 1)].map(d => d < d0 ? new Date(d.getFullYear() + 1, d.getMonth(), 1) : d).sort((a, b) => a - b); two.forEach((d, i) => out.push({d, t: i ? 'Second half' : 'First half', q: Object.fromEntries(Object.entries(mix.q).map(([f, v]) => [f, v / 2]))})) }
    else {
      const base = {}, rest = {}; for (const [f, v] of Object.entries(mix.q)) (f === 'comp' || f === 'ammo' ? base : rest)[f] = v;
      // Crops that get no complete or ammophos at planting still need a start.
      if (!Object.keys(base).length) for (const f in rest) { base[f] = rest[f] / (days.length + 1); rest[f] -= base[f] }
      out.push({d: d0, t: 'At planting', q: base});
      if (Object.keys(rest).length) days.forEach((x, i) => out.push({d: plus(d0, x), t: `${x} days after planting`, q: Object.fromEntries(Object.entries(rest).map(([f, v]) => [f, v / days.length]))}));
    }
    return out.map(o => ({...o, per: Object.entries(o.q).map(([f, kg]) => { const g = kg * 1000 / P.n; return `${FERTS[f][0].split(' ')[0]}: ${g < 1 ? 'mix ' + bags(kg) + ' over the whole area' : `${fmt(g < 10 ? Math.round(g * 10) / 10 : Math.round(g))} g`} ${g < 1 ? '' : `for each ${P.w}${g >= FERTS[f][4] / 2 ? `, about ${tbsp(g / FERTS[f][4])}` : ''}`}` })}));
  }
  const tbsp = x => { const h = Math.round(x * 2) / 2; return h <= .5 ? 'half a tablespoon' : `${fmt(h)} ${h === 1 ? 'tablespoon' : 'tablespoons'}` };

  /* ---------- harvest prediction (kg) ---------- */
  function predict(c, vi = varOf(c), sqm = sqmOf(c)) {
    const f = S().farm, r = peek(c), K = COSTS[c.id], v = c.v[vi], why = [], m = dateOf(c).getMonth(), sc = scoreCrop(c, {...f, month: m}, m), base = K.kg || (c.y[0] + c.y[1]) / 2 * 750;
    why.push([K.kg ? 'National average' : 'Usual harvest', `${kilos(base / 1000)} for 1 hectare${K.kg ? `, from government figures for ${K.yr}` : ', our estimate'}`, 1]);
    const fm = clamp(.6 + (sc.s - 45) * .014, .35, 1.35); why.push(['Your land, water and month', `This crop scores ${sc.s} of 100 on your farm in ${H.MONTH[m]}`, fm]);
    const av = x => +(x.y.match(/([\d.]+)(?: to [\d.]+)? t\/ha average/) || [])[1] || 0, all = c.v.map(av).filter(Boolean).sort((a, b) => a - b), med = all[all.length >> 1];
    let vm = av(v) && all.length > 2 ? clamp(av(v) / med, .7, 1.3) : v.g?.includes('yield') ? 1.12 : v.bad?.includes('yield') ? .8 : 1;
    if ((v.no?.length || v.only) && H.ranked(c).find(x => x.i === vi)?.no) vm *= .7;
    why.push(['The variety', `${v.n}: ${vm >= 1.05 ? 'gives more than most' : vm <= .95 ? 'gives less than most, or does not suit your farm' : 'about the same as most'}`, vm]);
    const leg = c.f === 'legume', lo = leg ? .85 : .6, n = need(c, sqm), fx = lo + (1 - lo) * Math.sqrt(clamp(n.cover)); why.push(['Fertilizer', n.cover > .97 ? 'You plan to give all it needs' : `You plan to give about ${Math.round(n.cover * 100)}% of what it needs`, fx]);
    const cap = Math.max(c.y[1], (K.kg || 0) / 1000) * 1000 * 1.15, ha = Math.min(base * fm * vm * fx, cap);
    return {kg: ha * sqm / 1e4, ha, why, sc};
  }
  /* ---------- costs ---------- */
  function seedCost(c, v, ha) {
    const g = SEEDG[c.id] * ha; if (!SEEDG[c.id] || !v.pack) return null;
    const packs = Math.max(1, Math.ceil(g / v.pack[0] - .05)); return {cost: packs * v.pack[1], t: `${packs} ${packs > 1 ? 'packs' : 'pack'} of ${v.pack[0]} g at ${M$(v.pack[1])}, example price from 2024`, packs};
  }
  function costs(c, vi = varOf(c)) {
    const r = peek(c), K = COSTS[c.id], sqm = sqmOf(c), ha = sqm / 1e4, up = RISE[K.yr], N = need(c, sqm), mx = mixes(N.buy), mix = mx.find(x => x.id === (r.mix || '')) || mx.find(x => x.low) || mx[0], sd = seedCost(c, c.v[vi], ha), src = K.yr && !K.part ? `average for ${K.yr}${up > 1 ? ', raised for price changes' : ''}` : 'rough estimate';
    const age = isTree(c), d = {seed: age ? 0 : sd ? sd.cost : K.c[0] * up * ha, fert: mix.cost, pest: K.c[1] * up * ha, labor: K.c[2] * up * ha, run: K.c[3] * up * ha, rent: 0, extra: 0};
    const note = {seed: age ? 'one-time planting is asked below' : sd ? sd.t : src, fert: 'from the fertilizer calculator below', pest: src, labor: src, run: src, rent: 'leave blank if you own the land', extra: ''};
    const val = Object.fromEntries(KEYS.map(([k]) => [k, num(r.cost?.[k]) ?? Math.round(d[k])])), total = Object.values(val).reduce((a, b) => a + b, 0), own = num(r.cost?.own) ?? Math.round(K.c[4] * up * ha);
    return {d, note, val, total, own, ownAvg: K.c[4] * up * ha, mx, mix, N, typed: KEYS.filter(([k]) => num(r.cost?.[k]) !== null).length};
  }
  function result(c, vi = varOf(c)) {
    const r = peek(c), K = COSTS[c.id], Y = predict(c, vi), X = costs(c, vi), kg = num(r.own) ?? Y.kg, loss = num(r.loss) ?? 10, sold = kg * (1 - loss / 100), typed = num(S().price[c.id]), price = typed ?? H.price(c, isTree(c) ? plus(dateOf(c), c.dur) : plus(dateOf(c), c.dur)).p, sales = price === null ? null : sold * price;
    return {Y, X, kg, loss, sold, price, typed, sales, net: sales === null ? null : sales - X.total, be: X.total / Math.max(sold, .01)};
  }

  /* ---------- page ---------- */
  const inp = (id, label, k, v, ph, unit, hint = '', max = 1e9) => `<div><label for="cz-${id}">${label}</label><div class="unit"><input id="cz-${id}" data-cz="${k}" type="number" inputmode="decimal" min="0" max="${max}" step="any" value="${esc(v ?? '')}" placeholder="${esc(ph)}"><span>${unit}</span></div>${hint ? `<p class="small mute">${hint}</p>` : ''}</div>`;
  const sel = (id, label, k, v, o) => `<div><label for="cz-${id}">${label}</label><select id="cz-${id}" data-cz="${k}">${o.map(([a, t]) => `<option value="${a}"${String(a) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
  const row = (label, k, v, o) => `<fieldset class="q"><legend>${label}</legend><div class="opts">${o.map(([a, t]) => `<button type="button" id="cs-${k}-${a || 'x'}" data-act="czset" data-k="${k}" data-v="${a}" aria-pressed="${String(v) === String(a)}">${t}</button>`).join('')}</div></fieldset>`;
  const table = (head, rows, label) => `<div class="tw" tabindex="0" role="region" aria-label="${label}"><table class="sm"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const srcA = k => `<a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${SOURCES[k][0]}</a>`;

  function view() {
    const c = cropNow(), vi = varOf(c), v = c.v[vi], r = peek(c), sqm = sqmOf(c), f = S().farm, R = result(c, vi), {Y, X} = R, K = COSTS[c.id], tree = isTree(c), N = X.N, unit = c.yu ? c.yu.replace('t of ', '') : '';
    const V = H.ranked(c).filter(x => !x.hide || x.i === vi), lvl = r.lvl || 'full', low = Y.kg * .7, hi = Y.kg * 1.25, sch = schedule(c, X.mix, sqm), P3 = [['Poor season', .7], ['Likely', 1], ['Good season', 1.25]];
    const cmp = V.filter(x => !x.no).slice(0, 6).map(x => ({x, q: predict(c, x.i), s: costs(c, x.i)})), anyBlank = X.typed < 4, plantMoney = num(r.cost?.start);
    return `<div class="top"><div class="in"><h1>Costing</h1><p>What it may cost, how much you may harvest, what you may earn, and how much fertilizer to use.</p></div></div><main class="in">
    <section><div class="two">${sel('id', 'Crop', 'id', c.id, CROPS.map(x => [x.id, x.n + (x.l !== x.n ? `, ${x.l}` : '')]))}${sel('v', 'Variety', 'v', vi, V.map(x => [x.i, x.n + (x.br?.length ? ` (${x.br.map(b => BRANDS[b].split(' (')[0]).join(', ')})` : '') + (x.no ? ', not for your farm' : '')]))}${inp('sqm', 'Area for this crop', 'sqm', r.sqm, String(Math.round(sqm)), 'sqm')}</div>
     <p class="mute small" style="margin-top:12px">Using your farm in ${esc(f.prov)}, ${fmt(f.elev)} m, planting ${dstr(dateOf(c))}, ${dateOf(c).getFullYear()}. <a href="#farm">Change my land</a></p></section>
    <section class="rec czr"><h2>${R.net === null ? 'Type a price to see your income' : R.net >= 0 ? `About ${M$(R.net)} may be left` : `A loss of about ${M$(-R.net)} is likely`}</h2>
     <div class="num"><div><b>${kilos(R.kg / 1000)}</b>${num(r.own) !== null ? 'harvest you typed' : 'likely harvest'}${unit ? ` of ${unit}` : ''}${tree ? ', in one bearing year' : ''}</div><div><b>${M$(X.total)}</b>cost</div>${R.sales === null ? '' : `<div><b>${M$(R.sales)}</b>sales at ${COUNTRY.money}${fmt(R.price)} a kilo</div>`}<div><b>${COUNTRY.money}${R.be < 10 ? (Math.round(R.be * 10) / 10) : fmt(Math.ceil(R.be))}</b>a kilo, lowest price that pays your cost</div></div>
     <p style="margin-top:12px">${anyBlank ? 'This still uses average costs. Type your own numbers below to make it true for you.' : 'This uses the costs you typed.'}${R.price !== null && R.typed === null ? ` The price is <a href="#price-${c.id}">our projection</a> for when you sell, so type the price your buyer offers.` : ''}</p></section>
    <section><h2>Likely harvest</h2><p style="margin-top:6px">Between <b>${kilos(low / 1000)}</b> in a poor season and <b>${kilos(hi / 1000)}</b> in a good one, on ${fmt(sqm)} sqm.</p>
     <ul class="why">${Y.why.map(([k, t, x]) => `<li>${H.MARK(x >= .97 ? 1 : x >= .8 ? .6 : .3)}<div><b>${k}</b>${t}${x !== 1 ? `. ${x > 1 ? 'Adds' : 'Takes off'} about ${Math.abs(Math.round((x - 1) * 100))}%` : ''}.</div></li>`).join('')}</ul>
     <div class="two" style="margin-top:16px">${inp('own', 'Your own expected harvest', 'own', r.own, fmt(Math.round(Y.kg)).replace(/,/g, ''), 'kg', 'If you know your usual harvest, type it here.')}${inp('loss', 'Part that is spoiled, eaten or not sold', 'loss', r.loss, '10', '%', '', 95)}</div></section>
    <section><h2>Your costs</h2><p class="mute" style="max-width:68ch">The gray numbers are ${K.yr && !K.part ? 'national averages' : 'rough estimates'} for your area size. Type over them with your own.</p>
     <div class="two" style="margin-top:14px">${KEYS.map(([k, t]) => inp('c-' + k, t, 'cost.' + k, r.cost?.[k], String(Math.round(X.d[k])), COUNTRY.money, X.note[k])).join('')}${tree ? inp('c-start', 'Seedlings and planting, one time', 'cost.start', r.cost?.start, 'Ask the nursery', COUNTRY.money, `For about ${fmt(Math.max(1, Math.round(c.seed[0] * sqm / 1e4)))} plants`) : ''}${inp('price', 'Price per kilo from your buyer', 'price', S().price[c.id], String(Math.round(R.price * 10) / 10), COUNTRY.money)}</div>
     <p style="margin-top:14px"><b>Total: ${M$(X.total)}</b>, or ${M$(X.total / sqm * 1e4)} for 1 hectare.</p>
     <p class="mute small" style="max-width:68ch">Your family’s own work is not in this total. It is worth about ${M$(X.own)} more${R.net !== null ? `, which would leave ${M$(R.net - X.own)}` : ''}.${tree && plantMoney && R.net > 0 ? ` Your ${M$(plantMoney)} for planting comes back after about ${fmt(Math.ceil(plantMoney / R.net))} bearing ${Math.ceil(plantMoney / R.net) > 1 ? 'years' : 'year'}, plus the years before the first harvest.` : ''}</p></section>
    <section><h2>What you may earn</h2>${R.price === null ? '<p style="margin-top:8px">No official price was found for this crop. Type your buyer’s price above to see this.</p>' : table(['', 'Harvest', 'Sales', 'Left after cost'], P3.map(([t, x]) => { const s = R.sales * x; return [t, kilos(R.kg * x / 1000), M$(s), `<b class="${s >= X.total ? 'f3' : 'f0'}">${M$(s - X.total)}</b>`] }), 'Income in three kinds of season')}
     <h3 style="margin-top:22px">Compare varieties</h3><p class="mute small">The best-ranked varieties for your farm, with the same care.</p>${table(['Variety', 'Likely harvest', 'Cost', R.price === null ? 'Lowest price that pays' : 'Left after cost'], cmp.map(({x, q, s}) => { const so = q.kg * (1 - R.loss / 100); return [x.n + (x.i === vi ? ' (yours)' : ''), kilos(q.kg / 1000), M$(s.total), R.price === null ? `${COUNTRY.money}${fmt(Math.ceil(s.total / so))} a kilo` : M$(so * R.price - s.total)] }), 'Varieties compared')}</section>
    <section id="fert"><h2>Fertilizer calculator</h2><p class="mute" style="max-width:68ch;margin-bottom:16px">For ${c.n.toLowerCase()} on ${fmt(sqm)} sqm. A soil test gives the best answer. Ask your ${COUNTRY.office} for one.</p>
     ${tree ? row('How old are the plants?', 'age', r.age || 3, [[1, 'First year'], [2, 'Young, not bearing'], [3, 'Bearing']]) : ''}
     ${[['n', 'Nitrogen (N) in your soil test'], ['p', 'Phosphorus (P) in your soil test'], ['k', 'Potassium (K) in your soil test']].map(([k, t]) => row(t, 'soil.' + k, r.soil?.[k] || '', [['', 'Not tested'], ['low', 'Low'], ['mid', 'Medium'], ['high', 'High']])).join('')}
     <div class="two">${sel('man', 'Organic fertilizer you will add', 'man', r.man || 'none', Object.entries(MANURES).map(([k, m]) => [k, m[0]]))}${r.man && r.man !== 'none' ? inp('mkg', 'How much, in kilos', 'mkg', r.mkg, 'A sack is often 40 to 50 kg', 'kg') : ''}</div>
     ${row('How much of the need will you buy?', 'lvl', lvl, [['full', 'All of it'], ['half', 'Half'], ['none', 'None']])}
     ${table(['Plant food', 'Needed', 'From organic', 'To buy'], ['Nitrogen (N)', 'Phosphate (P)', 'Potash (K)'].map((t, i) => [t, `${fmt(N.full[i])} kg`, `${fmt(Math.min(N.org[i], N.full[i]))} kg`, `<b>${fmt(N.buy[i])} kg</b>`]), 'Plant food needed')}
     ${X.mix.cost < 1 ? '<p style="margin-top:12px">Nothing to buy. Watch the leaves, and add fertilizer if older leaves turn yellow.</p>' : `<h3 style="margin-top:20px">Choose what to buy</h3><ul class="vars">${X.mx.map(m => `<li class="${m.id === X.mix.id ? 'pick' : ''}">${m.low ? '<span class="tag f3">Lowest cost</span>' : ''}<h3>${m.n}</h3><p>${Object.entries(m.q).map(([k, kg]) => `${FERTS[k][0]}: <b>${bags(kg)}</b>`).join('<br>')}</p><p style="margin-bottom:12px">Cost: <b>${M$(m.cost)}</b></p><button type="button" class="btn alt vb" id="mx-${m.id}" data-act="czset" data-k="mix" data-v="${m.id}" aria-pressed="${m.id === X.mix.id}">${m.id === X.mix.id ? 'Using this' : 'Use this'}</button></li>`).join('')}</ul>
     <h3 style="margin-top:22px">When and how much</h3><ol class="steps">${sch.map(o => `<li><time>${dstr(o.d)}<br>${o.d.getFullYear()}</time><span><b>${o.t}</b><br>${o.per.join('<br>')}</span></li>`).join('')}</ol>
     <p class="small mute" style="margin-top:10px;max-width:68ch">Put it 5 to 8 cm from the stem and cover it with soil. Do not apply before heavy rain or on dry soil. For trees, spread it under the edge of the leaves.</p>`}
     <details id="fprice"><summary>Change fertilizer prices</summary><p class="mute small">For one 50 kg bag in ${esc(region(f.prov) || COUNTRY.name || 'your region')}, ${FERTDAY}.</p><div class="two" style="margin-top:12px">${fertKey.map(k => inp('p-' + k, FERTS[k][0], 'fp.' + k, C().fp[k], String((FERTPRICE[region(f.prov)] || FERTPRICE[''])[fertKey.indexOf(k)]), COUNTRY.money)).join('')}</div></details></section>
    <section id="have"><h2>Check the fertilizer you already have</h2><p class="mute" style="max-width:68ch">Look for three numbers on the bag, such as 14-14-14. Type them and the kilos you will use.</p>${have(c, N)}</section>
    <section class="cta">${planOf(c) ? `<a class="btn" href="#plan">Open my plan</a>` : `<button type="button" class="btn" data-act="czplan" data-id="${c.id}">Add to my plan</button>`}<a class="btn alt" href="#crop-${c.id}">See the ${c.n.toLowerCase()} guide</a></section>
    <section><h2>For animals</h2><p style="margin-top:6px">The Prices tab shows what each animal may earn after feed and other costs. <a href="#prices">Open Prices</a></p></section>
    <section><h2>Where this comes from</h2><ul class="src">${[K.s, NPK[c.id][3], 'fpa', v.pack ? 'ppbs' : ''].filter(Boolean).map(k => `<li>${srcA(k)}</li>`).join('')}</ul><p class="mute small" style="max-width:68ch">The harvest prediction is an estimate, not a promise. ${NPK[c.id][3] ? 'The fertilizer need is from the guide above, for poor soil.' : 'The fertilizer need is our estimate for poor soil.'} ${K.yr && !K.part ? 'Older costs were raised a little because prices have gone up.' : K.part ? 'The total and harvest follow government figures for 2019, but the split between costs is our estimate.' : 'No official cost was found for this crop, so the costs are rough estimates.'} Check with your ${COUNTRY.office} before you spend money.</p></section></main>`;
  }
  function have(c, N) {
    const h = C().have ||= {}, g = ['n', 'p', 'k'].map(k => num(h[k]) || 0), kg = num(h.kg) || 0, sum = g[0] + g[1] + g[2], give = g.map(x => x * kg / 100), ok = kg > 0 && sum > 0;
    const pct = give.map((x, i) => N.left[i] > .01 ? x / N.left[i] * 100 : x > 0 ? 999 : 100), W = ['nitrogen', 'phosphate', 'potash'];
    return `<div class="two" style="margin-top:12px">${[['n', 'First number (N)'], ['p', 'Second number (P)'], ['k', 'Third number (K)']].map(([k, t]) => inp('h-' + k, t, 'have.' + k, h[k], '0', '%', '', 100)).join('')}${inp('h-kg', 'Kilos you will use', 'have.kg', h.kg, '50', 'kg')}</div>${!ok ? '' : sum > 100 ? '<p class="warn" style="margin-top:14px">The three numbers cannot add up to more than 100. Read the bag again.</p>' : `<div class="rec"><p>It gives ${give.map((x, i) => `<b>${fmt(x)} kg</b> of ${W[i]}`).join(', ')}.</p><ul class="src">${pct.map((p, i) => `<li>${W[i][0].toUpperCase() + W[i].slice(1)}: ${p > 120 ? 'more than this crop needs. Use less, because extra can burn plants and waste money.' : p >= 90 ? 'enough.' : p < 1 ? 'none of what it still needs.' : `about ${Math.round(p)}% of what it still needs.`}</li>`).join('')}</ul></div>`}`;
  }
  /* ---------- answers ---------- */
  function set(k, v) {
    const c = cropNow(), c0 = C();
    if (k === 'id') { c0.id = v; return }
    c0.id = c.id;
    if (k === 'price') { S().price[c.id] = v; return }
    const [a, b] = k.split('.'), o = a === 'fp' || a === 'have' ? c0 : rec(c);
    if (b) { o[a] = {...o[a], [b]: v} } else o[a] = a === 'v' ? +v : v;
  }
  function act(d) {
    if (d.act === 'czset') { set(d.k, d.v); H.commit(); return true }
    if (d.act === 'cost') { const c0 = C(); c0.id = d.id; const r = rec(cropNow()); if (d.v !== undefined && d.v !== '') r.v = +d.v; else delete r.v; H.save(); location.hash = 'costing'; return true }
    if (d.act === 'czplan') { const c = cropNow(); H.addPlan(c, varOf(c), Math.round(sqmOf(c))); return true }
    return false;
  }
  function change(el) {
    const k = el.dataset.cz; if (!k) return false;
    if (el.tagName === 'SELECT') set(k, el.value);
    else { const v = el.value.trim(); set(k, v === '' || isNaN(v) || (k === 'sqm' && +v <= 0) ? '' : clamp(+v, 0, +el.max || 1e9)) }
    return true;
  }
  return {view, act, change, predict, costs, result, need, mixes, schedule, varOf, sqmOf, dateOf, isTree};
}
