window.xcState = window.xcState || {cat: 'Men Senior'};
const MATCHES = ['Hylands Park', 'One Tree Hill', 'Gloucester Park', 'Hilly Fields', 'Hadleigh'];
const KEYS = ['m1', 'm2', 'm3', 'm4', 'm5'];
const ordinal = (n) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const raceId = () => { const s = document.querySelector('#race-select'); return (s && s.value) || 'men_gp'; };
const clubPick = () => { const s = document.querySelector('#club-select'); return (s && s.value) || ''; };
// Club colours: [colour (outline/edge), fill (inside)]. Clubs not listed fall back to standard series colours.
const CLUB_KIT = {
  'Southend On Sea AC': ['#000000', '#FF0000'],
  'Orion Harriers': ['#FF0000', '#FFFFFF'],
  'Colchester Harriers AC': ['#00FF00', '#000000'],
  'Brentwood Beagles Athletics Club': ['#0000FF', '#FF0000'],
  'Braintree & District AC': ['#FF0000', '#FFFF00'],
  'Havering AC': ['#0000FF', '#FFFF00'],
  'Sutton & District AC': ['#000080', '#FFA500'],
  'Basildon AC': ['#FFFF00', '#00008B'],
  'Benfleet RC': ['#FFFFFF', '#FF0000'],
  'Chelmsford AC': ['#90EE90', '#FFFF00'],
  'Witham RC': ['#FFFF00', '#000000'],
  'Tonbridge AC': ['#FFFFFF', '#000080'],
  'Leigh-on-Sea Striders': ['#4169E1', '#FFFFFF'],
  'Ilford AC': ['#FFFFFF', '#ADD8E6'],
  'Thurrock Harriers': ['#FFFFFF', '#FF0000'],
  'Springfield Striders': ['#FFFFFF', '#FFFF00'],
  'Pitsea RC': ['#000000', '#ADD8E6'],
  'Colchester & Tendring AC': ['#000000', '#FFFFFF'],
  'Brentwood RC': ['#00FF00', '#FFFFFF'],
  'East Essex Tri Club': ['#4169E1', '#FFFF00'],
  'South Woodham Runners': ['#483D8B', '#FFFF00'],
  'Billericay Striders': ['#FFFF00', '#4169E1'],
  'Loughton AC': ['#7D26CD', '#FFFFFF'],
  'Grange Farm & Dunmow Runners': ['#1874CD', '#FFFFFF'],
  'Dengie 100 Runners': ['#00FF00', '#FFFFFF'],
  'Castle Point Joggers': ['#FFFFFF', '#0000FF'],
  'Mid Essex Casuals': ['#F5F5F5', '#BEBEBE'],
  'Tiptree RR': ['#FF0000', '#000000'],
  'Phoenix Striders': ['#000080', '#FFFFFF'],
  'Halstead RRC': ['#FFFF00', '#000000'],
  'Harlow Running and Tri Club': ['#4682B4', '#FF0000'],
  'Daws Heath Harriers': ['#7FFF00', '#FFFFFF'],
  'Dagenham 88 Runners': ['#FFFFFF', '#FF0000'],
  'Hockley Trail Runners': ['#00FF00', '#000000']
};
const kit = (club, i) => { const k = CLUB_KIT[club]; if (k) return {line: k[0], fill: k[1]}; const c = dash.colors[(i || 0) % dash.colors.length]; return {line: c, fill: c}; };
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const clubColour = (club, i) => { const k = CLUB_KIT[club]; if (!k) return kit(club, i).line; return lum(k[0]) <= lum(k[1]) ? k[0] : k[1]; };

