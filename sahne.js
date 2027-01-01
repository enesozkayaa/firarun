// =============================================================
// FiraRun - SAHNE: ortam kurulur, kişiler canlandırılır, kamera yürür, efektler çağrılır. Çizim gorsel.js'te.
// oyun.js yalnız buradaki işlevleri kullanır. Eski görünüm eski/ klasöründe duruyor.
// =============================================================

const Sahne = (() => {
  const T = THREE, D = Dunya, PI = Math.PI, { min, max, sin, cos, abs } = Math;
  const RENKLER = [0xe8483a, 0x2f7de0, 0x3fbf4a, 0xffc21a, 0xa04ae0, 0xff7ab8, 0x1ac8c8, 0xff8a1a, 0x8a5a2a, 0xf4f4f4];
  let scene = null, camera = null, hazir = false, sozu = null, zaman = 0, bolge = null, icOrtam = null, disOrtam = null, saat = null, gecisT = 1, hedefBolge = null, sarsGuc = 0, pozH = 1, gokDom = null;
  const kam = { x: -9, y: 2.4, z: 0, bx: 4, by: 2, bz: 0 }, kisiler = new Set(), oluler = [], efektL = [];
  const nefes = () => new Promise(r => setTimeout(r, 0));

  // ---------- Kuruluş ----------
  function kur(canvas, ilerle = () => { }) {
    return sozu ??= (async () => {
      const adimlar = [
        ['Gökyüzü açılıyor', () => { Gorsel.kur(canvas); Doku.gurultuKur(); scene = new T.Scene(); camera = new T.PerspectiveCamera(70, innerWidth / innerHeight, 0.07, 3200); scene.add(camera); Gorsel.gunesKur(scene); Gok.kur(scene); gokDom = scene.children.find(o => o.material?.uniforms?.tGok); addEventListener('resize', boyut); boyut(); }],
        ['Hiyeroglifler oyuluyor', () => { Doku.pisir('yazit'); }], ['Duvar resimleri boyanıyor', () => { Doku.pisir('alay'); Doku.pisir('piramit'); }],
        ['Taşlar yontuluyor', () => { Piramit.malzemeler(); }], ['Koridorlar örülüyor', () => { Piramit.kur(scene); }], ['Anubis uyandırılıyor', () => { Piramit.kur2(); }],
        ['Tuzaklar kuruluyor', () => { Tuzak3B.kur(); }], ['Çöl seriliyor', () => { Zirve.kur(scene); }], ['Meşaleler yakılıyor', () => { Efekt.kur(scene); }],
        ['Kaşifler giyiniyor', isit],
      ];
      for (let i = 0; i < adimlar.length; i++) { ilerle(adimlar[i][0], i / adimlar.length); await nefes(); await nefes(); await adimlar[i][1](); }
      hazir = true; ilerle('Hazır', 1); return true;
    })();
  }
  function boyut() { if (camera) { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); } }
  async function isit() {
    const a = karakterYap(0, false), b = karakterYap(1, true); [a, b].forEach((k, i) => { k.g.position.set(-5, 0, i); karakterGuncelle(k, { x: -5, y: 0, z: i, yaw: 0, hiz: 0, yerde: true, duello: true }, 0.016); });
    gunAyarla(0); Gorsel.boyutla(false); const ren = Gorsel.ren; Piramit.kok.traverse(o => { o.visible = true; });
    try { ren.setRenderTarget(Gorsel.hedefler.ana || null); await Promise.race([ren.compileAsync(scene, camera), new Promise(r => setTimeout(r, 12000))]); } catch (e) { console.warn(e); } ren.setRenderTarget(null);
    karakterSil(a); karakterSil(b);
  }
  // ---------- Günün saati ve bölge ışığı ----------
  function gunAyarla(i) { saat = Zirve.SAAT[((i % 4) + 4) % 4]; disOrtam = Gok.ayarla(saat, [0.34, 0.26, 0.17]); hedefBolge = bolge = null; icOrtam = null; }
  function bolgeIsigi(b) {
    const gece = saat === 'fr_gece'; bolge = b; const O = Gorsel.ORTAK;
    if (b === 'ic') {
      if (!icOrtam) { Gorsel.gunesAyarla(IC); O.zIcOrt.value = 0.05; scene.environment = disOrtam; const g = [...kisiler].map(k => k.g); Piramit.guncelle(0, { position: new T.Vector3(228, 3, -3) }); icOrtam = Gorsel.yansimaCek(scene, new T.Vector3(226, 2.6, -2), g); }
      scene.environment = icOrtam; O.zIcOrt.value = 0.85; Gorsel.gunesAyarla(IC); Efekt.ortam({ gece: 0, cevre: [0.060, 0.040, 0.024] }); pozH = 1;
    } else { disOrtam = Gok.ayarla(saat, [0.34, 0.26, 0.17]); Gorsel.gunesAyarla(b === 'zirve' ? { sisTaban: -126, sisKat: 0.030 } : { sisTaban: -30, sisKat: 0.022 }); scene.environment = disOrtam; O.zIcOrt.value = gece ? 0.5 : 0.06; if (b === 'giris') Gorsel.gunesAyarla({ isinGuc: gece ? 0.008 : 0.009, sis: 0.0065, sisRenk: gece ? new T.Color(0.010, 0.010, 0.014) : new T.Color(0.050, 0.034, 0.021), sisGunes: gece ? new T.Color(0.02, 0.024, 0.034) : new T.Color(0.20, 0.10, 0.04) }); Efekt.ortam({ gece: gece ? 1 : 0, cevre: null }); pozH = b === 'giris' ? (gece ? 0.62 : 0.98) : 1; }
    O.zIcGuc.value = (b === 'zirve' ? 0 : b === 'giris' ? (gece ? 0.8 : 1.15) : 1); Gorsel.kesinti(); Gorsel.golgeYenile();
  }
  // piramidin içi: tavandaki açıklıklardan süzülen ışık
  const IC = { yon: new T.Vector3(0.34, 1, 0.20), renk: new T.Color(1, 0.93, 0.80), siddet: 15, poz: 1.14, sis: 0.019, sisRenk: new T.Color(0.020, 0.0135, 0.008), sisGunes: new T.Color(0.045, 0.030, 0.018), isinRenk: new T.Color(15, 13.4, 11), isinGuc: 0.010, sisTaban: -20, sisKat: 0.010 };
  const bolgeBul = p => (p.x > 300 ? 'zirve' : p.x < 34 && p.z > -4.3 ? 'giris' : 'ic');

  // ---------- Kişiler ----------
  function karakterYap(renkNo, firavun = false) {
    const h = Insan.yap(renkNo, firavun ? 2 : [0, 1, 4, 2, 3][renkNo % 5]), g = new T.Group(); h.userData.oyRenk = RENKLER[renkNo % RENKLER.length]; h.userData.hareket.goster = 0; if (firavun) g.scale.setScalar(1.12); g.add(h); scene.add(g);
    const K = { g, h, firavun, olc: firavun ? 1.12 : 1, hv: 0, son: null, boy: 1.8 }; kusan(K, false, false); kisiler.add(K); return K;
  }
  // silahlı mı, kendi gözünden mi (baş gizli)
  function kusan(K, silahli, goz) { const k = (silahli ? 1 : 0) + (goz ? 2 : 0); if (K.ku === k) return; K.ku = k; Insan.giydir(K.h, { ...(K.firavun ? Kiyafet.KUSAM.firavun : Kiyafet.KUSAM.kasif), ...(silahli ? { silah: K.firavun ? 'deagleAltin' : 'deagle' } : {}), ...(goz ? { kafa: 'gizli' } : {}) }); }
  function karakterGuncelle(K, s, dt) {
    const h = K.h, o = K.olc, y = s.y; if (K.olu) return; kusan(K, !!s.duello, !!s.goz); h.position.set(s.x / o, y / o, s.z / o); h.rotation.y = PI / 2 - s.yaw;
    K.son = s; K.hv += ((s.yerde ? 0 : 1) - K.hv) * min(1, dt * 11); K.boy = (s.egik ? 1.2 : 1.8) * o; if (s.ates > 0.95 && !K.at) { K.at = 1; Insan.saldir(h); } else if (!(s.ates > 0.5)) K.at = 0;
    Insan.oynat(h, { dt, olu: false, rahat: !s.duello, egik: !!s.egik, hava: K.hv, egim: -(s.egim || 0), blk: false, goz: !!(s.goz && s.duello) });
  }
  function karakterSil(K) { kisiler.delete(K); const i = oluler.findIndex(x => x.K === K); if (i >= 0) oluler.splice(i, 1); Insan.yokEt(K.h); K.g.removeFromParent(); }
  // ölüm: gövde fizikle yığılır ya da lava, suya, boşluğa gider; sonra kum olup dağılır
  function ruh(x, y, z, neden, K) {
    if (!K) return; K.olu = true; K.g.visible = true; kusan(K, false, false); const d = { K, t: 0, neden, x, y, z, vy: 0 }; oluler.push(d); const ates = neden === 'lav' || neden === 'alev' || neden === 'lazer';
    if (neden === 'timsah') { Tuzak3B.timsahSaldir(x, z); Efekt.su(x, -0.5, z, 50, { hiz: 4.5 }); } if (neden === 'lav') { Tuzak3B.lavSicra(D.ikinci(D.yerel(x, z).s) ? D.S2 - x : x, D.LAV_Y + 0.2, D.yerel(x, z).z, 26); }
    if (ates) for (let i = 0; i < 10; i++) Efekt.duman(x + rn(0.4), y + Math.random() * 1.6, z + rn(0.4), { boy: 0.5, omur: 2.6, yogun: 0.5, renk: [0.07, 0.06, 0.055], v: [0, 1.2, 0], acik: false });
    const yon = Math.random() * 6.28, g = neden === 'kaya' || neden === 'balta' || neden === 'dikili' ? 7 : 2.6; if (!['lav', 'dustu', 'timsah'].includes(neden)) Insan.devir(K.h, { x: cos(yon) * g, z: sin(yon) * g, y: neden === 'balta' ? 4 : 1.2 });
  }
  const rn = a => (Math.random() * 2 - 1) * a;
  function olulerGuncelle(dt) {
    for (let i = oluler.length - 1; i >= 0; i--) {
      const d = oluler[i], K = d.K, h = K.h; d.t += dt; const batan = d.neden === 'lav' || d.neden === 'timsah', dusen = d.neden === 'dustu';
      if (batan || dusen) { d.vy -= dusen ? 20 * dt : 0; d.y += (dusen ? d.vy : -0.9) * dt; h.position.set(d.x / K.olc, d.y / K.olc, d.z / K.olc); Insan.oynat(h, { dt, olu: false, rahat: false, kutla: true, hava: 1 }); if (batan && d.neden === 'lav' && Math.random() < 0.5) Efekt.duman(d.x, d.y + 1.2, d.z, { boy: 0.4, omur: 1.6, yogun: 0.5, renk: [0.06, 0.05, 0.05], acik: false }); }
      else Insan.oynat(h, { dt, olu: true });
      const s = batan ? 2 : dusen ? 1.4 : 3.6; if (d.t > s - 0.5 && !d.toz) { d.toz = 1; if (!batan && !dusen) for (let k = 0; k < 16; k++) Efekt.toz(d.x + rn(0.5), d.y + 0.2, d.z + rn(0.5), { boy: 0.45, v: [rn(0.5), 0.7, rn(0.5)], omur: 1.8, renk: [0.72, 0.56, 0.36], yogun: 0.4, acik: false }); }
      if (d.t > s) { K.g.visible = false; oluler.splice(i, 1); }
    }
  }
  function diril(K) { const i = oluler.findIndex(x => x.K === K); if (i >= 0) oluler.splice(i, 1); K.olu = false; K.g.visible = true; Insan.oynat(K.h, { dt: 0.016, olu: false }); }

  // ---------- Etiket ----------
  function etiketYap(yazi, renk, boy = 40) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), f = `900 ${boy}px Nunito, "Segoe UI Emoji", sans-serif`; g.font = f; const w = Math.ceil(g.measureText(yazi).width) + boy; c.width = w; c.height = boy * 1.6; g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (renk !== '#0000') { g.fillStyle = '#000a'; g.beginPath(); g.roundRect(2, 2, w - 4, c.height - 4, boy * 0.5); g.fill(); g.strokeStyle = renk; g.lineWidth = 5; g.stroke(); } g.fillStyle = '#fff'; g.fillText(yazi, w / 2, c.height / 2 + 2);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })), k = 0.0055 * boy / 40; s.scale.set(w * k, c.height * k, 1); s.renderOrder = 1010; return s;
  }
  function temizle(o) { o.traverse(x => { if (x.geometry && !x.geometry.userData.paylasimli && !x.isSprite) x.geometry.dispose(); [x.material].flat().forEach(m => { if (m && !m.userData.paylasimli) { m.map?.dispose(); m.dispose(); } }); }); }

  // ---------- Kamera ----------
  let gozY = 1.62; const _a = new T.Vector3();
  const basY = h => { const hedef = ((h.boy || (h.egik ? D.EGIK_BOY : D.BOY)) - 0.18) * (h.rol === 'firavun' ? 1.12 : 1); gozY += (hedef - gozY) * 0.25; return gozY; };
  function kameraTakip(h, yaw, pitch, birinci, uzak = 5.2, omuz = 0.45) {
    const cy = cos(pitch), sy = sin(pitch), fx = cos(yaw) * cy, fz = sin(yaw) * cy, b = basY(h);
    if (birinci) { const il = h.x > 300 ? 0.10 : 0.16; kam.x = h.x + cos(yaw) * il; kam.y = h.y + b; kam.z = h.z + sin(yaw) * il; kam.bx = kam.x + fx; kam.by = kam.y - sy; kam.bz = kam.z + fz; return; }
    const hx = h.x, hy = h.y + b - 0.05, hz = h.z, sx = -sin(yaw) * omuz, sz = cos(yaw) * omuz; let cx = hx - fx * uzak + sx, cv = hy + sy * uzak + 0.3, cz = hz - fz * uzak + sz; const k = D.isinKes(hx, hy, hz, cx, cv, cz);
    if (k < 1) { const q = max(0.08, k - 0.06); cx = hx + (cx - hx) * q; cv = hy + (cv - hy) * q; cz = hz + (cz - hz) * q; }
    Object.assign(kam, { x: cx, y: cv, z: cz, bx: hx + fx * 6 + sx, by: hy - sy * 6 + 0.2, bz: hz + fz * 6 + sz });
  }
  function kameraUcan(p, yaw, pitch) { const c = cos(pitch); Object.assign(kam, { x: p.x, y: p.y, z: p.z, bx: p.x + cos(yaw) * c, by: p.y - sin(pitch), bz: p.z + sin(yaw) * c }); }
  // menü: piramidin içinde ve zirvede gezen kamera (çekim çekim)
  const CEKIM = [[[-12.6, 2.1, -1.6], [4, 2.6, 0.6], [30, 2.4, 0], [60, 3, 0]], [[92, 6.5, 2.6], [100, 4.2, -1.5], [112, 1, 0], [122, 0.5, 0]], [[243, 2.2, 1.5], [248.5, 3.4, -1], [254, 7.5, -8.25], [254, 8.5, -8.25]], [[150, 3, 1.5], [163, 3.4, -1.5], [180, 5, 0], [190, 4, 0]], [[405, 3.4, 11], [414, 4.6, 9], [426, 1.5, -6], [440, -10, -60]], [[118, 3.4, -14.8], [106, 2.6, -17.5], [92, 1, -16.5], [80, 1, -16.5]], [[14, 4.6, -18.2], [2, 8.6, -15], [-11, 9.6, -16.5], [-12, 9.8, -16.5]]];
  function menuKamera(t) { const S_ = 9, n = Math.floor(t / S_) % CEKIM.length, q = (t % S_) / S_, s = q * q * (3 - 2 * q) * 0.5 + q * 0.5, c = CEKIM[n], K = (a, b) => a.map((v, i) => v + (b[i] - v) * s), p = K(c[0], c[1]), b = K(c[2], c[3]); Object.assign(kam, { x: p[0], y: p[1], z: p[2], bx: b[0], by: b[1], bz: b[2] }); karart = min(1, min(q, 1 - q) * S_ / 0.5); }
  let karart = 1;
  function sarsinti(g, x, z) { if (x !== undefined) g *= max(0, 1 - Math.hypot(x - kam.x, z - kam.z) / 34); if (g > sarsGuc) sarsGuc = min(0.9, g); }

  // ---------- Efekt kısayolları (oyun.js'in kullandığı adlar) ----------
  const ic_ = x => x < 300 && x > -13;
  const toz = (x, y, z, n = 10, renk, yay = 1.5) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; Efekt.toz(x + cos(a) * 0.3, y + 0.1, z + sin(a) * 0.3, { boy: 0.35 + Math.random() * 0.3, v: [cos(a) * yay, 0.3 + Math.random() * 0.5, sin(a) * yay], omur: 1.2, renk: [0.62, 0.48, 0.32], yogun: 0.35, acik: !ic_(x) }); } };
  const kivilcim = (x, y, z, n = 14) => Efekt.kivilcim(x, y, z, n, { hiz: 3.4 });
  const ayakTozu = (x, y, z) => { for (let i = 0; i < 2; i++) Efekt.toz(x + rn(0.15), y + 0.04, z + rn(0.15), { boy: 0.16, v: [rn(0.3), 0.25, rn(0.3)], omur: 0.8, renk: [0.62, 0.48, 0.32], yogun: 0.26, acik: !ic_(x) }); };
  function parcacik(tip, o) { if (o.renk === 0x2a1404) Efekt.su(o.x, o.y + 0.05, o.z, 2, { hiz: 1 }); else Efekt.toz(o.x, o.y, o.z, { boy: o.boy || 0.3, omur: o.omur || 1, acik: !ic_(o.x) }); }
  function namlu(x, y, z) { const d = new T.Vector3(kam.bx - kam.x, kam.by - kam.y, kam.bz - kam.z).normalize(); Efekt.cakma(x, y, z, 1, 0.72, 0.36, 60, 0.07, 14); Efekt.duman(x, y, z, { boy: 0.10, buyu: 4, omur: 1.1, yogun: 0.35, v: [d.x * 1.2, 0.35, d.z * 1.2], acik: !ic_(x) }); Efekt.kovan?.(x, y, z); }
  function iz(a, b) { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), uz = d.length(); if (uz < 0.3) return; d.divideScalar(uz); const r = Fizik.isin(a[0], a[1], a[2], d.x, d.y, d.z, uz + 0.4); Efekt.atis({ o: new T.Vector3(...a), d, uz, hedef: !r, uzaklik: Math.hypot(a[0] - kam.x, a[2] - kam.z), kendi: false, yuzey: r ? 'tas' : undefined, normal: r ? new T.Vector3(r.nx, r.ny, r.nz) : undefined }); }
  const duvarIzi = (x, y, z) => { toz(x, y, z, 5, 0, 1.2); Efekt.kirinti(x, y, z, 7, { renk: [0.55, 0.42, 0.28], boy: 0.02, hiz: 2.4, nx: 0, ny: 1, nz: 0, yay: 1 }); };
  const kanEfekt = (x, y, z, k) => { for (let i = 0; i < (k ? 10 : 6); i++) Efekt.toz(x + rn(0.1), y + rn(0.1), z + rn(0.1), { boy: 0.16, v: [rn(1.5), rn(1), rn(1.5)], omur: 0.6, renk: [0.66, 0.50, 0.32], yogun: 0.5, acik: true }); };
  function duelloHalkasi(x, z) { toz(x, 0.1, z, 26, 0, 3); Efekt.cakma(x, 1, z, 1, 0.8, 0.45, 40, 0.5, 12); }
  const KONF = [0xe8483a, 0x2f7de0, 0x3fbf4a, 0xffc21a, 0xa04ae0, 0xff8a1a]; let konfM = null, konfL = [];
  function konfeti(x, y, z) { if (!konfM) { konfM = new T.InstancedMesh(new T.PlaneGeometry(0.09, 0.05), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.4, metalness: 0.3 }), 260); konfM.frustumCulled = false; scene.add(konfM); for (let i = 0; i < 260; i++) konfM.setColorAt(i, new T.Color(KONF[i % 6])); } konfL = Array.from({ length: 260 }, () => ({ x: x + rn(1), y: y + 1.5, z: z + rn(1), vx: rn(5), vy: 5 + Math.random() * 6, vz: rn(5), a: Math.random() * 6, w: rn(12) })); konfM.visible = true; }
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(1, 1, 1);
  function konfYurut(dt) { if (!konfL.length) return; let canli = 0; konfL.forEach((k, i) => { if (k.y > 0.03) { canli++; k.vy = max(-1.6, k.vy - 9 * dt); k.vx *= 1 - 1.5 * dt; k.vz *= 1 - 1.5 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.a += k.w * dt; } _e.set(k.a, k.a * 0.7, k.a * 1.3); konfM.setMatrixAt(i, _m.compose(_a.set(k.x, k.y, k.z), _q.setFromEuler(_e), _s)); }); konfM.instanceMatrix.needsUpdate = true; if (!canli) { konfL = []; setTimeout(() => { if (!konfL.length && konfM) konfM.visible = false; }, 4000); } }
  let beyaz = 0; const isikPatla = () => { beyaz = 1; };

  // ---------- Kare ----------
  let sonDt = 0.016;
  const tuzakGuncelle = (t, akt, hz, _f, dolum) => Tuzak3B.guncelle(t, akt, sonDt, hz, dolum, camera);
  function ciz(dt) {
    if (!hazir) return; sonDt = dt; zaman += dt; if (!saat) gunAyarla(0);
    const s = sarsGuc, q = zaman * 31; sarsGuc = max(0, sarsGuc - dt * 1.7); camera.position.set(kam.x + sin(q) * s * 0.09, kam.y + sin(q * 1.31 + 2) * s * 0.09, kam.z + sin(q * 0.87 + 4) * s * 0.09); camera.lookAt(kam.bx, kam.by, kam.bz); camera.updateMatrixWorld();
    // bölge değişimi: içeride güneşin yönü sönüp değişir, görünür sıçrama olmaz
    const b = bolgeBul(camera.position); if (bolge === null || (b !== bolge && (b === 'zirve' || bolge === 'zirve'))) { bolgeIsigi(b); gecisT = 1; } else if (b !== bolge) { gecisT -= dt * 2.2; if (gecisT <= 0) bolgeIsigi(b); } else gecisT = min(1, gecisT + dt * 2.2);
    if (Gorsel.gunesIsik && bolge !== 'zirve') { const S_ = bolge === 'ic' ? IC.siddet : Gok.SAATLER[saat].siddet; Gorsel.gunesIsik.intensity = S_ * max(0, gecisT); }
    Fizik.guncelle(dt); if (gokDom) gokDom.visible = bolge !== 'ic';
    Piramit.guncelle(dt, camera); Zirve.guncelle(camera, bolge); olulerGuncelle(dt); konfYurut(dt); Efekt.guncelle(dt, camera);
    // kişi gölgeleri (ateş ışığında): kameraya en yakın altı kişi
    const L = [...kisiler].filter(k => k.g.visible && k.son && !k.olu).sort((a, c) => Math.hypot(a.son.x - kam.x, a.son.z - kam.z) - Math.hypot(c.son.x - kam.x, c.son.z - kam.z)).slice(0, 6), K = Gorsel.ORTAK.zKisi.value; L.forEach((k, i) => K[i].set(k.son.x, k.son.y, k.son.z, k.boy)); Gorsel.ORTAK.zKisiN.value = L.length;
    kisiler.forEach(k => { if (k.g.visible && k.son) Insan.ayrinti(k.h, Math.hypot(k.son.x - kam.x, k.son.z - kam.z)); });
    beyaz = max(0, beyaz - dt * 0.8); Gorsel.ekPoz = pozH * (0.15 + 0.85 * karart) * (1 + beyaz * beyaz * 14); karart = 1; const y = L[0]?.son; Gorsel.odakla(y && Math.hypot(y.x - kam.x, y.z - kam.z) < 9 ? _a.set(y.x, y.y + 1, y.z) : null);
    Gorsel.ciz(scene, camera, dt);
  }
  return {
    RENKLER, kur, ciz, karakterYap, karakterGuncelle, karakterSil, temizle, etiketYap, tuzakGuncelle, kameraTakip, kameraUcan, menuKamera, toz, kivilcim, ruh, diril, konfeti, sarsinti, ayakTozu, duelloHalkasi, parcacik, iz, namlu, kanEfekt, duvarIzi,
    elSilah() { }, isikPatla, gunAyarla, dugmeVurgula: id => Tuzak3B.vurgula(id), ankhYak: i => Piramit.ankhYak(i), ankhSondur: () => Piramit.ankhSondur(),
    get alevAg() { let a = null; Piramit.kok?.children.forEach(o => { if (o.geometry?.attributes?.iA) a = o; }); return a; },
    get scene() { return scene; }, get camera() { return camera; }, get renderer() { return Gorsel.ren; }, get hazir() { return hazir; }, get bolge() { return bolge; }, kam,
  };
})();
