// =============================================================
// FiraRun - PİRAMİDİN İÇİ: iki kol, ortada Firavun'un galerisi, dönüşte Anubis Salonu, güneşe çıkan büyük merdiven
// Ölçüler dunya.js'ten gelir. 2. kol, 1. kolla aynı koordinatlarda (s, zl) yazılır; kol2 grubu onu 180° çevirir.
// Işık: tavandaki açıklıklardan giren gerçek güneş + 8 m'de bir ateş (ışık tablosu: gorsel.js okur).
// =============================================================
const Piramit = (() => {
  const T = THREE, S = Sekil, Y = S.yer, PI = Math.PI, D = Dunya, { min, max, sin, cos, abs, floor } = Math;
  let sahne = null, kol1 = null, kol2 = null, hazir = false;
  const parcalar = [], M = {}, alevler = [], ankhlar = [], U = { zZaman: null };
  // ---------- Işık tablosu: satır = sıra (0: 1. kol, 1: 2. kol, 2: galeri, 3-4: kolların yer ateşi), sütun = 8 m'lik hücre ----------
  const IG = 40, IY = 10, iv = new Float32Array(IG * IY * 4); let it = null;
  function isik(sira, x, y, z, guc, renk, yar = 15) {
    renk ??= [1, 0.66, 0.35];
    const h = max(0, min(IG - 1, floor((x + 24) / 8))), i = (sira * 2 * IG + h) * 4, j = i + IG * 4; iv[i] = x; iv[i + 1] = y; iv[i + 2] = z; iv[i + 3] = guc; iv[j] = renk[0]; iv[j + 1] = renk[1]; iv[j + 2] = renk[2]; iv[j + 3] = yar; if (it) it.needsUpdate = true;
  }
  const YESIL = [0.30, 1, 0.28], ALTIN = [1, 0.66, 0.30];
  function malzemeler() {
    const o = Doku.ortak;
    Object.assign(M, { blok: o('piramit', { toz: 0.3 }), alay: o('alay', { normal: 1.1 }), yazit: o('yazit', { normal: 1.15 }), zemin: o('zeminp'), granit: o('granitz', { metal: 1, maske: 1 }), yildiz: o('yildiz', { metal: 1, maske: 1, puruz: 0.8 }), kaya: o('kaya', { renk: 0xb08a62, olcek: 1.6 }), altin: Kiyafet.altin(), tunc: o('altin', { renk: 0xb07a42, metal: 1, puruz: 1.15, normal: 1.1 }), siyah: o('altin', { renk: 0x1c1a1d, metal: 0.25, puruz: 1.3, normal: 0.8 }), bazalt: o('altin', { renk: 0x1c1a1d, metal: 0.25, puruz: 1.3, normal: 0.5, olcek: 5 }), alayB: o('alay', { normal: 1.1, olcek: 2 }), kum: o('kum', { renk: new T.Color(1.55, 1.30, 0.98) }), boya: o('piramit', { kose: true, olcek: 0.5, normal: 0.5, puruz: 0.85 }), hali: o('hali' in Doku.TARIF ? 'hali' : 'kumas', { renk: 0x8c1a1c, olcek: 2, normal: 1.6 }), ahsap: o('ahsap', { renk: 0x8a5a34 }) });
    U.zZaman = Gorsel.ORTAK.zZaman;
    const GUR = /* glsl */`varying vec3 zP; uniform float zZaman; float h( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); } float g( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1.0 ), f.x ), f.y ); } float fb( vec2 p ) { float s = 0.0, a = 0.5; for ( int i = 0; i < 5; i ++ ) { s += a * g( p ); p = p * 2.03 + 7.1; a *= 0.5; } return s; }`;
    const V = 'varying vec3 zP; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); zP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
    M.lav = new T.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: GUR + /* glsl */`
void main() { vec2 p = zP.xz * 0.55; float t = zZaman * 0.05; vec2 w = vec2( fb( p + t ), fb( p + 4.7 - t ) ); float n = fb( p * 1.3 + w * 2.2 + vec2( t * 1.5, 0.0 ) ), k = abs( n - 0.5 ) * 2.0, c = smoothstep( 0.26, 0.0, k ), s = smoothstep( 0.52, 0.72, fb( p * 0.6 + w ) );
	float ka = mix( c, 1.0, s * 0.75 ), d = fb( p * 9.0 ); vec3 r = mix( vec3( 0.035, 0.014, 0.008 ) * ( 0.6 + d ), mix( vec3( 1.6, 0.16, 0.01 ), vec3( 9.0, 2.9, 0.35 ), smoothstep( 0.45, 1.0, ka ) ), smoothstep( 0.10, 0.60, ka ) ); gl_FragColor = vec4( r * ( 0.92 + 0.12 * sin( zZaman * 1.7 + zP.x * 0.4 ) ), 1.0 ); }` });
    M.isikKapi = new T.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: GUR + 'void main() { float n = fb( zP.yz * 0.7 + zZaman * 0.25 ); gl_FragColor = vec4( vec3( 15.0, 11.5, 7.0 ) * ( 0.7 + 0.6 * n ), 1.0 ); }' });
    M.gokDelik = new T.MeshBasicMaterial({ color: new T.Color(3.4, 3.1, 2.6) });
    const dn = Doku.pisir('dalga').normalMap;
    M.su = new T.MeshStandardMaterial({ color: 0x0c2a28, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.86, normalMap: dn, normalScale: new T.Vector2(0.55, 0.55), depthWrite: false }); M.su.userData.dn = dn;
    M.suInce = M.su.clone(); M.suInce.opacity = 0.42; M.suInce.color.set(0x1c3a36);
    M.cam = new T.MeshStandardMaterial({ color: 0xa8d8c8, roughness: 0.04, metalness: 0, transparent: true, depthWrite: false, side: T.DoubleSide });
    M.cam.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float zfr = pow( 1.0 - abs( dot( normalize( vViewPosition ), normal ) ), 4.0 ); float zpa = dot( totalSpecular, vec3( 0.33 ) ); outgoingLight = totalSpecular * ( 0.35 + 0.65 * zfr ) + diffuseColor.rgb * 0.004; diffuseColor.a = clamp( 0.035 + 0.30 * zfr + zpa * 0.35, 0.0, 0.75 );\n#include <opaque_fragment>'); };
  }
  // ---------- Öbek: malzeme başına tek ağ ----------
  class Obek {
    constructor(ust, x1, x2) { this.m = new Map(); this.g = new T.Group(); ust.add(this.g); this.x1 = x1; this.x2 = x2; parcalar.push(this); }
    ekle(mal, geo, m4, renk, o) { let y = this.m.get(mal); if (!y) this.m.set(mal, y = new S.Yapi()); y.ekle(geo, m4, renk, o); return this; }
    bitir() { this.m.forEach((y, mal) => { const q = y.mesh(mal, { golge: mal !== M.zemin && mal !== M.granit && mal !== M.cam && mal !== M.su && mal !== M.lav && mal !== M.gokDelik && mal !== M.isikKapi && mal !== M.hali, al: mal !== M.lav && mal !== M.cam }); if (mal === M.cam) q.renderOrder = 5; this.g.add(q); }); this.m.clear(); }
  }
  // Düz levha: merkez (x,y,z), ry ile döner; uv metre, v = gerçek yükseklik
  const _pl = new Map();
  function levha(o, mal, x, y, z, w, h, ry = 0, uo = 0, rx = 0, vo = null) { if (w <= 0.01 || h <= 0.01) return; const k = 'p'; let g = _pl.get(k); if (!g) _pl.set(k, g = new T.PlaneGeometry(1, 1)); const v0 = vo ?? y - h / 2; o.ekle(mal, g, Y(x, y, z, rx, ry).multiply(new T.Matrix4().makeScale(w, h, 1)), null, { uvf: (a, b, c, u, v) => [uo + u * w, v0 + v * h] }); }
  const yerde = (o, mal, s1, s2, z1, z2, y, alt = 0) => levha(o, mal, (s1 + s2) / 2, y, (z1 + z2) / 2, s2 - s1, z2 - z1, 0, s1, alt ? PI / 2 : -PI / 2, -z2);
  const kutu = (o, mal, x1, x2, y1, y2, z1, z2, pah = 0.02, renk) => o.ekle(mal, S.kutu(x2 - x1, y2 - y1, z2 - z1, pah), Y((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), renk, { uvx: x1 * 0.37, uvy: y1 });
  const dis = (o, mal, s1, s2, y1, y2, z = 4, uo = 0) => levha(o, mal, (s1 + s2) / 2, (y1 + y2) / 2, z, s2 - s1, y2 - y1, PI, uo);        // dış duvar (koridora bakar)
  const ic = (o, mal, s1, s2, y1, y2, z = -4, uo = 0) => levha(o, mal, (s1 + s2) / 2, (y1 + y2) / 2, z, s2 - s1, y2 - y1, 0, uo);        // cam tarafı
  // ---------- Papirüs başlıklı, yazıtlı sütun ----------
  function sutun(o, x, z, h, r, y0 = 0) {
    o.ekle(M.blok, S.torna([[r * 1.45, 0], [r * 1.5, 0.06], [r * 1.5, 0.28], [r * 1.35, 0.36], [0, 0.36]], 28), Y(x, y0, z));
    const ust = h - r * 2.6; o.ekle(M.yazit, S.torna([[r * 0.90, 0.36], [r, 0.9], [r * 0.98, ust * 0.5], [r * 0.86, ust]], 28), Y(x, y0, z));
    const pal = [[0.10, 0.42, 0.40], [0.50, 0.10, 0.06], [0.72, 0.50, 0.14], [0.08, 0.16, 0.42]];
    for (let i = 0; i < 4; i++) o.ekle(M.boya, S.torna([[r * 0.88, ust - 0.30 + i * 0.075], [r * 0.93, ust - 0.29 + i * 0.075], [r * 0.93, ust - 0.24 + i * 0.075], [r * 0.88, ust - 0.23 + i * 0.075]], 28), Y(x, y0, z), pal[i]);
    o.ekle(M.boya, S.torna([[r * 0.86, ust], [r * 0.92, ust + r * 0.5], [r * 1.10, ust + r * 1.15], [r * 1.48, ust + r * 1.75], [r * 1.78, ust + r * 2.05], [r * 1.72, ust + r * 2.12], [r * 1.0, ust + r * 2.14]], 40), Y(x, y0, z), (a, b, c, lx, ly, lz) => { const u = Math.atan2(lx, lz) * 16 / (2 * PI), f = abs(u - Math.round(u)) * 2, t = (ly - ust) / (r * 2.1); return f > 0.62 ? pal[3] : t > 0.82 ? pal[2] : floor(u + 99.5) % 2 ? pal[0] : pal[1]; });
    kutu(o, M.blok, x - r * 0.95, x + r * 0.95, y0 + h - r * 0.5, y0 + h, z - r * 0.95, z + r * 0.95);
  }
  // ---------- Duvar meşalesi / tunç mangal ----------
  const mesaleG = () => ortakG('mesale', () => { const P = new S.Yapi(); P.ekle(S.kutu(0.16, 0.5, 0.05, 0.015), Y(0, 0, -0.02)); P.ekle(S.boru([[0, -0.12, -0.03], [0, -0.16, -0.20], [0, -0.02, -0.34], [0, 0.12, -0.36]], 0.018, { seg: 7 })); P.ekle(S.torna([[0.03, 0], [0.05, 0.02], [0.10, 0.16], [0.155, 0.26], [0.165, 0.28], [0.145, 0.27], [0.09, 0.17], [0, 0.12]], 18), Y(0, 0.10, -0.36)); return P.bitir(); });
  const mangalG = () => ortakG('mangal', () => { const P = new S.Yapi(); P.ekle(S.torna([[0.05, 0.9], [0.10, 0.94], [0.32, 1.08], [0.44, 1.24], [0.46, 1.28], [0.41, 1.26], [0.28, 1.13], [0, 1.08]], 26)); for (let i = 0; i < 3; i++) { const a = i * 2.094; P.ekle(S.boru([[0.07 * cos(a), 0.95, 0.07 * sin(a)], [0.16 * cos(a), 0.5, 0.16 * sin(a)], [0.34 * cos(a), 0, 0.34 * sin(a)]], 0.022, { seg: 7 })); } P.ekle(S.halka(0.16, 0.012, 20, 6), Y(0, 0.5, 0)); return P.bitir(); });
  // kol, s, y: ateşin yeri; duvarda ya da yerde
  function mesale(o, kol, s, y, guc = 46, renk, sira) { o.ekle(M.tunc, mesaleG(), Y(s, y, 3.98)); ates(kol, s, y + 0.34, 3.62, guc, 0.42, renk, sira); }
  function ates(kol, s, y, zl, guc, boy, renk, sira) { const x = kol === 2 ? D.S2 - s : s, z = kol === 2 ? D.Z2 - zl : zl; alevler.push({ x, y, z, boy, renk: renk || [1, 0.50, 0.17] }); if (guc) isik(sira ?? (kol === 2 ? 1 : kol === 1 ? 0 : 2), x, y + boy * 0.5, kol === 2 ? z + 0.12 : z - 0.12, guc, renk); }
  // ---------- Tavan: açıklıkları olan taş levha ----------
  function tavan(o, mal, s1, s2, h, delik) {
    const B = (a, b, c, d) => b - a > 0.02 && d - c > 0.02 && o.ekle(mal, S.kutu(b - a, 0.6, d - c, 0), Y((a + b) / 2, h + 0.3, (c + d) / 2), null, { uvx: a }); let a = s1;
    (delik || []).forEach(([p, q, c, d]) => { B(a, p, -4.9, 4.9); B(p, q, -4.9, c); B(p, q, d, 4.9); a = q; const m = (p + q) / 2, zc = (c + d) / 2, H = 3.2; levha(o, M.blok, m, h + H / 2, d, q - p, H, PI); levha(o, M.blok, m, h + H / 2, c, q - p, H, 0); levha(o, M.blok, p, h + H / 2, zc, d - c, H, PI / 2); levha(o, M.blok, q, h + H / 2, zc, d - c, H, -PI / 2); levha(o, M.gokDelik, m, h + H, zc, q - p, d - c, 0, 0, PI / 2); });
    B(a, s2, -4.9, 4.9);
  }
  // açıklıklar: parkur koordinatı [s1, s2, zl1, zl2]
  const DELIK = { 0: [[17.6, 19.4, -1, 1]], 2: [[45.5, 48.5, -1.6, 1.6]], 4: [[73.2, 74.6, -1.4, 1.4]], 9: [[183.5, 188.5, -2, 2]], 10: [[233.5, 236, -1.4, 1.4]], 12: [[305, 306.6, -1.4, 1.4], [320, 322, -1, 1]], 14: [[358.8, 360.4, -1.2, 1.2]], 15: [[388, 394, -2, 2]], 16: [[408.5, 413.5, -2, 2], [431, 433.5, -1.4, 1.4]], 17: [[449, 450.8, -1.2, 1.2]], 18: [[496, 497.4, -1, 1]] };
  // bölümlerin görünüşü: d dış duvar, t tavan, z zemin, a arka (derin) duvar
  const TEMA = [
    { d: 'alay', t: 'blok', z: 'zemin' }, { d: 'yazit', t: 'blok', z: 'zemin' }, { d: 'kaya', t: 'blok', z: 'zemin' }, { d: 'yazit', t: null, z: 'zemin' }, { d: 'blok', t: 'blok', z: 'zemin' }, { d: 'kaya', t: 'blok', z: 'zemin' }, { d: 'alay', t: 'yildiz', z: 'zemin' }, { d: 'alay', t: 'yildiz', z: 'granit', s: 1 }, { d: 'blok', t: 'blok', z: 'zemin' }, { d: 'kaya', t: 'blok', z: 'zemin' }, { d: 'yazit', t: 'yildiz', z: 'granit', s: 1 },
    { d: 'alay', t: 'yildiz', z: 'granit' }, { d: 'blok', t: 'blok', z: 'zemin' }, { d: null, t: 'yildiz', z: 'granit' }, { d: 'alay', t: 'yildiz', z: 'granit' }, { d: 'kaya', t: 'blok', z: 'zemin' }, { d: 'alay', t: 'yildiz', z: 'zemin', s: 1 }, { d: 'yazit', t: 'yildiz', z: 'granit' }, { d: 'blok', t: 'blok', z: 'zemin' }, { d: 'alay', t: 'yildiz', z: 'granit' },
  ];
  // zemin parçaları: [s1, s2, z1, z2]; boşluk kenarlarına dik yüz iner
  const ZEMIN = [[-14, 24], [34, 39], [55, 118], [118, 134, -4, 2], [134, 177], [177, 181, -1.1, 1.1], [191, 195, -1.1, 1.1], [195, 197], [211.5, 240], [280, 382], [382, 400, -1.1, 1.1], [400, 404], [418, 500]];
  const DERIN = [[24, 34, -10], [39, 55, -3], [118, 134, -3], [177, 195, -10], [197, 211.5, -3], [382, 400, -10], [404, 418, -3.4]];
  function bolum(i) {
    const [s1, s2, h] = D.TAVAN_Y[i], t = TEMA[i], iki = s1 >= 280, kol = iki ? 2 : 1, o = new Obek(iki ? kol2 : kol1, iki ? D.S2 - s2 : s1, iki ? D.S2 - s1 : s2), r = S.rastgele(i + 3);
    const der = (a, b) => min(0, ...DERIN.filter(([p, q]) => p < b - 0.01 && q > a + 0.01).map(d => d[2]));
    const kir = [s1, ...DERIN.flatMap(d => [d[0], d[1]]).filter(x => x > s1 && x < s2), ...(i === 4 ? D.NISLER.flatMap(a => [a, a + 2.5]) : []), s2].sort((a, b) => a - b);
    // dış duvar, cam tarafının alt ve üst duvarı
    for (let k = 0; k < kir.length - 1; k++) {
      const a = kir[k], b = kir[k + 1], y0 = der(a, b), nis = i === 4 && D.NISLER.includes(a); if (b - a < 0.01) continue;
      if (t.d && !nis) { dis(o, M[t.d], a, b, t.d === 'alay' ? max(y0, 0) : y0, min(h, t.d === 'alay' ? 6 : 99), 4, -a); if (t.d === 'alay') { if (y0 < 0) dis(o, M.blok, a, b, y0, 0, 4, a); if (h > 6) dis(o, M.blok, a, b, 6, h, 4, a); } }
      if (nis) { dis(o, M.blok, a, b, 3.2, h); dis(o, M.yazit, a, b, 0, 3.2, 6.2); levha(o, M.blok, a, 1.6, 5.1, 2.2, 3.2, PI / 2); levha(o, M.blok, b, 1.6, 5.1, 2.2, 3.2, -PI / 2); yerde(o, M.zemin, a, b, 4, 6.2, 0); yerde(o, M.blok, a, b, 4, 6.2, 3.2, 1); }
      ic(o, t.d === 'kaya' ? M.kaya : M.yazit, a, b, y0, 1.12); if (h > D.GALERI_UST) ic(o, M.blok, a, b, D.GALERI_UST, h);
    }
    kutu(o, M.altin, s1, s2, 1.10, 1.20, -4.28, -3.93, 0.01); kutu(o, M.altin, s1, s2, min(h, D.GALERI_UST) - 0.10, min(h, D.GALERI_UST), -4.26, -3.96, 0.01);
    for (let x = Math.ceil(s1 / 4) * 4; x < s2; x += 4) kutu(o, M.altin, x - 0.03, x + 0.03, 1.2, min(h, D.GALERI_UST), -4.2, -4.04, 0.008);
    // tavan, bölüm geçişlerindeki basamak duvarları
    if (t.t) tavan(o, M[t.t], s1, s2, h, DELIK[i]); kutu(o, M.blok, s1, s2, h - 0.7, h + 0.8, 4.03, 5, 0);
    const on = D.TAVAN_Y[i - 1]; if (on && on[1] === s1 && abs(on[2] - h) > 0.1) { const a = min(h, on[2]), b = max(h, on[2]); kutu(o, M.blok, s1 - 0.25, s1 + 0.25, a - 0.35, b + 0.5, -4.9, 4.9, 0.03); kutu(o, M.altin, s1 - 0.29, s1 + 0.29, a - 0.38, a - 0.26, -4, 4, 0.02); }
    // kirişler, saçak, payandalar / sütunlar
    if (t.t && h < 10) for (let x = Math.ceil(s1 / 8) * 8; x < s2 - 0.5; x += 8) if (x > s1 + 0.6 && !(DELIK[i] || []).some(d => x > d[0] - 0.5 && x < d[1] + 0.5)) kutu(o, M.blok, x - 0.35, x + 0.35, h - 0.42, h + 0.1, -4, 4, 0.03);
    if (t.d && t.d !== 'kaya') { const sh = min(h, 9); o.ekle(M.boya, S.uzat([[0, 0], [0.10, 0.02], [0.13, 0.12], [0.22, 0.26], [0.34, 0.40], [0.34, 0.48], [0, 0.48]], s2 - s1, 0.002), Y((s1 + s2) / 2, sh - 0.5, 4, 0, -PI / 2), (a, b, c, lx, ly, lz) => { const q = floor(lz * 3.2 + 900) % 3; return ly > 0.42 ? [0.75, 0.52, 0.16] : [[0.10, 0.36, 0.36], [0.45, 0.10, 0.06], [0.09, 0.16, 0.40]][q]; });
      for (let x = Math.ceil(s1 / 8) * 8; x < s2 - 0.3; x += 8) { if (x < s1 + 0.4 || der(x - 0.5, x + 0.5) < 0 || (i === 4 && D.NISLER.some(a => x > a - 0.7 && x < a + 3.2))) continue; if (t.s) sutun(o, x, 4.12, h, 0.52); else kutu(o, M.blok, x - 0.42, x + 0.42, 0, sh - 0.48, 3.72, 4.3, 0.04); } }
    // ateşler: her 8 m'lik hücreye bir tane
    for (let w = -12; w < 240; w += 8) {
      const s = iki ? D.S2 - w : w; if (s < s1 || s >= s2 || i === 19) continue;
      if (!t.d) { o.ekle(M.tunc, mangalG(), Y(s, h - 2.1, 0)); for (const q of [-1, 1]) o.ekle(M.tunc, S.boru([[s + q * 0.3, h - 0.9, 0], [s + q * 0.06, h, 0]], 0.012, { seg: 5, adim: 2 })); ates(kol, s, h - 0.85, 0, 24, 0.5); continue; }
      const y = t.d === 'kaya' ? 3.6 : min(3.1, h - 2.6); mesale(o, kol, s, y, i === 18 ? 24 : 34, i === 18 ? YESIL : null);
    }
    // duvar dibine savrulmuş kum
    if (t.z === 'zemin') for (let x = s1 + 1; x < s2 - 3; x += 3.5 + r() * 5) { const L = 2 + r() * 2.6, b = 0.16 + r() * 0.24; if (der(x, x + L) < 0 || (i === 4 && D.NISLER.some(a => x + L > a && x < a + 2.5))) continue; const g = new T.PlaneGeometry(L, 1.1, 10, 5); S.egrit(g, ([u, v]) => { const k = (v + 0.55) / 1.1, e = Math.max(0, 1 - Math.pow(abs(u) / (L / 2), 2) - S.fbm(u * 1.3 + x, v * 1.7, 3, 3) * 0.75 * (1 - k * 0.6)) * 1.25; return [u, b * k * k * e + S.fbm(u * 2 + x, v * 2, 1, 3) * 0.05 * k * e - 0.02 * (1 - e), 0.55 - k * 1.1 * (0.5 + 0.5 * e) - (1 - e) * 0.0]; }, 80); o.ekle(M.kum, g, Y(x + L / 2, 0, 4 - 0.55, 0, PI)); }
    o.tema = t; return o;
  }
  function zeminler(obekBul) {
    ZEMIN.forEach(([a0, b0, z1 = -4, z2 = 4]) => {
      D.TAVAN_Y.forEach(([p, q], i) => { const a = max(a0, p), b = min(b0, q); if (b - a < 0.01) return; yerde(obekBul(i), M[TEMA[i].z], a, b, z1 === -4 ? -4.2 : z1, z2 === 4 ? 4.2 : z2, 0); if (z2 - z1 < 7.5) { const o = obekBul(i), kal = z2 - z1 < 3 ? 0.9 : 3; dis(o, M.blok, a, b, -kal, 0, z1); ic(o, M.blok, a, b, -kal, 0, z2); if (kal < 1) yerde(o, M.blok, a, b, z1, z2, -kal, 1); } });
    });
    DERIN.forEach(([a, b, y]) => { const o = obekBul(D.TAVAN_Y.findIndex(t => a >= t[0] - 0.01 && a < t[1])); levha(o, M.blok, a, y / 2, 0, 8, -y, PI / 2); levha(o, M.blok, b, y / 2, 0, 8, -y, -PI / 2); if (y < -3.1) yerde(o, M.blok, a, b, -4, 4, y); });
    // lav gölleri ve timsah havuzu
    D.LAV_CUKUR.forEach(L => { const i = D.TAVAN_Y.findIndex(t => L.x1 >= t[0] - 0.01 && L.x1 < t[1]), o = obekBul(i); yerde(o, M.lav, L.x1, L.x2, L.z1, L.z2, D.LAV_Y); for (let w = -12; w < 240; w += 8) if (w > L.x1 - 3 && w < L.x2 + 3) isik(3, max(L.x1 + 1, min(L.x2 - 1, w)), -0.5, (L.z1 + L.z2) / 2, L.z2 - L.z1 > 4 ? 42 : 16, [1, 0.26, 0.05], 16); });
  }
  // ---------- Camlar ----------
  function camlar() {
    for (let i = 0; i < 8; i++) { const a = -14 + i * 31.75, b = a + 31.75, o = new Obek(sahne, a, b); [-4.12, -12.38].forEach(z => levha(o, M.cam, (a + b) / 2, (1.2 + D.GALERI_UST) / 2, z, b - a, D.GALERI_UST - 1.2, 0)); o.bitir(); }
  }
  // ---------- Firavun'un galerisi ----------
  function galeri() {
    const N = 8, L = 254 / N, r = S.rastgele(5);
    for (let i = 0; i < N; i++) {
      const a = -14 + i * L, b = a + L, o = new Obek(sahne, a, b), m = (a + b) / 2;
      yerde(o, M.granit, a, b, -12.25, -4.25, 1.2); yerde(o, M.hali, a, b, -9.35, -7.15, 1.215); [-9.42, -7.08].forEach(z => kutu(o, M.altin, a, b, 1.195, 1.222, z - 0.05, z + 0.05, 0.004));
      o.ekle(M.yildiz, S.kutu(L, 0.6, 9.2, 0.01), Y(m, D.GALERI_UST + 0.3, -8.25), null, { uvx: a }); [-4.3, -12.2].forEach(z => kutu(o, M.altin, a, b, D.GALERI_UST - 0.16, D.GALERI_UST, z - 0.12, z + 0.12, 0.02));
      for (let w = -12; w < 240; w += 8) { if (w < a || w >= b) continue; const y = 4.9; o.ekle(M.altin, S.torna([[0.02, 0], [0.14, 0.02], [0.30, 0.14], [0.36, 0.26], [0.33, 0.25], [0.24, 0.14], [0, 0.10]], 24), Y(w, y, -8.25)); for (let k = 0; k < 3; k++) { const q = k * 2.094 + 0.5; o.ekle(M.altin, S.boru([[w + 0.33 * cos(q), y + 0.25, -8.25 + 0.33 * sin(q)], [w, y + 1.5, -8.25]], 0.009, { seg: 5, adim: 2 })); } o.ekle(M.altin, S.boru([[w, y + 1.5, -8.25], [w, D.GALERI_UST, -8.25]], 0.014, { seg: 6, adim: 2 })); ates(-1, w, y + 0.18, -8.25, 17, 0.30, ALTIN, 2); }
      if (!i) {      // taht
        const A = M.altin; levha(o, M.alay, -13.95, 4.35, -8.25, 8.3, 6.3, PI / 2, 0, 0, 0); kutu(o, M.granit, -14, -11.4, 1.2, 1.45, -9.9, -6.6, 0.03); kutu(o, A, -13.3, -12.2, 1.45, 2.0, -8.85, -7.65, 0.04); kutu(o, A, -13.5, -13.25, 1.45, 3.7, -8.9, -7.6, 0.06); [-8.95, -7.55].forEach(z => { kutu(o, A, -13.3, -12.15, 2.3, 2.42, z - 0.09, z + 0.09, 0.03); kutu(o, A, -12.3, -12.15, 1.45, 2.4, z - 0.08, z + 0.08, 0.03); o.ekle(A, S.kure([0.14, 0.15, 0.13], 14, 10), Y(-12.15, 2.5, z)); }); kutu(o, M.hali, -13.25, -12.25, 2.0, 2.08, -8.75, -7.75, 0.03); o.ekle(A, S.silindir(0.42, 0.42, 0.06, 36), Y(-13.42, 4.0, -8.25, 0, 0, -PI / 2));
      }
      o.bitir();
    }
  }
  // ---------- Anubis Salonu ----------
  function salon() {
    const o = new Obek(sahne, 240, 269), H = D.HOL, h = H.h, mx = 254, mz = -8.25;
    yerde(o, M.granit, 240, 268, -20.5, 4, 0);
    const duv = (x, z, w, ry) => { levha(o, M.alayB, x, 6, z, w, 12, ry, 0, 0, 0); levha(o, M.blok, x, 12 + (h - 12) / 2, z, w, h - 12, ry); };
    duv(mx, 4, 28, PI); duv(mx, -20.5, 28, 0); duv(268, mz, 24.5, -PI / 2);
    levha(o, M.blok, 240, (8 + h) / 2, 0, 8, h - 8, PI / 2); levha(o, M.blok, 240, (6.5 + h) / 2, -16.5, 8, h - 6.5, PI / 2); levha(o, M.blok, 240, (D.GALERI_UST + h) / 2, mz, 8.5, h - D.GALERI_UST, PI / 2); levha(o, M.yazit, 240, 0.6, mz, 8.5, 1.2, PI / 2); levha(o, M.cam, 240.02, (1.2 + D.GALERI_UST) / 2, mz, 8.5, D.GALERI_UST - 1.2, PI / 2);
    [[-4, 4, 8], [-20.5, -12.5, 6.5]].forEach(([a, b, y]) => { [a, b].forEach(z => kutu(o, M.altin, 240, 240.22, 0, y, z - 0.18, z + 0.18, 0.03)); kutu(o, M.altin, 240, 240.3, y - 0.05, y + 0.35, a - 0.2, b + 0.2, 0.04); gunesKurs(o, 240.3, y + 1.15, (a + b) / 2, PI / 2, 0.9); });
    // tavan: ortada göğe açılan kare
    const A = [250.2, 257.8, -12.05, -4.45]; [[240, 269, A[3], 5], [240, 269, -21.5, A[2]], [240, A[0], A[2], A[3]], [A[1], 269, A[2], A[3]]].forEach(([a, b, c, d]) => o.ekle(M.yildiz, S.kutu(b - a, 0.7, d - c, 0), Y((a + b) / 2, h + 0.35, (c + d) / 2))); [[mx, A[3], 7.6, PI], [mx, A[2], 7.6, 0]].forEach(([x, z, w, ry]) => levha(o, M.blok, x, h + 2.5, z, w, 5, ry)); [[A[0], PI / 2], [A[1], -PI / 2]].forEach(([x, ry]) => levha(o, M.blok, x, h + 2.5, mz, 7.6, 5, ry)); levha(o, M.gokDelik, mx, h + 5, mz, 7.6, 7.6, 0, 0, PI / 2);
    // dev Anubis: kaide, heykel, çevresinde sığ ayna su
    kutu(o, M.granit, 250.6, 257.4, 0, 1.5, -11.65, -4.85, 0.06); kutu(o, M.altin, 250.5, 257.5, 1.38, 1.52, -11.75, -4.75, 0.03);
    { const q = Kiyafet.heykelGeo('cakal'), m4 = Y(mx, 1.5, mz, 0, -PI / 2, 0, 5.4); o.ekle(M.bazalt, q.tas, m4); o.ekle(M.altin, q.altin, m4); } yerde(o, M.suInce, 246.8, 261.2, -15.45, -1.05, 0.02);
    [[264.4, 0.6], [264.4, -17.1], [243.6, -18.6], [243.6, 2.1]].forEach(([x, z]) => sutun(o, x, z, h, 0.62));
    // mangallar: ışık tablosunun salon hücreleri
    [[0, 246.4, 2.6], [0, 250.2, -2.6], [0, 258.4, -2.6], [0, 266.4, -4.4], [1, 246.4, -19.2], [1, 250.2, -13.9], [1, 258.4, -13.9], [1, 266.4, -12.2]].forEach(([sr, x, z]) => { o.ekle(M.tunc, mangalG(), Y(x, 0, z)); ates(0, x, 1.16, z, 36, 0.75, null, sr); });
    isik(2, 246, 11.5, mz, 42, [1, 0.72, 0.42], 20); isik(2, 262, 11.5, mz, 42, [1, 0.72, 0.42], 20);
    [[266.2, 2.4], [266.2, -18.9]].forEach(([x, z], i) => palmiye(o, x, 0, z, 6.5 + i, i * 2 + 1)); o.bitir();
  }
  // kanatlı güneş kursu
  function gunesKurs(o, x, y, z, ry, b) { o.ekle(M.altin, S.kure([b * 0.42, b * 0.42, b * 0.12], 26, 14), Y(x, y, z, 0, ry)); const k = S.uzat([[0.3, 0.14], [1.1, 0.30], [2.2, 0.24], [3.0, 0.02], [2.3, -0.02], [1.5, -0.10], [0.8, -0.16], [0.3, -0.12]].map(p => [p[0] * b, p[1] * b]), 0.07, 0.015), m = Y(x, y, z, 0, ry); [1, -1].forEach(t => o.ekle(M.boya, k, m.clone().multiply(new T.Matrix4().makeScale(t, 1, 1)), (a, c, d, lx, ly) => { const q = floor(lx / b * 7); return ly > 0.12 * b ? [0.78, 0.54, 0.16] : q % 2 ? [0.08, 0.36, 0.38] : [0.10, 0.16, 0.42]; })); }
  // ---------- Hurma ağacı (salonda ve çölde) ----------
  let yaprakMal = null;
  function palmiye(o, x, y, z, h, tohum = 1) {
    yaprakMal ??= new T.MeshStandardMaterial({ color: 0x4f6a2a, roughness: 0.75, side: T.DoubleSide, vertexColors: true }); const r = S.rastgele(tohum * 7), e = 0.5 + r() * 0.6, a = r() * 6.28, tep = [x + cos(a) * e, y + h, z + sin(a) * e];
    const P = []; for (let i = 0; i <= 5; i++) { const k = i / 5; P.push([x + cos(a) * e * k * k, y + h * k, z + sin(a) * e * k * k]); } o.ekle(M.ahsap, S.boru(P, k => 0.19 - 0.06 * k + 0.018 * abs(sin(k * h * 6)), { seg: 10, adim: floor(h * 9) }), null);
    const g = ortakG('yaprak', () => { const q = new S.Yapi(); for (let i = 0; i < 26; i++) for (const t of [-1, 1]) { const k = (i + 2) / 28, L = 0.62 * sin(k * 2.9) + 0.06, X = k * 2.5, yy = 0.55 * k - 1.35 * k * k, v = new T.BufferGeometry(); v.setAttribute('position', new T.Float32BufferAttribute([X, yy, 0, X + 0.07, yy, 0, X + 0.24, yy - L * 0.34, t * L], 3)); v.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); v.computeVertexNormals(); q.ekle(v, null, [0.8 + 0.4 * k, 1, 0.7]); } return q.bitir(); });
    for (let i = 0; i < 17; i++) o.ekle(yaprakMal, g, Y(...tep, 0, i * 2.4 + r(), (i % 3) * 0.32 - 0.15, 0.85 + r() * 0.35), [0.75 + r() * 0.4, 0.85 + r() * 0.3, 0.7]);
    for (let i = 0; i < 3; i++) { const q = i * 2.1; for (let k = 0; k < 14; k++) o.ekle(M.tunc, S.kure(0.035, 6, 5), Y(tep[0] + cos(q) * (0.22 + r() * 0.16), tep[1] - 0.25 - r() * 0.4, tep[2] + sin(q) * (0.22 + r() * 0.16))); }
  }
  // ---------- Büyük merdiven ve güneş kapısı ----------
  function merdiven(o) {
    const E = D.MERDIVEN, a = (E.x2 - E.x1) / E.n, b = E.h / E.n; for (let k = 0; k < E.n; k++) { kutu(o, M.granit, E.x1 + k * a, E.x1 + (k + 1) * a + 0.3, k * b - 0.2, (k + 1) * b, -4, 4, 0.02); kutu(o, M.altin, E.x1 + k * a - 0.015, E.x1 + k * a + 0.05, (k + 1) * b - 0.05, (k + 1) * b + 0.006, -4, 4, 0.004); }
    yerde(o, M.granit, 520, 534, -4, 4, E.h); levha(o, M.isikKapi, 531.6, E.h + 3.2, 0, 7.4, 6.4, -PI / 2); [-3.85, 3.85].forEach(z => kutu(o, M.altin, 531, 531.7, E.h, E.h + 6.7, z - 0.3, z + 0.3, 0.05)); kutu(o, M.altin, 530.9, 531.7, E.h + 6.3, E.h + 6.9, -4, 4, 0.05); gunesKurs(o, 530.8, E.h + 6.6, 0, -PI / 2, 1.1);
    for (let w = -12; w < 20; w += 8) isik(1, w, w < -6 ? E.h + 3.2 : E.h + 2.4 - max(0, w) * 0.28, -16.5, w < -6 ? 150 : 90, [1, 0.80, 0.52], 20);
  }
  // ---------- Kontrol noktası: altın ankh ----------
  const ankhG = () => ortakG('ankh', () => { const P = new S.Yapi(); P.ekle(S.halka(0.24, 0.055, 30, 10, [1, 1]), new T.Matrix4().makeScale(0.82, 1.15, 1).multiply(Y(0, 0, 0, PI / 2)).premultiply(Y(0, 1.50, 0))); P.ekle(S.uzat([[-0.05, 1.24], [0.05, 1.24], [0.09, 0.42], [-0.09, 0.42]], 0.11, 0.02)); [-1, 1].forEach(t => P.ekle(S.uzat([[0, 1.12], [0.34 * t, 1.17], [0.34 * t, 1.01], [0, 1.06]], 0.11, 0.02))); P.ekle(S.kutu(0.5, 0.42, 0.5, 0.05), Y(0, 0.21, 0)); return P.bitir(); });
  function ankhlariKur() {
    const m0 = new T.MeshStandardMaterial({ color: 0xffc860, metalness: 1, roughness: 0.28, emissive: 0xffb040, emissiveIntensity: 0 });
    D.KONTROL.forEach((k, i) => { if (!i) return; const m = new T.Mesh(ankhG(), m0.clone()); m.castShadow = true; if (k.w) { m.position.set(266.9, 0, -8.25); m.rotation.y = PI / 2; sahne.add(m); } else { m.position.set(k.s, 0, 3.55); (k.s > 260 ? kol2 : kol1).add(m); } ankhlar[i] = { m, yan: 0, hedef: 0 }; });
  }
  // ---------- Alevler: hepsi tek çizim ----------
  let alevAg = null;
  function alevKur() {
    const N = alevler.length + 24, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1, 1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), b = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(T.DynamicDrawUsage); b.setUsage(T.DynamicDrawUsage); g.setAttribute('iA', a); g.setAttribute('iB', b); g.instanceCount = alevler.length;
    const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 iA, iB; varying vec2 k; varying vec4 r; varying float uz; void main() { k = uv; r = iB; vec3 w = iA.xyz; vec3 d = cameraPosition - w; uz = exp( - length( d ) * 0.022 ); d.y = 0.0; d = normalize( d + 1e-4 ); vec3 s = vec3( d.z, 0.0, - d.x ); w += s * position.x * iA.w * 1.15 + vec3( 0.0, ( position.y + 0.42 ) * iA.w * 2.0, 0.0 ) + d * 0.05; gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 ); }',
      fragmentShader: /* glsl */`varying vec2 k; varying vec4 r; varying float uz; uniform float zZaman; float h( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); } float g( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1.0 ), f.x ), f.y ); }
void main() { float t = zZaman * 1.5 + r.w * 17.0; vec2 p = k; float n = g( vec2( p.x * 3.0 + r.w * 9.0, p.y * 2.6 - t * 2.2 ) ) * 0.6 + g( vec2( p.x * 7.0, p.y * 6.0 - t * 4.1 ) ) * 0.3 + g( vec2( p.x * 15.0, p.y * 12.0 - t * 6.0 ) ) * 0.1;
	float x = ( p.x - 0.5 ) * 2.0 + ( n - 0.5 ) * 1.1 * p.y, y = p.y, en = mix( 0.62, 0.05, pow( y, 0.8 ) ) * smoothstep( 0.0, 0.14, y ), d = 1.0 - smoothstep( en * 0.35, en, abs( x ) ), a = clamp( d * ( 1.25 - y * 1.1 ) * ( 0.45 + n * 1.2 ), 0.0, 1.0 ) * smoothstep( 1.0, 0.72, y );
	float s = smoothstep( 0.10, 0.85, a ); vec3 c = mix( r.rgb * vec3( 1.1, 0.42, 0.30 ), r.rgb * 1.5 + vec3( 0.55, 0.42, 0.18 ), s ); c *= 9.0 * a * ( 0.35 + s ); float hl = exp( - dot( vec2( x, ( y - 0.3 ) * 1.7 ), vec2( x, ( y - 0.3 ) * 1.7 ) ) * 3.0 ) * 0.05 * smoothstep( 1.0, 0.6, max( abs( p.x - 0.5 ) * 2.0, abs( p.y - 0.4 ) * 1.7 ) ); gl_FragColor = vec4( c + r.rgb * hl, a * 0.55 ) * uz; }` });
    alevAg = new T.Mesh(g, m); alevAg.frustumCulled = false; alevAg.renderOrder = 8; sahne.add(alevAg); alevler.forEach((e, i) => { a.setXYZW(i, e.x, e.y, e.z, e.boy); b.setXYZW(i, ...e.renk, (i * 0.618) % 1); });
  }
  // ---------- Kuruluş (adım adım; sayfa donmasın) ----------
  function kur(scene, adim) {
    sahne = new T.Group(); scene.add(sahne); kol1 = new T.Group(); kol2 = new T.Group(); kol2.rotation.y = PI; kol2.position.set(D.S2, 0, D.Z2); sahne.add(kol1, kol2);
    const O = D.TAVAN_Y.map((_, i) => bolum(i)); zeminler(i => O[i]); merdiven(O[19]); O.forEach(o => { o.bitir(); }); return O;
  }
  function kur2() { camlar(); galeri(); salon(); ankhlariKur(); alevKur(); it = new T.DataTexture(iv, IG, IY, T.RGBAFormat, T.FloatType); it.needsUpdate = true; Gorsel.ORTAK.zIsikT.value = it; Gorsel.ORTAK.zIcGuc.value = 1; hazir = true; }
  // ---------- Her kare ----------
  function guncelle(dt, kam) {
    if (!hazir) return; const x = kam.position.x, ic_ = x < 300; sahne.visible = ic_; if (!ic_) return;
    parcalar.forEach(p => { p.g.visible = x > p.x1 - 118 && x < p.x2 + 118; });
    perdeler(x); const u = M.su.userData.dn; u.offset.set(U.zZaman.value * 0.015, U.zZaman.value * 0.022);
    ankhlar.forEach(a => { a.yan += (a.hedef - a.yan) * min(1, dt * 3); a.m.material.emissiveIntensity = a.yan * (1.4 + 0.3 * sin(U.zZaman.value * 3)); });
  }
  // çok uzakta (118 m) kurulmayan yerlerin önüne karanlık perde
  let perde = null;
  function perdeler(x) { if (!perde) { const m = new T.MeshBasicMaterial({ color: new T.Color(0.006, 0.004, 0.003), side: T.DoubleSide }); perde = [0, 1].map(() => { const q = new T.Mesh(new T.PlaneGeometry(60, 50), m); q.rotation.y = PI / 2; q.position.set(0, 2, -8); sahne.add(q); return q; }); } perde[0].position.x = x + 117; perde[1].position.x = x - 117; perde[0].visible = x + 117 < 268; perde[1].visible = x - 117 > -13; }
  const ankhYak = i => { if (ankhlar[i]) ankhlar[i].hedef = 1; }, ankhSondur = () => ankhlar.forEach(a => { a.hedef = 0; });
  return { kur, kur2, malzemeler, M, isik, Obek, levha, yerde, kutu, sutun, palmiye, gunesKurs, mangalG, ates, alevler, guncelle, ankhYak, ankhSondur, get kol1() { return kol1; }, get kol2() { return kol2; }, get kok() { return sahne; }, get iv() { return iv; }, U, YESIL, ALTIN };
})();