document.querySelectorAll('.xc-seg button').forEach((b) => b.addEventListener('click', () => {
  window.xcState.cat = b.getAttribute('data-cat');
  document.querySelectorAll('.xc-seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  dash.draw('race'); dash.draw('heat');
}));
document.querySelectorAll('#race-select').forEach((s) => s.addEventListener('change', () => { dash.draw('club-select'); dash.draw('age'); }));

const status = (el, d, text) => {
  el.classList.toggle('dash-skeleton', d.status === 'loading');
  el.textContent = d.status === 'error' ? "Couldn't load" : (text || '—');
};
const CATS = {ms: 'Men Senior', mv: 'Men V40', ws: 'Women Senior', wv: 'Women V40'};
Object.keys(CATS).forEach((k) => {
  dash.draw('lead-' + k, (el) => {
    const d = dash.data('leaders');
    if (d.status !== 'ok' || !d.data) return status(el, d);
    el.classList.remove('dash-skeleton');
    const r = d.data.find((x) => x.category === CATS[k]);
    el.textContent = r ? r.leader + (r.leader.indexOf(',') >= 0 ? ' (tied)' : '') : '—';
  });
  dash.draw('pts-' + k, (el) => {
    const d = dash.data('leaders');
    if (d.status !== 'ok' || !d.data) return status(el, d);
    el.classList.remove('dash-skeleton');
    const r = d.data.find((x) => x.category === CATS[k]);
    el.textContent = r ? String(r.total) : '—';
  });
});
dash.draw('played', (el) => {
  const d = dash.data('leaders');
  if (d.status !== 'ok' || !d.data) return status(el, d);
  el.classList.remove('dash-skeleton');
  const r = d.data.find((x) => x.category === 'Men Senior');
  el.textContent = r ? String(r.played) : '—';
});

const message = (el, text) => { const m = document.createElement('div'); m.className = 'xc-msg'; m.textContent = text; el.append(m); };

dash.draw('race', (el) => {
  const d = dash.data('league');
  el.replaceChildren();
  el.classList.toggle('dash-skeleton', d.status === 'loading');
  if (d.status === 'error') return message(el, "The league table couldn't be loaded.");
  if (d.status !== 'ok') return;
  const cat = window.xcState.cat;
  const rows = d.data.filter((r) => r.category === cat && r.total !== null).sort((a, b) => a.total - b.total || a.pos - b.pos);
  const played = KEYS.filter((k) => rows.some((r) => r[k] !== null)).length;
  if (!rows.length || !played) return message(el, 'No team results yet for this league.');
  const series = rows.map((r, i) => { let c = 0; const pts = []; for (let j = 0; j < played; j++) { c += (r[KEYS[j]] || 0); pts.push({j, v: c, p: r[KEYS[j]]}); } return {club: r.club, pos: r.pos, total: r.total, pts, top: i < 5, i}; });
  const W = el.clientWidth || 600;
  const narrow = W < 520;
  const H = Math.max(300, Math.min(440, Math.round(W * 0.55)));
  const m = {t: 14, r: narrow ? 14 : (played === 5 ? 190 : 14), b: 30, l: 40};
  const x = d3.scalePoint().domain(MATCHES).range([m.l, W - m.r]).padding(0.35);
  const maxV = d3.max(series, (s) => s.pts[s.pts.length - 1].v);
  const y = d3.scaleLinear().domain([0, maxV]).nice().range([m.t, H - m.b]);
  const col = (s) => s.top ? clubColour(s.club, s.i) : 'var(--cds-chart-muted)';
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', `Running league points after each match, ${cat}`);
  svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r))).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-grid)'));
  svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickSize(0).tickFormat((t) => narrow ? t.split(' ')[0] : t)).call((g) => g.select('.domain').remove()).selectAll('text').attr('dy', '1.2em');
  const line = d3.line().x((p) => x(MATCHES[p.j])).y((p) => y(p.v));
  const ordered = [...series].sort((a, b) => a.top - b.top || b.i - a.i);
  const g = svg.append('g');
  const topS = ordered.filter((s) => s.top);
  g.selectAll('path.xc-muted').data(ordered.filter((s) => !s.top)).join('path').attr('class', 'xc-muted').attr('d', (s) => line(s.pts)).style('fill', 'none').style('stroke', 'var(--cds-chart-muted)').style('stroke-width', 1.2);
  g.selectAll('path.xc-case').data(topS).join('path').attr('class', 'xc-case').attr('d', (s) => line(s.pts)).style('fill', 'none').style('stroke', (s) => kit(s.club, s.i).line).style('stroke-width', 6);
  g.selectAll('path.xc-core').data(topS).join('path').attr('class', 'xc-core').attr('d', (s) => line(s.pts)).style('fill', 'none').style('stroke', (s) => kit(s.club, s.i).fill).style('stroke-width', 2.5);
  const tip = document.createElement('div'); tip.className = 'xc-tip'; tip.hidden = true; el.append(tip);
  const dots = ordered.flatMap((s) => s.pts.map((p) => ({...p, s})));
  g.selectAll('circle').data(dots).join('circle').attr('cx', (p) => x(MATCHES[p.j])).attr('cy', (p) => y(p.v)).attr('r', (p) => p.s.top ? 5 : 3).style('fill', (p) => p.s.top ? kit(p.s.club, p.s.i).fill : 'var(--cds-chart-muted)').style('stroke', (p) => p.s.top ? kit(p.s.club, p.s.i).line : 'none').style('stroke-width', 2).style('cursor', 'pointer')
    .on('pointerenter', (ev, p) => {
      const b = document.createElement('b'); b.textContent = `${p.s.club}`;
      const l1 = document.createElement('span'); l1.textContent = `${MATCHES[p.j]}: ${p.p === null ? 'no team' : ordinal(p.p) + ' place'}`;
      const l2 = document.createElement('span'); l2.textContent = `Running total: ${p.v} pts`;
      tip.replaceChildren(b, l1, l2); tip.hidden = false;
      const [mx, my] = d3.pointer(ev, el);
      tip.style.left = Math.max(0, Math.min(mx + 12, W - tip.offsetWidth - 4)) + 'px';
      tip.style.top = Math.max(0, my - tip.offsetHeight - 8) + 'px';
    })
    .on('pointerleave', () => { tip.hidden = true; });
  const top = series.filter((s) => s.top);
  if (!narrow) {
    const lab = top.map((s) => ({s, y: y(s.pts[s.pts.length - 1].v)})).sort((a, b) => a.y - b.y);
    for (let k = 1; k < lab.length; k++) if (lab[k].y - lab[k - 1].y < 15) lab[k].y = lab[k - 1].y + 15;
    svg.append('g').selectAll('text').data(lab).join('text').attr('x', x(MATCHES[played - 1]) + 10).attr('y', (l) => l.y).attr('dy', '0.35em').style('fill', (l) => col(l.s)).style('font-weight', 600).text((l) => `${l.s.club} (${l.s.total})`);
  } else {
    const lg = document.createElement('div'); lg.className = 'xc-legend';
    top.forEach((s) => { const it = document.createElement('span'); const sw = document.createElement('i'); const kk = kit(s.club, s.i); sw.style.background = kk.fill; sw.style.border = '2px solid ' + kk.line; it.append(sw, document.createTextNode(`${s.club} (${s.total})`)); lg.append(it); });
    el.append(lg);
  }
});

