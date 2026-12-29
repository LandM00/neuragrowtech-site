/* Neura GrowTech · comportamenti del sito: tema, menu, splash, animazioni */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var root = document.documentElement;

  // tema chiaro / scuro
  var tt = document.getElementById('tt');
  if (tt) tt.addEventListener('click', function () {
    var t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t; store('ngt-theme', t);
  });

  // menu su telefono
  var mb = document.getElementById('mb'), mnav = document.getElementById('mnav');
  function setMenu(o) { if (!mnav) return; mnav.classList.toggle('open', o); if (mb) mb.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  if (mb && mnav) {
    mb.addEventListener('click', function () { setMenu(!mnav.classList.contains('open')); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
  }

  // menu pieno dopo lo scorrimento, leggero zoom della foto d'apertura
  var nav = document.getElementById('nav'), hero = document.querySelector('.hero'), ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('solid', y > 40);
    if (hero && !reduce) hero.style.setProperty('--p', Math.min(1, y / Math.max(1, hero.offsetHeight)).toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // splash con il logo: una volta per visita (sessione del browser), saltabile
  var sp = document.getElementById('splash');
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  if (sp) {
    if (reduce || ss.get('ngt-splash')) sp.remove();
    else {
      ss.set('ngt-splash', '1');
      var close = function () { sp.classList.add('out'); setTimeout(function () { sp.remove(); }, 650); };
      sp.addEventListener('click', close);
      setTimeout(close, 3900);
    }
  }

  // apertura: scansione di NEX, pannello LIVE e telemetria
  var heroEl = document.querySelector('.hero'), live = document.querySelector('.live');
  var delay = sp && sp.parentNode ? 4100 : 400;
  if (heroEl) setTimeout(function () { heroEl.classList.add('scanning'); }, reduce ? 0 : delay);
  if (live) setTimeout(function () { live.classList.add('on'); }, reduce ? 0 : delay + 1200);
  var tin = document.querySelector('.tele-in');
  // la telemetria scorre in continuo solo se non sta tutta sullo schermo
  if (tin && !reduce && tin.scrollWidth > tin.clientWidth + 4) { tin.innerHTML += tin.innerHTML; tin.parentNode.classList.add('mq'); }
  var ACTS = ['NEX-F · dosaggio 14 mL', 'NEX-I · irrigazione 2 min', 'NEX-C · nebulizzazione 40 s'];
  var VALS = { ec: [1.82, 1.83, 1.81, 1.82], ph: [5.91, 5.92, 5.9, 5.91], sub: [57, 58, 58, 57], vpd: [1.05, 1.04, 1.06, 1.05], t: [24.6, 24.7, 24.6, 24.5], ur: [68, 68, 67, 68] };
  function fmt(k, v) { return (k === 'sub' || k === 'ur') ? String(v) : v.toFixed(k === 'ph' ? 2 : (k === 't' ? 1 : 2)).replace('.', ','); }
  var tick = 0;
  function setVals() {
    document.querySelectorAll('[data-tv]').forEach(function (el) {
      var k = el.dataset.tv;
      if (k === 'act') { el.textContent = ACTS[Math.floor(tick / 2) % 3]; return; }
      var v = VALS[k][tick % 4]; el.textContent = fmt(k, v) + (el.closest('.live') ? (k === 'ec' ? ' mS/cm' : ' kPa') : '');
    });
  }
  if (document.querySelector('[data-tv]') && !reduce) setInterval(function () { if (!document.hidden) { tick++; setVals(); } }, 2000);

  // ciclo raccontato scorrendo: 4 passi x 3 variabili (nutrizione, irrigazione, clima)
  var cy = document.getElementById('ciclo'), scene = document.getElementById('scene');
  if (cy && scene) {
    var steps = cy.querySelectorAll('.cy-steps li'), tabs = cy.querySelectorAll('.sc-tabs button');
    var spark = function (p) { return '<svg viewBox="0 0 70 16" aria-hidden="true"><polyline fill="none" stroke="#8FA8FF" stroke-width="1.5" points="' + p + '"/></svg>'; };
    var FLAT = '0,8 12,8 23,7 35,8 47,7 58,8 70,7', UP = '0,13 12,12 23,10 35,9 47,7 58,5 70,4', DN = '0,4 12,5 23,7 35,8 47,10 58,12 70,13';
    var D = {
      F: { v: { EC: '1,42 mS/cm', pH: '6,30', Substrato: '58 %', Drenaggio: '24 %', Temperatura: '24,6 °C', VPD: '1,02 kPa' }, bad: ['EC', 'pH'], g: 'NUTRIZIONE',
        t: 'Nutrizione: EC sotto set-point, pH elevato', band: 'intervallo ottimale EC · 1,7–1,9 mS/cm', now: 'attuale 1,42', tgt: 'set-point 1,80',
        kv: [['Correzione', '+0,38 mS/cm · −0,4 pH'], ['Modulo', 'NEX-F'], ['Dose', 'A+B 14 mL · acido 3 mL']],
        at: 'Correzione eseguita', acts: [['Pompa A', 'in funzione', 1], ['Pompa B', 'in funzione', 1], ['Acido', '3 mL', 1]], al: 'EC 1,81 · pH 5,9 · valori ottimali ✓', akv: [['Tempo', '4 min'], ['Verifica', 'ciclo successivo']] },
      I: { v: { EC: '1,81 mS/cm', pH: '5,90', Substrato: '41 %', Drenaggio: '12 %', Temperatura: '26,0 °C', VPD: '1,10 kPa' }, bad: ['Substrato', 'Drenaggio'], g: 'IRRIGAZIONE',
        t: 'Irrigazione: contenuto idrico del substrato in calo', band: 'intervallo ottimale · 50–65 % umidità del substrato', now: 'attuale 41 %', tgt: 'set-point 58 %',
        kv: [['Correzione', 'intervento anticipato'], ['Modulo', 'NEX-I'], ['Volume', '180 mL per pianta']],
        at: 'Intervento irriguo', acts: [['Valvola settore 2', 'aperta', 1], ['Pompa', 'in funzione', 1], ['Drenaggio', 'in misura', 0]], al: 'substrato 57 % · drenaggio 24 % ✓', akv: [['Durata', '2 min'], ['Verifica', 'drenaggio al turno successivo']] },
      C: { v: { EC: '1,80 mS/cm', pH: '5,90', Substrato: '57 %', Drenaggio: '23 %', Temperatura: '29,1 °C', VPD: '1,45 kPa' }, bad: ['Temperatura', 'VPD'], g: 'CLIMA',
        t: 'Clima: VPD oltre la soglia', band: 'intervallo ottimale VPD · 0,8–1,2 kPa', now: 'attuale 1,45', tgt: 'set-point 1,05',
        kv: [['Correzione', '−0,40 kPa'], ['Modulo', 'NEX-C'], ['Azioni', 'nebulizzazione + ventilazione']],
        at: 'Microclima riportato nei valori ottimali', acts: [['Nebulizzazione', '40 s', 1], ['Ventilazione', '60 %', 1], ['Riscaldamento', 'spento', 0]], al: 'VPD 1,08 kPa · valori ottimali ✓', akv: [['Tempo', '12 min'], ['Verifica', 'ciclo successivo']] }
    };
    var GROUPS = [['NUTRIZIONE', ['EC', 'pH']], ['IRRIGAZIONE', ['Substrato', 'Drenaggio']], ['CLIMA', ['Temperatura', 'VPD']]];
    function kv(a) { return '<div class="kv">' + a.map(function (x) { return '<div>' + x[0] + '<b>' + x[1] + '</b></div>'; }).join('') + '</div>'; }
    function render(step, m) {
      var d = D[m], h;
      if (step === 0) {
        h = '<div><div class="ph"></div><div class="vf"><b class="a"></b><b class="b"></b><b class="c"></b><b class="d"></b></div><div class="rec"><i></i>CAM 01 · LIVE</div><div class="sens">' +
          GROUPS.map(function (g) { return '<div class="g">' + g[0] + '</div>' + g[1].map(function (k) { var bad = d.bad.indexOf(k) > -1;
            return '<div class="' + (bad ? 'hi' : '') + '"><span>' + k + '</span><b>' + d.v[k] + '</b>' + spark(bad ? (m === 'C' ? UP : DN) : FLAT) + '</div>'; }).join(''); }).join('') + '</div></div>';
      } else if (step === 1) {
        // maschera ricavata dalla foto (contorno reale della pianta); etichette di esempio
        h = '<div><div class="ph"></div><div class="mask"></div><div class="scanl"></div>' +
          '<svg class="bb" viewBox="0 0 700 875" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="42" y="4" width="541" height="687" rx="4"/>' +
          '<g class="lbl"><rect x="60" y="236" width="180" height="30" rx="3"/><text x="70" y="257">basilico · 94%</text></g>' +
          '<g class="lbl l2"><rect x="60" y="270" width="296" height="30" rx="3"/><text x="70" y="291">stadio vegetativo avanzato</text></g></svg></div>';
      } else if (step === 2) {
        h = '<div class="ch"><h4>DECISIONE · NEX</h4><div class="big">' + d.t + '</div><div class="allv">' +
          Object.keys(d.v).map(function (k) { return '<div class="' + (d.bad.indexOf(k) > -1 ? 'bad' : 'ok') + '">' + k + '<b>' + d.v[k] + '</b></div>'; }).join('') + '</div>' +
          '<svg viewBox="0 0 600 170" aria-hidden="true"><rect x="0" y="26" width="600" height="50" fill="rgba(124,224,176,.12)"/><text x="8" y="44" fill="#7CE0B0">' + d.band + '</text>' +
          '<polyline class="ln" points="0,140 60,138 120,136 180,140 240,142 300,139 360,142 420,144" fill="none" stroke="#FFB86B" stroke-width="3"/><circle cx="420" cy="144" r="6" fill="#FFB86B"/>' +
          '<line x1="420" y1="144" x2="560" y2="52" stroke="#C8A8FF" stroke-width="2" stroke-dasharray="6 6"/><circle cx="560" cy="52" r="6" fill="none" stroke="#C8A8FF" stroke-width="2"/>' +
          '<text x="430" y="166" fill="#FFB86B">' + d.now + '</text><text x="440" y="18" fill="#C8A8FF">' + d.tgt + '</text></svg>' + kv(d.kv) + '</div>';
      } else {
        h = '<div class="ch"><h4>AZIONE · NEX-' + m + '</h4><div class="big">' + d.at + '</div><div class="acts">' +
          d.acts.map(function (a) { return '<div class="' + (a[2] ? 'on' : 'off') + '">' + a[0] + '<b>' + a[1] + '</b></div>'; }).join('') + '</div>' +
          '<svg viewBox="0 0 600 190" aria-hidden="true"><rect x="0" y="26" width="600" height="50" fill="rgba(124,224,176,.12)"/><polyline class="ln" points="0,160 80,158 160,156 240,140 320,100 400,64 480,54 560,51 600,51" fill="none" stroke="#7CE0B0" stroke-width="3"/><circle cx="600" cy="51" r="6" fill="#7CE0B0"/><text x="250" y="120" fill="#7CE0B0">' + d.al + '</text></svg>' + kv(d.akv) + '</div>';
      }
      scene.innerHTML = h;
    }
    var cur = { s: -1, m: 'F' }, picked = 0;
    function show(s, m) {
      if (s === cur.s && m === cur.m) return;
      cur.s = s; cur.m = m;
      steps.forEach(function (li, i) { li.classList.toggle('on', i === s); });
      tabs.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.m === m ? 'true' : 'false'); });
      render(s, m);
    }
    tabs.forEach(function (b) { b.addEventListener('click', function () { picked = Date.now(); show(cur.s < 0 ? 0 : cur.s, b.dataset.m); }); });
    // avanzamento automatico da sinistra a destra: un passo ogni 7 s quando la sezione è visibile,
    // pausa con mouse sopra o tocco, frecce e trattini per il controllo manuale
    var bar = cy.querySelector('.cy-steps'), dots = cy.querySelectorAll('.cy-dots button');
    var STEP = 7000, cyLast = 0, cyT0 = 0, cyHold = false, cyUntil = 0, cyVis = false, cyRaf = 0;
    function cyMark(s) {
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === s ? 'step' : 'false'); });
      steps.forEach(function (li, i) { li.setAttribute('aria-current', i === s ? 'step' : 'false'); });
    }
    function cyGo(s, manual) {
      s = (s + 4) % 4; show(s, cur.m); cyMark(s); cyT0 = performance.now();
      if (manual) cyUntil = performance.now() + 8000;
      if (bar) bar.style.setProperty('--cp', ((s + (reduce ? 1 : 0)) / 4).toFixed(3));
    }
    function cyTick(now) {
      cyRaf = 0; if (!cyVis || document.hidden || reduce) { cyLast = 0; return; }
      var dt = cyLast ? now - cyLast : 0; cyLast = now;
      var paused = cyHold || now < cyUntil;
      if (paused) cyT0 += dt;   // in pausa il tempo del passo resta fermo
      var k = Math.min(1, (now - cyT0) / STEP);
      if (!paused && k >= 1) { cyGo(cur.s + 1); k = 0; }
      if (bar) bar.style.setProperty('--cp', ((cur.s + k) / 4).toFixed(3));
      cyRaf = requestAnimationFrame(cyTick);
    }
    function cyRun() { if (!cyRaf && cyVis && !reduce) cyRaf = requestAnimationFrame(cyTick); }
    steps.forEach(function (li, i) {
      li.tabIndex = 0; li.setAttribute('role', 'button');
      li.addEventListener('click', function () { cyGo(i, true); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cyGo(i, true); } });
    });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { cyGo(i, true); }); });
    var prev = cy.querySelector('.cy-prev'), next = cy.querySelector('.cy-next');
    if (prev) prev.addEventListener('click', function () { cyGo(cur.s - 1, true); });
    if (next) next.addEventListener('click', function () { cyGo(cur.s + 1, true); });
    var area = cy.querySelector('.cy-r');
    if (window.matchMedia('(hover: hover)').matches) {
      area.addEventListener('mouseenter', function () { cyHold = true; });
      area.addEventListener('mouseleave', function () { cyHold = false; cyUntil = performance.now() + 1500; });
    }
    // scorrimento col dito (o trascinamento) a sinistra/destra sul riquadro
    var sx = null, sy = 0;
    scene.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; cyUntil = performance.now() + 8000; });
    scene.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) cyGo(cur.s + (dx < 0 ? 1 : -1), true);
    });
    scene.addEventListener('pointercancel', function () { sx = null; });
    scene.style.touchAction = 'pan-y';
    cy.addEventListener('keydown', function (e) {
      if (e.target.closest('.sc-tabs')) return;
      if (e.key === 'ArrowRight') cyGo(cur.s + 1, true); else if (e.key === 'ArrowLeft') cyGo(cur.s - 1, true);
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !cyVis) cyGo(0);   // ogni volta che si torna alla sezione riparte da Osserva
      cyVis = v; cyRun();
    }, { threshold: .35 }).observe(cy);
    else { cyVis = true; cyRun(); }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) cyRun(); });
    cyGo(0);
    // le tre variabili si alternano da sole mentre la sezione è sullo schermo
    var inView = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(cy.querySelector('.sc'));
    if (!reduce) setInterval(function () {
      if (!inView || document.hidden || Date.now() - picked < 10000 || cur.s === 1) return;
      var order = ['F', 'I', 'C']; show(cur.s, order[(order.indexOf(cur.m) + 1) % 3]);
    }, 3000);
  }

  // alone che segue il mouse sulle schede
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var k = e.target.closest && e.target.closest('.k'); if (!k) return;
      var r = k.getBoundingClientRect(); k.style.setProperty('--mx', (e.clientX - r.left) + 'px'); k.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  // comparsa allo scorrimento e numeri che contano
  function count(el) {
    var to = +el.dataset.to, pre = el.dataset.pre || '', suf = el.dataset.suf || '%', t0 = null;
    if (reduce) { el.textContent = pre + to + suf; return; }
    function st(ts) { if (!t0) t0 = ts; var q = Math.min(1, (ts - t0) / 1300), e = 1 - Math.pow(1 - q, 3);
      el.textContent = pre + Math.round(to * e) + suf; if (q < 1) requestAnimationFrame(st); }
    requestAnimationFrame(st);
  }
  var els = document.querySelectorAll('.rv, [data-to]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.classList.contains('rv')) el.classList.add('in');
        if (el.dataset.to) count(el);
        io.unobserve(el);
      });
    }, { threshold: .25, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); if (el.dataset.to) el.textContent = (el.dataset.pre || '') + el.dataset.to + (el.dataset.suf || '%'); });
  }
})();
/* apertura: video Osserva · Elabora · Agisce, versione verticale sui telefoni, barra dei passi sincronizzata */
(function(){var v=document.querySelector('.hero .bgv');if(!v)return;
var items=[].slice.call(document.querySelectorAll('.hs li')),SEG=6;
function mark(tm){var s=Math.min(2,Math.floor(tm/SEG)),k=(tm-s*SEG)/SEG;items.forEach(function(li,i){li.classList.toggle('on',i===s);li.querySelector('i').style.setProperty('--k',i<s?1:(i===s?k.toFixed(3):0));});}
function go(){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
items.forEach(function(li,i){li.querySelector('button').addEventListener('click',function(){if(v.readyState>0){v.currentTime=i*SEG+.05;go();}mark(i*SEG);});});
mark(0);
var c=navigator.connection||{};if(matchMedia('(prefers-reduced-motion: reduce)').matches||c.saveData)return;
var tel=matchMedia('(orientation: portrait) and (max-width: 900px)').matches;
v.poster=tel?'/img/hero/poster-tel.jpg':'/img/hero/poster-pc.jpg';v.src=tel?'/video/hero-tel.mp4':'/video/hero-pc.mp4';v.preload='auto';
v.addEventListener('playing',function(){v.classList.add('on');});
var raf=0;function loop(){mark(v.currentTime||0);raf=requestAnimationFrame(loop);}
v.addEventListener('play',function(){if(!raf)loop();});v.addEventListener('pause',function(){cancelAnimationFrame(raf);raf=0;});
if('IntersectionObserver' in window)new IntersectionObserver(function(es){es[0].isIntersecting&&!document.hidden?go():v.pause();},{threshold:.05}).observe(v);else go();
document.addEventListener('visibilitychange',function(){document.hidden?v.pause():go();});})();
/* home: circuiti stilizzati generati nello spazio libero (mai sopra testi, immagini o riquadri) */
(function(){var hero=document.querySelector('.hero'),et=document.querySelector('.et-sec');if(!hero||!et)return;
var NS='http://www.w3.org/2000/svg',svg=null,G=16,PAD=22,EX=24,timer=0;
function rng(seed){return function(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};}
function solid(e,cs){if(e.matches('img,video,canvas,svg,button,input,a.btn,.btn,.et,.k,.soul,.gl-vis,.panel'))return true;
 if(cs.backgroundImage!=='none')return true;if(cs.backgroundColor&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='transparent')return true;
 if(parseFloat(cs.borderTopWidth)>0||parseFloat(cs.borderLeftWidth)>0)return true;
 for(var n=e.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.textContent.trim())return true;}return false;}
function build(){if(svg){svg.remove();svg=null;}
 var foot=document.querySelector('footer');var top=hero.offsetTop+hero.offsetHeight+8,bottom=(foot?foot.offsetTop:document.body.scrollHeight)-8;
 var W=document.documentElement.clientWidth,H=bottom-top;if(H<200)return;
 var mob=W<700;if(mob)return;G=20;PAD=18;EX=4;
 var cols=Math.floor(W/G),rows=Math.floor(H/G),occ=new Uint8Array(cols*rows);
 var sy=window.scrollY||0;
 document.querySelectorAll('main>section:not(.hero) *,body>section:not(.hero) *,.trust *').forEach(function(e){var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return;var cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')return;if(!solid(e,cs))return;
  var x0=Math.max(0,Math.floor((r.left-PAD)/G)),x1=Math.min(cols-1,Math.ceil((r.right+PAD)/G)),y0=Math.max(0,Math.floor((r.top+sy-top-PAD-EX)/G)),y1=Math.min(rows-1,Math.ceil((r.bottom+sy-top+PAD+EX)/G));
  for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)occ[y*cols+x]=1;});
 var used=new Uint8Array(cols*rows),R=rng(7349),paths=[];
 var free=function(x,y){return x>=0&&y>=0&&x<cols&&y<rows&&!occ[y*cols+x]&&!used[y*cols+x];};
 var D=[[1,0],[0,1],[-1,0],[0,-1]],fc=0;for(var q=0;q<occ.length;q++)if(!occ[q])fc++;var target=Math.max(6,Math.round(fc/150));
 for(var t=0;t<target*40&&paths.length<target;t++){var x=Math.floor(R()*cols),y=Math.floor(R()*rows);if(!free(x,y))continue;
  var ok=true;for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)if(!free(x+dx,y+dy)&&!(mob&&dy!==0))ok=false;if(!ok)continue;
  var d=R()<.75?(R()<.5?0:2):(R()<.5?1:3),pts=[[x,y]],seg=0,turns=0,len=22+Math.floor(R()*40),cells=[[x,y]];
  for(var s2=0;s2<len;s2++){var nx=x+D[d][0],ny=y+D[d][1];
   if(turns<1&&seg>=12&&R()<.06){var nd=(d+(R()<.5?1:3))%4;if(free(x+D[nd][0],y+D[nd][1])){pts.push([x,y]);d=nd;seg=0;turns++;nx=x+D[d][0];ny=y+D[d][1];}}
   if(!free(nx,ny)){var a=(d+1)%4,b=(d+3)%4,c=R()<.5?a:b,c2=c===a?b:a;
    if(turns<2&&seg>=5&&free(x+D[c][0],y+D[c][1])){pts.push([x,y]);d=c;seg=0;turns++;}else if(turns<2&&seg>=5&&free(x+D[c2][0],y+D[c2][1])){pts.push([x,y]);d=c2;seg=0;turns++;}else break;
    nx=x+D[d][0];ny=y+D[d][1];}
   x=nx;y=ny;seg++;cells.push([x,y]);used[y*cols+x]=1;}
  if(cells.length<14)continue;pts.push([x,y]);
  cells.forEach(function(c){for(var j=-1;j<=1;j++)for(var i=-1;i<=1;i++){var X=c[0]+i,Y=c[1]+j;if(X>=0&&Y>=0&&X<cols&&Y<rows)used[Y*cols+X]=1;}});
  paths.push(pts);}
 svg=document.createElementNS(NS,'svg');svg.setAttribute('class','circuits');svg.setAttribute('aria-hidden','true');
 svg.setAttribute('width','100%');svg.setAttribute('height',H);svg.style.top=top+'px';svg.style.overflow='hidden';
 var h='<defs><linearGradient id="cgx" x1="0" x2="1"><stop offset="0" stop-color="#B266FF"/><stop offset="1" stop-color="#5CC8FF"/></linearGradient></defs>';
 paths.forEach(function(p,i){var P=p.map(function(q){return[q[0]*G+G/2,q[1]*G+G/2];}),RAD=28,dd='M'+P[0][0]+' '+P[0][1];
  for(var k=1;k<P.length;k++){var a=P[k-1],b=P[k];if(k<P.length-1){var c=P[k+1];var l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),rr=Math.min(RAD,l1/2,l2/2);
   var p1=[b[0]-(b[0]-a[0])/l1*rr,b[1]-(b[1]-a[1])/l1*rr],p2=[b[0]+(c[0]-b[0])/l2*rr,b[1]+(c[1]-b[1])/l2*rr];dd+=' L'+p1[0]+' '+p1[1]+' Q'+b[0]+' '+b[1]+' '+p2[0]+' '+p2[1];}else dd+=' L'+b[0]+' '+b[1];}
  h+='<path class="b" d="'+dd+'"/>';h+='<path class="h" pathLength="1000" style="animation-delay:-'+(i*1.7%9).toFixed(1)+'s;animation-duration:'+(7+i%4)+'s" d="'+dd+'"/>';
  var a=P[0],z=P[P.length-1];h+='<circle class="n" r="5" cx="'+a[0]+'" cy="'+a[1]+'"/><circle class="n" r="5" cx="'+z[0]+'" cy="'+z[1]+'"/>';});
 svg.innerHTML=h;document.body.appendChild(svg);}
function later(ms){clearTimeout(timer);timer=setTimeout(build,ms);}
window.addEventListener('load',function(){later(1400);});later(1800);
var lw=document.documentElement.clientWidth;window.addEventListener('resize',function(){var w=document.documentElement.clientWidth;if(w!==lw){lw=w;later(300);}});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){later(1400);});})();
