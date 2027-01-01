// The Prices tab: price projections, and what each crop or animal may leave after costs. No country facts here; those are in <country>/prices.js.
// app.js calls makePrices(H) and gives it the helpers it needs, because its own names are private.
function makePrices(H) {
  const {esc, fmt, clamp, plus, MONTH, MON, icon, MARK, kilos} = H;
  const S = () => H.state(), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const M$ = n => `${n < 0 ? 'minus ' : ''}${COUNTRY.money}${fmt(Math.abs(Math.round(n)))}`;
  // Rounded for reading: nobody should trust the last digits of an estimate.
  const R$ = n => { const a = Math.abs(n), u = a >= 1e5 ? 1000 : a >= 1e4 ? 500 : a >= 1000 ? 100 : 10; return M$(Math.round(n / u) * u) };
  const P$ = p => COUNTRY.money + (p < 20 ? (Math.round(p * 10) / 10) : fmt(Math.round(p)));
  const qOf = d => d.getFullYear() * 4 + (d.getMonth() / 3 | 0), Q0 = PRICE0[0] * 4 + PRICE0[1] - 1;
  const qName = q => `${MON[q % 4 * 3]} to ${MON[q % 4 * 3 + 2]} ${q / 4 | 0}`;

  /* ---------- projection ---------- */
  // Level: half the latest price without its season, half the average of the last year. Season: half of the usual rise or fall in that part of the year.
  // On past prices this missed by about 10% in the middle case. Trends are not carried forward, because that made past projections worse.
  function fitQ(L, q0 = Q0) {
    const g = L.map(Math.log), n = g.length, r = [[], [], [], []];
    if (n >= 6) g.forEach((v, i) => { const a = clamp(i - 2, 0, n - 4); r[(q0 + i) % 4].push(v - mean(g.slice(a, a + 4))) });
    let s = r.map(x => x.length > 1 ? mean(x) * .5 : 0); const m = mean(s); s = s.map(x => x - m);
    const d = g.map((v, i) => v - s[(q0 + i) % 4]), lvl = .5 * d[n - 1] + .5 * mean(d.slice(-4));
    return q => Math.exp(lvl + s[q % 4]);
  }
  const memo = {};
  function series(k) {
    if (memo[k]) return memo[k]; const q0 = Q0 + PRICEQ[k].findIndex(v => v !== null), L = PRICEQ[k].slice(q0 - Q0), miss = [];
    for (let n = 6; n < L.length; n++) { const f = fitQ(L.slice(0, n), q0); for (let h = 1; h <= 4 && n + h <= L.length; h++) miss.push(Math.log(L[n + h - 1] / f(q0 + n + h - 1)) ** 2) }
    return memo[k] = {L, q0, f: fitQ(L, q0), w: clamp(1.25 * Math.sqrt(.75 * mean(miss) + .25 * .15 ** 2), .08, .6), last: q0 + L.length - 1};
  }
  // it: an entry of CROPPRICE or ANIMALPRICE. Returns the likely price at a date, with a low and a high.
  function project(it, date) {
    const q = qOf(date);
    if (!it.q) { const w = it.was ? .12 : it.sure > 1 ? .3 : .45; return {p: it.one, lo: it.one * Math.exp(-w), hi: it.one * Math.exp(w), now: it.one, q, w} }
    const s = series(it.q), x = it.x || 1, far = Math.max(0, q - s.last - 5), w = Math.min(.7, s.w * Math.sqrt(1 + far / 4)), p = s.f(q) * x;
    return {p, lo: p * Math.exp(-w), hi: p * Math.exp(w), now: s.L.at(-1) * x, q, w};
  }
  const itemOf = x => x.v ? CROPPRICE[x.id] : ANIMALPRICE[x.id];
  const num = v => v === '' || v === undefined || v === null ? null : +v;

  /* ---------- what may be left ---------- */
  // For a crop: on all your land. For an animal: for the number you would keep. low = a careful case with the low price.
  function profit(x) {
    const it = itemOf(x), f = S().farm;
    if (x.v) {
      const C = H.costing, vi = C.varOf(x), d0 = C.dateOf(x), tree = C.isTree(x), end = tree && x.yrs ? plus(d0, x.dur) : plus(d0, x.dur), pr = project(it, end), typed = num(S().price[x.id]), A = Math.max(1, H.areaSqm(f)), k = A / C.sqmOf(x), R = C.result(x, vi);
      const sold = R.sold * k, cost = R.X.total * k, p = typed ?? pr.p, lo = typed ?? pr.lo, hi = typed ?? pr.hi, months = tree ? 12 : Math.max(1, (x.dur + 15) / 30);
      return {x, it, pr, end, tree, typed, size: `${fmt(A)} sqm`, sold, unit: x.yu ? `kilo of ${x.yu.replace('t of ', '')}` : it.what ? `kilo, ${it.what}` : 'kilo', cost, own: R.X.own * k, p, sales: sold * p, net: sold * p - cost, low: sold * .85 * lo - cost, high: sold * 1.1 * hi - cost, months, fit: R.Y.sc.lv, be: cost / Math.max(sold, .01), rough: it.sure < 2 || !COSTS[x.id].yr, lines: [['Harvest you can sell', kilos(sold / 1000)], ['Seed, fertilizer, labor and other costs', M$(cost)]]};
    }
    const c = S().cost[x.id] || {}, n = H.heads(x), sale = it.kind === 'sale', d0 = H.startOf(x), end = plus(d0, it.days), pr = project(it, end), typed = num(S().price['a-' + x.id]) ?? (sale ? num(c.sell) : null), buy = (sale ? num(c.buy) : null) ?? it.buy, feed = num(c.feed) ?? it.feed, kg = (sale ? num(c.kg) : null) ?? it.n;
    const sold = n * it.live * kg, cost = n * (buy + it.feedkg * feed + it.other), more = n * it.live * (it.end || 0), p = typed ?? pr.p, lo = typed ?? pr.lo, hi = typed ?? pr.hi;
    return {x, it, pr, end, typed, size: `${fmt(n)} ${/cattle|sheep/i.test(x.n) || n === 1 ? x.n.toLowerCase() : x.n.toLowerCase().replace(/^(duck)( for eggs)$|$/, (m, a) => a ? 'ducks' : 's')}`, n, sold, unit: it.unit, cost, p, sales: sold * p + more, net: sold * p + more - cost, low: sold * .95 * lo + more - cost * 1.05, high: sold * hi + more - cost, months: Math.max(1, it.days / 30), fit: H.fitOf(x).lv, be: (cost - more) / Math.max(sold, .01), rough: it.sure < 2, buy, feed,
      lines: [[`${sale ? 'Amount you can sell' : 'Products in one year'}`, `${fmt(Math.round(sold))} ${it.unit.split(',')[0]}${sold >= 2 && !/ of /.test(it.unit) ? 's' : ''}`.replace(/kilo of/, 'kilos of')], [sale ? 'Young animals' : 'Young animals, share for one year', M$(n * buy)], [`Bought feed, ${fmt(it.feedkg * n)} kg`, M$(n * it.feedkg * feed)], ['Medicine, power and repairs', M$(n * it.other)], ...(more ? [['Sale of old animals, share for one year', M$(more)]] : [])]};
  }
  const verdict = r => r.low > 0 ? ['f3', 1, 'Likely to earn'] : r.net > 0 ? ['f1', .6, 'May earn or lose'] : ['f0', 0, 'Likely to lose'];
  const SORTS = {month: ['Most money each month', r => r.low / r.months], back: ['Most back for each peso', r => r.low / r.cost], cost: ['Least money needed', r => -r.cost]};
  const span = r => `${P$(r.pr.lo)} to ${P$(r.pr.hi)}`;
  const when = d => `${MONTH[d.getMonth()]} ${d.getFullYear()}`;
  const sureT = {3: 'National farm price', 2: 'Price from one province or region', 1: 'Rough price, ask buyers first'};

  function row(r) {
    const [c, v, t] = verdict(r);
    return `<a class="pr" href="#price-${r.x.id}">${icon(r.x.ic)}<div><h3>${r.x.n}</h3><p class="${c} vd">${MARK(v)}<b>${t}</b></p></div>
     <div><b class="big2">${R$(r.net / r.months)}</b> a month may be left<br><span class="mute">${r.tree ? `in a bearing year, from ${r.size}` : `${R$(r.net)} ${r.x.v ? `after one harvest from ${r.size}` : r.it.kind === 'sale' ? `after selling ${r.size}` : `in one year from ${r.size}`}`}</span></div>
     <div><b>${r.typed === null ? `${P$(r.p)}` : P$(r.p)}</b> for each ${r.unit}<br><span class="mute">${r.typed !== null ? 'the price you typed' : r.tree && r.x.yrs ? `${span(r)}, when it bears` : `${span(r)} in ${when(r.end)}`}${r.rough ? '. Rough numbers' : ''}</span></div></a>`;
  }
  function view(h, ui) {
    const id = h.slice(6), one = h.startsWith('price-') && [...CROPS, ...ANIMALS].find(x => x.id === id); if (one) return detail(one);
    const side = ui.pside ||= S().mode || 'all', by = ui.psort ||= 'month', key = SORTS[by][1];
    const all = [...(side !== 'animals' ? CROPS : []), ...(side !== 'crops' ? ANIMALS : [])].map(profit), sort = L => L.sort((a, b) => key(b) - key(a));
    const bad = sort(all.filter(r => !r.fit)), ok = all.filter(r => r.fit), guess = sort(ok.filter(r => !r.tree && r.it.sure < 2 && r.typed === null)), all1 = sort(ok.filter(r => !r.tree && !guess.includes(r))), now = all1.filter(r => r.fit > 1), care = all1.filter(r => r.fit < 2), trees = sort(ok.filter(r => r.tree)), top = [...now, ...care].find(r => r.low > 0), f = S().farm;
    const btn = (k, v, t, on) => `<button type="button" id="p-${k}-${v}" data-act="price" data-k="${k}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
    const sec = (t, d, L) => L.length ? `<section><h2>${t}</h2><p class="mute" style="max-width:68ch;margin:4px 0 6px">${d}</p>${L.map(row).join('')}</section>` : '';
    return `<div class="top"><div class="in"><h1>Prices and profit</h1><p>Where farm prices may go, and what each crop or animal may leave you after costs.</p></div></div><main class="in">
     <section><fieldset class="q"><legend>Show</legend><div class="opts">${btn('pside', 'all', 'Crops and animals', side === 'all')}${btn('pside', 'crops', 'Crops', side === 'crops')}${btn('pside', 'animals', 'Animals', side === 'animals')}</div></fieldset>
      <fieldset class="q"><legend>Put first</legend><div class="opts">${Object.entries(SORTS).map(([k, [t]]) => btn('psort', k, t, by === k)).join('')}</div></fieldset></section>
     ${top ? `<section class="rec" style="margin-top:26px"><h2>${top.x.n} ${by === 'cost' ? 'needs the least money and can still earn' : by === 'back' ? 'gives the most back for each peso' : 'may earn you the most each month'}</h2><p style="margin-top:6px;max-width:68ch">About ${R$(top.net / top.months)} a month from ${top.size}. If the price and harvest are poor, about ${R$(top.low / top.months)}. You need about ${R$(top.cost)} to spend.${top.own ? ` Your family’s own work, worth about ${R$(top.own)}, is not taken out.` : ''}${top.rough || top.it.sure < 3 ? ' The price or costs behind this are less sure, so check with two buyers first.' : ''}</p></section>` : ''}
     <section class="season dry"><h2>${PRICENOTE[0]}</h2><p style="margin-top:6px;max-width:68ch">${PRICENOTE[1]}</p></section>
     ${sec(side === 'animals' ? 'Animals' : side === 'crops' ? 'Crops' : 'Crops and animals', `For your farm in ${esc(f.prov)}${f.sample ? ' (sample farm)' : ''}. ${by === 'cost' ? 'The ones that need the least money come first.' : 'The order uses a careful case, with a low price and a smaller harvest.'} Tap one to see its price chart.`, now)}
     ${sec('Risky on your farm', 'The money looks possible, but your land or answers do not fit these well. Start small and read the guide first.', care)}
     ${sec('Trees for the long term', 'These earn nothing until they bear. The numbers are for one bearing year, without the cost of planting.', trees)}
     ${sec('Only a rough price was found', 'We could not find a good farm price for these, so do not choose from this list alone. Type a real price from a buyer and they move to the main list.', guess)}
     ${bad.length ? `<section><details id="pbad"><summary>Not advised for your land (${bad.length})</summary><p class="mute">A good price does not help if the crop or animal fails on your farm.</p>${bad.map(row).join('')}</details></section>` : ''}
     <section><h2>How we get these numbers</h2><ul class="src"><li>Prices are what farmers were paid, not market prices. The newest national prices are for ${PRICEDAY}.</li><li>The projection uses the latest price, the average of the past year and the usual ups and downs of the seasons. When tested on past prices, half of the projections were within about 11%, but some missed by 40% or more.</li><li>Crops use your land size, home tests and costs from the Costing tab. Animals use the number you plan to keep.</li><li>Your family’s own work is not counted as a cost.</li></ul>
      <p class="mute small" style="margin-top:10px;max-width:68ch">A projection is not a promise. If many farmers plant the same crop, its price can fall. Agree on a price with a buyer before you spend, and ask your ${COUNTRY.office}.</p></section></main>`;
  }
  function chart(x, r) {
    const it = r.it; if (!it.q) return '';
    const s = series(it.q), Q0 = s.q0, m = it.x || 1, n = s.L.length, past = s.L.map((v, i) => ({q: Q0 + i, v: v * m})), F = 6, fut = Array.from({length: F}, (_, i) => { const q = s.last + 1 + i, d = new Date(q / 4 | 0, q % 4 * 3, 1), t = project(it, d); return {q, v: t.p, lo: t.lo, hi: t.hi} });
    const W = 360, T = 14, B = 176, Lx = 40, Rx = 348, top = Math.max(...past.map(p => p.v), ...fut.map(p => p.hi)) * 1.06, st = (() => { const r0 = top / 4, e = 10 ** Math.floor(Math.log10(r0)); return [1, 2, 5, 10].map(k => k * e).find(k => k >= r0) })(), X = q => Lx + 6 + (q - Q0) / (n + F - 1) * (Rx - Lx - 12), Y = v => B - v / top * (B - T);
    const last = past.at(-1), ln = L => L.map((p, i) => `${i ? 'L' : 'M'}${X(p.q).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(''), band = `M${X(last.q)} ${Y(last.v)}` + fut.map(p => `L${X(p.q).toFixed(1)} ${Y(p.hi).toFixed(1)}`).join('') + [...fut].reverse().map(p => `L${X(p.q).toFixed(1)} ${Y(p.lo).toFixed(1)}`).join('') + 'Z';
    const dot = (p, t) => `<g class="pt"><rect x="${X(p.q) - 9}" y="${T}" width="18" height="${B - T}" fill="transparent"/><circle cx="${X(p.q)}" cy="${Y(p.v)}" r="${t ? 3.2 : 2.6}" fill="${t ? 'var(--bg)' : 'var(--go)'}" stroke="var(--go)" stroke-width="1.6"/><title>${qName(p.q)}: ${P$(p.v)}${t ? `, likely ${P$(p.lo)} to ${P$(p.hi)}` : ''}</title></g>`;
    const years = [...new Set([...past, ...fut].map(p => p.q / 4 | 0))];
    return `<svg class="pchart" viewBox="0 0 ${W} 200" role="img" aria-label="Price of ${x.n.toLowerCase()} from ${qName(Q0)} to ${qName(s.last + F)}. All values are in the table below."><g stroke="var(--line)" stroke-width="1">${Array.from({length: Math.floor(top / st) + 1}, (_, i) => `<path d="M${Lx} ${Y(i * st)}H${Rx}"/>`).join('')}</g><g font-size="11" fill="var(--mute)">${Array.from({length: Math.floor(top / st) + 1}, (_, i) => `<text x="${Lx - 5}" y="${Y(i * st) + 4}" text-anchor="end">${fmt(i * st)}</text>`).join('')}${years.map(y => { const a = Math.max(Q0, y * 4), b = Math.min(s.last + F, y * 4 + 3); return b - a < 1 ? '' : `<text x="${(X(a) + X(b)) / 2}" y="194" text-anchor="middle">${y}</text>` }).join('')}</g>
     <path d="${band}" fill="var(--go)" opacity=".16"/><path d="${ln(past)}" fill="none" stroke="var(--go)" stroke-width="2.2" stroke-linejoin="round"/><path d="${ln([last, ...fut])}" fill="none" stroke="var(--go)" stroke-width="2.2" stroke-dasharray="5 4"/>${past.map(p => dot(p, 0)).join('')}${fut.map(p => dot(p, 1)).join('')}</svg>
     <p class="mute small">Pesos for each ${r.unit}. Solid line: prices paid to farmers. Dashed line: our projection. Shaded: the likely range.</p>
     <details id="ptab"><summary>See the prices in a table</summary><div class="tw" tabindex="0" role="region" aria-label="Prices"><table class="sm"><thead><tr><th scope="col">Months</th><th scope="col">Price</th><th scope="col">Likely range</th></tr></thead><tbody>${[...past, ...fut].reverse().map(p => `<tr><th scope="row">${qName(p.q)}</th><td>${P$(p.v)}</td><td>${p.lo ? `${P$(p.lo)} to ${P$(p.hi)}, projected` : 'Paid to farmers'}</td></tr>`).join('')}</tbody></table></div></details>`.replace('Pesos', COUNTRY.moneyName || 'Pesos');
  }
  function detail(x) {
    const r = profit(x), it = r.it, crop = !!x.v, [c, v, t] = verdict(r), ch = r.p / r.pr.now - 1, move = r.typed !== null ? '' : !it.q ? '' : Math.abs(ch) < .04 ? 'about the same as the latest price' : `${Math.round(Math.abs(ch) * 100)}% ${ch > 0 ? 'higher' : 'lower'} than the latest price`;
    const fld = (id, l, at, val, ph, u) => `<div><label for="pp-${id}">${l}</label><div class="unit"><input id="pp-${id}" ${at} type="number" inputmode="decimal" min="0" step="any" value="${esc(val ?? '')}" placeholder="${ph}"><span>${u}</span></div></div>`, k = S().cost[x.id] || {};
    return `<div class="top"><div class="in"><a class="back" href="#prices">Back to prices</a><div class="dhead"><div class="pic">${icon(x.ic)}</div><div><h1>${x.n} price</h1><p>${r.typed === null ? `About <b>${P$(r.p)}</b> for each ${r.unit}, ${r.tree && x.yrs ? 'when it bears' : `in ${when(r.end)}`}` : `You typed <b>${P$(r.typed)}</b> for each ${r.unit}`}</p></div></div></div></div><main class="in">
     <section><h2>${it.q ? 'Price so far and projection' : 'Price'}</h2><p style="margin:6px 0 4px;max-width:68ch">${r.tree && x.yrs ? `This crop bears after ${x.yrs.replace(/ to first.*/, '')}, too far away for a close projection. ` : ''}${it.q ? `The latest price was ${P$(r.pr.now)} in ${PRICEDAY}. ${r.typed === null ? `When you sell it is likely between <b>${span(r)}</b>${move ? `, and the middle is ${move}` : ''}.` : ''}` : `We found one farm price: <b>${P$(it.one)}</b> (${it.day}). ${it.was ? `It was ${P$(it.was)} a year before. ` : it.gap || 'We found no price history, so there is no chart. '}Your price is likely between <b>${span(r)}</b>.`}</p>
      ${chart(x, r)}<p class="small" style="margin-top:8px"><b>${sureT[it.sure]}.</b> ${it.note || ''}</p></section>
     <section class="rec"><p class="vd">${MARK(v)}<b>${t}</b></p><h2 style="margin-top:4px">${r.net >= 0 ? `About ${R$(r.net)} may be left` : `A loss of about ${R$(-r.net)} is likely`}</h2><p>${r.tree ? `In one bearing year from ${r.size}` : crop ? `After one harvest from ${r.size}, about ${Math.round(r.months * 10) / 10} months` : it.kind === 'sale' ? `After selling ${r.size}, about ${Math.round(r.months * 10) / 10} months` : `In one year from ${r.size}`}. If things go badly: ${R$(r.low)}. If they go well: ${R$(r.high)}.</p></section>
     <section><h2>How this adds up</h2><dl class="sum">${[...r.lines, ['Sales at the likely price', M$(r.sales)], ['Left after costs', M$(r.net)], ['Lowest price that pays your costs', P$(Math.max(0, r.be))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <p class="mute small" style="margin-top:10px;max-width:68ch">${crop ? `Your family’s own work is not counted. It is worth about ${R$(r.own)}. ${COSTS[x.id].yr ? '' : 'No official cost was found for this crop, so the costs are rough estimates. '}` : `Your own work, land and housing are not counted. Costs are estimates${it.s.some(z => ['babo', 'jmfree', 'fhgoat', 'manok'].includes(z)) ? ', partly from the pages below' : ''}. `}</p></section>
     <section><h2>Use your own numbers</h2><p class="mute">Ask two buyers and type what they offer.</p><div class="two" style="margin-top:12px">${fld('price', `Price for each ${r.unit}`, `data-price="${crop ? x.id : 'a-' + x.id}"`, crop ? S().price[x.id] : S().price['a-' + x.id], P$(r.pr.p).slice(COUNTRY.money.length), COUNTRY.money)}${crop ? '' : `${fld('n', 'How many will you keep?', `data-heads="${x.id}"`, S().heads[x.id], r.n, 'head')}${it.kind === 'sale' ? fld('buy', 'Price of one young animal', `data-cost="${x.id}" data-k="buy"`, k.buy, it.buy, COUNTRY.money) : ''}${fld('feed', 'Price of feed for one kilo', `data-cost="${x.id}" data-k="feed"`, k.feed, it.feed, COUNTRY.money)}`}</div></section>
     <section class="cta">${crop ? `<button type="button" class="btn" data-act="cost" data-id="${x.id}">Change my costs in Costing</button>` : ''}<a class="btn${crop ? ' alt' : ''}" href="#${crop ? 'crop' : 'animal'}-${x.id}">See the ${x.n.toLowerCase()} guide</a></section>
     <section><h2>Where this comes from</h2><ul class="src">${[...new Set([...it.s, ...(crop && COSTS[x.id].s ? [COSTS[x.id].s] : [])])].map(s => `<li><a href="${SOURCES[s][1]}" target="_blank" rel="noopener">${SOURCES[s][0]}</a></li>`).join('')}</ul><p class="mute small" style="max-width:68ch">The projection is our own estimate from these prices, not a government forecast. Sudden storms, disease, imports and a big harvest can change prices fast.</p></section></main>`;
  }
  return {view, project, profit, series, fitQ, cropPrice: (c, date) => project(CROPPRICE[c.id], date)};
}