dash.draw('heat', (tb) => {
  const d = dash.data('league');
  tb.replaceChildren();
  if (d.status !== 'ok') {
    if (d.status === 'error') { const td = tb.insertRow().insertCell(); td.colSpan = 7; td.className = 'xc-msg'; td.textContent = "The league table couldn't be loaded."; }
    return;
  }
  const cat = window.xcState.cat;
  const rows = d.data.filter((r) => r.category === cat).sort((a, b) => (a.total ?? 1e9) - (b.total ?? 1e9) || a.pos - b.pos);
  const all = rows.flatMap((r) => KEYS.map((k) => r[k])).filter((v) => v !== null);
  const maxP = Math.max(2, ...all);
  rows.forEach((r) => {
    const tr = tb.insertRow();
    const c = tr.insertCell(); c.className = 'xc-club'; c.textContent = r.club;
    const t = tr.insertCell(); t.className = 'xc-total'; t.textContent = r.total === null ? '' : String(r.total);
    KEYS.forEach((k) => {
      const td = tr.insertCell();
      const v = r[k];
      if (v === null) { td.textContent = ''; return; }
      td.textContent = String(v);
      const s = Math.max(0, Math.min(1, 1 - (v - 1) / (maxP - 1)));
      const pct = Math.round(10 + 80 * s);
      td.style.background = `color-mix(in srgb, ${dash.colors[0]} ${pct}%, transparent)`;
      td.style.color = pct > 55 ? '#ffffff' : 'var(--color-fg)';
    });
  });
});

dash.draw('club-select', (sel) => {
  const d = dash.data(raceId());
  const prev = sel.value;
  const clubs = d.status === 'ok' ? [...new Set(d.data.map((r) => r.club))].sort() : [];
  sel.replaceChildren(new Option('Highlight a club…', ''), ...clubs.map((c) => new Option(c, c)));
  sel.value = clubs.indexOf(prev) >= 0 ? prev : '';
  sel.onchange = () => dash.draw('age');
});

