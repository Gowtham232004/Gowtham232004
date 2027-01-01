'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = v => Math.max(0, Math.min(1, v));
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 860px)');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- demos: these run even without WebGL ---------- */

  // SkillProof: same arithmetic as SubmitAnswersService.computeIntegrityPenaltyBreakdown
  const sp = $('#demo-skillproof');
  const skillproof = () => {
    const v = n => +$(`[name=${n}]`, sp).value;
    const paste = Math.min(6, v('paste') * 2), secs = v('secs'), tabs = v('tabs'), copies = v('copies');
    const speed = secs < 30 ? 4 : secs < 45 ? 2 : 0, tab = tabs > 3 ? 2 : tabs > 0 ? 1 : 0, copy = copies >= 3 ? 3 : copies > 0 ? 1 : 0;
    const total = Math.min(10, paste + speed + tab + copy);
    $$('output[data-for]', sp).forEach(o => o.textContent = v(o.dataset.for));
    $('.verdict', sp).innerHTML = total
      ? `<b>${total} of 10 points</b> come off the score.`
      : `<b>No penalty.</b> This is the gap: an answer from an in-browser AI, given at a human pace, looks exactly like this.`;
  };
  sp.addEventListener('input', skillproof); skillproof();

  // GitHub Auditor: same thresholds as git_analyzer.detect_red_flags
  const au = $('#demo-auditor');
  const auditor = () => {
    const v = n => +$(`[name=${n}]`, au).value;
    const c = v('commits'), days = v('days'), authors = v('authors'), size = v('size'), generic = v('generic') / 100, hour = v('hour') / 100, top = v('top') / 100;
    const flags = [];
    if (c < 5) flags.push(['Low activity', -15]);
    if (authors === 1 && c > 5) flags.push(['No collaboration', -5]);
    if (hour > .8) flags.push(['Suspicious timing', -25]);
    if (size > 1000) flags.push(['Bulk upload', -20]);
    if (c > 20 && days < 7) flags.push(['Burst activity', -25]);
    if (generic > .5) flags.push(['Generic messages', -10]);
    if (authors > 1 && top > .95) flags.push(['One author dominates', -5]);
    $$('output[data-for]', au).forEach(o => o.textContent = v(o.dataset.for));
    $('.flags', au).innerHTML = flags.length ? flags.map(f => `<li>${f[0]} <b>${f[1]}</b></li>`).join('') : '<li class="clean">No flags raised</li>';
  };
  au.addEventListener('input', auditor); auditor();

  // Aegis: the three gates from the project README
  const ae = $('#demo-aegis');
  const aegis = () => {
    const conf = +$('[name=conf]', ae).value / 100, threat = $('[name=threat]', ae).checked;
    const state = threat || conf < .6 ? 'stop' : conf < .85 ? 'ask' : 'go';
    $('output', ae).textContent = conf.toFixed(2);
    ae.dataset.state = state;
    $('.verdict', ae).innerHTML = {
      go: '<b>Go.</b> Confident and clean, so Aegis may act on its own.',
      ask: '<b>Ask first.</b> A manager has to approve before anything changes.',
      stop: `<b>Stop.</b> ${threat ? 'A threat was found, so confidence no longer matters.' : 'Confidence is too low to act.'}`
    }[state];
  };
  ae.addEventListener('input', aegis); aegis();

  // NetSentinel: a sketch of the design. Breadth-first search picks the path.
  const ne = $('#demo-netsentinel');
  const nodes = { A: [30, 90], B: [130, 30], C: [130, 150], D: [260, 30], E: [260, 150], F: [370, 90] };
  const links = ['AB', 'AC', 'BD', 'CE', 'DF', 'EF', 'BC'], down = new Set();
  const route = () => {
    const prev = { A: null }, queue = ['A'];
    while (queue.length) {
      const n = queue.shift();
      for (const l of links) if (!down.has(l) && l.includes(n)) { const m = l[0] === n ? l[1] : l[0]; if (!(m in prev)) { prev[m] = n; queue.push(m); } }
    }
    if (!('F' in prev)) return null;
    const path = []; for (let n = 'F'; n; n = prev[n]) path.unshift(n);
    return path;
  };
  const svg = $('svg', ne);
  svg.innerHTML = links.map(l => {
    const [a, b] = [nodes[l[0]], nodes[l[1]]], d = `M${a} L${b}`;
    return `<g class="link" data-l="${l}" tabindex="0" role="button" aria-label="Link ${l[0]} to ${l[1]}" aria-pressed="false"><path class="hit" d="${d}"/><path class="wire" d="${d}"/></g>`;
  }).join('') + Object.entries(nodes).map(([k, [x, y]]) => `<circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 5}">${k}</text>`).join('');
  const netsentinel = () => {
    const path = route(), used = new Set();
    if (path) for (let i = 1; i < path.length; i++) used.add([path[i - 1], path[i]].sort().join(''));
    $$('.link', svg).forEach(g => { const l = g.dataset.l; g.classList.toggle('down', down.has(l)); g.classList.toggle('used', used.has(l)); g.setAttribute('aria-pressed', down.has(l)); });
    $('.verdict', ne).innerHTML = !path ? '<b>No route left.</b> This would be escalated to an operator.'
      : down.size ? `<b>Alarm on ${[...down].join(', ')}.</b> Traffic now runs ${path.join(' → ')}.` : `Traffic runs ${path.join(' → ')}. Select a link to cut it.`;
  };
  const toggle = e => { const g = e.target.closest('.link'); if (!g || (e.type === 'keydown' && !['Enter', ' '].includes(e.key))) return; e.preventDefault(); down.has(g.dataset.l) ? down.delete(g.dataset.l) : down.add(g.dataset.l); netsentinel(); };
  svg.addEventListener('click', toggle); svg.addEventListener('keydown', toggle); netsentinel();

  /* ---------- the painting ---------- */

  const sections = $$('main > section');
  const links_ = $$('nav a');
  const markNav = i => links_.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + sections[i].id));

  const canvas = $('#painting');
  let painter;
  try { painter = new Painter(canvas); }
  catch (err) { console.warn('Showing the text-only page:', err.message); root.classList.add('nogl'); }

  const mask = document.createElement('canvas'); mask.width = RW; mask.height = RH;
  const scraped = document.createElement('canvas'); scraped.width = RW; scraped.height = RH;
  const mg = mask.getContext('2d'), sg = scraped.getContext('2d');
  const stage = $('#stage'), easel = $('.easel');
  const wall = new Wall($('#wall')), crew = new Crew($('#brushes'));
  sections.forEach((s, n) => { const u = titleStroke(s.dataset.colour, 40 + n); s.style.setProperty('--stroke', u); s.style.setProperty('--chapter', s.dataset.colour); links_[n] && links_[n].style.setProperty('--chapter', s.dataset.colour); });
  const labels = $('#labels'), title = $('#plaque b'), note = $('#plaque span');
  let active = -1, ramp = 0, last_t = 0, frame = 0, xray = false, maskKey = '', scrapeRev = 0;

  // Seven diagonal passes of a wide, ragged brush. Depends only on e.
  function sweep(e) {
    mg.globalCompositeOperation = 'source-over';
    mg.fillStyle = '#000'; mg.fillRect(0, 0, RW, RH);
    const rand = rng(5);
    for (let i = 0; i < 7; i++) {
      const t = clamp(e * 9.4 - i * 1.2); if (!t) continue;
      const y = i * 92 - 40, dir = i % 2 ? -1 : 1;
      for (let h = 0; h < 34; h++) {
        const off = (h / 33 - .5) * 112, reach = clamp(t * 1.15 - rand() * .15);
        const x0 = dir > 0 ? -60 : RW + 60, x1 = x0 + dir * (RW + 120) * reach;
        mg.strokeStyle = `rgba(255,255,255,${.55 + rand() * .45})`; mg.lineWidth = 3 + rand() * 4;
        mg.beginPath(); mg.moveTo(x0, y + off); mg.quadraticCurveTo((x0 + x1) / 2, y + off + 34 + rand() * 6, x1, y + off + 70 * reach); mg.stroke();
      }
    }
    // the last passes lift whatever the ragged brush left behind, so the drawing reads cleanly
    const rest = clamp((e - .7) / .3);
    if (rest) { mg.fillStyle = `rgba(255,255,255,${rest * .96})`; mg.fillRect(0, 0, RW, RH); }
    mg.globalCompositeOperation = 'lighter';
    mg.drawImage(scraped, 0, 0);
  }

  function state() {
    const offset = narrow.matches ? $('#stage').offsetHeight : 0, h = innerHeight - offset;
    let i = 0;
    sections.forEach((s, n) => { if (s.getBoundingClientRect().top - offset < h * .7) i = n; });
    const top = sections[i].getBoundingClientRect().top - offset;
    let p = clamp((h * .7 - top) / (h * .55)), e = clamp((-top - h * .5) / (h * .65));
    p = Math.min(p, ramp);
    if (i === sections.length - 1) e = 0;
    if (reduced.matches) { p = 1; e = 0; }
    if (xray) e = 1;
    return { i, p, e };
  }

  function draw(now) {
    frame = 0;
    const dt = last_t ? Math.min(64, now - last_t) : 16; last_t = now;
    let { i, p, e } = state();
    if (i !== active) {
      active = i; ramp = reduced.matches ? 1 : 0; markNav(i);
      const s = sections[i];
      s.classList.add('seen'); links_[i].classList.add('seen');
      wall.change(s.dataset.colour, reduced.matches || !painter);
      if (painter) {
        sg.clearRect(0, 0, RW, RH); scrapeRev++;
        painter.show(+s.dataset.scene);
        title.textContent = s.dataset.title; note.textContent = s.dataset.note;
        canvas.setAttribute('aria-label', 'Painting: ' + s.dataset.alt);
        labels.innerHTML = (s.dataset.labels || '').split('|').filter(Boolean).map(l => { const [x, y, ...t] = l.split(','); return `<li style="left:${x}%;top:${y}%">${t.join(',')}</li>`; }).join('');
      }
      ({ p, e } = state());
    }
    if (!painter) return;
    const wiping = wall.step(dt);
    if (ramp < 1) { ramp = clamp(ramp + dt / 3600); ({ p, e } = state()); }
    const key = e.toFixed(3) + ':' + scrapeRev;
    if (key !== maskKey) { maskKey = key; sweep(e); painter.setMask(mask); }
    labels.style.opacity = clamp(e * 1.8 - .6);
    painter.render(Math.round(p * 500) / 500);

    const sr = stage.getBoundingClientRect(), er = easel.getBoundingClientRect(), k = er.width / RW;
    const heads = reduced.matches || e > 0 ? [] : painter.heads(p, 5);
    crew.list.forEach((b, n) => {
      const h = heads[n];
      if (wiping[n]) { const w = sr.width / $('#wall').width; b.target = [wiping[n][0] * w, wiping[n][1] * w]; b.colour = wall.colour; b.kind = 0; b.size = 1.5; }
      else if (h) {
        b.target = [er.left - sr.left + h.x * k, er.top - sr.top + h.y * k];
        b.colour = `rgb(${h.col.map(v => Math.round(clamp(v) * 255))})`; b.kind = h.brush; b.size = h.width > 20 ? 1.15 : .85;
      } else b.target = null;
    });
    const busy = crew.step(dt);
    root.dataset.chapter = i; root.dataset.progress = p.toFixed(2);
    if (ramp < 1 || busy || wall.t < 1) request(); else last_t = 0;
  }
  const request = () => { frame ||= requestAnimationFrame(draw); };

  function size() {
    if (!painter) return;
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.min(960, Math.round(r.width * d));
    painter.resize(w, Math.round(w * RH / RW));
    const s = stage.getBoundingClientRect();
    wall.resize(Math.round(s.width * .7), Math.round(s.height * .7)); crew.resize(s.width, s.height, Math.min(devicePixelRatio || 1, 1.5));
    request();
  }

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', size, { passive: true });
  reduced.addEventListener('change', request);

  // a stiff flat brush: separate bristles laid across the direction of travel
  function scrape(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, tx = dx / d, ty = dy / d;
    sg.lineCap = 'round';
    for (let h = 0; h < 26; h++) {
      const off = (h / 25 - .5) * 38 + (Math.random() - .5) * 2, edge = 1 - Math.abs(h / 25 - .5) * 1.2;
      const lead = (Math.random() - .3) * 9, trail = (Math.random() - .3) * 9;
      sg.strokeStyle = `rgba(255,255,255,${(.25 + Math.random() * .6) * edge})`; sg.lineWidth = 1.2 + Math.random() * 2.6;
      sg.beginPath(); sg.moveTo(a[0] + nx * off - tx * trail, a[1] + ny * off - ty * trail); sg.lineTo(b[0] + nx * off + tx * lead, b[1] + ny * off + ty * lead); sg.stroke();
    }
    scrapeRev++;
  }

  if (painter) {
    let tool = 'scrape', last = null, colour = 0;
    const palette = [[.79, .23, .14], [.14, .21, .61], [.95, .7, .17], [.05, .42, .34], [.94, .92, .86]];
    $$('[data-tool]').forEach(b => b.addEventListener('click', () => {
      tool = b.dataset.tool;
      $$('[data-tool]').forEach(x => x.setAttribute('aria-pressed', x === b));
    }));
    $('#replay').addEventListener('click', () => { ramp = reduced.matches ? 1 : 0; sg.clearRect(0, 0, RW, RH); scrapeRev++; request(); });
    $('#save').addEventListener('click', () => {
      painter.p = -1; painter.render(state().p);
      const a = document.createElement('a'); a.download = 'painting.png'; a.href = canvas.toDataURL('image/png'); a.click();
    });
    $('#xray').addEventListener('click', e => { xray = !xray; e.target.setAttribute('aria-pressed', xray); request(); });
    const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * RW, (e.clientY - r.top) / r.height * RH]; };
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); last = pos(e); colour = (colour + 1) % palette.length; });
    canvas.addEventListener('pointerup', () => last = null);
    canvas.addEventListener('pointercancel', () => last = null);
    canvas.addEventListener('pointermove', e => {
      const q = pos(e);
      painter.light = [q[0] / RW, 1 - q[1] / RH];
      if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) > 4) {
        if (tool === 'scrape') {
          scrape(last, q);
        } else painter.userStroke([last, q], { 1: 14, 2: 24, 3: 30, 4: 22 }[tool], palette[colour], +tool);
        last = q;
      }
      request();
    });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('nogl'); });
    canvas.addEventListener('webglcontextrestored', () => location.reload());
    size();
  }
  request();
})();
