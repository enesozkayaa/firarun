// Oyun Dükkanı kapağı ve simge: oyunun gerçek sahnesinde "fotoğraf" çeker. Aynı kare; güneş, mercek ve piksel azıcık
// kaydırılarak onlarca kez çizilir, ortalaması alınır (yumuşak gölge, gerçek mercek bulanıklığı, pürüzsüz kenar).
//   kapak.html (1280x800) · kapak.html?w=1024&h=1024 (simge)      konsol: await hazirla(); await cek('kapak.jpg', 32)
// Resmi 127.0.0.1:8872 adresindeki küçük alıcıya gönderir. Oyunun parçası değil.
const Q = new URLSearchParams(location.search), BOY = { w: +(Q.get('w') || 1280), h: +(Q.get('h') || 800) }, HATA = [];
for (const [a, f] of [['innerWidth', () => BOY.w], ['innerHeight', () => BOY.h], ['devicePixelRatio', () => 1]]) Object.defineProperty(window, a, { get: f, set() { }, configurable: true });
addEventListener('error', e => HATA.push(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), uyu = ms => new Promise(r => setTimeout(r, ms));
{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@900&display=block'; document.head.append(l); }
const AYAR = {
  kam: { yer: [-1.25, 0.72, 0.22], bak: [6, 1.42, 0.0], fov: 33, mercek: 0.013, odak: [3.7, 1.4, -0.4], poz: 1.0 },
  firavun: [3.45, -1.02, PI - 0.80, 0.02], kosucu: [4.35, 1.12, PI + 0.72, 44, 8.5], kaya: [10.4, 0.35, 0.68],
  gunes: { yon: [-1, 0.155, -0.12], renk: [1, 0.70, 0.42], siddet: 19 }, dolgu: [0xffd9b0, 0.9, [-5, 3.2, -3.5]], arka: [0x9cc0ff, 2.6, [11, 5, -3.2]], harf: { boy: 0.325, x: 1.92, y: 0.15, isik: 5.5 },
};
let hazirMi = false, P = null;
async function hazirla() {
  for (let i = 0; i < 200 && !Sahne.hazir; i++) await uyu(150);
  for (let i = 0; i < 40; i++) { try { await document.fonts.load('900 120px Cinzel', 'FİRARUN'); if (document.fonts.check('900 120px Cinzel')) break; } catch (e) { } await uyu(150); }
  Gorsel.sabit = true; Gorsel.dinamik = 1; hazirMi = true; return 'hazir ' + HATA.join(' | ');
}
// Sahneyi (yeniden) kurar: kişiler, kaya, toz, harfler
function kur(o = {}) {
  for (const k in o) AYAR[k] = Array.isArray(o[k]) || typeof o[k] !== 'object' ? o[k] : { ...AYAR[k], ...o[k] };
  const A = AYAR, S = Sahne.scene, T = THREE; if (P) { P.K.forEach(k => Sahne.karakterSil(k)); P.g.traverse(m => m.isLight && m.dispose?.()); P.g.removeFromParent(); } P = { g: new T.Group(), K: [] }; S.add(P.g);
  Sahne.gunAyarla(2); const y0 = A.kam.yer, b0 = A.kam.bak; Object.assign(Sahne.kam, { x: y0[0], y: y0[1], z: y0[2], bx: b0[0], by: b0[1], bz: b0[2] }); for (let i = 0; i < 40; i++) Sahne.tuzakGuncelle(100 + i * 0.05, Dunya.bosAkt(), null, false, null); for (let i = 0; i < 3; i++) Sahne.ciz(0.05);
  if (A.gunes) Gorsel.gunesAyarla({ yon: V3(...A.gunes.yon).normalize(), renk: new T.Color(...A.gunes.renk), siddet: A.gunes.siddet, sis: 0.0012, isinGuc: 0.0022, parlama: 0.05 }); if (Gorsel.gunesIsik) Gorsel.gunesIsik.intensity = A.gunes.siddet;
  // kaya
  let kaya = null; S.traverse(m => { if (m.name === 'kaya') kaya = m; }); if (kaya) { const k = kaya.clone(); k.visible = true; const o = A.kaya[2] || 1; k.position.set(A.kaya[0], Dunya.KAYA_R * o + 0.02, A.kaya[1]); k.rotation.set(0.5, 1.9, 0.7); k.scale.setScalar(o); k.castShadow = k.receiveShadow = true; P.g.add(k); } else HATA.push('kaya yok');
  // kişiler: konum, gerçek adımlarla gelerek koşu duruşunu alır
  const [fx, fz, fy, fe] = A.firavun, F = Sahne.karakterYap(3, true); for (let i = 0; i < 70; i++) Sahne.karakterGuncelle(F, { x: fx, y: 0, z: fz, yaw: fy, hiz: 0, yerde: true, duello: true, egim: fe }, 1 / 30);
  const [kx, kz, ky, kare, v = 7] = A.kosucu, K = Sahne.karakterYap(0, false); for (let i = kare; i >= 0; i--) Sahne.karakterGuncelle(K, { x: kx - Math.cos(ky) * v * i / 30, y: 0, z: kz - Math.sin(ky) * v * i / 30, yaw: ky, hiz: v, yerde: true }, 1 / 30);
  P.K.push(F, K);
  // altın harfler, hiyeroglifli taşın üstünde
  const M = Piramit.M, altin = new T.MeshPhysicalMaterial({ color: 0xffc14f, metalness: 0.92, roughness: 0.26, emissive: 0x7a4200, emissiveIntensity: 0.62, clearcoat: 0.3, clearcoatRoughness: 0.25 }), H = A.harf;
  for (const z of [-1.1, 1.3]) { const l = new T.PointLight(0xffe2b4, H.isik, 4.2, 1.6); l.position.set(0.35, 1.05, A.kam.yer[2] + z); P.g.add(l); }
  const w = Yazi.yazi('FİRARUN', { font: '900|Cinzel', boy: H.boy, kalin: 0.075, ara: 0.035, mat: altin, oyma: { egim: 0.55, kalin: 0.2 } }); w.g.position.set(H.x, H.y, A.kam.yer[2] + (H.z || 0)); w.g.rotation.y = -PI / 2; w.g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); P.g.add(w.g);
  const tas = new T.Mesh(Sekil.kutu(0.42, H.y, w.W + 0.44, 0.02), new T.MeshStandardMaterial({ color: 0x15110d, roughness: 0.35, metalness: 0.1 })); tas.position.set(H.x + 0.04, H.y / 2, A.kam.yer[2] + (H.z || 0)); tas.castShadow = tas.receiveShadow = true; P.g.add(tas);
  const ser = new T.Mesh(Sekil.kutu(0.43, 0.025, w.W + 0.46, 0.006), altin); ser.position.set(H.x + 0.04, H.y - 0.02, A.kam.yer[2] + (H.z || 0)); ser.castShadow = ser.receiveShadow = true; P.g.add(ser);
  if (A.dolgu) { const d = new T.DirectionalLight(A.dolgu[0], A.dolgu[1]); d.position.set(...A.dolgu[2]); d.target.position.set(5, 1, 0); P.g.add(d, d.target); }
  if (A.arka) { const d = new T.DirectionalLight(A.arka[0], A.arka[1]); d.position.set(...A.arka[2]); d.target.position.set(3, 1, 0); P.g.add(d, d.target); } S.traverse(m => { if (m.isSprite) m.visible = false; });
  // kayanın altından ve ayaklardan kalkan toz, sıçrayan taş kırıkları
  const r = Math.random; for (let j = 0; j < 7; j++) { for (let q = 0; q < 2; q++) Sahne.toz(A.kaya[0] - 1.3 + r(), 0.2 + r() * 0.5, A.kaya[1] + (r() * 2 - 1) * 2.4, 4, 0, 2.2); Sahne.ciz(0.05); } Sahne.toz(kx + 0.6, 0.1, kz, 7, 0, 0.8);
  if (Efekt.kirik) for (let j = 0; j < 6; j++) try { Efekt.kirik(A.kaya[0] - 1.9, 0.5 + r() * 1.4, A.kaya[1] + (r() * 2 - 1) * 2, 8, { boy: 0.13, hiz: 4 }); } catch (e) { }
  for (let j = 0; j < 9; j++) Sahne.ciz(1 / 30);
  return 'kuruldu W=' + w.W.toFixed(2) + ' ' + HATA.slice(0, 3).join(' | ');
}
// küçük kareler yan yana: liste = [[ayar, ad], …]
async function serit(liste, sut = 3) { const b = [], W = BOY.w, H = BOY.h; for (const [o] of liste) { kur(o); await cek('', 2); b.push(window.SON); } const c = document.createElement('canvas'), sat = Math.ceil(b.length / sut); c.width = W; c.height = H * sat / sut; const x = c.getContext('2d'); b.forEach((r, i) => x.drawImage(r, (i % sut) * W / sut, Math.floor(i / sut) * H / sut, W / sut, H / sut)); document.getElementById('onizle').src = c.toDataURL('image/jpeg', 0.9); return 'serit ' + b.length + ' ' + HATA.slice(0, 2).join('|'); }
const elma = (u, v) => { const r = Math.sqrt(u), a = v * 2 * PI; return [r * Math.cos(a), r * Math.sin(a)]; }, dizi = (i, a) => (0.5 + a * (i + 1)) % 1;
async function cek(ad, N = 24) {
  const KAM = AYAR.kam, k = Sahne.camera, W = BOY.w, H = BOY.h, ren = Gorsel.ren, gl = ren.getContext(), F = new Float32Array(W * H * 3), B = new Uint8Array(W * H * 4), y0 = V3(...KAM.yer), b0 = V3(...KAM.bak), f0 = V3(...KAM.odak), gun = Gorsel.gunes.clone(), t0 = performance.now(), eskiFov = k.fov;
  Gorsel.boyutla(false); k.fov = KAM.fov; k.aspect = W / H; const ileri = b0.clone().sub(y0).normalize(), sag = ileri.clone().cross(V3(0, 1, 0)).normalize(), ust = sag.clone().cross(ileri), uz = f0.clone().sub(y0).dot(ileri); Gorsel.odakla?.(null);
  for (let i = 0; i < N; i++) {
    const [mx, my] = N > 1 ? elma(dizi(i, 0.7548776662), dizi(i, 0.5698402910)) : [0, 0], [gx, gy] = N > 1 ? elma(dizi(i, 0.8191725134), dizi(i, 0.6710436067)) : [0, 0], a = KAM.mercek * mx, b = KAM.mercek * my;
    k.position.copy(y0).addScaledVector(sag, a).addScaledVector(ust, b); k.up.set(0, 1, 0); k.lookAt(k.position.clone().add(ileri)); k.updateMatrixWorld();
    const pb = H / 2 / Math.tan(KAM.fov * PI / 360) / uz; k.setViewOffset(W, H, a * pb * -1 + dizi(i, 0.6180339887) - 0.5, b * pb + dizi(i, 0.4142135624) - 0.5, W, H); k.updateProjectionMatrix();
    Gorsel.gunes.copy(gun).add(V3(0, gy * 0.010, gx * 0.010)).normalize(); Gorsel.golgeYenile(); Gorsel.kesinti(); Gorsel.ekPoz = KAM.poz; Gorsel.ciz(Sahne.scene, k, 0.0001);
    ren.setRenderTarget(null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, B); for (let q = 0, s = 0; q < B.length; q += 4) { F[s++] += B[q]; F[s++] += B[q + 1]; F[s++] += B[q + 2]; } if (i % 4 === 3) await uyu(0);
  }
  Gorsel.gunes.copy(gun); k.clearViewOffset(); k.fov = eskiFov; k.updateProjectionMatrix(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), D = x.createImageData(W, H); let g = 7;
  for (let y = 0; y < H; y++) for (let u = 0; u < W; u++) { const q = (y * W + u) * 4, s = ((H - 1 - y) * W + u) * 3; g = (g * 1103515245 + 12345) & 0x7fffffff; const n = (g / 0x7fffffff - 0.5) * 1.6, kx = u / W * 2 - 1, ky = y / H * 2 - 1, kk = 1 - 0.13 * Math.max(0, kx * kx * 0.8 + ky * ky * 0.8 - 0.35), eg = t => { const z = Math.min(1, Math.max(0, t / N / 255)); return (z + 0.55 * (z * z * (3 - 2 * z) - z)) * 255 * kk + n; }; D.data[q] = eg(F[s]); D.data[q + 1] = eg(F[s + 1]); D.data[q + 2] = eg(F[s + 2]); D.data[q + 3] = 255; }
  x.putImageData(D, 0, 0); window.SON = c; let o = document.getElementById('onizle'); if (!o) { o = document.createElement('img'); o.id = 'onizle'; o.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:contain;background:#000;z-index:9'; document.body.append(o); } o.src = c.toDataURL('image/jpeg', 0.9);
  return (ad ? await yolla(ad, c) : 'onizleme') + ' ' + Math.round(performance.now() - t0) + ' ms ' + HATA.slice(0, 3).join(' | ');
}
async function yolla(ad, c = window.SON, w = c.width) { const k = document.createElement('canvas'); k.width = w; k.height = Math.round(c.height * w / c.width); const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, k.width, k.height); const b = await new Promise(r => k.toBlob(r, ad.endsWith('png') ? 'image/png' : 'image/jpeg', 0.88)); await fetch('http://127.0.0.1:8872/' + ad, { method: 'POST', body: b }); return ad + ' ' + Math.round(b.size / 1024) + ' KB'; }