dash.draw('age', (el) => {
  const id = raceId();
  const d = dash.data(id);
  el.replaceChildren();
  el.classList.toggle('dash-skeleton', d.status === 'loading');
  if (d.status === 'error') return message(el, "These results couldn't be loaded.");
  if (d.status !== 'ok') return;
  const club = clubPick();
  const data = d.data.filter((r) => Number.isFinite(r.yob) && Number.isFinite(r.pos));
  if (!data.length) return message(el, 'No finishers in this race yet.');
  const W = el.clientWidth || 600;
  const H = Math.max(320, Math.min(480, Math.round(W * 0.6)));
  const m = {t: 16, r: 14, b: 44, l: 48};
  const x = d3.scaleLinear().domain(d3.extent(data, (r) => r.yob)).nice().range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([1, d3.max(data, (r) => r.pos)]).nice().range([m.t, H - m.b]);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', 'Year of birth against finishing position for each finisher');
  const x0 = x.range()[0], xv = Math.max(x0, Math.min(x(1986.5), W - m.r));
  svg.append('rect').attr('x', x0).attr('y', m.t).attr('width', xv - x0).attr('height', H - m.b - m.t).style('fill', 'var(--cds-chart-muted)').style('opacity', 0.15);
  svg.append('text').attr('x', x0 + 6).attr('y', m.t + 12).text('V40');
  svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(W / 90))).tickFormat(d3.format('d'))).call((g) => g.select('.domain').style('stroke', 'var(--cds-chart-axis)')).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-axis)'));
  svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r))).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-grid)'));
  svg.append('text').attr('x', (m.l + W - m.r) / 2).attr('y', H - 6).attr('text-anchor', 'middle').text('Year of birth');
  svg.append('text').attr('transform', `translate(12,${(m.t + H - m.b) / 2}) rotate(-90)`).attr('text-anchor', 'middle').text('Finishing position (1st at top)');
  const sorted = [...data].sort((a, b) => (a.club === club) - (b.club === club));
  const tip = document.createElement('div'); tip.className = 'xc-tip'; tip.hidden = true; el.append(tip);
  svg.append('g').selectAll('circle').data(sorted).join('circle')
    .attr('cx', (r) => x(r.yob)).attr('cy', (r) => y(r.pos)).attr('r', (r) => club && r.club === club ? 5.5 : 3.5)
    .style('fill', (r) => club ? (r.club === club ? kit(club, 1).fill : 'var(--cds-chart-muted)') : dash.colors[0])
    .style('stroke', (r) => club && r.club === club ? kit(club, 1).line : 'none').style('stroke-width', 1.5)
    .style('opacity', (r) => club && r.club !== club ? 0.45 : 0.8).style('cursor', 'pointer')
    .on('pointerenter', (ev, r) => {
      const b = document.createElement('b'); b.textContent = r.name;
      const l1 = document.createElement('span'); l1.textContent = r.club;
      const l2 = document.createElement('span'); l2.textContent = `${ordinal(r.pos)} in ${r.time} · born ${r.yob}`;
      tip.replaceChildren(b, l1, l2); tip.hidden = false;
      const [mx, my] = d3.pointer(ev, el);
      tip.style.left = Math.max(0, Math.min(mx + 12, W - tip.offsetWidth - 4)) + 'px';
      tip.style.top = Math.max(0, my - tip.offsetHeight - 8) + 'px';
    })
    .on('pointerleave', () => { tip.hidden = true; });
});

