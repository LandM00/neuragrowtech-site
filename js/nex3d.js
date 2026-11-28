/* NEX in 3D (rendering illustrativo) per la pagina Prodotti.
   three.js viene caricato solo quando il riquadro arriva sullo schermo. */
const box = document.getElementById('nx');
const canvas = document.getElementById('nex3d');
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// scelta tra rendering 3D e foto reale
if (box) box.querySelectorAll('.nxtabs button').forEach((b) => b.addEventListener('click', () => {
  box.querySelectorAll('.nxtabs button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  box.classList.toggle('foto', b.dataset.v === 'foto');
}));

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

async function start() {
  if (!webgl()) { box.classList.add('foto'); box.querySelector('.nxtabs').hidden = true; return; }
  const THREE = await import('/js/vendor/three.module.min.js');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.innerWidth < 900 ? 1.5 : 2, window.devicePixelRatio || 1));
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  cam.position.set(4.2, 2.4, 6.6); cam.lookAt(0, -0.2, 0);
  sc.add(new THREE.AmbientLight(0x6a6aa0, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 5); sc.add(key);
  const rim = new THREE.DirectionalLight(0x8a6cff, 2.2); rim.position.set(-5, 2, -4); sc.add(rim);
  const rim2 = new THREE.DirectionalLight(0x4fb0ff, 1.4); rim2.position.set(5, -1, -5); sc.add(rim2);

  function rbox(w, h, d, rad) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad); s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4 });
    g.translate(0, 0, -d / 2); return g;
  }
  const grp = new THREE.Group(); sc.add(grp);
  grp.add(new THREE.Mesh(rbox(2.6, 1.5, 2.0, 0.18), new THREE.MeshStandardMaterial({ color: 0x1d1f29, roughness: 0.55, metalness: 0.3 })));
  const slot = new THREE.MeshStandardMaterial({ color: 0x050508, roughness: 0.9 });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.02), slot); m.position.set(0.02 + i * 0.17, -0.12 - j * 0.13, 1.07); grp.add(m);
  }
  const leaf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 40, Math.PI * 1.5),
    new THREE.MeshStandardMaterial({ color: 0x8f7bff, emissive: 0x5a3cff, emissiveIntensity: 0.6, roughness: 0.4 }));
  leaf.position.set(-0.85, 0.15, 1.08); leaf.rotation.z = 0.6; grp.add(leaf);
  const ledM = new THREE.MeshStandardMaterial({ color: 0x7ce0b0, emissive: 0x2bff9a, emissiveIntensity: 2 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), ledM); led.position.set(-0.85, -0.4, 1.09); grp.add(led);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 40), new THREE.MeshStandardMaterial({ color: 0x0d0d12, metalness: 0.6, roughness: 0.3 }));
  ring.position.set(0.2, -0.86, 0.2); grp.add(ring);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 40), new THREE.MeshStandardMaterial({ color: 0x101030, metalness: 0.9, roughness: 0.05, emissive: 0x2a1d80, emissiveIntensity: 0.5 }));
  glass.position.set(0.2, -0.95, 0.2); grp.add(glass);
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2c36, metalness: 0.7, roughness: 0.35 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.18), metal); bar.position.set(0, 1.25, 0); grp.add(bar);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.5), metal); plate.position.set(0, 0.84, 0); grp.add(plate);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.4, 48, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x7a5cff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
  cone.position.set(0.2, -2.15, 0.2); grp.add(cone);
  grp.position.y = 0.3;

  let frameN = 0, rotY = 0.5, vel = reduce ? 0 : 0.0025, dragging = false, lastX = 0, visible = true, t = 0;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    cam.position.set(4.2, 2.4, w / h < 0.9 ? 8.6 : 6.6); cam.lookAt(0, -0.2, 0); cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; rotY += (e.clientX - lastX) * 0.01; lastX = e.clientX; if (reduce) draw(); });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(box);
  function draw() { grp.rotation.y = rotY; ledM.emissiveIntensity = 1.4 + Math.sin(t / 30) * 0.8; r.render(sc, cam); }
  function loop() {
    frameN++;
    if (visible && !document.hidden && !box.classList.contains('foto') && (dragging || frameN % 2 === 0)) { if (!dragging) rotY += vel * 2; t += 2; draw(); }
    if (!reduce) requestAnimationFrame(loop);
  }
  draw(); loop();
}

if (box && canvas) {
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); start().catch(() => box.classList.add('foto')); } }, { rootMargin: '200px' });
    io.observe(box);
  } else start().catch(() => box.classList.add('foto'));
}
