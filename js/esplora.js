// Esplora: serra (drone) e vertical farm (binario) in 3D. Rendering illustrativo, valori di esempio.
const stage = document.getElementById('ex');
if (stage) start().catch(err => { console.error(err); fail(); });

function fail() { stage.classList.add('nogl'); }

async function start() {
  const T = await import('/js/vendor/three.module.min.js');
  const mob = matchMedia('(max-width: 760px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = stage.querySelector('canvas');
  let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: !mob, powerPreference: 'high-performance' }); }
  catch (e) { fail(); return; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, mob ? 1.5 : 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(); scene.background = new T.Color('#05061A');
  const cam = new T.PerspectiveCamera(mob ? 58 : 42, 1, .1, 120);
  scene.add(new T.HemisphereLight('#8C7BFF', '#0A0B20', 1.0));
  const key = new T.DirectionalLight('#C9D4FF', 1.2); key.position.set(-4, 8, 6); scene.add(key);
  const grid = new T.GridHelper(70, 70, '#3A3480', '#1C1A4A'); scene.add(grid);
  const floor = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshStandardMaterial({ color: '#080920', roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -.01; scene.add(floor);

  // ---------- materiali e helper condivisi ----------
  const M = {
    neon: new T.LineBasicMaterial({ color: '#8E7BFF', transparent: true, opacity: .75 }),
    neon2: new T.LineBasicMaterial({ color: '#5C8BFF', transparent: true, opacity: .35 }),
    tank: new T.MeshStandardMaterial({ color: '#2B2F66', metalness: .5, roughness: .4 }),
    bench: new T.MeshStandardMaterial({ color: '#1A1D45', metalness: .4, roughness: .5 }),
    leaf: new T.MeshStandardMaterial({ color: '#3FCF78', roughness: .55, emissive: '#0E5A2C', emissiveIntensity: .35, flatShading: true }),
    pot: new T.MeshStandardMaterial({ color: '#2A2550', roughness: .8 }),
    white: new T.MeshStandardMaterial({ color: '#E9ECFF', metalness: .2, roughness: .35 }),
    rail: new T.MeshStandardMaterial({ color: '#4A4F8A', metalness: .8, roughness: .3 }),
    pipe: new T.LineBasicMaterial({ color: '#5CC8FF', transparent: true, opacity: .8 }),
    box: new T.LineBasicMaterial({ color: '#5CF0C8' }),
  };
  const rnd = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(7);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const line = (g, pts, m) => { const l = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p => V(...p))), m); g.add(l); return l; };
  const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3();

  function plants(g, list, o) {
    const N = mob ? Math.max(3, o.n - 2) : o.n;
    const leafG = new T.IcosahedronGeometry(o.leaf, 0), potG = new T.CylinderGeometry(.13 * o.pot, .1 * o.pot, .2 * o.pot, 8);
    const pots = new T.InstancedMesh(potG, M.pot, list.length), leaves = new T.InstancedMesh(leafG, M.leaf, list.length * N);
    let li = 0;
    list.forEach(([x, y, z], i) => {
      m4.compose(v.set(x, y, z), q.identity(), sc.set(1, 1, 1)); pots.setMatrixAt(i, m4);
      for (let n = 0; n < N; n++) {
        const a = n / N * Math.PI * 2 + rnd(), rr = o.spread * (.5 + rnd() * .5), hh = y + o.h + rnd() * o.h * .8;
        q.setFromEuler(new T.Euler(rnd() * 3, rnd() * 3, rnd() * 3)); const s = .6 + rnd() * .35;
        m4.compose(v.set(x + Math.cos(a) * rr, hh, z + Math.sin(a) * rr), q, sc.set(s, s * o.flat, s)); leaves.setMatrixAt(li++, m4);
      }
    });
    g.add(pots, leaves);
    leaves.userData = { per: N, list, kind: o.kind }; pots.userData = { per: 1, list, kind: o.kind };
    return [leaves, pots];
  }
  function screen(g, pos, ry) {
    const s = new T.Group(); s.position.set(...pos); s.rotation.y = ry; g.add(s);
    s.add(new T.Mesh(new T.BoxGeometry(1.5, .95, .05), new T.MeshStandardMaterial({ color: '#12143A' })));
    const f = new T.Mesh(new T.PlaneGeometry(1.4, .85), new T.MeshBasicMaterial({ color: '#141A55' })); f.position.z = .03; s.add(f);
    const pts = []; for (let k = 0; k <= 20; k++) pts.push(V(-.62 + k * .062, -.25 + Math.sin(k * .6) * .1 + k * .016, .04));
    s.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#5CF0C8' })));
    for (let k = 0; k < 6; k++) { const b = new T.Mesh(new T.PlaneGeometry(.08, .1 + k * .04), new T.MeshBasicMaterial({ color: '#B266FF' })); b.position.set(.2 + k * .08, .1 + k * .02, .04); s.add(b); }
    const st = new T.Mesh(new T.BoxGeometry(.06, pos[1], .06), M.tank); st.position.set(pos[0], pos[1] / 2, pos[2]); g.add(st);
  }
  function tank(g, x, z, c) {
    const tk = new T.Mesh(new T.CylinderGeometry(.32, .32, 1.1, 24), M.tank); tk.position.set(x, .55, z); g.add(tk);
    const lv = new T.Mesh(new T.CylinderGeometry(.325, .325, .5, 24, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .45 })); lv.position.set(x, .35, z); g.add(lv);
    return lv;
  }
  function fan(g, pos, ry) {
    const f = new T.Group(); f.position.set(...pos); f.rotation.y = ry; g.add(f);
    f.add(new T.Mesh(new T.BoxGeometry(1.1, 1.1, .2), M.tank));
    const fr = new T.Mesh(new T.TorusGeometry(.42, .03, 8, 40), new T.MeshBasicMaterial({ color: '#B266FF' })); fr.position.z = .11; f.add(fr);
    const bl = new T.Group(); bl.position.z = .12; f.add(bl);
    for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.BoxGeometry(.08, .7, .02), new T.MeshBasicMaterial({ color: '#8E7BFF' })); b.rotation.z = k * Math.PI / 4; bl.add(b); }
    return bl;
  }
  function mist(g, cx, cy, cz, w, d) {
    const G = new T.BufferGeometry(), P = [], base = [];
    for (let k = 0; k < (mob ? 260 : 520); k++) { const p = [cx + (rnd() - .5) * w, cy + rnd() * 2, cz + (rnd() - .5) * d]; P.push(...p); base.push(p); }
    G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    const pts = new T.Points(G, new T.PointsMaterial({ color: '#9FD8FF', size: .045, transparent: true, opacity: .15, depthWrite: false })); g.add(pts);
    pts.userData.base = base; return pts;
  }
  function cone(g, rad, h) {
    const c = new T.Group(); g.add(c);
    const m = new T.Mesh(new T.ConeGeometry(rad, h, 40, 1, true), new T.MeshBasicMaterial({ color: '#5CC8FF', transparent: true, opacity: .09, side: T.DoubleSide, depthWrite: false }));
    m.position.y = -h / 2; c.add(m);
    const e = new T.LineSegments(new T.EdgesGeometry(new T.ConeGeometry(rad, h, 12, 1, true)), new T.LineBasicMaterial({ color: '#5CC8FF', transparent: true, opacity: .35 })); e.position.y = -h / 2; c.add(e);
    const ring = new T.Mesh(new T.RingGeometry(rad * .96, rad * 1.02, 64), new T.MeshBasicMaterial({ color: '#5CC8FF', transparent: true, opacity: .8, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -h + .02; c.add(ring);
    c.userData.ring = ring; return c;
  }
  // particelle che scorrono lungo un tubo (polilinea)
  function flow(g, pts, n) {
    const path = new T.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new T.LineCurve3(V(...pts[i]), V(...pts[i + 1])));
    const dots = []; const geo = new T.SphereGeometry(.03, 8, 6), mat = new T.MeshBasicMaterial({ color: '#9FE8FF', transparent: true, opacity: 0 });
    for (let i = 0; i < n; i++) { const d = new T.Mesh(geo, mat); g.add(d); dots.push(d); }
    return { path, dots, mat };
  }
  function stepFlow(f, t, on) {
    f.mat.opacity += ((on ? .95 : 0) - f.mat.opacity) * .08;
    if (f.mat.opacity < .02) return;
    f.dots.forEach((d, i) => d.position.copy(f.path.getPointAt(((t * .00012) + i / f.dots.length) % 1)));
  }
  const selBox = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: '#FFFFFF' }));
  selBox.visible = false; scene.add(selBox);

  // ---------- SERRA ----------
  function makeSerra() {
    const g = new T.Group(); scene.add(g);
    const L = 24, Wd = 10, Hw = 3.2, Hr = 5.2;
    const prof = [[-Wd / 2, 0], [-Wd / 2, Hw], [0, Hr], [Wd / 2, Hw], [Wd / 2, 0]];
    for (let z = 4; z >= -L + 4; z -= 3) line(g, prof.map(([x, y]) => [x, y, z]), M.neon);
    for (const [x, y] of prof) line(g, [[x, y, 4], [x, y, -L + 4]], M.neon2);
    const glass = new T.MeshBasicMaterial({ color: '#5C6BFF', transparent: true, opacity: .045, side: T.DoubleSide, depthWrite: false });
    const roofL = Math.hypot(Wd / 2, Hr - Hw);
    for (const sg of [-1, 1]) {
      const wall = new T.Mesh(new T.PlaneGeometry(L, Hw), glass); wall.rotation.y = Math.PI / 2; wall.position.set(sg * Wd / 2, Hw / 2, 4 - L / 2); g.add(wall);
      const rg = new T.Group(); rg.position.set(sg * Wd / 4, (Hw + Hr) / 2, 4 - L / 2); rg.rotation.z = -sg * Math.atan2(Hr - Hw, Wd / 2);
      const roof = new T.Mesh(new T.PlaneGeometry(roofL, L), glass); roof.rotation.x = -Math.PI / 2; rg.add(roof); g.add(rg);
    }
    const benches = [-3, 0, 3], BL = 18, z0 = 2.5, list = [];
    const edge = new T.MeshBasicMaterial({ color: '#5C8BFF' });
    for (const bx of benches) {
      const b = new T.Mesh(new T.BoxGeometry(1.5, .08, BL), M.bench); b.position.set(bx, .82, z0 - BL / 2); g.add(b);
      const e = new T.Mesh(new T.BoxGeometry(1.52, .015, BL), edge); e.position.set(bx, .78, z0 - BL / 2); g.add(e);
      for (const lx of [-.6, .6]) for (const lz of [z0 - .3, z0 - BL + .3]) { const leg = new T.Mesh(new T.BoxGeometry(.05, .8, .05), M.bench); leg.position.set(bx + lx, .4, lz); g.add(leg); }
      for (const px of [-.35, .35]) for (let k = 0; k < 28; k++) list.push([bx + px, .96, z0 - .4 - k * .63]);
    }
    const pick = plants(g, list, { leaf: .13, pot: 1, n: 6, h: .14, spread: .14, flat: .75, kind: 'serra' });
    const lvF = [tank(g, 3.7, 3.4, '#5CC8FF'), tank(g, 4.45, 3.4, '#B266FF')];
    line(g, [[3.7, .3, 3.4], [3.2, .3, 2.9], [-3, .3, 2.9]], M.pipe);
    for (const bx of benches) line(g, [[bx, .3, 2.9], [bx, .88, 2.5], [bx, .88, z0 - BL]], M.pipe);
    const flows = [flow(g, [[3.7, .3, 3.4], [3.2, .3, 2.9], [0, .3, 2.9], [0, .88, 2.5], [0, .88, -8]], mob ? 10 : 18), flow(g, [[3.2, .3, 2.9], [3, .3, 2.9], [3, .88, 2.5], [3, .88, -8]], mob ? 8 : 14)];
    const fb = fan(g, [Wd / 2 - .05, 2.3, -8], -Math.PI / 2);
    const ms = mist(g, Wd / 2 - 2, 1.4, -8, 3.5, 4);
    screen(g, [-Wd / 2 + .7, 1.7, -3.2], Math.PI / 2.6);
    const portal = new T.Group(); portal.position.set(0, 2.3, -19.6); g.add(portal);
    portal.add(new T.Mesh(new T.TorusGeometry(1.1, .05, 12, 64), new T.MeshBasicMaterial({ color: '#C7CCFF' })));
    const pin = new T.Mesh(new T.CircleGeometry(1.05, 48), new T.MeshBasicMaterial({ color: '#7A3CFF', transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false })); portal.add(pin);
    // base di ricarica
    const bp = [4.4, 0, -1.2];
    const pad = new T.Mesh(new T.CylinderGeometry(.55, .6, .08, 40), new T.MeshStandardMaterial({ color: '#1C1F4C', metalness: .6, roughness: .3 })); pad.position.set(bp[0], .04, bp[2]); g.add(pad);
    for (const rr of [.46, .26]) { const rg = new T.Mesh(new T.RingGeometry(rr - .025, rr, 48), new T.MeshBasicMaterial({ color: '#5CF0C8', side: T.DoubleSide })); rg.rotation.x = -Math.PI / 2; rg.position.set(bp[0], .085, bp[2]); g.add(rg); }
    const beam = new T.Mesh(new T.CylinderGeometry(.46, .46, 1.2, 40, 1, true), new T.MeshBasicMaterial({ color: '#5CF0C8', transparent: true, opacity: .06, side: T.DoubleSide, depthWrite: false })); beam.position.set(bp[0], .64, bp[2]); g.add(beam);
    // drone
    const dr = new T.Group(); dr.scale.setScalar(1.8); g.add(dr);
    dr.add(new T.Mesh(new T.BoxGeometry(.36, .1, .26), M.white));
    const top = new T.Mesh(new T.BoxGeometry(.24, .05, .18), new T.MeshBasicMaterial({ color: '#7F6BFF' })); top.position.y = .07; dr.add(top);
    const props = [];
    for (const [ax, az] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const arm = new T.Mesh(new T.BoxGeometry(.42, .03, .04), M.white); arm.position.set(ax * .17, 0, az * .14); arm.rotation.y = -Math.atan2(az * .14, ax * .17); dr.add(arm);
      const hub = new T.Mesh(new T.CylinderGeometry(.03, .03, .06, 10), M.white); hub.position.set(ax * .34, .04, az * .28); dr.add(hub);
      const disc = new T.Mesh(new T.CircleGeometry(.17, 32), new T.MeshBasicMaterial({ color: '#B9C8FF', transparent: true, opacity: .18, side: T.DoubleSide })); disc.rotation.x = -Math.PI / 2; disc.position.set(ax * .34, .08, az * .28); dr.add(disc);
      const rr = new T.Mesh(new T.RingGeometry(.165, .175, 32), new T.MeshBasicMaterial({ color: '#8E7BFF', side: T.DoubleSide })); rr.rotation.x = -Math.PI / 2; rr.position.copy(disc.position); dr.add(rr);
      const p = new T.Group(); p.position.set(ax * .34, .085, az * .28); dr.add(p); props.push(p);
      const blade = new T.Mesh(new T.BoxGeometry(.32, .006, .03), new T.MeshBasicMaterial({ color: '#E9ECFF' })); p.add(blade);
      const led = new T.Mesh(new T.SphereGeometry(.018, 8, 8), new T.MeshBasicMaterial({ color: ax > 0 ? '#5CF0C8' : '#FF5C8A' })); led.position.set(ax * .34, -.01, az * .28); dr.add(led);
    }
    const gim = new T.Mesh(new T.SphereGeometry(.06, 16, 12), new T.MeshStandardMaterial({ color: '#20234F' })); gim.position.y = -.09; dr.add(gim);
    const lens = new T.Mesh(new T.CircleGeometry(.03, 16), new T.MeshBasicMaterial({ color: '#5CC8FF' })); lens.rotation.x = Math.PI / 2; lens.position.y = -.15; dr.add(lens);
    const cn = cone(g, .75, 1.15);
    const flight = new T.CatmullRomCurve3([V(bp[0], .45, bp[2]), V(3.6, 2.2, .6), V(1.4, 2.55, 1.8), V(0, 2.55, .2), V(0, 2.55, -4), V(-3, 2.55, -7), V(-3, 2.55, -12), V(0, 2.8, -13), V(3, 2.55, -10), V(3, 2.4, -4), V(bp[0], .45, bp[2])], true);
    const path = new T.Line(new T.BufferGeometry().setFromPoints(flight.getPoints(200)), new T.LineDashedMaterial({ color: '#5CF0C8', dashSize: .14, gapSize: .12, transparent: true, opacity: .55 }));
    path.computeLineDistances(); g.add(path);
    const scanP = V(0, 2.55, .2);
    const boxes = [];
    for (const [x, , z] of list.filter(([x, , z]) => Math.abs(x) < .5 && Math.hypot(x - scanP.x, z - scanP.z) < .7)) { const b = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.42, .5, .42)), M.box); b.position.set(x, 1.2, z); b.visible = false; g.add(b); boxes.push(b); }
    let u = .18; const dPos = scanP.clone();
    return {
      g, pick, label: 'serra', species: 'Basilico',
      cams: [
        { p: [-6.6, 5.4, 9.8], t: [.9, 1.2, -2.6] },
        { p: [-3.8, 4.3, 5.4], t: [-.4, 1.5, -.4] },
        { p: [-.8, 3.3, 8.4], t: [2.6, .8, 1.4] },
        { p: [-2.6, 3.1, .8], t: [1.8, 2.0, -10] },
      ],
      hs: [
        { k: 'NEX · drone autonomo', t: 'Osserva e comprende', c: '#5CF0C8', pos: () => dr.position.clone().add(V(0, .2, 0)), steps: [0, 1], big: 1,
          d: 'Quadricottero con telecamera: sorvola le colture basse oppure vola tra i filari di quelle alte, come il pomodoro, e torna da solo alla base.', go: ['/prodotti/#nx', 'Scopri NEX'] },
        { k: 'Base di ricarica', t: 'Ricarica automatica', c: '#5CF0C8', pos: () => V(bp[0], .3, bp[2]), steps: [0],
          d: 'Il drone atterra e si ricarica da solo: lavora in autonomia, senza interventi manuali.', go: ['/prodotti/#nx', 'Scopri NEX'] },
        { k: 'Ricerca', t: 'Dati per la sperimentazione', c: '#FF8FD0', pos: () => V(-Wd / 2 + .7, 2.35, -3.2), steps: [0, 1],
          d: 'Misure, immagini e decisioni restano registrate: dati pronti per prove sperimentali e attività di ricerca.', go: ['/ricerca/', 'Vai alla ricerca'] },
        { k: 'NEX-F', t: 'Nutrizione', c: '#5CC8FF', pos: () => V(4.05, 1.2, 3.4), steps: [2], l: 1,
          d: 'Dosa fertilizzanti e correttori di pH nella soluzione nutritiva, in base allo stato della coltura.', go: ['/prodotti/#moduli', 'I moduli'] },
        { k: 'NEX-I', t: 'Irrigazione', c: '#5CC8FF', pos: () => V(3, .9, 2.45), steps: [2],
          d: 'Regola volumi e turni irrigui in base all’umidità del substrato e al drenaggio.', go: ['/prodotti/#moduli', 'I moduli'] },
        { k: 'NEX-C', t: 'Clima', c: '#B985FF', pos: () => V(Wd / 2 - .2, 2.3, -8), steps: [3], l: 1,
          d: 'Gestisce ventilazione e nebulizzazione per mantenere temperatura, umidità e VPD nei valori ottimali.', go: ['/prodotti/#moduli', 'I moduli'] },
        { k: 'Simulazione', t: 'Gestisci tu la serra', c: '#C7CCFF', pos: () => V(0, 2.3, -19.4), steps: [3],
          d: 'Una breve simulazione: mantieni EC, pH e VPD nei valori ottimali mentre le condizioni cambiano.', go: ['/gioco/', 'Prova la simulazione'] },
      ],
      anim(t, dt, step) {
        // drone: in volo nel passo 1, in hovering sulla pianta negli altri
        if (step === 0 && !reduce) { u = (u + dt * .000032) % 1; dPos.copy(flight.getPointAt(u)); }
        else dPos.lerp(scanP, Math.min(1, dt * .002));
        dr.position.copy(dPos); dr.position.y += Math.sin(t * .003) * .03;
        if (step === 0) { const ah = flight.getTangentAt(u); dr.rotation.y += ((Math.atan2(ah.x, ah.z) - Math.PI / 2) - dr.rotation.y) * .05; }
        props.forEach((p, i) => p.rotation.y = t * .06 * (i % 2 ? 1 : -1));
        const over = dr.position.y > 1.8;
        cn.visible = over; cn.position.set(dr.position.x, dr.position.y - .25, dr.position.z);
        cn.userData.ring.material.opacity = .45 + .4 * Math.sin(t * .006);
        boxes.forEach(b => b.visible = step === 1 && dr.position.distanceTo(scanP) < .2);
        fb.rotation.z += dt * (step === 3 ? .02 : .004);
        ms.material.opacity += ((step === 3 ? .6 : .12) - ms.material.opacity) * .05;
        const pa = ms.geometry.attributes.position, B = ms.userData.base;
        for (let i = 0; i < B.length; i++) pa.setY(i, B[i][1] + ((t * .0004 + i * .37) % 1) * .6);
        pa.needsUpdate = true;
        flows.forEach(f => stepFlow(f, t, step >= 2));
        lvF.forEach(l => l.material.opacity = step === 2 ? .45 + .3 * Math.sin(t * .008) : .45);
        pin.material.opacity = .18 + .1 * Math.sin(t * .003); portal.rotation.z = t * .0002;
      },
    };
  }

  // ---------- VERTICAL FARM ----------
  function makeVF() {
    const g = new T.Group(); scene.add(g);
    const RL = 16, RW = 9, RH = 5;
    const c4 = [[-RW / 2, 0], [-RW / 2, RH], [RW / 2, RH], [RW / 2, 0]];
    for (let z = 4; z >= -RL + 4; z -= 4) line(g, c4.map(([x, y]) => [x, y, z]), M.neon2);
    for (const [x, y] of c4) line(g, [[x, y, 4], [x, y, -RL + 4]], M.neon);
    const racks = [-2.6, 2.6], tiers = [.55, 1.45, 2.35, 3.25], DL = 13, z0 = 2.5, list = [];
    const frame = new T.MeshStandardMaterial({ color: '#2A2E66', metalness: .7, roughness: .3 });
    for (const rx of racks) {
      for (const px of [-.6, .6]) for (let k = 0; k <= 4; k++) { const p = new T.Mesh(new T.BoxGeometry(.05, 4.0, .05), frame); p.position.set(rx + px, 2.0, z0 - k * DL / 4); g.add(p); }
      for (const ty of tiers) {
        const tray = new T.Mesh(new T.BoxGeometry(1.25, .07, DL), M.bench); tray.position.set(rx, ty, z0 - DL / 2); g.add(tray);
        const led = new T.Mesh(new T.BoxGeometry(.14, .03, DL - .4), new T.MeshBasicMaterial({ color: '#E07BFF' })); led.position.set(rx, ty + .8, z0 - DL / 2); g.add(led);
        const glow = new T.Mesh(new T.PlaneGeometry(1.2, DL - .4), new T.MeshBasicMaterial({ color: '#C060FF', transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide })); glow.rotation.x = -Math.PI / 2; glow.position.set(rx, ty + .05, z0 - DL / 2); g.add(glow);
        const side = rx < 0 ? 1 : -1;
        const rail = new T.Mesh(new T.BoxGeometry(.04, .04, DL), M.rail); rail.position.set(rx + side * .66, ty + .7, z0 - DL / 2); g.add(rail);
        for (const px of [-.3, 0, .3]) for (let k = 0; k < 22; k++) list.push([rx + px, ty + .07, z0 - .3 - k * .58]);
      }
    }
    const pick = plants(g, list, { leaf: .1, pot: .6, n: 5, h: .07, spread: .1, flat: .55, kind: 'vf' });
    const units = [];
    const defs = [[0, 2, -1.2, 1], [0, 0, -5.5, 0], [1, 1, -3.2, 0], [1, 3, .2, 0], [0, 1, -8, 0], [1, 2, -7, 0], [0, 3, -3, 0], [1, 0, -9, 0]];
    let main;
    for (const [ri, ti, z, isMain] of defs) {
      const rx = racks[ri], ty = tiers[ti], side = rx < 0 ? 1 : -1;
      const u = new T.Group(); u.position.set(rx + side * .52, ty + .62, z); g.add(u);
      u.add(new T.Mesh(new T.BoxGeometry(.3, .14, .26), M.white));
      const band = new T.Mesh(new T.BoxGeometry(.31, .03, .27), new T.MeshBasicMaterial({ color: '#7F6BFF' })); band.position.y = -.03; u.add(band);
      const ln = new T.Mesh(new T.CircleGeometry(.035, 16), new T.MeshBasicMaterial({ color: '#5CC8FF' })); ln.rotation.x = Math.PI / 2; ln.position.y = -.075; u.add(ln);
      const c = cone(g, .42, .48); c.visible = false;
      const o = { u, c, z0: z, side, ty, rx, ph: rnd() * 6 }; units.push(o); if (isMain) main = o;
    }
    const boxes = [];
    for (const [px, py, pz] of list.filter(([px, py, pz]) => Math.abs(py - main.ty - .07) < .01 && Math.abs(px - main.rx) < .4 && Math.abs(pz - main.z0) < .5)) { const b = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.26, .26, .26)), M.box); b.position.set(px, main.ty + .22, pz); b.visible = false; g.add(b); boxes.push(b); }
    const lvF = [tank(g, 3.95, 2.2, '#5CC8FF'), tank(g, 3.95, 1.45, '#B266FF')];
    line(g, [[3.95, .25, 2.6], [3.6, .25, 3.0], [-2.6, .25, 3.0]], M.pipe);
    for (const rx of racks) line(g, [[rx, .25, 3.0], [rx, 3.3, 3.0]], M.pipe);
    const flows = [flow(g, [[3.95, .25, 2.6], [3.6, .25, 3.0], [2.6, .25, 3.0], [2.6, 3.3, 3.0]], mob ? 8 : 14), flow(g, [[3.6, .25, 3.0], [-2.6, .25, 3.0], [-2.6, 3.3, 3.0]], mob ? 10 : 18)];
    const hv = new T.Group(); hv.position.set(0, 4.2, -RL + 4.05); g.add(hv);
    hv.add(new T.Mesh(new T.BoxGeometry(2.4, .6, .3), M.tank));
    for (let k = 0; k < 8; k++) { const sl = new T.Mesh(new T.BoxGeometry(2.1, .02, .02), new T.MeshBasicMaterial({ color: '#8E7BFF' })); sl.position.set(0, -.2 + k * .055, .16); hv.add(sl); }
    const ms = mist(g, 0, 2.8, -RL + 5.5, 2.4, 3);
    screen(g, [-1.0, 1.4, -RL + 4.3], .25);
    const mp = () => main.u.position.clone();
    return {
      g, pick, label: 'vf', species: 'Lattuga',
      cams: [
        { p: [2.4, 3.9, 11.2], t: [-.6, 1.8, -3] },
        { p: [.7, 3.2, 1.8], t: [-2.1, 2.6, -1.2] },
        { p: [-.6, 3.0, 8.6], t: [3.0, 1.4, 1.8] },
        { p: [0, 2.6, -1.5], t: [0, 3.4, -11.9] },
      ],
      hs: [
        { k: 'NEX · su binario', t: 'Osserva e comprende ogni livello', c: '#5CF0C8', pos: () => mp().add(V(0, .15, 0)), steps: [0, 1], big: 1, l: 1,
          d: 'Un’unità NEX per livello scorre lungo lo scaffale e osserva ogni pianta da vicino, senza disturbare la coltura.', go: ['/prodotti/#nx', 'Scopri NEX'] },
        { k: 'Ricerca', t: 'Dati per la sperimentazione', c: '#FF8FD0', pos: () => V(-1.0, 1.95, -RL + 4.3), steps: [1],
          d: 'Misure, immagini e decisioni restano registrate: dati pronti per prove sperimentali e attività di ricerca.', go: ['/ricerca/', 'Vai alla ricerca'] },
        { k: 'NEX-F', t: 'Nutrizione', c: '#5CC8FF', pos: () => V(3.95, 1.2, 1.85), steps: [2], l: 1,
          d: 'Dosa fertilizzanti e correttori di pH nella soluzione nutritiva, in base allo stato della coltura.', go: ['/prodotti/#moduli', 'I moduli'] },
        { k: 'NEX-I', t: 'Irrigazione', c: '#5CC8FF', pos: () => V(2.6, 2.6, 3.0), steps: [2],
          d: 'Regola turni e volumi della soluzione verso ogni livello dello scaffale.', go: ['/prodotti/#moduli', 'I moduli'] },
        { k: 'NEX-C', t: 'Clima', c: '#B985FF', pos: () => V(0, 4.2, -RL + 4.05), steps: [3],
          d: 'Gestisce ventilazione e nebulizzazione per mantenere temperatura, umidità e VPD nei valori ottimali.', go: ['/prodotti/#moduli', 'I moduli'] },
        { k: 'Simulazione', t: 'Gestisci tu la coltura', c: '#C7CCFF', pos: () => V(-1.0, 2.3, -RL + 4.3), steps: [3], l: 1,
          d: 'Una breve simulazione: mantieni EC, pH e VPD nei valori ottimali mentre le condizioni cambiano.', go: ['/gioco/', 'Prova la simulazione'] },
      ],
      anim(t, dt, step) {
        for (const o of units) {
          const scan = o === main && step === 1;
          const target = scan ? o.z0 : o.z0 + (reduce ? 0 : Math.sin(t * .00025 + o.ph) * 2.2);
          o.u.position.z += (target - o.u.position.z) * Math.min(1, dt * .004);
          o.c.visible = scan || (step === 0 && o === main);
          o.c.position.set(o.u.position.x - o.side * .15, o.u.position.y - .07, o.u.position.z);
          o.c.userData.ring.material.opacity = .45 + .4 * Math.sin(t * .006);
        }
        boxes.forEach(b => b.visible = step === 1 && Math.abs(main.u.position.z - main.z0) < .1);
        ms.material.opacity += ((step === 3 ? .6 : .1) - ms.material.opacity) * .05;
        const pa = ms.geometry.attributes.position, B = ms.userData.base;
        for (let i = 0; i < B.length; i++) pa.setY(i, B[i][1] - ((t * .0004 + i * .37) % 1) * .8);
        pa.needsUpdate = true;
        flows.forEach(f => stepFlow(f, t, step >= 2));
        lvF.forEach(l => l.material.opacity = step === 2 ? .45 + .3 * Math.sin(t * .008) : .45);
      },
    };
  }

  // ---------- contenuti del percorso (valori di esempio) ----------
  const STEPS = {
    serra: [
      { h: 'Il drone sorvola le colture', p: 'Decolla in autonomia dalla base, sorvola i bancali e acquisisce immagini, mentre i sensori misurano substrato, soluzione nutritiva e clima.', v: [['EC', '1,42 mS/cm'], ['Substrato', '41 %'], ['VPD', '1,45 kPa']] },
      { h: 'NEX legge ogni pianta', p: 'L’intelligenza artificiale riconosce specie e stadio di crescita e confronta le misure con gli intervalli ottimali della coltura. Tocca una pianta per vederne la scheda.', v: [['EC', '1,42 ↓', 'bad'], ['Substrato', '41 % ↓', 'bad'], ['VPD', '1,45 ↑', 'bad']] },
      { h: 'Un piano d’intervento', p: 'NEX calcola le correzioni per nutrizione, irrigazione e clima, coordinate tra loro.', v: [['NEX-F', 'A+B 14 mL'], ['NEX-I', '180 mL/pianta'], ['NEX-C', 'nebulizz. 40 s']] },
      { h: 'Valori di nuovo ottimali', p: 'I moduli eseguono le correzioni e NEX ne verifica l’effetto con una nuova misura. Poi il ciclo ricomincia.', v: [['EC', '1,81 ✓', 'ok'], ['Substrato', '57 % ✓', 'ok'], ['VPD', '1,08 ✓', 'ok']] },
    ],
    vf: [
      { h: 'NEX scorre su ogni livello', p: 'Un’unità per livello si muove sul binario e acquisisce immagini delle piante, mentre i sensori misurano soluzione nutritiva e clima.', v: [['EC', '1,42 mS/cm'], ['pH', '6,30'], ['VPD', '1,45 kPa']] },
      { h: 'NEX legge ogni livello', p: 'L’intelligenza artificiale riconosce stadio di crescita e anomalie e confronta le misure con gli intervalli ottimali. Tocca una pianta per vederne la scheda.', v: [['EC', '1,42 ↓', 'bad'], ['pH', '6,30 ↑', 'bad'], ['VPD', '1,45 ↑', 'bad']] },
      { h: 'Un piano d’intervento', p: 'NEX calcola le correzioni per soluzione nutritiva, irrigazione e clima, coordinate tra loro.', v: [['NEX-F', 'A+B 14 mL · acido 3 mL'], ['NEX-I', 'irrigazione 2 min'], ['NEX-C', 'nebulizz. 40 s']] },
      { h: 'Valori di nuovo ottimali', p: 'I moduli eseguono le correzioni e NEX ne verifica l’effetto con una nuova misura. Poi il ciclo ricomincia.', v: [['EC', '1,81 ✓', 'ok'], ['pH', '5,9 ✓', 'ok'], ['VPD', '1,08 ✓', 'ok']] },
    ],
  };
  const NAMES = ['Osserva', 'Comprende', 'Decide', 'Agisce'];

  // ---------- stato e interfaccia ----------
  const envs = { serra: makeSerra(), vf: makeVF() };
  const qs = new URLSearchParams(location.search);
  let env = qs.get('ambiente') === 'vf' ? 'vf' : 'serra';
  let step = Math.max(0, Math.min(3, (parseInt(qs.get('passo'), 10) || 1) - 1));
  let mode = 'guided', playing = !reduce, stepT = 0;
  const $ = s => stage.querySelector(s);
  const hsBox = $('.ex-hs'), panel = $('.ex-panel'), info = $('.ex-info'), pcard = $('.ex-plant');
  const camPos = new T.Vector3(), camTgt = new T.Vector3(), fromP = new T.Vector3(), fromT = new T.Vector3(), toP = new T.Vector3(), toT = new T.Vector3();
  let tween = 1;
  // orbita libera
  const orb = { th: 0, ph: 0, rad: 10, tgt: new T.Vector3() };

  function camFor(i) {
    const c = envs[env].cams[i]; const p = V(...c.p), t = V(...c.t);
    if (mob) p.sub(t).multiplyScalar(1.22).add(t);
    return [p, t];
  }
  function goCam(i, instant) {
    const [p, t] = camFor(i);
    fromP.copy(camPos); fromT.copy(camTgt); toP.copy(p); toT.copy(t); tween = instant ? 1 : 0;
    if (instant) { camPos.copy(p); camTgt.copy(t); }
  }
  function renderPanel() {
    const s = STEPS[env][step];
    panel.querySelector('.ex-st').textContent = `Passo ${step + 1} · ${NAMES[step]}`;
    panel.querySelector('h3').textContent = s.h;
    panel.querySelector('p').textContent = s.p;
    panel.querySelector('.rw').innerHTML = s.v.map(([k, val, c]) => `<div class="${c || ''}">${k}<b>${val}</b></div>`).join('');
    stage.querySelectorAll('.ex-steps button').forEach((b, i) => { b.classList.toggle('on', i === step); b.classList.toggle('done', i < step); b.setAttribute('aria-current', i === step ? 'step' : 'false'); });
    panel.classList.remove('in'); void panel.offsetWidth; panel.classList.add('in');
  }
  function buildHotspots() {
    hsBox.innerHTML = '';
    envs[env].hs.forEach((h, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ex-dot' + (h.big ? ' big' : '');
      b.style.setProperty('--c', h.c); b.dataset.i = i;
      b.innerHTML = `<i></i><span class="lb"><small>${h.k}</small><b>${h.t}</b></span>`;
      b.setAttribute('aria-label', `${h.k}: ${h.t}`);
      b.addEventListener('click', e => { e.stopPropagation(); openInfo(h); });
      hsBox.appendChild(b); h.el = b;
    });
  }
  function openInfo(h) {
    pauseAuto();
    info.style.setProperty('--c', h.c);
    info.querySelector('.ex-st').textContent = h.k;
    info.querySelector('h3').textContent = h.t;
    info.querySelector('p').textContent = h.d;
    const a = info.querySelector('a'); a.href = h.go[0]; a.textContent = h.go[1] + ' →';
    info.hidden = false; pcard.hidden = true;
  }
  function setEnv(e, keepStep) {
    env = e;
    for (const k in envs) envs[k].g.visible = k === env;
    stage.querySelectorAll('.ex-env button').forEach(b => b.setAttribute('aria-pressed', b.dataset.env === env ? 'true' : 'false'));
    scene.fog = env === 'vf' ? new T.Fog('#05061A', 12, 34) : new T.Fog('#05061A', 14, 40);
    if (!keepStep) step = 0;
    info.hidden = true; pcard.hidden = true; selBox.visible = false;
    buildHotspots(); renderPanel(); setMode('guided'); goCam(step, true);
    const u = new URL(location.href); u.searchParams.set('ambiente', env); history.replaceState(null, '', u);
  }
  function setStep(i) {
    step = (i + 4) % 4; stepT = 0; renderPanel(); info.hidden = true;
    if (step !== 1) { pcard.hidden = true; selBox.visible = false; }
    if (mode === 'guided') goCam(step); else { const [, t] = camFor(step); orb.tgt.copy(t); }
  }
  function setMode(m) {
    mode = m;
    stage.querySelectorAll('.ex-mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false'));
    stage.classList.toggle('free', mode === 'free');
    if (mode === 'free') {
      pauseAuto();
      const off = camPos.clone().sub(camTgt); orb.rad = off.length(); orb.th = Math.atan2(off.x, off.z); orb.ph = Math.acos(off.y / orb.rad); orb.tgt.copy(camTgt);
    } else goCam(step);
  }
  function pauseAuto() { playing = false; $('.ex-play').setAttribute('aria-pressed', 'false'); $('.ex-play').setAttribute('aria-label', 'Avvia il percorso automatico'); }
  function togglePlay() { playing = !playing; if (playing && mode !== 'guided') setMode('guided'); $('.ex-play').setAttribute('aria-pressed', playing ? 'true' : 'false'); $('.ex-play').setAttribute('aria-label', playing ? 'Metti in pausa' : 'Avvia il percorso automatico'); stepT = 0; }

  stage.querySelectorAll('.ex-env button').forEach(b => b.addEventListener('click', () => { if (b.dataset.env !== env) setEnv(b.dataset.env); }));
  stage.querySelectorAll('.ex-mode button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  stage.querySelectorAll('.ex-steps button').forEach((b, i) => b.addEventListener('click', () => { pauseAuto(); setStep(i); }));
  $('.ex-prev').addEventListener('click', () => { pauseAuto(); setStep(step - 1); });
  $('.ex-next').addEventListener('click', () => { pauseAuto(); setStep(step + 1); });
  $('.ex-play').addEventListener('click', togglePlay);
  info.querySelector('.x').addEventListener('click', () => info.hidden = true);
  pcard.querySelector('.x').addEventListener('click', () => { pcard.hidden = true; selBox.visible = false; });
  stage.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight') { pauseAuto(); setStep(step + 1); }
    else if (e.key === 'ArrowLeft') { pauseAuto(); setStep(step - 1); }
    else if (e.key === 'Escape') { info.hidden = true; pcard.hidden = true; selBox.visible = false; }
  });

  // trascinamento: ruota la vista (passa in esplorazione libera); tocco senza trascinare: seleziona una pianta
  const ptrs = new Map(); let drag = null, pinch = 0;
  cv.addEventListener('pointerdown', e => {
    ptrs.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId);
    if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, moved: false };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (mode !== 'free') setMode('free'); orb.rad = Math.max(2, Math.min(20, orb.rad * pinch / d)); pinch = d; return; }
    if (!drag) return;
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.moved = true; if (mode !== 'free') setMode('free'); }
    if (drag.moved) { orb.th -= dx * .005; orb.ph = Math.max(.25, Math.min(1.45, orb.ph - dy * .004)); }
  });
  const up = e => {
    ptrs.delete(e.pointerId);
    if (drag && !drag.moved && e.type === 'pointerup') pickAt(e.clientX, e.clientY);
    if (ptrs.size === 0) drag = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if (mode !== 'free') return; e.preventDefault(); orb.rad = Math.max(2, Math.min(20, orb.rad * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });

  const ray = new T.Raycaster(), ndc = new T.Vector2();
  const STAGES = ['vegetativo', 'vegetativo avanzato', 'pre-raccolta'];
  function pickAt(x, y) {
    const rc = cv.getBoundingClientRect();
    ndc.set((x - rc.left) / rc.width * 2 - 1, -((y - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(envs[env].pick, false)[0];
    if (!hit) return;
    const ud = hit.object.userData, idx = Math.floor(hit.instanceId / ud.per), [px, py, pz] = ud.list[idx];
    const big = env === 'serra';
    selBox.scale.set(big ? .46 : .3, big ? .55 : .3, big ? .46 : .3); selBox.position.set(px, py + (big ? .24 : .15), pz); selBox.visible = true;
    const h = (idx * 2654435761) >>> 0;
    pcard.querySelector('h3').textContent = `${envs[env].species} · #${idx + 1}`;
    pcard.querySelector('.s1').textContent = STAGES[h % 3];
    pcard.querySelector('.s2').textContent = (88 + h % 11) + ' %';
    pcard.querySelector('.s3').textContent = h % 9 === 0 ? 'stress idrico lieve' : 'nessuna anomalia';
    pcard.hidden = false; info.hidden = true; pauseAuto();
  }

  // ---------- ciclo di rendering ----------
  let W = 0, H = 0, visible = true, last = 0, raf = 0;
  function size() { const rc = stage.getBoundingClientRect(); W = rc.width; H = rc.height; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }, { threshold: .05 }).observe(stage);
  document.addEventListener('visibilitychange', kick);
  function kick() { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const tmp = new T.Vector3();
  function frame(t) {
    raf = 0; if (!visible || document.hidden) return;
    const dt = Math.min(50, t - (last || t)); last = t;
    if (mode === 'guided') {
      if (tween < 1) { tween = Math.min(1, tween + dt / 1600); const k = ease(tween); camPos.lerpVectors(fromP, toP, k); camTgt.lerpVectors(fromT, toT, k); }
      if (playing) { stepT += dt; if (stepT > 8500) setStep(step + 1); }
    } else {
      camTgt.lerp(orb.tgt, .08);
      tmp.set(Math.sin(orb.ph) * Math.sin(orb.th), Math.cos(orb.ph), Math.sin(orb.ph) * Math.cos(orb.th)).multiplyScalar(orb.rad).add(camTgt);
      camPos.lerp(tmp, .25);
    }
    cam.position.copy(camPos); cam.lookAt(camTgt);
    envs[env].anim(t, dt, step);
    r.render(scene, cam);
    // posiziona gli hotspot
    const hs = envs[env].hs;
    for (const h of hs) {
      const show = mode === 'free' || h.steps.includes(step);
      tmp.copy(h.pos()).project(cam);
      const on = show && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      h.el.classList.toggle('off', !on);
      if (!on) continue;
      const x = (tmp.x + 1) / 2 * W, y = (1 - tmp.y) / 2 * H;
      h.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      h.el.classList.toggle('l', mob ? x > W * .5 : !!h.l || x > W * .78);
      h.el.classList.toggle('mini', mode === 'free' || (mob && !h.big));
    }
    raf = requestAnimationFrame(frame);
  }
  stage.tabIndex = -1;
  size(); setEnv(env, true); goCam(step, true);
  stage.classList.add('ready');
  kick();
  window.__esplora = { setEnv, setStep, setMode, get step() { return step; } };
}