window.xcState.ind = window.xcState.ind || 'ind_ms';
document.querySelectorAll('#individual-league .xc-pills button').forEach((b) => b.addEventListener('click', () => {
  window.xcState.ind = b.getAttribute('data-ind');
  document.querySelectorAll('#individual-league .xc-pills button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  dash.draw('indcum');
}));

dash.draw('indcum', (el) => {
  const d = dash.data(window.xcState.ind);
  el.replaceChildren();
  el.classList.toggle('dash-skeleton', d.status === 'loading');
  if (d.status === 'error') return message(el, "The individual standings couldn't be loaded.");
  if (d.status !== 'ok') return;
  const RK = ['r1', 'r2', 'r3', 'r4', 'r5'];
  const played = RK.filter((k) => d.data.some((r) => r[k] !== null && r[k] !== undefined)).length;
  const counting = d.data.filter((r) => r.status === 'Counting' && r.total !== null).sort((a, b) => a.total - b.total).slice(0, 10);
  if (!counting.length || !played) return message(el, 'No individual standings yet for this league.');
  const cutoff = counting[counting.length - 1].total;
  const prov = d.data.filter((r) => r.status === 'Provisional' && r.total !== null && r.total <= cutoff).sort((a, b) => a.total - b.total).slice(0, 8);
  const mk = (r, i, grey) => { let c = 0; const pts = []; for (let j = 0; j < played; j++) { const v = r[RK[j]]; c += (v || 0); pts.push({j, v: c, p: v}); } return {r, i, grey, pts}; };
  const series = [...prov.map((r, i) => mk(r, i, true)), ...counting.map((r, i) => mk(r, i, false))];
  const W = el.clientWidth || 600;
  const narrow = W < 560;
  const H = Math.max(320, Math.min(480, Math.round(W * 0.6)));
  const m = {t: 14, r: narrow ? 14 : (played >= 5 ? 200 : 14), b: 30, l: 44};
  const x = d3.scalePoint().domain(MATCHES).range([m.l, W - m.r]).padding(0.35);
  const y = d3.scaleLinear().domain([0, d3.max(series, (s) => s.pts[s.pts.length - 1].v)]).nice().range([m.t, H - m.b]);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', 'Running individual points total after each race');
  svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r))).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-grid)'));
  svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickSize(0).tickFormat((t) => W < 520 ? t.split(' ')[0] : t)).call((g) => g.select('.domain').remove()).selectAll('text').attr('dy', '1.2em');
  const segs = series.flatMap((s) => s.pts.slice(1).map((p, k) => ({s, a: s.pts[k], b: p, missed: p.p === null || p.p === undefined})));
  const seg = (sel) => sel.attr('x1', (q) => x(MATCHES[q.a.j])).attr('y1', (q) => y(q.a.v)).attr('x2', (q) => x(MATCHES[q.b.j])).attr('y2', (q) => y(q.b.v)).style('stroke-dasharray', (q) => q.missed ? '5 4' : null);
  const g = svg.append('g');
  g.selectAll('line.xc-grey').data(segs.filter((q) => q.s.grey)).join('line').attr('class', 'xc-grey').call(seg).style('stroke', 'var(--cds-chart-muted)').style('stroke-width', 1.6);
  const cs = segs.filter((q) => !q.s.grey);
  g.selectAll('line.xc-case').data(cs).join('line').attr('class', 'xc-case').call(seg).style('stroke', (q) => kit(q.s.r.club, q.s.i).line).style('stroke-width', 5.5);
  g.selectAll('line.xc-core').data(cs).join('line').attr('class', 'xc-core').call(seg).style('stroke', (q) => kit(q.s.r.club, q.s.i).fill).style('stroke-width', 2.2);
  const tip = document.createElement('div'); tip.className = 'xc-tip'; tip.hidden = true; el.append(tip);
  const dots = series.flatMap((s) => s.pts.filter((p) => p.p !== null && p.p !== undefined).map((p) => ({...p, s})));
  g.selectAll('circle').data(dots).join('circle').attr('cx', (p) => x(MATCHES[p.j])).attr('cy', (p) => y(p.v)).attr('r', (p) => p.s.grey ? 3.5 : 5)
    .style('fill', (p) => p.s.grey ? 'var(--cds-chart-muted)' : kit(p.s.r.club, p.s.i).fill).style('stroke', (p) => p.s.grey ? 'none' : kit(p.s.r.club, p.s.i).line).style('stroke-width', 2).style('cursor', 'pointer')
    .on('pointerenter', (ev, p) => {
      const b = document.createElement('b'); b.textContent = `${p.s.grey ? '' : p.s.r.pos + '. '}${p.s.r.name}`;
      const l1 = document.createElement('span'); l1.textContent = `${p.s.r.club}${p.s.grey ? ' · provisional' : ''}`;
      const l2 = document.createElement('span'); l2.textContent = `${MATCHES[p.j]}: ${ordinal(p.p)} (${p.p} pts)`;
      const l3 = document.createElement('span'); l3.textContent = `Running total: ${p.v} pts`;
      tip.replaceChildren(b, l1, l2, l3); tip.hidden = false;
      const [mx, my] = d3.pointer(ev, el);
      tip.style.left = Math.max(0, Math.min(mx + 12, W - tip.offsetWidth - 4)) + 'px';
      tip.style.top = Math.max(0, my - tip.offsetHeight - 8) + 'px';
    })
    .on('pointerleave', () => { tip.hidden = true; });
  const lead = series.filter((s) => !s.grey);
  if (!narrow) {
    const lab = lead.map((s) => ({s, y: y(s.pts[s.pts.length - 1].v)})).sort((a, b) => a.y - b.y);
    for (let k = 1; k < lab.length; k++) if (lab[k].y - lab[k - 1].y < 14) lab[k].y = lab[k - 1].y + 14;
    svg.append('g').selectAll('text').data(lab).join('text').attr('x', x(MATCHES[played - 1]) + 10).attr('y', (l) => l.y).attr('dy', '0.35em').style('fill', (l) => clubColour(l.s.r.club, l.s.i)).style('font-weight', 600).text((l) => `${l.s.r.pos}. ${l.s.r.name} (${l.s.r.total})`);
  } else {
    const lg = document.createElement('div'); lg.className = 'xc-legend';
    lead.forEach((s) => { const it = document.createElement('span'); const sw = document.createElement('i'); const kk = kit(s.r.club, s.i); sw.style.background = kk.fill; sw.style.border = '2px solid ' + kk.line; it.append(sw, document.createTextNode(`${s.r.pos}. ${s.r.name} (${s.r.total})`)); lg.append(it); });
    el.append(lg);
  }
});

