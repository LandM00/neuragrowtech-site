// Globo "Dove cresce l'agricoltura di precisione" — canvas 2D, nessuna dipendenza.
// Dati dei punti: vedi elenco accessibile .gl-list in home (stesse fonti).
const root = document.getElementById('globo');
if (root) init(root);

function init(root) {
  const cv = root.querySelector('canvas'), box = root.querySelector('.gl-stage');
  const card = root.querySelector('.gl-card');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = Math.PI / 180;
  const COL = { nex: '#5CF0C8', dist: '#5CC8FF', res: '#C08BFF', vf: '#FF8FD0' };
  const CAT = { nex: 'Pilota NEX', dist: 'Distretto serricolo', res: 'Centro di ricerca', vf: 'Vertical farm' };
  // [cat, lon, lat, etichetta, titolo, dato, testo, fonte]
  const P = [
    ['nex', 18.00, 40.29, 'Leverano', 'Leverano (LE) · Puglia', '', 'Sito pilota NEX in serra.', ''],
    ['nex', 11.34, 44.49, 'Bologna', 'Bologna · Emilia-Romagna', '', 'Sito pilota NEX, in collaborazione con DISTAL – Università di Bologna.', ''],
    ['dist', -2.45, 36.80, 'Almería', 'Almería · Spagna', '33.787 ha', 'di colture protette: la più grande concentrazione di serre d’Europa.', 'Junta de Andalucía, stima 2024'],
    ['dist', 4.25, 52.00, 'Westland', 'Zuid-Holland (Westland) · Paesi Bassi', 'oltre 4.000 ha', 'di serre: circa il 60% della superficie in serra olandese.', 'InnovationQuarter'],
    ['res', 5.67, 51.97, 'Wageningen UR', 'Wageningen University & Research', '', 'Ricerca applicata su orticoltura in serra e coltivazione indoor.', ''],
    ['dist', 30.70, 36.90, 'Antalya', 'Antalya · Turchia', '31.600 ha', 'di serre: il 46% della superficie in serra della Turchia.', 'Hortidaily, 2025'],
    ['vf', 55.27, 25.20, 'Dubai', 'Dubai · Emirati Arabi Uniti', '', 'Ospita una delle vertical farm più grandi al mondo, inaugurata nel 2022.', 'Emirates, 2022'],
    ['dist', 118.73, 36.86, 'Shouguang', 'Shouguang · Cina', '40.000 ha', 'di serre orticole, uno dei principali poli orticoli cinesi.', 'China Daily, 2022'],
    ['res', 140.10, 35.63, 'Chiba University', 'Chiba University · Giappone', '', 'Ricerca sulle plant factory a luce artificiale.', ''],
    ['vf', 139.69, 35.69, 'Tokyo', 'Tokyo · Giappone', '', 'Plant factory urbane: il Giappone è tra i pionieri della coltivazione a luce artificiale.', 'Tokyo Metropolitan Government, 2021'],
    ['vf', 103.82, 1.35, 'Singapore', 'Singapore', '', 'Vertical farm indoor ad alta automazione, sostenute da programmi pubblici di co-finanziamento.', 'Ministero Sostenibilità e Ambiente, 2024'],
    ['dist', -82.60, 42.05, 'Leamington', 'Leamington · Ontario, Canada', '≈ 800 ha', 'di serre: la più grande concentrazione del Nord America.', 'NASA Earth Observatory, 2026'],
    ['res', -76.48, 42.45, 'Cornell CEA', 'Cornell University · Ithaca, USA', '', 'Programma di ricerca e formazione sull’agricoltura in ambiente controllato (CEA).', ''],
    ['res', -110.95, 32.23, 'Univ. of Arizona', 'University of Arizona · Tucson, USA', '', 'Controlled Environment Agriculture Center (CEAC).', ''],
    ['dist', -9.55, 30.25, 'Souss-Massa', 'Souss-Massa · Marocco', '13.385 ha', 'di orticoltura in serra (2019), area chiave per l’export di ortaggi.', 'FreshPlaza, 2022'],
    ['dist', 14.53, 36.93, 'Ragusa', 'Ragusa · Sicilia', '≈ 30%', 'delle serre italiane, nella “fascia trasformata” del ragusano.', 'Petino et al., 2022'],
    ['vf', 9.01, 45.70, 'Lombardia', 'Lombardia · Cirimido (CO)', '', 'Vertical farm industriale attiva dal 2024.', 'Il Sole 24 Ore, 2024'],
  ].map(a => ({ cat: a[0], lon: a[1], lat: a[2], lab: a[3], t: a[4], big: a[5], tx: a[6], src: a[7] }));
  const HUB = P[1];
  const on = { nex: 1, dist: 1, res: 1, vf: 1 };

  let land = null, W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1, ctx = cv.getContext('2d');
  let rl = 42, rp = 30;                              // longitudine e latitudine al centro della vista
  const SPEED = 0.0045;                              // gradi al millisecondo (un giro in ~80 s)
  const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  let sel = -1, lockUntil = 0, visible = false, raf = 0, last = 0, drag = null, mobile = false;

  function size() {
    const r = box.getBoundingClientRect();
    mobile = innerWidth < 760;
    dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
    R = Math.min(W, H) * 0.44; cx = W / 2; cy = H / 2; bg = null;
  }
  // proiezione ortografica: restituisce [x, y, cos(c)]
  function proj(lon, lat) {
    const l = (lon - rl) * D, p = lat * D, p0 = rp * D;
    const cp = Math.cos(p), c = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * cp * Math.cos(l);
    return [cx + R * cp * Math.sin(l), cy - R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * cp * Math.cos(l)), c];
  }
  function gc(a, b, f) { // interpolazione su cerchio massimo
    const toV = (lo, la) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)];
    const A = toV(a.lon, a.lat), B = toV(b.lon, b.lat);
    const w = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])), s = Math.sin(w) || 1;
    const k1 = Math.sin((1 - f) * w) / s, k2 = Math.sin(f * w) / s;
    const v = [k1 * A[0] + k2 * B[0], k1 * A[1] + k2 * B[1], k1 * A[2] + k2 * B[2]];
    return [Math.atan2(v[1], v[0]) / D, Math.asin(v[2]) / D];
  }
  let bg = null;
  function paintBg(dark) {
    const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    let g = x.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.12);
    g.addColorStop(0, 'rgba(92,139,255,0)'); g.addColorStop(0.45, dark ? 'rgba(127,180,255,.26)' : 'rgba(92,100,255,.22)'); g.addColorStop(1, 'rgba(178,102,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.12, 0, 7); x.fill();
    g = x.createRadialGradient(cx - R * .25, cy - R * .35, R * .1, cx, cy, R * 1.05);
    g.addColorStop(0, '#1C2050'); g.addColorStop(1, '#070920');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
    x.strokeStyle = 'rgba(160,150,255,.28)'; x.lineWidth = 1; x.stroke();
    return { c, key: W + 'x' + dark };
  }
  function draw(t) {
    const dark = document.documentElement.dataset.theme !== 'light';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!bg || bg.key !== W + 'x' + dark) bg = paintBg(dark);
    ctx.drawImage(bg.c, 0, 0, W, H);
    // terre a punti, 4 livelli di luminosità
    if (land) {
      const s = Math.max(1.3, R / 135), B = [[], [], [], []];
      const l0 = rl * D, sp0 = Math.sin(rp * D), cp0 = Math.cos(rp * D);
      for (let k = 0; k < land.length; k += 3) {
        const dl = land[k] - l0, sp = land[k + 1], cp = land[k + 2], cl = Math.cos(dl);
        const c = sp0 * sp + cp0 * cp * cl; if (c <= 0.03) continue;
        B[Math.min(3, (c * 4) | 0)].push(cx + R * cp * Math.sin(dl), cy - R * (cp0 * sp - sp0 * cp * cl), s * (0.6 + 0.4 * c));
      }
      ctx.fillStyle = '#8FA0FF';
      B.forEach((b, k) => { ctx.globalAlpha = 0.34 + k * 0.22; ctx.beginPath(); for (let j = 0; j < b.length; j += 3) ctx.rect(b[j] - b[j + 2] / 2, b[j + 1] - b[j + 2] / 2, b[j + 2], b[j + 2]); ctx.fill(); });
      ctx.globalAlpha = 1;
    }
    // archi da Bologna
    ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t / 60; ctx.lineWidth = 1.1;
    for (const p of P) {
      if (p.cat === 'nex' || p.cat === 'vf' || !on[p.cat] || !on.nex) continue;
      ctx.beginPath(); let started = false;
      for (let i = 0; i <= 36; i++) {
        const f = i / 36, g = (p.arc || (p.arc = Array.from({ length: 37 }, (_, n) => gc(HUB, p, n / 36))))[i], q = proj(g[0], g[1]), lift = 1 + 0.14 * Math.sin(Math.PI * f);
        if (q[2] < 0.05) { started = false; continue; }
        const x = cx + (q[0] - cx) * lift, y = cy + (q[1] - cy) * lift;
        started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true;
      }
      ctx.strokeStyle = 'rgba(127,160,255,.42)'; ctx.stroke();
    }
    ctx.setLineDash([]);
    // punti
    ctx.font = '500 11px Mono, ui-monospace, monospace'; ctx.textBaseline = 'middle';
    const order = P.map((p, i) => i).sort((a, b) => (P[a].cat === 'nex') - (P[b].cat === 'nex'));
    const labs = [];
    for (const i of order) {
      const p = P[i]; if (!on[p.cat]) continue;
      const q = proj(p.lon, p.lat); p.q = q; if (q[2] < 0.2) continue;
      const sc = ss(0.2, 0.45, q[2]), a = Math.min(1, 0.25 + q[2]) * sc, c = COL[p.cat], x = q[0], y = q[1];
      if (sc <= 0.01) continue;
      ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
      if (p.cat === 'nex') {
        const ph = (t / 1600 + i * .5) % 1;
        ctx.strokeStyle = c; ctx.globalAlpha = a * (1 - ph) * .7; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(x, y, 7 + ph * 18, 0, 7); ctx.stroke(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(92,240,200,.18)'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(92,240,200,.35)'; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, 7); ctx.fill();
      } else {
        ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.globalAlpha = a * .45; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.stroke(); ctx.globalAlpha = a; ctx.fillStyle = c;
        ctx.beginPath();
        if (p.cat === 'res') { ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 5, y); }
        else if (p.cat === 'vf') ctx.rect(x - 3.6, y - 3.6, 7.2, 7.2);
        else ctx.arc(x, y, 3.8, 0, 7);
        ctx.fill();
      }
      if (i === sel) { ctx.strokeStyle = '#fff'; ctx.globalAlpha = .9 * sc; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.stroke(); ctx.globalAlpha = a; }
      ctx.restore();
      if (q[2] > 0.66) labs.push(i);
      ctx.globalAlpha = 1;
    }
    // etichette senza sovrapposizioni: prima selezionato, poi piloti NEX, poi gli altri
    const pri = i => (i === sel ? 0 : P[i].cat === 'nex' ? 1 : 2);
    labs.sort((a, b) => pri(a) - pri(b));
    const boxes = [];
    for (const i of labs) {
      const p = P[i], [x, y, c] = p.q, w = ctx.measureText(p.lab).width + 6;
      let placed = null;
      for (const [sx, sy] of [[1, -1], [-1, -1], [1, 1], [-1, 1]]) {
        const lx = x + sx * 13, ly = y + sy * 10, bx = sx > 0 ? lx - 3 : lx - w + 3, b = [bx, ly - 7, bx + w, ly + 7];
        if (b[0] < 2 || b[2] > W - 2) continue;
        if (!boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) { placed = [lx, ly, sx, b]; break; }
      }
      if (!placed) continue;
      boxes.push(placed[3]);
      ctx.globalAlpha = ss(0.66, 0.86, c); ctx.textAlign = placed[2] > 0 ? 'left' : 'right';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(7,9,32,.9)'; ctx.strokeText(p.lab, placed[0], placed[1]);
      ctx.fillStyle = i === sel ? '#FFFFFF' : p.cat === 'nex' ? '#CFFFF0' : '#B9BEE0'; ctx.fillText(p.lab, placed[0], placed[1]);
    }
    ctx.globalAlpha = 1;
  }
  function showCard(i) {
    const p = P[i];
    card.style.setProperty('--c', COL[p.cat]);
    card.innerHTML = `<div class="gl-st">${CAT[p.cat]}</div><h4>${p.t}</h4>${p.big ? `<b class="gl-big">${p.big}</b>` : ''}<p>${p.tx}</p>${p.src ? `<div class="gl-src">Fonte: ${p.src}</div>` : ''}`;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  }
  function select(i) { if (i === sel) return; sel = i; if (i >= 0) showCard(i); }
  function front() { // il punto attivo più frontale
    let best = -1, bc = 0.72;
    P.forEach((p, i) => { if (!on[p.cat]) return; const c = proj(p.lon, p.lat)[2] + (i === sel ? 0.04 : 0); if (c > bc) { bc = c; best = i; } });
    return best;
  }
  function frame(t) {
    raf = 0; if (!visible) return;
    const dt = Math.min(64, t - (last || t)); last = t;
    if (!drag) {
      if (!reduce) rl = (rl - dt * SPEED + 540) % 360 - 180;
      if (t > lockUntil) { const f = front(); if (f >= 0) select(f); }
    }
    draw(t);
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }
  function hit(e) {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bd = 22 * 22;
    P.forEach((p, i) => { if (!on[p.cat] || !p.q || p.q[2] < .2) return; const d = (p.q[0] - x) ** 2 + (p.q[1] - y) ** 2; if (d < bd) { bd = d; best = i; } });
    return best;
  }
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, l: rl, p: rp, moved: false, id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (drag.moved) { rl = drag.l - dx / R * 57; rp = Math.max(-30, Math.min(60, drag.p + dy / R * 57)); kick(); }
    } else if (e.target === cv && matchMedia('(hover:hover)').matches) {
      const i = hit(e); cv.style.cursor = i >= 0 ? 'pointer' : 'grab';
      if (i >= 0) { select(i); lockUntil = performance.now() + 5000; }
    }
  });
  addEventListener('pointerup', e => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved) { const i = hit(e); if (i >= 0) { select(i); lockUntil = performance.now() + 7000; } }
  });
  root.querySelectorAll('.gl-chip').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.cat; on[k] = on[k] ? 0 : 1; b.setAttribute('aria-pressed', on[k] ? 'true' : 'false');
    lockUntil = 0; if (sel >= 0 && !on[P[sel].cat]) { sel = -1; const f = front(); if (f >= 0) select(f); }
    kick(); if (!visible) draw(performance.now());
  }));
  new ResizeObserver(() => { size(); draw(performance.now()); }).observe(box);
  new IntersectionObserver(es => { visible = es[0].isIntersecting && !document.hidden; kick(); }, { rootMargin: '100px' }).observe(box);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden && box.getBoundingClientRect().bottom > 0 && box.getBoundingClientRect().top < innerHeight; kick(); });
  size(); select(front() >= 0 ? front() : 1);
  fetch('/js/globe-land.json?v=1').then(r => r.json()).then(a => {
    land = new Float32Array(a.length / 2 * 3);
    for (let i = 0, k = 0; i < a.length; i += 2, k += 3) { const la = a[i + 1] / 10 * D; land[k] = a[i] / 10 * D; land[k + 1] = Math.sin(la); land[k + 2] = Math.cos(la); } root.classList.add('ready'); draw(performance.now()); });
}
