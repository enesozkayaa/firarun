// =============================================================
// FiraRun - KILIKLAR: kaşif (koşucular), Firavun, mumya, tabancalar; ayrıca taş heykel dökümü
// insan.js bedeni ve kumaşları giydirir; burada her kılığın parçaları tanımlanır. Ölçüler metre, +z öne bakar.
// =============================================================
const ortakGeo = {}, ortakG = (ad, f) => (ortakGeo[ad] ??= (() => { const g = f(); g.userData.paylasimli = true; return g; })());
const Kiyafet = (() => {
  const T = THREE, S = Sekil, Y = S.yer, PI = Math.PI;
  const altin = (o = {}) => Doku.ortak('altin', { renk: 0xffc860, metal: 1, puruz: 0.9, normal: 0.7, ...o }), celik = () => Doku.ortak('altin', { renk: 0x8f959c, metal: 1, puruz: 0.95, normal: 0.35 }), koyu = () => Doku.ortak('altin', { renk: 0x2b2d31, metal: 1, puruz: 1.5, normal: 0.3 });
  // ---------- Çizgili kumaş (nemes, sakal, gerdanlık) ----------
  const seritler = {};
  function serit(ad, renkler, boy) {      // renkler: [renk, metal mi]; boy: tekrar (m)
    if (seritler[ad]) return seritler[ad]; const c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = d.width = 16; c.height = d.height = 256; const x = c.getContext('2d'), z = d.getContext('2d'), h = 256 / renkler.length;
    renkler.forEach(([r, m], i) => { x.fillStyle = r; x.fillRect(0, i * h, 16, h); z.fillStyle = m ? 'rgb(0,80,255)' : 'rgb(0,175,0)'; z.fillRect(0, i * h, 16, h); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, i * h, 16, 3); });
    const t = [c, d].map((q, i) => { const k = new T.CanvasTexture(q); k.wrapS = k.wrapT = T.RepeatWrapping; k.repeat.set(1, 1 / boy); k.anisotropy = 4; if (!i) k.colorSpace = T.SRGBColorSpace; return k; });
    const m = new T.MeshStandardMaterial({ map: t[0], metalnessMap: t[1], roughnessMap: t[1], metalness: 1, roughness: 1, side: T.DoubleSide }); m.userData.paylasimli = true; return (seritler[ad] = m);
  }
  const NEMES = [['#e0ae45', 1], ['#1f3f8c', 0]];
  // ---------- Nemes: firavun başlığı (bas kemiğinde, bağlama duruşunun koordinatı) ----------
  function nemesGeo() {
    return ortakG('nemes', () => {
      const P = new S.Yapi(), ayna = new T.Matrix4().makeScale(-1, 1, 1);
      P.ekle(S.kure([0.112, 0.150, 0.140], 32, 20, { tl: PI * 0.5 }), Y(0, 1.700, -0.012, -0.34));
      const kanat = S.egrit(S.uzat([[0.070, 1.765], [0.104, 1.752], [0.140, 1.680], [0.172, 1.590], [0.178, 1.520], [0.150, 1.478], [0.098, 1.470], [0.086, 1.540], [0.092, 1.640]], 0.034, 0.008), p => [p[0], p[1], p[2] - 0.016 - (p[0] - 0.08) * 0.55]);
      const sarkik = S.egrit(S.uzat([[0.056, 1.520], [0.136, 1.515], [0.128, 1.250], [0.066, 1.250]], 0.018, 0.005, { adim: 1 }), p => [p[0], p[1], p[2] + 0.088 + Math.sin(Math.min(1, (1.52 - p[1]) / 0.27) * 1.7) * 0.040]);
      [null, ayna].forEach(m => { P.ekle(kanat, m); P.ekle(sarkik, m); });
      P.ekle(S.boru([[0, 1.62, -0.125], [0, 1.50, -0.150], [0, 1.36, -0.165]], [0.060, 0.046, 0.020], { seg: 10 })); return P.bitir();
    });
  }
  const nemesAltinGeo = () => ortakG('nemesA', () => {
    const P = new S.Yapi(); P.ekle(S.halka(0.113, 0.011, 40, 8, [1, 1.6]), new T.Matrix4().makeScale(1, 1, 1.24).premultiply(Y(0, 1.700, -0.010, -0.34)));
    P.ekle(S.boru([[0, 1.742, 0.126], [0, 1.774, 0.156], [0, 1.810, 0.138], [0, 1.844, 0.152], [0, 1.848, 0.172]], [0.008, 0.010, 0.019, 0.010, 0.004], { seg: 8, adim: 18 })); return P.bitir();
  });
  // ---------- Geniş boncuk gerdanlık ----------
  const gerdanGeo = () => ortakG('gerdan', () => { const g = S.torna([[0.070, 1.492], [0.095, 1.482], [0.135, 1.462], [0.172, 1.432], [0.205, 1.388], [0.207, 1.383], [0.170, 1.420], [0.095, 1.470]], 56); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); u.setXY(i, Math.atan2(p.getX(i), p.getZ(i)), r); } return S.egrit(g, q => [q[0], q[1] - Math.max(0, q[2]) * 0.34 + Math.max(0, -q[2]) * 0.1, q[2] * 0.80 + 0.004 + Math.max(0, q[2]) * 0.06], 60); });
  // ---------- Çakal başı (Anubis heykelleri) ----------
  const cakalGeo = () => ortakG('cakal', () => {
    const P = new S.Yapi(), ay = new T.Matrix4().makeScale(-1, 1, 1);
    P.ekle(S.kure([0.080, 0.088, 0.108], 22, 16), Y(0, 1.668, 0.004)); P.ekle(S.boru([[0, 1.668, 0.03], [0, 1.654, 0.11], [0, 1.632, 0.20], [0, 1.620, 0.275]], [0.074, 0.056, 0.036, 0.021], { seg: 14, adim: 20, yassi: [1, 0.92] })); P.ekle(S.kure([0.020, 0.016, 0.014], 10, 8), Y(0, 1.630, 0.283));
    P.ekle(S.boru([[0, 1.626, 0.06], [0, 1.606, 0.15], [0, 1.598, 0.235]], [0.044, 0.030, 0.014], { seg: 10 }));
    const kulak = S.egrit(S.uzat([[-0.032, 0], [-0.040, 0.07], [-0.018, 0.16], [0.004, 0.225], [0.024, 0.15], [0.034, 0.06], [0.026, 0]], 0.022, 0.007), p => [p[0], p[1], p[2] - p[1] * p[1] * 0.6 + Math.abs(p[0]) * -0.35]);
    [0, 1].forEach(k => { const m = Y(0.050, 1.730, -0.016, -0.06, 0.30, -0.16); P.ekle(kulak, k ? m.premultiply(ay) : m); P.ekle(S.kure([0.013, 0.008, 0.010], 8, 6), Y(k ? -0.056 : 0.056, 1.676, 0.082)); }); return P.bitir();
  });
  // ---------- Tabanca: namlu +z, kabza -y (el sapın ortasını tutar) ----------
  function tabanca(altinMi) {
    const g = new T.Group(), A = altinMi ? altin() : celik(), B = altinMi ? Doku.ortak('altin', { renk: 0xb8862c, metal: 1, puruz: 1.1, normal: 0.9 }) : koyu(), C = altinMi ? serit('lacivert', [['#16265c', 0], ['#d8a53e', 1]], 0.02) : Doku.ortak('deri', { renk: 0x2a211c, puruz: 0.9 });
    const u = ortakG('tabU', () => new S.Yapi().ekle(S.uzat([[-0.060, 0.030], [0.208, 0.030], [0.208, 0.050], [0.196, 0.066], [-0.050, 0.066], [-0.060, 0.056]], 0.031, 0.003), Y(0, 0, 0, 0, -PI / 2)).ekle(S.kutu(0.006, 0.007, 0.014, 0.002), Y(0, 0.069, 0.190)).ekle(S.kutu(0.018, 0.008, 0.010, 0.002), Y(0, 0.069, -0.046)).ekle(S.silindir(0.0085, 0.0085, 0.010, 14), Y(0, 0.047, 0.205, PI / 2)).bitir());
    const a = ortakG('tabA', () => { const P = new S.Yapi(); P.ekle(S.uzat([[-0.046, 0.030], [0.170, 0.030], [0.166, 0.012], [0.050, 0.008], [0.026, -0.004], [-0.040, 0.004]], 0.026, 0.003), Y(0, 0, 0, 0, -PI / 2)); P.ekle(S.boru([[0, 0.010, 0.072], [0, -0.022, 0.066], [0, -0.030, 0.044], [0, -0.020, 0.026]], 0.0038, { seg: 8 })); P.ekle(S.boru([[0, 0.006, 0.050], [0, -0.010, 0.046], [0, -0.018, 0.050]], 0.0034, { seg: 6 })); P.ekle(S.kutu(0.008, 0.020, 0.010, 0.003), Y(0, 0.052, -0.066, -0.5)); for (let i = 0; i < 7; i++) P.ekle(S.kutu(0.033, 0.026, 0.0022, 0.0006), Y(0, 0.048, -0.050 + i * 0.006)); P.ekle(S.kutu(0.033, 0.010, 0.040, 0.002), Y(0, 0.052, 0.040)); return P.bitir(); });
    const k = ortakG('tabK', () => new S.Yapi().ekle(S.uzat([[-0.044, 0.006], [0.022, 0.006], [0.010, -0.050], [0.002, -0.092], [-0.058, -0.088], [-0.052, -0.050]], 0.033, 0.006), Y(0, 0, 0, 0, -PI / 2)).bitir());
    [[u, A], [a, B], [k, C]].forEach(([ge, m]) => { const q = new T.Mesh(ge, m); q.castShadow = q.receiveShadow = true; g.add(q); }); g.userData.namlu = [0, 0.047, 0.22]; return g;
  }
  // ---------- Kılık parçaları ----------
  const K_ = (ad, tarif, o) => Insan.kumasMalzeme(ad, tarif, o), pis = (pisen, mat, o = {}) => ({ pisen, mat, ...o }), nesne = (g, m, kemik) => ({ nesne: new T.Mesh(g, m), kemik });
  const koyult = (r, k) => new T.Color(r).lerp(new T.Color(0x6a5236), k);
  const bilezik = sag => { const g = ortakG('bilezik' + sag, () => { const x = sag ? -1 : 1, a = [0.3807 * x, 1.2382, -0.022], b = [0.54218 * x, 1.05139, 0.02828], L = (k => a.map((v, i) => v + (b[i] - v) * k)); return new S.Yapi().ekle(S.torna([[0.034, 0], [0.041, 0.004], [0.043, 0.028], [0.041, 0.052], [0.034, 0.056]], 24), S.arasi(L(0.66), L(0.92))).bitir(); }); return nesne(g, altin(), sag ? 'onR' : 'onL'); };
  const ESYA = {
    sapka: u => ({ sac: 0, parca: [pis('kovboy', K_('sapka' + u.renkNo % 3, 'deri', { renk: [0x6b4526, 0x8a6a3e, 0x4a3524][u.renkNo % 3], puruz: 1, normal: 0.8, bol: { 1: { r: 0x24170e, p: 0.6 }, 2: { r: 0xc9a24a, p: 0.3, m: 1, d: 0.2 } } }))] }),
    gomlek: u => ({ parca: [pis('kazak', K_('gomlek' + u.renkNo, 'kumas', { renk: koyult(u.oyRenk, 0.30), puruz: 1, normal: 1.1, toz: 0.35, desen: '{ float zb = abs( vBag.x ); diffuseColor.rgb *= 1.0 - 0.35 * zCiz( 0.0, 0.0022, abs( zb - 0.020 ) ) * step( 0.0, vBag.z ); if ( vBag.y < 1.02 ) diffuseColor.rgb *= 0.8; }' })), pis('yelek', K_('yelek' + u.renkNo % 2, 'deri', { renk: u.renkNo % 2 ? 0x5a4028 : 0x7a6a48, puruz: 0.95, normal: 1.2, toz: 0.4, kat: 0.045 }))] }),
    pantolon: u => ({ parca: [pis('pant_bol', K_('pant' + u.renkNo % 4, 'kumas', { renk: [0xa08a62, 0x8a7a5c, 0x6e6650, 0x9a7c54][u.renkNo % 4], puruz: 1, normal: 1.1, toz: 0.7 }))] }),
    bot: () => ({ parca: [pis('bot', K_('bot', 'deri', { renk: 0x54361f, puruz: 0.9, normal: 1, toz: 0.8 }))] }),
    firavunG: () => ({ parca: [nesne(gerdanGeo(), serit('gerdan', [['#d9a63c', 1], ['#1c3c8a', 0], ['#d9a63c', 1], ['#1f9a90', 0], ['#a8341e', 0], ['#d9a63c', 1]], 0.072), 'gogus'), bilezik(true), bilezik(false)] }),
    firavunB: () => ({ parca: [pis('etek', K_('etekF', 'kumas', { renk: 0xf2eadb, renk2: 0xe0aa3c, renk3: 0x1d3c86, puruz: 0.85, normal: 0.8, desen: '{ float za = atan( vBag.x, vBag.z ), zk = abs( fract( za * 14.0 ) - 0.5 ); diffuseColor.rgb *= 0.72 + 0.56 * zk; float zo = vBag.z > 0.0 ? abs( vBag.x ) : 9.0, zm2 = 0.0; if ( zo < 0.062 && vBag.y < 0.965 ) { float zs = step( 0.5, fract( vBag.y * 22.0 ) ); diffuseColor.rgb = mix( zRenk2, zRenk3, zs ); zm2 = 1.0 - zs; } if ( vBag.y > 0.955 || vBag.y < 0.555 ) { diffuseColor.rgb = zRenk2; zm2 = 1.0; } metalnessFactor = zm2; roughnessFactor = mix( roughnessFactor, 0.30, zm2 ); }' }))] }),
    firavunA: () => ({ parca: [pis('terlikc', K_('terlikF', 'deri', { renk: 0xd8a840, puruz: 0.4, metal: 1, normal: 0.6 }))] }),
    nemes: () => ({ sac: 0, sakal: 0, parca: [nesne(nemesGeo(), serit('nemes', NEMES, 0.036), 'bas'), nesne(nemesAltinGeo(), altin(), 'bas'), nesne(ortakG('sakalF', () => S.boru([[0, 1.525, 0.088], [0, 1.485, 0.104], [0, 1.445, 0.116]], [0.013, 0.016, 0.020], { seg: 10 })), serit('nemes', NEMES, 0.036), 'bas')] }),
    gizli: () => ({ sac: 0, sakal: 0, basGizle: true, parca: [] }),
    deagle: () => ({ aile: 'nisan', nesne: tabanca(false), bekleme: 0.4 }), deagleAltin: () => ({ aile: 'nisan', nesne: tabanca(true), bekleme: 0.4 }),
    bos: () => ({ parca: [] }), cakalBas: () => ({ sac: 0, sakal: 0, basGizle: true, parca: [nesne(cakalGeo(), celik(), 'bas'), nesne(nemesGeo(), altin(), 'bas')] }),
  };
  const KUSAM = { kasif: { kafa: 'sapka', govde: 'gomlek', bacak: 'pantolon', ayak: 'bot' }, firavun: { kafa: 'nemes', govde: 'firavunG', bacak: 'firavunB', ayak: 'firavunA' }, mumya: { kafa: 'bos', govde: 'bos', bacak: 'bos', ayak: 'bos' } };
  const sargi = () => K_('sargi', 'kumas', { renk: 0xc8b088, puruz: 1, normal: 1.3, olcek: 0.3, toz: 0.5, kat: 0.001, desen: '{ float za = atan( vBag.x, vBag.z + 0.02 ), zs = vBag.y * 30.0 + sin( za * 1.0 + vBag.y * 9.0 ) * 0.9 + ( abs( vBag.x ) > 0.22 ? vBag.x * 26.0 : 0.0 ), zf = fract( zs ), zn = fract( sin( floor( zs ) * 12.9 ) * 437.5 ); diffuseColor.rgb *= ( 0.58 + 0.55 * zn ) * ( 0.25 + 0.75 * smoothstep( 0.0, 0.20, zf ) ) * ( 1.0 - 0.35 * smoothstep( 0.80, 1.0, zf ) ); vec4 zl = texture2D( zGurultu, vBag.xy * 2.3 ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.34, 0.24, 0.15 ), smoothstep( 0.50, 0.72, zl.r ) ); }' });
  function mumyaYap(h) { Insan.giydir(h, KUSAM.mumya); h.userData.beden.material = sargi(); }

  // ---------- Heykel: insan bedeninden taş döküm (tek ağ). bas: 'cakal' | 'nemes' ----------
  const heykeller = {};
  function heykelGeo(bas) {
    return heykeller[bas] ??= (() => {
      const h = Insan.yap(1, 1); h.userData.oyRenk = 0xffffff; Insan.giydir(h, { kafa: bas === 'cakal' ? 'cakalBas' : 'nemes', govde: 'firavunG', bacak: 'firavunB', ayak: 'bos' });
      for (let i = 0; i < 50; i++) Insan.oynat(h, { dt: 0.05, rahat: true }); h.updateMatrixWorld(true);
      const P = new S.Yapi(), A = new S.Yapi(), v = new T.Vector3(), AM = [altin(), serit('nemes', NEMES, 0.036), serit('gerdan')];
      h.traverse(m => {
        if (!m.isMesh || m === h.userData.halka) return; const g = m.geometry, p = g.attributes.position, yeni = new Float32Array(p.count * 3), kul = new Set(), I = g.index, a = I ? I.array : null, r = g.drawRange, n = Math.min(r.count, I ? I.count : p.count), dizi = [];
        for (let i = r.start; i < r.start + n; i++) { const q = a ? a[i] : i; kul.add(q); dizi.push(q); }
        kul.forEach(q => { v.fromBufferAttribute(p, q); if (m.isSkinnedMesh) m.applyBoneTransform(q, v); v.applyMatrix4(m.matrixWorld); yeni[q * 3] = v.x; yeni[q * 3 + 1] = v.y; yeni[q * 3 + 2] = v.z; });
        const y = new T.BufferGeometry(); y.setAttribute('position', new T.BufferAttribute(yeni, 3)); y.setIndex(dizi); y.computeVertexNormals(); (AM.includes(m.material) ? A : P).ekle(S.uvKutu(y));
      });
      Insan.yokEt(h); return { tas: P.bitir(), altin: A.bitir() };
    })();
  }
  return { ESYA, KUSAM, tabanca, serit, altin, celik, koyu, nemesGeo, cakalGeo, mumyaYap, sargi, heykelGeo, get hazir() { return true; } };
})();
const Esya = { al: id => (Kiyafet.ESYA[id] ? { id } : null) };
const Esya3b = { kilik: (e, u) => Kiyafet.ESYA[e.id](u) };