const PROG = {Men: ['men_hp', 'men_oth', 'men_gp'], Women: ['women_hp', 'women_oth', 'women_gp']};
const progSex = () => { const s = document.querySelector('#prog-sex'); return (s && s.value) || 'Men'; };
const progClub = () => { const s = document.querySelector('#prog-club'); return (s && s.value) || ''; };
const progRunners = () => {
  const ds = PROG[progSex()].map((id) => dash.data(id));
  if (ds.some((d) => d.status === 'error')) return {st: 'error', runners: []};
  if (ds.some((d) => d.status !== 'ok')) return {st: 'loading', runners: []};
  const map = new Map();
  ds.forEach((d, j) => d.data.forEach((r) => {
    const k = r.name + '|' + r.yob;
    if (!map.has(k)) map.set(k, {name: r.name, yob: r.yob, clubs: new Set(), res: []});
    const o = map.get(k); o.clubs.add(r.club); o.club = r.club;
    o.res.push({j, pos: r.pos, time: r.time, club: r.club});
  }));
  return {st: 'ok', runners: [...map.values()]};
};
const progSearch = () => { const s = document.querySelector('#prog-search'); return ((s && s.value) || '').trim().toLowerCase(); };
document.querySelectorAll('#prog-search').forEach((s) => s.addEventListener('input', () => dash.draw('progress')));
const avgPos = (r) => r.res.reduce((s, x) => s + x.pos, 0) / r.res.length;
document.querySelectorAll('#prog-sex').forEach((s) => s.addEventListener('change', () => { dash.draw('prog-club'); dash.draw('progress'); }));

dash.draw('prog-club', (sel) => {
  const {st, runners} = progRunners();
  const prev = sel.value;
  const clubs = st === 'ok' ? [...new Set(runners.flatMap((r) => [...r.clubs]))].sort() : [];
  sel.replaceChildren(new Option('Top 12 runners', ''), ...clubs.map((c) => new Option(c, c)));
  sel.value = clubs.indexOf(prev) >= 0 ? prev : '';
  sel.onchange = () => dash.draw('progress');
});

dash.draw('progress', (el) => {
  const {st, runners} = progRunners();
  el.replaceChildren();
  el.classList.toggle('dash-skeleton', st === 'loading');
  if (st === 'error') return message(el, "These results couldn't be loaded.");
  if (st !== 'ok') return;
  const club = progClub();
  const q = progSearch();
  let shown;
  if (q) shown = runners.filter((r) => (!club || r.clubs.has(club)) && r.name.toLowerCase().indexOf(q) >= 0).sort((a, b) => avgPos(a) - avgPos(b));
  else if (club) shown = runners.filter((r) => r.clubs.has(club)).sort((a, b) => avgPos(a) - avgPos(b));
  else shown = runners.filter((r) => r.res.length >= 2).sort((a, b) => avgPos(a) - avgPos(b)).slice(0, 12);
  const more = q && shown.length > 12 ? shown.length - 12 : 0;
  if (q) shown = shown.slice(0, 12);
  if (!shown.length) return message(el, q ? 'No runner matches that name' + (club ? ' in this club.' : '.') : 'No runners to show.');
  shown.forEach((r, i) => { r.i = i; r.res.sort((a, b) => a.j - b.j); });
  const W = el.clientWidth || 600;
  const H = Math.max(320, Math.min(500, Math.round(W * 0.6)));
  const m = {t: 14, r: 14, b: 30, l: 44};
  const lastJ = d3.max(shown, (r) => r.res[r.res.length - 1].j);
  const x = d3.scalePoint().domain(MATCHES).range([m.l, W - m.r]).padding(0.35);
  const y = d3.scaleLinear().domain([1, d3.max(shown, (r) => d3.max(r.res, (p) => p.pos))]).nice().range([m.t, H - m.b]);
  const col = (r) => club ? dash.colors[r.i % dash.colors.length] : clubColour(r.club, r.i);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', 'Finishing position of each runner at each match');
  svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r))).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-grid)'));
  svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickSize(0).tickFormat((t) => W < 520 ? t.split(' ')[0] : t)).call((g) => g.select('.domain').remove()).selectAll('text').attr('dy', '1.2em');
  const segs = shown.flatMap((r) => r.res.slice(1).map((p, k) => ({r, a: r.res[k], b: p, gap: p.j - r.res[k].j > 1})));
  const g = svg.append('g');
  const pk = (r) => club ? {line: col(r), fill: col(r)} : kit(r.club, r.i);
  const seg = (sel) => sel.attr('x1', (s) => x(MATCHES[s.a.j])).attr('y1', (s) => y(s.a.pos)).attr('x2', (s) => x(MATCHES[s.b.j])).attr('y2', (s) => y(s.b.pos)).style('stroke-dasharray', (s) => s.gap ? '5 4' : null);
  if (!club) g.selectAll('line.xc-case').data(segs).join('line').attr('class', 'xc-case').call(seg).style('stroke', (s) => pk(s.r).line).style('stroke-width', 5.5);
  g.selectAll('line.xc-core').data(segs).join('line').attr('class', 'xc-core').call(seg).style('stroke', (s) => pk(s.r).fill).style('stroke-width', 2.2);
  const tip = document.createElement('div'); tip.className = 'xc-tip'; tip.hidden = true; el.append(tip);
  const dots = shown.flatMap((r) => r.res.map((p) => ({...p, r})));
  g.selectAll('circle').data(dots).join('circle').attr('cx', (p) => x(MATCHES[p.j])).attr('cy', (p) => y(p.pos)).attr('r', 5).style('fill', (p) => pk(p.r).fill).style('stroke', (p) => pk(p.r).line).style('stroke-width', 2).style('cursor', 'pointer')
    .on('pointerenter', (ev, p) => {
      const b = document.createElement('b'); b.textContent = p.r.name;
      const l1 = document.createElement('span'); l1.textContent = `${p.club} · born ${p.r.yob}`;
      const l2 = document.createElement('span'); l2.textContent = `${MATCHES[p.j]}: ${ordinal(p.pos)} in ${p.time}`;
      const l3 = document.createElement('span'); l3.textContent = `Ran ${p.r.res.length} of ${lastJ + 1} matches`;
      tip.replaceChildren(b, l1, l2, l3); tip.hidden = false;
      const [mx, my] = d3.pointer(ev, el);
      tip.style.left = Math.max(0, Math.min(mx + 12, W - tip.offsetWidth - 4)) + 'px';
      tip.style.top = Math.max(0, my - tip.offsetHeight - 8) + 'px';
    })
    .on('pointerleave', () => { tip.hidden = true; });
  const lg = document.createElement('div'); lg.className = 'xc-legend';
  shown.forEach((r) => { const it = document.createElement('span'); const sw = document.createElement('i'); const kk = pk(r); sw.style.background = kk.fill; sw.style.border = '2px solid ' + kk.line; it.append(sw, document.createTextNode(`${r.name}${club ? '' : ' (' + r.club + ')'}${r.res.length <= lastJ ? ' *' : ''}`)); lg.append(it); });
  el.append(lg);
  if (shown.some((r) => r.res.length <= lastJ)) message(el, '* missed at least one match');
  if (more) message(el, `${more} more runner${more === 1 ? '' : 's'} match: type more of the name to narrow it down.`);
});

window.xcState.resSex = window.xcState.resSex || 'Men';
if (window.xcState.resRace === undefined) window.xcState.resRace = 2;
window.xcState.resAll = false;
const resId = () => PROG[window.xcState.resSex][window.xcState.resRace];
const resVal = (sel) => { const s = document.querySelector(sel); return (s && s.value) || ''; };
const resRedraw = () => { window.xcState.resAll = false; dash.draw('res-table'); };
document.querySelectorAll('#res-sex button').forEach((b) => b.addEventListener('click', () => {
  window.xcState.resSex = b.getAttribute('data-res-sex');
  document.querySelectorAll('#res-sex button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  dash.draw('res-club'); resRedraw();
}));
document.querySelectorAll('#res-race button').forEach((b) => b.addEventListener('click', () => {
  window.xcState.resRace = Number(b.getAttribute('data-res-race'));
  document.querySelectorAll('#res-race button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  dash.draw('res-club'); resRedraw();
}));
document.querySelectorAll('#res-cat').forEach((s) => s.addEventListener('change', resRedraw));
document.querySelectorAll('#res-search').forEach((s) => s.addEventListener('input', resRedraw));

dash.draw('res-club', (sel) => {
  const d = dash.data(resId());
  const prev = sel.value;
  const clubs = d.status === 'ok' ? [...new Set(d.data.map((r) => r.club))].sort() : [];
  sel.replaceChildren(new Option('All clubs', ''), ...clubs.map((c) => new Option(c, c)));
  sel.value = clubs.indexOf(prev) >= 0 ? prev : '';
  sel.onchange = resRedraw;
});

dash.draw('res-table', (el) => {
  const id = resId();
  const d = dash.data(id);
  el.replaceChildren();
  el.classList.toggle('dash-skeleton', d.status === 'loading');
  if (d.status === 'error') return message(el, "These results couldn't be loaded.");
  if (d.status !== 'ok') return;
  const club = resVal('#res-club'), cat = resVal('#res-cat'), q = resVal('#res-search').trim().toLowerCase();
  const rows = d.data.filter((r) => Number.isFinite(r.pos)
      && (!club || r.club === club)
      && (!cat || (cat === 'V40' ? (Number.isFinite(r.yob) && r.yob <= 1986) : r.ag === cat))
      && (!q || r.name.toLowerCase().indexOf(q) >= 0))
    .sort((a, b) => a.pos - b.pos);
  if (!rows.length) return message(el, 'No runners match these filters.');
  const shown = window.xcState.resAll ? rows : rows.slice(0, 10);
  const t = document.createElement('table');
  t.className = 'xc-res';
  const hr = t.createTHead().insertRow();
  [['Pos', true], ['Name'], ['Club'], ['Category'], ['YOB', true], ['Time', true]].forEach(([label, num]) => {
    const th = document.createElement('th'); th.textContent = label; if (num) th.className = 'xc-num'; hr.append(th);
  });
  const tb = t.createTBody();
  shown.forEach((r) => {
    const tr = tb.insertRow();
    const c0 = tr.insertCell(); c0.className = 'xc-num'; c0.textContent = String(r.pos);
    const c1 = tr.insertCell(); c1.textContent = r.name;
    const c2 = tr.insertCell(); const sw = document.createElement('i'); const kk = kit(r.club, 0); sw.style.background = kk.fill; sw.style.border = '2px solid ' + kk.line; c2.append(sw, document.createTextNode(r.club));
    const c3 = tr.insertCell(); c3.textContent = (Number.isFinite(r.yob) && r.yob <= 1986) ? (r.ag + ' · V40') : r.ag;
    const c4 = tr.insertCell(); c4.className = 'xc-num'; c4.textContent = Number.isFinite(r.yob) ? String(r.yob) : '';
    const c5 = tr.insertCell(); c5.className = 'xc-num'; c5.textContent = r.time;
  });
  el.append(t);
  if (rows.length > 10) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'xc-more';
    b.textContent = window.xcState.resAll ? 'Show top 10' : `Show all ${rows.length}`;
    b.onclick = () => { window.xcState.resAll = !window.xcState.resAll; dash.draw('res-table'); };
    el.append(b);
  }
});
