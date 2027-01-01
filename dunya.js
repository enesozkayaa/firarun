// =============================================================
// FiraRun - dünya: piramit parkuru, fizik, tuzaklar ve botların aklı.
// Hem tarayıcıda hem Node'da çalışır (motor testi için).
// PARKUR U BİÇİMİNDE: 1. kol +x yönünde gider (z -4..4), Anubis Salonu'nda döner, 2. kol -x yönünde geri gelir
// (z -20.5..-12.5), merdivenden ışığa çıkılır → piramidin zirvesi (düello). Firavun'un camlı galerisi iki kolun ORTASINDADIR.
// PARKUR KOORDİNATI: s = baştan beri yürünen yol, zl = yan (cam tarafı -4, dış duvar +4). Bütün tuzaklar bununla yazılır;
// yerel() dünyayı parkura, dunyaya() parkuru dünyaya çevirir. 1. kolda s = x, 2. kolda s = 520 - x (180° dönmüş).
// =============================================================

const Dunya = (() => {
  const R = 0.38, BOY = 1.8, EGIK_BOY = 1.15, HIZ = 7, FIR_HIZ = 9, G = 24, ZIPLA = 8.4;
  const GALERI_Y = 1.2, GALERI_Z = -8.25, GALERI_UST = 7.5;
  const KX = 240, S2 = 520, Z2 = -16.5;                       // kolların salona açıldığı x · 2. kolun çevirme sabitleri
  const HOL = { x1: 240, x2: 268, z1: -20.5, z2: 4, h: 17 };   // Anubis Salonu (dönüş)
  const VARIS_S = 525, SON_S = 534;
  // dünya → parkur (kol: 1, 2 · 0 salon · -1 galeri · 3 zirve)
  function yerel(x, z, o = {}) {
    if (x > 300) { o.kol = 3; o.s = 600; o.z = z; }
    else if (x >= KX) { o.kol = 0; o.s = KX + clamp(Math.atan2(x - KX, z - GALERI_Z) / Math.PI, 0, 1) * 40; o.z = 0; }
    else if (z > -4.25) { o.kol = 1; o.s = x; o.z = z; }
    else if (z < -12.25) { o.kol = 2; o.s = S2 - x; o.z = Z2 - z; }
    else { o.kol = -1; o.s = x; o.z = z; }
    return o;
  }
  const ikinci = s => s > 260;
  const dunyaX = s => (ikinci(s) ? S2 - s : s), dunyaZ = (s, zl) => (ikinci(s) ? Z2 - zl : zl);
  const ilerleme = p => yerel(p.x, p.z, _il).s, _il = {};
  const LAV_Y = -1.2;
  const KAYA_R = 3.7;
  const BHOP_SINIR = 1.1, BHOP_IVME = 12;   // havada yön başına hız sınırı, hava ivmesi (bunnyhop'ta üst hız sınırı yok)
  const BALTA_PIVOT = 11, BALTA_L = 9.4;
  const DUELLO = { k: [403.4, 0, 0, 0], f: [426.4, 0, 0, Math.PI] };
  const ARENA = { x1: 400, x2: 431.4, z1: -14, z2: 14 };       // piramidin zirvesi (açık hava)
  const TERAS = { x1: 388, x2: 399.4, z1: -7, z2: 7, y: 2.2 };  // varanların beklediği teras
  const DIKITAS = [[406.4, -7.2], [406.4, 7.2], [422.4, -7.2], [422.4, 7.2]];
  const terasYeri = i => [392.5, TERAS.y, -4.8 + (i % 6) * 1.9, 0];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------- Tuzaklar (Firavun'un düğmeleri) ----------
  const TUZAKLAR = [
    { id: 0, tur: 'diken', ad: 'Akrep Dikenleri', em: '🦂', x1: 7, x2: 15, bx: 9, dolma: 1 },
    { id: 1, tur: 'cokme', ad: 'Çöken Zemin', em: '🕳️', x1: 24, x2: 34, bx: 26, z1: -4, z2: 4, dolma: 1 },
    { id: 2, tur: 'batan', ad: 'Batan Taşlar', em: '🟫', x1: 39, x2: 55, bx: 41, dolma: 1 },
    { id: 3, tur: 'tavan', ad: 'Ezen Tavan', em: '🧱', x1: 58, x2: 72, bx: 60, dolma: 1 },
    { id: 4, tur: 'kaya', ad: 'Yuvarlanan Kaya', em: '🪨', x1: 75, x2: 97, bx: 84, dolma: 1.3 },
    { id: 5, tur: 'lav', ad: 'Yükselen Lav', em: '🌋', x1: 97, x2: 116, bx: 100, dolma: 1.2 },
    { id: 6, tur: 'kaygan', ad: 'Yağlı Zemin', em: '🛢️', x1: 118, x2: 134, bx: 120, dolma: 1 },
    { id: 7, tur: 'lazer', ad: "Ra'nın Işını", em: '☀️', x1: 136, x2: 156, bx: 146, dolma: 0.8 },
    { id: 8, tur: 'balta', ad: 'Çılgın Baltalar', em: '🪓', x1: 157, x2: 177, bx: 160, dolma: 1 },
    { id: 9, tur: 'cokme', ad: 'Çöken Köprü', em: '🌉', x1: 181, x2: 191, bx: 182, z1: -1.1, z2: 1.1, dolma: 1 },
    { id: 10, tur: 'batan', ad: 'Batan Sallar', em: '🛶', x1: 197, x2: 211.5, bx: 199, dolma: 1 },
    { id: 11, tur: 'alev', ad: 'Anubis Alevi', em: '🔥', x1: 215, x2: 231, bx: 217, dolma: 1 },
    // --- 2. kol: Tanrıların Yolu (x1, x2, bx: parkur koordinatı) ---
    { id: 12, tur: 'mizrak', ad: 'Mızrak Koridoru', em: '🔱', x1: 288, x2: 302, bx: 290, dolma: 1 },
    { id: 13, tur: 'skarabe', ad: 'Skarabe Sürüsü', em: '🪲', x1: 308, x2: 336, bx: 318, dolma: 1.2 },
    { id: 14, tur: 'ezduvar', ad: 'Ezen Duvar', em: '🧇', x1: 342, x2: 356, bx: 345, dolma: 1.1 },
    { id: 15, tur: 'testere', ad: 'Tunç Testereler', em: '⚙️', x1: 362, x2: 376, bx: 365, dolma: 1 },
    { id: 16, tur: 'firtina', ad: "Seth'in Fırtınası", em: '🌪️', x1: 382, x2: 400, bx: 388, dolma: 1 },
    { id: 17, tur: 'nil', ad: 'Nil Taşkını', em: '🐊', x1: 404, x2: 446, bx: 430, dolma: 1.2 },
    { id: 18, tur: 'dikili', ad: 'Devrilen Dikilitaşlar', em: '🗿', x1: 452, x2: 469, bx: 455, dolma: 1 },
    { id: 19, tur: 'mumya', ad: 'Mumya Baskını', em: '🧟', x1: 474, x2: 494, bx: 479, dolma: 1.1 },
  ];
  // düğmeler galeride, kendi kolunun camının önünde: dünya koordinatları wx, wz
  TUZAKLAR.forEach(tz => { tz.kol = ikinci(tz.bx) ? 2 : 1; tz.wx = dunyaX(tz.bx); tz.wz = tz.kol === 1 ? -4.85 : -11.65; });
  const TUR_SURE = { diken: 2.7, cokme: 4.1, batan: 6.7, tavan: 4.3, kaya: 2.5, lav: 6.3, kaygan: 6.3, lazer: 3.6, balta: 5, alev: 2.9, mizrak: 4, skarabe: 6, ezduvar: 6.1, testere: 6.1, firtina: 5.5, nil: 7, dikili: 6.6, mumya: 6.4 };
  const BEKLEME = { kisa: 8, orta: 14, uzun: 22 };
  const dolmaSuresi = (tz, ayar) => Math.max(TUR_SURE[tz.tur] + 1, (BEKLEME[ayar] || 14) * tz.dolma);

  // ---------- Tuzak zamanlamaları (faz = tuzağa basıldıktan beri geçen süre) ----------
  const faz = (akt, id, t) => t - (akt.t[id] ?? -1e9);
  const dikenBoy = f => (f < 0 ? 0 : f < 0.7 ? 0.2 * (f / 0.7) : f < 0.8 ? lerp(0.2, 1, (f - 0.7) / 0.1) : f < 2.4 ? 1 : f < 2.7 ? 1 - (f - 2.4) / 0.3 : 0);
  const dikenOlumcul = f => f > 0.75 && f < 2.45;
  const cokmeAci = f => (f < 0.5 || f > 4.1 ? 0 : f < 0.7 ? (f - 0.5) / 0.2 : f < 3.7 ? 1 : 1 - (f - 3.7) / 0.4);   // 0 kapalı, 1 açık
  const cokmeAcik = f => f > 0.55 && f < 3.95;
  const batanY = f => (f < 0.8 ? 0 : f < 1.3 ? lerp(0, -2.4, (f - 0.8) / 0.5) : f < 4.1 ? -2.4 : f < 4.9 ? lerp(-2.4, 0, (f - 4.1) / 0.8) : 0);
  const batanSalla = f => (f > 0 && f < 0.9 ? Math.sin(f * 70) * 0.06 : 0);
  const tasY = (i, t, akt) => batanY(faz(akt, 2, t) - i * 0.45);
  const TAVAN_UST = 6.5;
  const TAVANLAR = [[58, 62.4], [62.8, 67.2], [67.6, 72]];
  function tavanAlt(f, i) {
    const a = f - i * 0.3;
    if (a < 0.4) return TAVAN_UST;
    if (a < 0.6) { const k = (a - 0.4) / 0.2; return lerp(TAVAN_UST, 0, k * k); }
    if (a < 1.6) return 0;
    if (a < 3.6) return lerp(0, TAVAN_UST, (a - 1.6) / 2);
    return TAVAN_UST;
  }
  function kayaPos(f) {
    if (f < 0 || f > 2.4) return null;
    if (f < 0.7) { const k = f / 0.7; return { x: 97, y: lerp(11, KAYA_R, k * k), z: 0, don: 0 }; }
    const x = 97 - 13 * (f - 0.7);
    if (x < 75) return null;
    return { x, y: KAYA_R, z: 0, don: (97 - x) / KAYA_R };
  }
  const LAV_TABAN = -0.6, LAV_TEPE = 0.85;
  const lavY = f => (f < 0 ? LAV_TABAN : f < 1.6 ? lerp(LAV_TABAN, LAV_TEPE, f / 1.6) : f < 5 ? LAV_TEPE : f < 6.2 ? lerp(LAV_TEPE, LAV_TABAN, (f - 5) / 1.2) : LAV_TABAN);
  const kayganAktif = f => f > 0.2 && f < 6.2;
  const LAZER_N = 3;
  function lazerX(f, j) { const s = 0.5 + j; if (f < s) return null; const x = 156 - 8 * (f - s); return x >= 136 ? x : null; }
  const alevAktif = f => f > 0.8 && f < 2.8;
  const alevUyari = f => f > 0 && f <= 0.8;
  const BALTALAR = [159.5, 164.5, 169.5, 174.5];
  function baltaAci(i, t, akt) {
    const t0 = akt.t[8], n = akt.n[8] || 0;
    const ek = 5 * Math.max(0, n - 1) + (t0 === undefined ? 0 : clamp(t - t0, 0, 5));
    return 0.42 * Math.sin(2.1 * (t + ek) + i * 1.4);
  }
  function baltaUc(i, t, akt, out = {}) {
    const a = baltaAci(i, t, akt);
    out.x = BALTALAR[i]; out.y = BALTA_PIVOT - BALTA_L * Math.cos(a); out.z = BALTA_L * Math.sin(a); out.a = a;
    return out;
  }
  const PLATFORMLAR = [[199.5, 0], [204, 2.1], [208.5, 4.2]];   // x, faz kayması
  function platMerkez(i, t, akt, out = {}) {
    const [x, k] = PLATFORMLAR[i];
    out.x = x; out.z = 2.2 * Math.sin(1.8 * t + k); out.vz = 2.2 * 1.8 * Math.cos(1.8 * t + k);
    out.y = akt ? batanY(faz(akt, 10, t) - i * 0.6) : 0;
    return out;
  }

  // ---------- 2. kolun tuzakları ----------
  const yum = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  // mızraklar: çift sıralar alçak (zıpla), tek sıralar yüksek (eğil)
  const MIZRAK = [289.5, 292.3, 295.1, 297.9, 300.7];
  const mizrakBoy = f => (f < 0 || f > 3.9 ? 0 : f < 0.55 ? 0.07 * yum(0, 0.15, f) : f < 0.64 ? lerp(0.07, 1, (f - 0.55) / 0.09) : f < 3.4 ? 1 : 1 - (f - 3.4) / 0.5);
  // skarabe sürüsü: çıkıştan girişe doğru akan böcek halısı; taşların üstü güvenli
  const SK = { x1: 307.5, x2: 337, hiz: 8, boy: 10, bekle: 0.9 }, SKTAS = [[316, -2.2], [323.5, 2], [330.5, -1.8]], SKTAS_Y = 1, SKTAS_YARI = 0.85;
  const surOn = f => (f < SK.bekle || f > 5.9 ? null : SK.x2 - SK.hiz * (f - SK.bekle));
  // ezen duvar: dış duvar koridoru süpürüp koşucuları cama yapıştırır; duvardaki kapı oyukları güvenli
  const EZ = { x1: 342, x2: 356, oyuk: [345.5, 349.2, 352.9], yari: 0.9, derin: 1.5 };
  const ezYuz = f => (f < 0.6 || f > 6 ? 4 : f < 2.6 ? lerp(4, -3.3, Math.pow((f - 0.6) / 2, 1.5)) : f < 3.5 ? -3.3 : lerp(-3.3, 4, yum(3.5, 6, f)));
  // testereler: yerdeki yarıktan çıkıp bir yandan öbürüne gider gelir
  const TESTERE = [364.5, 369, 373.5], TEST_R = 1.15;
  const testereYer = (i, f, o = {}) => { const k = f < 0.25 || f > 6 ? 0 : Math.min(yum(0.25, 0.65, f), 1 - yum(5.5, 6, f)); o.k = k; o.y = lerp(-1.35, 0.12, k); o.z = 2.9 * Math.sin(1.9 * Math.max(0, f) + i * 2.1); o.vz = 2.9 * 1.9 * Math.cos(1.9 * Math.max(0, f) + i * 2.1); return o; };
  // fırtına: dar köprüde önce dış duvara, sonra cama doğru eser
  const ruzgar = f => (f < 0.6 || f > 5.4 ? 0 : f < 2.8 ? yum(0.6, 1, f) : f < 3.2 ? lerp(1, -1, (f - 2.8) / 0.4) : -(1 - yum(5, 5.4, f)));
  // Nil: su duvarı çıkıştan havuza doğru akar, önüne geleni timsahlara sürükler; kaidelerin üstü güvenli
  const NILUFER = [[406.2, -1.4], [409.2, 1.2], [412.2, -1], [415.2, 1.3]], NIL_YARI = 1.15, KAIDE = [[427, 2.5], [436.5, -2.3]], KAIDE_Y = 1.25, KAIDE_YARI = 0.9, NIL = { x1: 404, x2: 446, hiz: 13, h: 1.15 };
  function nilYuk(f, s) { if (f < 1 || s < NIL.x1 || s > NIL.x2) return 0; const a = f - 1 - (NIL.x2 - s) / NIL.hiz; return a <= 0 ? 0 : NIL.h * Math.min(1, a / 0.12) * (a < 1.9 ? 1 : Math.max(0, 1 - (a - 1.9) / 1.1)); }
  // dikilitaşlar: sırayla koridora devrilir, bir süre yolu kapatır (üstünden atla), sonra kalkar. [s, hangi yandan]
  const DIKILI = [[454.5, 1], [458.5, -1], [462.5, 1], [466.5, -1]], DIKILI_Y = 1.1;
  function dikiliAci(f, i) { const g = f - 0.5 - i * 0.35; return g <= 0 ? 0 : g < 0.85 ? Math.pow(g / 0.85, 2.3) : g < 3.7 ? 1 : g < 5 ? 1 - yum(3.7, 5, g) : 0; }
  // mumyalar: önce duvardaki lahitler, sonra yerdeki mezarlar; iki kez
  const LAHIT = [476.5, 481.5, 486.5, 491.5], MEZAR = [479, 484, 489], MEZAR_Z = -2.4;
  const darbeUz = (f, a, b) => (f < a || f > b ? 0 : Math.min(yum(a, a + 0.2, f), 1 - yum(b - 0.3, b, f)));
  const mumyaUz = (f, grup) => (grup === 0 ? Math.max(darbeUz(f, 0.7, 2), darbeUz(f, 3.6, 4.9)) : Math.max(darbeUz(f, 2.15, 3.45), darbeUz(f, 5.05, 6.3)));
  // kontrol noktaları: [s, zl] ya da salonda { w: [x, z, yön] }
  const KONTROL = [{ s: -9 }, { s: 135, z: 0 }, { s: 259, w: [263.5, -8.25, Math.PI * 1.5] }, { s: 379.3, z: 0 }, { s: 449.3, z: 0 }];
  function kontrolYeri(i, sira = 0) {
    const k = KONTROL[i]; if (!i) return null; const y = ((sira % 4) - 1.5) * 0.9;
    if (k.w) return [k.w[0] + (sira % 2) * 0.9, 0, k.w[1] + y, k.w[2]];
    return [dunyaX(k.s - (sira % 2) * 0.5), 0, dunyaZ(k.s, k.z + y), ikinci(k.s) ? Math.PI : 0];
  }
  // koridorların tavan yüksekliği: [s1, s2, h]
  const TAVAN_Y = [[-14, 22, 6.5], [22, 36, 9], [36, 57, 12], [57, 73, 6.6], [73, 97, 12], [97, 117, 12], [117, 135, 7], [135, 157, 8], [157, 177, 12.5], [177, 212, 13], [212, 240, 8],
    [280, 304, 6.5], [304, 340, 8], [340, 358, 5.5], [358, 380, 7], [380, 402, 14], [402, 448, 9], [448, 471, 11], [471, 498, 7], [498, 534, 14]];
  const MERDIVEN = { x1: 500, x2: 520, n: 18, h: 7 };

  // ---------- Harita: duvarlar, zeminler (sabit kutular) ----------
  const KUTULAR = [];
  const K = (x1, x2, y1, y2, z1, z2, m = 'zemin') => { const b = { x1, x2, y1, y2, z1, z2, m }; KUTULAR.push(b); return b; };
  const ZEM = (x1, x2, z1 = -4, z2 = 4, m = 'zemin') => K(x1, x2, -1, 0, z1, z2, m);
  const TASLAR = [[40.5, -1.5], [43.5, 1], [46.5, -1], [49.5, 1.5], [52.5, 0]];
  const TAS_YARI = 1.1;
  const SUTUNLAR = [[99.5, 1.8], [103, -1.8], [106.5, 1.8], [110, -1.8], [113.5, 1.8]];
  const SUTUN_Y = 1.1;
  const NISLER = [79, 86, 93];     // sağ duvardaki kaçış girintileri (2.5 m genişlik)
  const LAV_CUKUR = [{ x1: 39, x2: 55, z1: -4, z2: 4 }, { x1: 118, x2: 134, z1: 2, z2: 4 }, { x1: 197, x2: 211.5, z1: -4, z2: 4 }];
  const CUKURLAR = [{ x1: 24, x2: 34, z1: -4, z2: 4 }, { x1: 177, x2: 195, z1: -4, z2: 4 }, { x1: 382, x2: 400, z1: -4, z2: 4 }];
  // parkur koordinatıyla kutu
  const KU = (s1, s2, y1, y2, z1, z2, m) => (ikinci(s1) ? K(S2 - s2, S2 - s1, y1, y2, Z2 - z2, Z2 - z1, m) : K(s1, s2, y1, y2, z1, z2, m));
  const ZEMU = (s1, s2, z1 = -4, z2 = 4, m = 'zemin') => KU(s1, s2, -1, 0, z1, z2, m);
  (function haritaKur() {
    // ----- 1. kol -----
    ZEM(-14, 24); ZEM(34, 39); ZEM(55, 118);
    NISLER.forEach(a => ZEM(a, a + 2.5, 4, 6.2));
    SUTUNLAR.forEach(([x, z]) => K(x - 1, x + 1, 0, SUTUN_Y, z - 1, z + 1, 'sutunTas'));
    ZEM(118, 134, -4, 2); ZEM(134, 177);
    ZEM(177, 181, -1.1, 1.1); ZEM(191, 195, -1.1, 1.1);
    ZEM(195, 197); ZEM(211.5, 240);
    // dış duvar (girintiler hariç) ve giriş (arkası açık çöl: görünmez duvar)
    let x0 = -14;
    NISLER.forEach(a => { K(x0, a, -10, 15, 4, 6.8, 'duvar'); K(a, a + 2.5, -10, 15, 6.2, 6.8, 'duvar'); K(a, a + 2.5, 3.2, 15, 4, 6.2, 'duvar'); x0 = a + 2.5; });
    K(x0, 240, -10, 15, 4, 6.8, 'duvar');
    K(-14.6, -14, -1, 15, -4, 4, 'gorunmez');
    // ----- galeri (iki kolun ortası) -----
    K(-14, 240, 0.6, 1.2, -12.25, -4.25, 'galeri');
    K(-14, 240, GALERI_UST, GALERI_UST + 1, -12.25, -4.25, 'tavan');
    [[-4.6, -4, -4.25, -4], [-12.5, -11.9, -12.5, -12.25]].forEach(([a, b, c1, c2]) => {
      K(-14, 240, -10, 1.2, a, b, 'duvar'); K(-14, 240, 1.2, GALERI_UST, c1, c2, 'cam'); K(-14, 240, GALERI_UST, 15, c1 - 0.2, c2 + 0.2, 'duvar');
    });
    K(-14.6, -14, 0, 8.5, -12.5, -4, 'duvar');
    K(-14, -11.9, 1.2, 3, -9.2, -7.3, 'taht');
    TUZAKLAR.forEach(tz => K(tz.wx - 0.27, tz.wx + 0.27, 1.2, 2.15, tz.wz - 0.27, tz.wz + 0.27, 'dugme'));
    KONTROL.forEach(k => { if (k.w) K(266.6, 267.2, 0, 1.6, -8.55, -7.95, 'ankh'); else if (k.s > 0) KU(k.s - 0.28, k.s + 0.28, 0, 1.6, 3.27, 3.83, 'ankh'); });
    // ----- Anubis Salonu -----
    K(240, 268, -1, 0, -20.5, 4); K(268, 268.8, -1, 18, -21.3, 4.8, 'duvar'); K(240, 268.8, -1, 18, 4, 4.8, 'duvar'); K(240, 268.8, -1, 18, -21.3, -20.5, 'duvar');
    K(239.4, 240, -1, 1.2, -12.5, -4, 'duvar'); K(239.7, 240, 1.2, GALERI_UST, -12.5, -4, 'cam'); K(239.4, 240, GALERI_UST, 18, -12.5, -4, 'duvar');
    K(239.4, 240, 8, 18, -4, 4.8, 'duvar'); K(239.4, 240, 6.5, 18, -21.3, -12.5, 'duvar');
    K(240, 268, 17, 18, -20.5, 4, 'tavan');
    K(250.6, 257.4, 0, 1.5, -11.65, -4.85, 'kaide'); K(251.6, 256.4, 1.5, 12, -10.4, -6.1, 'heykel');
    [[264.4, 0.6], [264.4, -17.1], [243.6, -18.6], [243.6, 2.1]].forEach(([x, z]) => K(x - 0.75, x + 0.75, 0, 17, z - 0.75, z + 0.75, 'sutun'));
    // ----- 2. kol -----
    ZEMU(280, 382); ZEMU(382, 400, -1.1, 1.1); ZEMU(400, 404); ZEMU(418, 534);
    SKTAS.forEach(([x, z]) => KU(x - SKTAS_YARI, x + SKTAS_YARI, 0, SKTAS_Y, z - SKTAS_YARI, z + SKTAS_YARI, 'sutunTas'));
    NILUFER.forEach(([x, z]) => KU(x - NIL_YARI, x + NIL_YARI, -3, 0, z - NIL_YARI, z + NIL_YARI, 'sutunTas'));
    KAIDE.forEach(([x, z]) => KU(x - KAIDE_YARI, x + KAIDE_YARI, 0, KAIDE_Y, z - KAIDE_YARI, z + KAIDE_YARI, 'sutunTas'));
    for (let k = 0; k < MERDIVEN.n; k++) KU(MERDIVEN.x1 + k * (MERDIVEN.x2 - MERDIVEN.x1) / MERDIVEN.n, 534, -1, (k + 1) * MERDIVEN.h / MERDIVEN.n, -4, 4, 'basamak');
    KU(280, EZ.x1, -10, 15, 4, 6.8, 'duvar'); KU(EZ.x1, EZ.x2, -10, 15, 12, 12.6, 'duvar'); KU(EZ.x2, 534, -10, 15, 4, 6.8, 'duvar');
    KU(533.4, 534, -1, 15, -4, 4, 'duvar');
    // tavanlar
    TAVAN_Y.forEach(([a, b, h]) => KU(a, b, h, h + 1.5, -4, 4, 'tavan'));
    // ----- zirve: düello alanı ve bekleme terası (açık hava) -----
    K(ARENA.x1, ARENA.x2, -1, 0, -14, 14, 'arenaZemin');
    K(ARENA.x2, ARENA.x2 + 0.7, -1, 1, -14.7, 14.7, 'korkuluk'); K(ARENA.x1 - 0.6, ARENA.x2, -1, 1, -14.7, -14, 'korkuluk'); K(ARENA.x1 - 0.6, ARENA.x2, -1, 1, 14, 14.7, 'korkuluk');
    K(ARENA.x1 - 0.6, ARENA.x1, -1, 1, -14, -7, 'korkuluk'); K(ARENA.x1 - 0.6, ARENA.x1, -1, 1, 7, 14, 'korkuluk');
    K(TERAS.x1, TERAS.x2, -1, TERAS.y, TERAS.z1, TERAS.z2, 'arenaZemin'); K(TERAS.x2, TERAS.x2 + 0.6, -1, TERAS.y + 0.95, TERAS.z1, TERAS.z2, 'korkuluk');
    K(TERAS.x1 - 0.5, TERAS.x1, -1, TERAS.y + 0.95, TERAS.z1 - 0.5, TERAS.z2 + 0.5, 'korkuluk'); K(TERAS.x1, TERAS.x2 + 0.6, -1, TERAS.y + 0.95, TERAS.z1 - 0.5, TERAS.z1, 'korkuluk'); K(TERAS.x1, TERAS.x2 + 0.6, -1, TERAS.y + 0.95, TERAS.z2, TERAS.z2 + 0.5, 'korkuluk');
    [[ARENA.x1 - 0.6, ARENA.x2 + 0.7, -14.9, -14], [ARENA.x1 - 0.6, ARENA.x2 + 0.7, 14, 14.9], [ARENA.x2, ARENA.x2 + 0.9, -15, 15], [ARENA.x1 - 0.5, ARENA.x1, -15, 15], [TERAS.x1 - 0.5, TERAS.x1, -8, 8], [TERAS.x1 - 0.5, TERAS.x2, -7.6, -7], [TERAS.x1 - 0.5, TERAS.x2, 7, 7.6]].forEach(([a, b, c, e]) => K(a, b, 1, 16, c, e, 'gorunmez'));
    DIKITAS.forEach(([x, z]) => K(x - 0.8, x + 0.8, 0, 9, z - 0.8, z + 0.8, 'sutun'));
  })();

  // ---------- Hareketli kutular ----------
  const DINAMIK = [];
  const D = (x1, x2, kutu, bilgi = {}) => { const d = { x1, x2, kutu, b: {}, ...bilgi }; DINAMIK.push(d); return d; };
  const kopyala = (b, x1, x2, y1, y2, z1, z2, m, vz = 0) => { b.itz = 0; b.x1 = x1; b.x2 = x2; b.y1 = y1; b.y2 = y2; b.z1 = z1; b.z2 = z2; b.m = m; b.vz = vz; return b; };
  D(0, 0.4, function (t) { return t < 0 ? kopyala(this.b, 0, 0.4, 0, 5, -4, 4, 'kapi') : null; }, { tip: 'basKapi' });
  TUZAKLAR.filter(tz => tz.tur === 'cokme').forEach(tz => {
    const n = Math.round((tz.x2 - tz.x1) / 2);
    for (let i = 0; i < n; i++) {
      const x1 = tz.x1 + i * 2, x2 = x1 + 2;
      D(x1, x2, function (t, akt) { return cokmeAcik(faz(akt, tz.id, t)) ? null : kopyala(this.b, x1, x2, -0.5, 0, tz.z1, tz.z2, 'kapak'); }, { tip: 'kapak', tuzak: tz.id, i, z1: tz.z1, z2: tz.z2 });
    }
  });
  TASLAR.forEach(([x, z], i) => D(x - TAS_YARI, x + TAS_YARI, function (t, akt) {
    const y = tasY(i, t, akt);
    return kopyala(this.b, x - TAS_YARI, x + TAS_YARI, y - 6, y, z - TAS_YARI, z + TAS_YARI, 'tas');
  }, { tip: 'tas', i, x, z }));
  const PM = {}, PMT = {};
  PLATFORMLAR.forEach(([x], i) => D(x - 1.5, x + 1.5, function (t, akt) {
    const c = platMerkez(i, t, akt, PM);
    const b = kopyala(this.b, x - 1.5, x + 1.5, c.y - 0.6, c.y, c.z - 1.5, c.z + 1.5, 'sal', c.vz); b.salNo = i; return b;
  }, { tip: 'sal', i }));

  // --- 2. kol --- (ku: parkur koordinatıyla doldur)
  const ku = (b, s1, s2, y1, y2, z1, z2, m) => kopyala(b, S2 - s2, S2 - s1, y1, y2, Z2 - z2, Z2 - z1, m);
  const DU = (s1, s2, kutu, bilgi) => D(S2 - s2, S2 - s1, kutu, bilgi);
  // ezen duvar: dolu parçalar ve oyukların arka yüzleri; gövdeyi yana iter (itz)
  (() => {
    let a = EZ.x1; const P_ = [];
    EZ.oyuk.forEach(o => { P_.push([a, o - EZ.yari, 0]); P_.push([o - EZ.yari, o + EZ.yari, EZ.derin]); a = o + EZ.yari; }); P_.push([a, EZ.x2, 0]);
    P_.forEach(([s1, s2, g]) => DU(s1, s2, function (t, akt) { const y = ezYuz(faz(akt, 14, t)) + g, b = ku(this.b, s1, s2, 0, 5.5, y, y + 8, 'ezduvar'); b.itz = 1; return b; }, { tip: 'ezduvar' }));
  })();
  // dikilitaşlar: ayaktayken kaide, yatarken yolu kapatan taş
  DIKILI.forEach(([x, yan], i) => DU(x - 0.6, x + 0.6, function (t, akt) {
    const a = dikiliAci(faz(akt, 18, t), i), z = yan * 3.1;
    return a > 0.97 ? ku(this.b, x - 0.6, x + 0.6, 0, DIKILI_Y, -4, 4, 'dikili') : ku(this.b, x - 0.6, x + 0.6, 0, a > 0.05 ? 0.9 : 6.4, z - 0.6, z + 0.6, 'dikili');
  }, { tip: 'dikili', i }));

  // ---------- Kutu sorguları ----------
  const KOVA = 8, kovalar = new Map();
  KUTULAR.forEach(b => { for (let k = Math.floor(b.x1 / KOVA); k <= Math.floor(b.x2 / KOVA); k++) { if (!kovalar.has(k)) kovalar.set(k, []); kovalar.get(k).push(b); } });
  let damga = 0;
  function yakinKutular(x1, x2, t, akt, out = []) {
    out.length = 0; damga++;
    for (let k = Math.floor(x1 / KOVA); k <= Math.floor(x2 / KOVA); k++) {
      const l = kovalar.get(k); if (!l) continue;
      for (const b of l) if (b._d !== damga) { b._d = damga; out.push(b); }
    }
    for (const d of DINAMIK) if (d.x2 > x1 && d.x1 < x2) { const b = d.kutu(t, akt); if (b) out.push(b); }
    return out;
  }
  const TMP = [], TMP2 = [];
  // (x,z) noktasında, yUst'ten aşağıdaki en yüksek zemin
  function zeminY(x, z, yUst, t, akt) {
    let en = -Infinity;
    for (const b of yakinKutular(x - 0.5, x + 0.5, t, akt, TMP2)) {
      if (b.m === 'gorunmez') continue;
      if (x >= b.x1 && x <= b.x2 && z >= b.z1 && z <= b.z2 && b.y2 <= yUst + 0.05 && b.y2 > en) en = b.y2;
    }
    return en;
  }
  // Kamera için ışın: a'dan b'ye ilk çarpma oranı (0..1)
  function isinKes(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    let en = 1;
    for (const b of yakinKutular(Math.min(ax, bx) - 1, Math.max(ax, bx) + 1, 0, { t: {}, n: {} }, TMP2)) {
      if (b.m === 'gorunmez' || b.m === 'cam' || b.m === 'kapi' || b.m === 'kapak' || b.m === 'tas' || b.m === 'sal') continue;
      let t0 = 0, t1 = en;
      const eks = [[ax, dx, b.x1, b.x2], [ay, dy, b.y1, b.y2], [az, dz, b.z1, b.z2]];
      let ok = true;
      for (const [o, d, mn, mx] of eks) {
        if (Math.abs(d) < 1e-9) { if (o < mn || o > mx) { ok = false; break; } continue; }
        let ta = (mn - o) / d, tb = (mx - o) / d; if (ta > tb) { const s = ta; ta = tb; tb = s; }
        if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) { ok = false; break; }
      }
      if (ok && t0 < en && t0 > 0) en = t0;
    }
    return en;
  }

  // ---------- Ölüm kontrolü ----------
  const BU = {}, TY = {}, _ok = {}, _og = { x: 0, y: 0, z: 0, boy: BOY };
  function olumKontrol(p, t, akt) {
    const Y = yerel(p.x, p.z, _ok);
    if (Y.kol === 3) return p.y < -2.5 ? 'dustu' : null;
    if (Y.kol < 1) return null;
    _og.x = Y.s; _og.y = p.y; _og.z = Y.z; _og.boy = p.boy || BOY;
    return olumYerel(_og, t, akt);
  }
  // p: parkur koordinatında (x = s, z = zl)
  function olumYerel(p, t, akt) {
    const { x, y, z } = p, boy = p.boy || BOY;
    if (x > 403.9 && x < 418.1 && y < -0.75) return 'timsah';
    if (y < -2.5) return 'dustu';
    for (const L of LAV_CUKUR) if (x > L.x1 && x < L.x2 && z > L.z1 && z < L.z2 && y < LAV_Y + 0.5) return 'lav';
    if (z < -4.2) return null;
    if (x > 280) return olumIki(p, x, y, z, boy, t, akt);
    if (x > 7 - R && x < 15 + R && y < 0.7 && dikenOlumcul(faz(akt, 0, t))) return 'diken';
    if (x > 57 && x < 73) {
      const f = faz(akt, 3, t);
      for (let i = 0; i < 3; i++) {
        const [a, b] = TAVANLAR[i]; if (x + R < a || x - R > b) continue;
        const k = f - i * 0.3;
        if (k > 0.4 && k < 1.65 && tavanAlt(f, i) < y + boy - 0.1) return 'tavan';
      }
    }
    if (x > 70 && x < 102) {
      const k = kayaPos(faz(akt, 4, t));
      if (k) { const cy = clamp(k.y, y + R, y + boy - R); const d = Math.hypot(x - k.x, cy - k.y, z - k.z); if (d < KAYA_R + R - 0.05) return 'kaya'; }
    }
    if (x > 97 && x < 116 && y < lavY(faz(akt, 5, t)) - 0.02) return 'lav';
    if (x > 135 && x < 157 && y < 0.55) {
      const f = faz(akt, 7, t);
      for (let j = 0; j < LAZER_N; j++) { const lx = lazerX(f, j); if (lx !== null && Math.abs(x - lx) < R + 0.12) return 'lazer'; }
    }
    if (x > 157 && x < 177) {
      for (let i = 0; i < BALTALAR.length; i++) {
        if (Math.abs(x - BALTALAR[i]) > 1.6) continue;
        const u = baltaUc(i, t, akt, BU);
        // bıçak: uçtan pivota doğru 1 m'lik parça; iki noktayla yoklanır
        for (let s = 0; s <= 1; s += 0.5) {
          const px = u.x, py = u.y + Math.cos(u.a) * s, pz = u.z - Math.sin(u.a) * s;
          const cy = clamp(py, y + 0.2, y + boy - 0.2);
          if (Math.hypot(x - px, cy - py, z - pz) < 0.72 + R) return 'balta';
        }
      }
    }
    if (x > 215 - R && x < 231 + R && y < 2.6 && alevAktif(faz(akt, 11, t))) return 'alev';
    return null;
  }
  function olumIki(p, x, y, z, boy, t, akt) {
    if (x < 303) {
      const k = mizrakBoy(faz(akt, 12, t)); if (k < 0.6) return null;
      for (let i = 0; i < MIZRAK.length; i++) if (Math.abs(x - MIZRAK[i]) < R + 0.1 && (i % 2 ? y + boy > 1.22 && y < 2.3 : y < 0.8 && y + boy > 0.3)) return 'mizrak';
      return null;
    }
    if (x < 338) { const o = surOn(faz(akt, 13, t)); return o !== null && y < 0.45 && x > Math.max(o, SK.x1) && x < Math.min(o + SK.boy, SK.x2) ? 'skarabe' : null; }
    if (x < 357) {
      const yz = ezYuz(faz(akt, 14, t)); if (yz > -2.85 || x < EZ.x1 - 0.1 || x > EZ.x2 + 0.1) return null;
      for (const o of EZ.oyuk) if (Math.abs(x - o) < EZ.yari - R * 0.55) return null;
      return 'ezildi';
    }
    if (x < 377) {
      const f = faz(akt, 15, t); if (f < 0.3 || f > 6) return null;
      for (let i = 0; i < 3; i++) { if (Math.abs(x - TESTERE[i]) > R + 0.1) continue; const u = testereYer(i, f, TY); if (u.k > 0.3 && Math.hypot(z - u.z, clamp(u.y, y + 0.1, y + boy) - u.y) < TEST_R + R * 0.5) return 'testere'; }
      return null;
    }
    if (x > 452 && x < 470) {
      const f = faz(akt, 18, t);
      for (let i = 0; i < 4; i++) { const g = f - 0.5 - i * 0.35; if (g > 0.52 && g < 0.95 && Math.abs(x - DIKILI[i][0]) < 0.6 + R && y < 1.02) return 'dikili'; }
      return null;
    }
    if (x > 474 && x < 495) {
      const f = faz(akt, 19, t); if (f < 0 || f > 6.4) return null;
      if (mumyaUz(f, 0) > 0.55 && z > -0.6 && y < 1.9) for (const l of LAHIT) if (Math.abs(x - l) < 0.62 + R) return 'mumya';
      if (mumyaUz(f, 1) > 0.55 && y < 1.1) for (const m of MEZAR) if (Math.hypot(x - m, z - MEZAR_Z) < 1.15 + R * 0.4) return 'mumya';
    }
    return null;
  }
  // Zeminin ve havanın gövdeye etkisi (dünya yönünde): { kaygan, az: yana ivme, su: sürüklenme hızı }
  const _ze = {}, _zs = { kaygan: false, az: 0, su: 0 };
  function cevreEtkisi(p, t, akt) {
    const Y = yerel(p.x, p.z, _ze); if (Y.kol < 1 || Y.kol > 2) return null;
    const s = Y.s, yon = Y.kol === 2 ? -1 : 1;
    if (p.yerde && s > 118 && s < 134 && p.y < 0.3 && kayganAktif(faz(akt, 6, t))) { _zs.kaygan = true; _zs.az = 4.5 * yon; _zs.su = 0; return _zs; }
    if (s > 381.5 && s < 400.5) { const w = ruzgar(faz(akt, 16, t)); if (w) { _zs.kaygan = false; _zs.az = w * (p.yerde ? 33 : 8) * yon; _zs.su = 0; return _zs; } }
    if (s > NIL.x1 && s < NIL.x2) { const h = nilYuk(faz(akt, 17, t), s); if (h > 0.2 && p.y < h - 0.12) { _zs.kaygan = false; _zs.az = 0; _zs.su = -9.5 * yon; return _zs; } }
    return null;
  }

  // ---------- Fizik ----------
  function yeniGovde(x, y, z, yaw = 0, rol = 'kosucu') {
    return { x, y, z, vx: 0, vy: 0, vz: 0, yaw, yerde: false, havaT: 0, uzerinde: null, rol };
  }
  let igDamga = 0;
  function eksen(p, kutular, e, d, yerde) {
    if (e !== 'y' && !d) return;
    p[e] += d;
    for (const b of kutular) {
      if (b._ig === igDamga) continue;
      if (!(p.x + R > b.x1 && p.x - R < b.x2 && p.y + (p.boy || BOY) > b.y1 && p.y < b.y2 && p.z + R > b.z1 && p.z - R < b.z2)) continue;
      if (e === 'y') {
        if (d <= 0) { p.y = b.y2; p.vy = 0; p.yerde = true; p.uzerinde = b; }
        else { p.y = b.y1 - (p.boy || BOY) - 0.001; p.vy = Math.min(0, p.vy); }
      } else {
        if (yerde && b.y2 - p.y <= 0.45 && b.y2 - p.y > 0) { p.y = b.y2; continue; }   // küçük basamağa çık
        if (e === 'x') { p.x = d > 0 ? b.x1 - R - 0.001 : b.x2 + R + 0.001; p.vx = 0; }
        else { p.z = d > 0 ? b.z1 - R - 0.001 : b.z2 + R + 0.001; p.vz = 0; }
      }
    }
  }
  // (x,y,z)'de h boyunda bir gövde için yer boş mu?
  function bosMu(x, y, z, h, t, akt) {
    for (const b of yakinKutular(x - 1, x + 1, t, akt, TMP2)) {
      if (b.m === 'gorunmez') continue;
      if (x + R > b.x1 && x - R < b.x2 && y + h > b.y1 && y < b.y2 - 0.001 && z + R > b.z1 && z - R < b.z2) return false;
    }
    return true;
  }
  // Eğilme: boy kısalır. Yerde baş alçalır ve yavaşlarsın; havada eğilince bacaklar yukarı çekilir (CS'teki gibi daha yükseğe yetişirsin).
  function egilme(p, egil, t, akt) {
    if (p.boy === undefined) p.boy = BOY;
    const fark = BOY - EGIK_BOY;
    if (egil && p.boy > EGIK_BOY) { if (!p.yerde) p.y += fark; p.boy = EGIK_BOY; }
    else if (!egil && p.boy < BOY) {
      if (p.yerde) { if (bosMu(p.x, p.y, p.z, BOY, t, akt)) p.boy = BOY; }
      else if (bosMu(p.x, p.y - fark, p.z, BOY, t, akt)) { p.y -= fark; p.boy = BOY; }
      else if (bosMu(p.x, p.y, p.z, BOY, t, akt)) p.boy = BOY;
    }
    p.egik = p.boy < BOY;
  }
  // İki gövde iç içe girmesin (düello): p, diğerinin (o) dışına itilir. Duvara itmemek için kutu kontrolü yapılır.
  function govdeIt(p, o, t, akt) {
    if (!o || Math.abs(p.y - o.y) > 1.6) return;
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), en = R * 2 + 0.05;
    if (d >= en) return;
    const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, k = en - d;
    const yx = p.x + nx * k, yz = p.z + nz * k;
    if (bosMu(yx, p.y + 0.05, yz, (p.boy || BOY) - 0.1, t, akt)) { p.x = yx; p.z = yz; }
    const vn = p.vx * nx + p.vz * nz; if (vn < 0) { p.vx -= vn * nx; p.vz -= vn * nz; }
  }
  // g: { ileri, yan (-1..1), zipla, egil, yaw }  → olay listesi döner
  function adim(p, g, t, dt, akt) {
    const ol = [];
    egilme(p, !!g.egil, t, akt);
    const hiz = (p.rol === 'firavun' ? FIR_HIZ : HIZ) * (p.egik && p.yerde ? 0.5 : 1);
    const fx = Math.cos(g.yaw), fz = Math.sin(g.yaw);
    let ix = fx * (g.ileri || 0) - fz * (g.yan || 0), iz = fz * (g.ileri || 0) + fx * (g.yan || 0);
    const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
    const ze = cevreEtkisi(p, t, akt);
    p.kaygan = !!(ze && ze.kaygan); p.suda = !!(ze && ze.su); p.ruzgarda = !!(ze && !ze.kaygan && !ze.su);
    const yatayHiz = Math.hypot(p.vx, p.vz);
    const ziplayacak = g.zipla && (p.yerde || p.havaT < 0.1) && p.vy <= 0.5;
    if (p.yerde && !(ziplayacak && yatayHiz > hiz)) {
      // yerde: istenen hıza hızla yaklaş (sürtünme). Bunnyhop: yere değdiği an zıplarsa sürtünme yok, hız korunur.
      const a = Math.min(1, (p.kaygan ? 1.0 : 14) * dt);
      p.vx += (ix * hiz - p.vx) * a; p.vz += (iz * hiz - p.vz) * a;
    } else if (!p.yerde) {
      // havada (CS tarzı): istenen yöne, o yöndeki hız küçük bir sınırı geçmeyecek kadar ivme eklenir.
      // Havada yana basıp fareyle o yöne dönünce hız birikir (bunnyhop). Normal hızın altındayken eski kolay hava kontrolü de var.
      const il = Math.hypot(ix, iz);
      if (il > 0.01) {
        const wx = ix / il, wz = iz / il, simdiki = p.vx * wx + p.vz * wz;
        const ekle = Math.min(BHOP_SINIR * il - simdiki, BHOP_IVME * hiz * il * dt);
        if (ekle > 0) { p.vx += wx * ekle; p.vz += wz * ekle; }
      }
      if (yatayHiz <= hiz + 0.05 && Math.abs(g.ileri || 0) > 0.1) { const a = Math.min(1, 3.5 * dt); p.vx += (ix * hiz - p.vx) * a; p.vz += (iz * hiz - p.vz) * a; }
    }
    if (ze) { p.vz += ze.az * dt; if (ze.su) p.vx += (ze.su - p.vx) * Math.min(1, 9 * dt); }
    if (p.yerde) p.havaT = 0; else p.havaT += dt;
    if (g.zipla && (p.yerde || p.havaT < 0.1) && p.vy <= 0.5) { p.vy = ZIPLA; p.yerde = false; p.havaT = 1; ol.push({ tip: 'zipla' }); }
    p.vy = Math.max(-30, p.vy - G * dt);
    // üstünde durduğun sal seni taşır: salın bu adımdaki gerçek yer değiştirmesi kadar (saat düzeltmelerinde de kaymaz)
    if (p.yerde && p.uzerinde && p.uzerinde.salNo !== undefined) {
      const c = platMerkez(p.uzerinde.salNo, t, akt, PMT);
      if (p.salNo === p.uzerinde.salNo && Math.abs(c.z - p.salZ) < 1) p.z += c.z - p.salZ;
      p.salNo = p.uzerinde.salNo; p.salZ = c.z;
    } else if (!p.yerde || !p.uzerinde) { if (p.havaT > 0.15) p.salNo = undefined; }
    const menzil = 3 + Math.abs(p.vx) * dt;
    const kutular = yakinKutular(p.x - menzil, p.x + menzil, t, akt, TMP);
    // içine girdiğimiz kutu (yükselen taş vb.) bizi yukarı iter; derinse yok sayılır
    igDamga++;
    for (const b of kutular) {
      if (b.m === 'gorunmez') continue;
      if (p.x + R > b.x1 && p.x - R < b.x2 && p.y + (p.boy || BOY) > b.y1 && p.y < b.y2 && p.z + R > b.z1 && p.z - R < b.z2) {
        if (b.itz) { p.z = b.z2 + R + 0.002; if (p.vz < 0) p.vz = 0; continue; }      // üstümüze gelen duvar yana iter
        if (b.y2 - p.y < 0.7) { p.y = b.y2; if (p.vy < 0) p.vy = 0; } else b._ig = igDamga;
      }
    }
    const eskiYerde = p.yerde, vyOnce = p.vy;
    p.yerde = false; p.uzerinde = null;
    // çok hızlıyken duvarın içinden geçmemek için yatay hareketi küçük parçalara böl
    const parca = Math.max(1, Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vz)) * dt / 0.2));
    for (let i = 0; i < parca; i++) {
      eksen(p, kutular, 'x', p.vx * dt / parca, eskiYerde);
      eksen(p, kutular, 'z', p.vz * dt / parca, eskiYerde);
    }
    eksen(p, kutular, 'y', p.vy * dt, eskiYerde);
    if (p.yerde && !eskiYerde && vyOnce < -5) ol.push({ tip: 'indi', guc: -vyOnce });
    if (Math.hypot(ix, iz) > 0.1) p.yaw = Math.atan2(iz, ix);
    return ol;
  }

  // ---------- Botlar ----------
  // Koşucu botların yolu: düğümler (x, z) ya da hareketli sal (plat)
  const YOL = [
    [-3, 0], [6, 0], [16, 0], [24, 0], [34, 0], [38.7, 0],
    ...TASLAR.map(([x, z]) => ({ x, z, y: 0, tas: true })),
    [56, 0], [58, 0], [72, 0], [75, 0], [97.5, 0],
    ...SUTUNLAR.map(([x, z]) => ({ x, z, y: SUTUN_Y })),
    [117, -2.4], [134, -2.4], [136, 0], [156, 0], [157.5, 0], [162, 0], [167, 0], [172, 0], [177.3, 0],
    [181, 0], [191, 0], [195.5, 0], [196.7, 0],
    { plat: 0 }, { plat: 1 }, { plat: 2 },
    [212.3, 0], [215, 0], [231, 0], [238, 0],
    // salon: dünya koordinatı
    { x: 245, z: 0, hol: true }, { x: 259.5, z: -0.6, hol: true }, { x: 262.6, z: -8.25, hol: true }, { x: 259.5, z: -15.9, hol: true }, { x: 245, z: -16.5, hol: true }, { x: 237, z: -16.5, hol: true },
    [287, 0], [303, 0], [307, 0], [337.6, 0], [341, 0], [357.5, 0], [361.3, 0], [376.8, 0], [380.6, 0], [383, 0], [399.5, 0], [403.2, 0],
    ...NILUFER.map(([x, z]) => ({ x, z, y: 0, tas: true })),
    [418.9, 0], [447, 0], [451.6, 0], [469.6, 0], [473.2, 0], [495, 0], [499.3, 0], [521, 0], [VARIS_S + 4, 0],
  ].map(n => (Array.isArray(n) ? { x: n[0], z: n[1] } : n));
  const HOL_SON = YOL.reduce((e, n, i) => (n.hol ? i : e), 0);
  // s'den sonraki ilk düğüm
  function dugumBul(s) { if (s >= 240 && s < 280) { const k = HOL_SON - 5; return k + clamp(Math.round((s - 240) / 40 * 5), 0, 5); } for (let i = 0; i < YOL.length; i++) if (!YOL[i].hol && YOL[i].x > s + 0.2) return i; return YOL.length - 1; }
  // parkur koordinatıyla zemin ve engel
  const zeminYl = (s, zl, yUst, t, akt) => zeminY(dunyaX(s), dunyaZ(s, zl), yUst, t, akt);
  const PMB = {};
  function dugumPos(n, t, akt) { if (n.plat !== undefined) { const c = platMerkez(n.plat, t, akt, PMB); return { x: c.x, z: c.z, y: c.y, plat: n.plat }; } return n; }
  const sahte = { x: 0, y: 0, z: 0 };
  function noktaTehlike(x, y, z, t, akt) { sahte.x = x; sahte.y = y; sahte.z = z; return olumYerel(sahte, t, akt) || (x > NIL.x1 && x < NIL.x2 && y < nilYuk(faz(akt, 17, t), x) - 0.1 ? 'su' : null); }
  // [hız katı, ileri pay]: tam hız, biraz önü (balta menzile aniden girer), yavaş gidiş
  const HIZ_KAT = [[1, 0], [1, 0.35], [0.75, 0]];
  // düz yürürsem önümüzdeki ~1 sn güvenli mi?
  function yolGuvenli(p, dx, dz, maxD, hiz, t, akt) {
    // sık örnekle: balta bir noktadan ~0.25 sn'de geçer, seyrek örnekte arada kalıp içine yürünüyordu
    // gerçek hız tahminden düşük olabilir (hızlanma, sürtünme): iki hızla yokla
    for (let tau = 0; tau <= 0.96; tau += tau < 0.6 ? 0.05 : 0.1) {
      for (const [k, pay] of HIZ_KAT) {
        const d = Math.min(hiz * k * tau + pay, maxD + 0.4);
        const x = p.x + dx * d, z = p.z + dz * d;
        let y = zeminYl(x, z, p.y + 0.6, t + tau, akt);
        if (y === -Infinity || y < p.y - 1.4) y = p.y;   // boşluk: atlama mantığı karar verir
        if (noktaTehlike(x, y, z, t + tau, akt)) return false;
        if (tau === 0) break;
      }
    }
    return true;
  }
  function burasiGuvenli(p, t, akt, sure = 1.2) {
    for (let tau = 0; tau <= sure; tau += 0.1) {
      let y = p.yerde ? zeminYl(p.x, p.z, p.y + 0.3, t + tau, akt) : p.y;
      if (y === -Infinity) y = p.y - 3;
      if (noktaTehlike(p.x, y, p.z, t + tau, akt)) return false;
    }
    return true;
  }
  // zıplarsam güvenli bir yere konar mıyım?
  function atlamaGuvenli(p, dx, dz, vh, t, akt) {
    for (let tau = 0.1; tau <= 1.3; tau += 0.05) {
      const y = p.y + ZIPLA * tau - G * tau * tau / 2, vy = ZIPLA - G * tau;
      const x = p.x + dx * vh * tau, z = p.z + dz * vh * tau;
      if (noktaTehlike(x, Math.max(y, -0.5), z, t + tau, akt) && y < 4) return false;
      if (vy < 0) {
        const zy = zeminYl(x, z, y + 0.3, t + tau, akt);
        if (zy > -Infinity && y <= zy + 0.05 && zy > p.y - 1.3) return !noktaTehlike(x, zy, z, t + tau + 0.2, akt);
      }
      if (y < p.y - 1.3) return false;
    }
    return false;
  }
  function engelOnde(p, dx, dz, t, akt) {
    const sl = p.x + dx * 0.75, x = dunyaX(sl), z = dunyaZ(sl, p.z + dz * 0.75);
    for (const b of yakinKutular(x - 0.5, x + 0.5, t, akt, TMP2)) {
      if (b.m === 'gorunmez') continue;
      if (x > b.x1 && x < b.x2 && z > b.z1 && z < b.z2 && b.y2 > p.y + 0.45 && b.y1 < p.y + 1.3 && b.y2 <= p.y + 1.35) return true;
    }
    return false;
  }
  // Kaçış: bulunduğum yer birazdan ölümcül; en çabuk varılan güvenli noktayı ara (taşların, kaidelerin üstü ve oyuklar dahil)
  const SIGINAK = [...SKTAS.map(([x, z]) => ({ x, z, y: SKTAS_Y })), ...EZ.oyuk.map(x => ({ x, z: -2.7, y: 0 })), ...KAIDE.map(([x, z]) => ({ x, z, y: KAIDE_Y }))];
  function kacisAra(p, hiz, t, akt) {
    let en = null, ed = 9;
    const dene = (x, z, y) => {
      const d = Math.hypot(x - p.x, z - p.z), T = d / hiz + (y > p.y + 0.3 ? 0.35 : 0.1); if (T >= ed || T > 2.6) return;
      const zy = zeminYl(x, z, Math.max(y, p.y) + 0.5, t, akt); if (zy < p.y - 1 || Math.abs(zy - y) > 0.3) return;
      for (let q = 0.1; q < T; q += 0.1) { const k = q / T; if (noktaTehlike(p.x + (x - p.x) * k, k > 0.8 ? y : p.y, p.z + (z - p.z) * k, t + q, akt)) return; }
      for (let q = 0; q < 2.2; q += 0.15) if (noktaTehlike(x, y, z, t + T + q, akt)) return;
      en = { x, z, y }; ed = T;
    };
    SIGINAK.forEach(o => { if (Math.abs(o.x - p.x) < 14) dene(o.x, o.z, o.y); });
    for (let k = 0; k <= 9; k += 0.6) for (const g of k ? [1, -1] : [1]) for (const z of [p.z, 0, -2.5, 2.5]) dene(p.x + k * g, z, 0);
    return en;
  }
  function aktGecikmeli(akt, sinir) {
    const o = { t: {}, n: akt.n };
    for (const k in akt.t) if (akt.t[k] <= sinir) o.t[k] = akt.t[k];
    return o;
  }
  function yeniKosucuBot(zorluk, no) {
    const Z = { kolay: { hata: 0.3, hiz: 0.86, tepki: 0.55 }, orta: { hata: 0.12, hiz: 0.95, tepki: 0.32 }, zor: { hata: 0.04, hiz: 1, tepki: 0.16 } }[zorluk] || { hata: 0.12, hiz: 0.95, tepki: 0.3 };
    return { i: 0, kac: null, ...Z, hiz: Z.hiz * (0.92 + Math.random() * 0.08), no, kontrol: true, kararT: 0, nis: null, atlaHiz: null, yanSap: (Math.random() - 0.5) * 1.6, durT: Math.random() * 2.5, bekledi: {}, bekleBas: null, sabir: 0 };
  }
  // ek: { f: Firavun'un gövdesi, hazir: id => tuzak dolu mu }
  // p dünyada; içeride parkur koordinatına çevrilir, sonuç yeniden dünyaya döndürülür (2. kol 180° ters)
  const _bk = {}, _bf = {};
  function botKosucu(b, d, t, aktGercek, ek) {
    const Y = yerel(d.x, d.z, _bk);
    if (Y.kol === 3) return { ileri: 0, yan: 0, zipla: false, yaw: d.yaw };
    const n0 = YOL[b.i], geri = Y.kol && (n0.hol ? Y.s > 290 || Y.s < 225 : Y.s < n0.x - 30 || n0.x < Y.s - 14);
    if (geri || (b.i > 1 && Y.kol && !n0.hol && Y.s < (YOL[b.i - 1].hol ? 280 : YOL[b.i - 1].x) - 3)) b.i = dugumBul(Y.s);   // geri sürüklendiyse yolu baştan bul
    if (YOL[b.i].hol) {      // salon: heykelin çevresinden dön
      const n = YOL[b.i], dx = n.x - d.x, dz = n.z + b.yanSap * 0.6 - d.z; if (Math.hypot(dx, dz) < 1.4 || (b.i === HOL_SON && d.x < 240)) { b.i++; }
      return { ileri: b.hiz, yan: 0, zipla: false, yaw: Math.atan2(dz, dx) };
    }
    const c = Y.kol === 2 ? -1 : 1, q = { x: Y.s, y: d.y, z: Y.z, vx: d.vx * c, vz: d.vz * c, yaw: d.yaw, yerde: d.yerde, uzerinde: d.uzerinde, boy: d.boy, dunya: d };
    if (ek && ek.f) { const f = yerel(ek.f.x, ek.f.z, _bf); ek = { ...ek, f: { x: ek.f.x, z: ek.f.z, galeride: f.kol === -1 } }; }
    const g = botParkur(b, q, t, aktGercek, ek); if (c < 0 && g.yaw !== q.yaw) g.yaw += Math.PI; return g;
  }
  function botParkur(b, p, t, aktGercek, ek) {
    const akt = aktGecikmeli(aktGercek, t - b.tepki);
    const g = { ileri: 0, yan: 0, zipla: false, yaw: p.yaw };
    if (t < b.durT) { if (t > -1.2) { g.ileri = 0.35; g.yaw = 0; } return g; }
    const hiz = HIZ * b.hiz;
    // Taktik: önümüzdeki tuzak doluysa ve Firavun düğmesinin başındaysa girişte biraz bekle (Firavun uzaklaşsın)
    if (ek && ek.f && p.yerde) {
      // tuzak şu an çalışıyorsa bitmesini bekle, sonra koş (dolması sürer)
      const calisan = TUZAKLAR.find(z => z.x1 - p.x > 0.3 && z.x1 - p.x < 4.5 && z.tur !== 'balta' && z.tur !== 'lazer' && z.tur !== 'dikili' && faz(aktGercek, z.id, t - b.tepki * 0.5) < TUR_SURE[z.tur] + 0.1);
      if (calisan && b.kontrol) return g;
      const tz = TUZAKLAR.find(z => z.x1 - p.x > 0.5 && z.x1 - p.x < 4 && !b.bekledi[z.id]);
      if (tz && ek.hazir(tz.id) && Math.abs(ek.f.x - tz.wx) < 7 && ek.f.galeride) {
        if (b.bekleBas === null) { b.bekleBas = t; b.sabir = 1.5 + Math.random() * 6; }
        if (t - b.bekleBas < b.sabir) return g;
        b.bekledi[tz.id] = true; b.bekleBas = null;
      } else if (b.bekleBas !== null) { if (tz) b.bekledi[tz.id] = true; b.bekleBas = null; }
    }
    if (t > b.kararT) { b.kararT = t + 0.5; b.kontrol = Math.random() > b.hata; }
    // düğüm ilerlet
    for (let s = 0; s < 3 && b.i < YOL.length - 1 && !YOL[b.i].hol; s++) {
      const n = YOL[b.i], np = dugumPos(n, t, aktGercek);
      const d = Math.hypot(np.x - p.x, np.z - p.z);
      let vardi = d < 0.9;
      if (n.y !== undefined) vardi = d < (n.tas ? 1.0 : 0.85) && p.yerde && Math.abs(p.y - n.y) < 0.3;
      if (n.plat !== undefined) vardi = p.yerde && p.uzerinde && p.uzerinde.m === 'sal' && Math.abs(p.uzerinde.x1 + 1.5 - np.x) < 0.1;
      // geride kalan düğümleri atla (ör. itildiyse)
      const sonraki = YOL[b.i + 1];
      if (!vardi && sonraki && !sonraki.hol && sonraki.x !== undefined && n.y === undefined && n.plat === undefined && p.x > n.x + 0.5 && Math.abs(p.z - n.z) < 3) vardi = true;
      if (!vardi) break;
      b.i++;
    }
    if (YOL[b.i].hol) { g.ileri = b.hiz; g.yaw = Math.atan2(-p.z, 1.5); return g; }
    let hedef = dugumPos(YOL[b.i], t + (YOL[b.i].plat !== undefined ? 0.5 : 0), aktGercek);
    let hx = hedef.x, hz = hedef.z + (YOL[b.i].y === undefined && YOL[b.i].plat === undefined ? b.yanSap * 0.5 : 0);
    // yuvarlanan kaya: girintiye kaç
    const fk = faz(akt, 4, t);
    if (fk >= 0 && fk < 2.5 && p.x > 72.5 && p.x < 98) {
      const kx = f => { const k = kayaPos(f); return k ? k.x : (f < 0.7 ? 97 : 0); };
      if (b.nis === null) {
        b.nis = -1;
        let enIyi = 1e9;
        NISLER.forEach((a, i) => {
          const ax = a + 1.25, tr = Math.hypot(ax - p.x, 5 - p.z) / hiz + 0.25;
          let ta = 9; for (let tau = 0; tau < 3; tau += 0.05) { if (kx(fk + tau) - KAYA_R - 0.6 < ax + 1.25 && fk + tau > 0.7) { ta = tau; break; } }
          if (tr < ta && tr < enIyi) { enIyi = tr; b.nis = i; }
        });
      }
      if (b.nis >= 0) { hx = NISLER[b.nis] + 1.25; hz = 5.4; }
      else if (p.x < 79) { hx = 73; hz = 0; }
    } else b.nis = null;
    let dx = hx - p.x, dz = hz - p.z;
    const dist = Math.hypot(dx, dz) || 1;
    dx /= dist; dz /= dist;
    const nisteBekle = b.nis >= 0 && b.nis !== null && dist < 0.6;
    if (nisteBekle) return g;
    // yağlı zemin ve fırtına: yana itiliyor, karşı koy
    if (p.x > 118 && p.x < 134 && kayganAktif(faz(akt, 6, t))) { dz -= 0.9; const l = Math.hypot(dx, dz); dx /= l; dz /= l; }
    if (p.x > 380 && p.x < 400.5) { const w = ruzgar(faz(akt, 16, t)); dz = clamp(-p.z * 0.9 - w * 0.42, -0.9, 0.9); dx = 1; const l = Math.hypot(dx, dz); dx /= l; dz /= l; }
    let ileri = 1;
    // kaçış başladıysa varana kadar sürer (havadayken vazgeçme)
    if (b.kac) { const kx = b.kac.x - p.x, kz = b.kac.z - p.z, kl = Math.hypot(kx, kz); if ((kl < 0.3 && p.yerde) || t > b.kacT) { b.kac = null; ileri = 0; } else { dx = kx / kl; dz = kz / kl; ileri = Math.min(1, kl * 2.5); } }
    else if (b.kontrol && b.nis === null) {
      if (!yolGuvenli(p, dx, dz, dist, hiz, t, akt)) {
        const uzun = p.x > 306 && p.x < 358 || p.x > 417 && p.x < 448;
        if (burasiGuvenli(p, t, akt, uzun ? 2.4 : 1.2)) ileri = 0;
        else if ((b.kac = kacisAra(p, hiz, t, akt))) {
          b.kacT = t + 3;
          const kx = b.kac.x - p.x, kz = b.kac.z - p.z, kl = Math.hypot(kx, kz);
          if (kl > 0.01) { dx = kx / kl; dz = kz / kl; ileri = Math.min(1, kl * 2.5); }
        } else {
          // geri kaç: bir önceki düğüme
          const onceki = YOL[Math.max(0, b.i - 1)], op = dugumPos(onceki, t, aktGercek);
          let bx = op.x - p.x, bz = op.z - p.z; const bl = Math.hypot(bx, bz) || 1; bx /= bl; bz /= bl;
          if (yolGuvenli(p, bx, bz, bl, hiz, t, akt)) { dx = bx; dz = bz; }
        }
      }
    }
    // zıplama: önde boşluk ya da basamak
    if (p.yerde && ileri > 0) {
      const ax = p.x + dx * 0.85, az = p.z + dz * 0.85;
      const zy = zeminYl(ax, az, p.y + 0.5, t, aktGercek);
      if (zy < p.y - 1.4) {
        const sonrakiDugum = YOL[b.i];
        const hp = sonrakiDugum.plat !== undefined ? dugumPos(sonrakiDugum, t + 0.65, aktGercek) : hedef;
        const hd = Math.hypot(hp.x - p.x, hp.z - p.z);
        let jx = (hp.x - p.x) / (hd || 1), jz = (hp.z - p.z) / (hd || 1);
        const vh = clamp(hd / 0.68, 2.5, hiz);
        if (!b.kontrol || atlamaGuvenli(p, jx, jz, vh, t, aktGercek)) { g.zipla = true; b.atlaHiz = vh; dx = jx; dz = jz; }
        else ileri = 0;
      } else if (engelOnde(p, dx, dz, t, aktGercek)) g.zipla = true;
    }
    if (!p.yerde && b.atlaHiz) ileri = b.atlaHiz / hiz; else if (p.yerde && !g.zipla) b.atlaHiz = null;
    if (g.zipla && b.atlaHiz) ileri = b.atlaHiz / hiz;
    g.ileri = ileri * b.hiz; g.yaw = Math.atan2(dz, dx);
    return g;
  }

  // Firavun bot: koşucuların en kalabalık olduğu tuzağa koşar, doğru anda basar
  function yeniFiravunBot(zorluk) {
    const Z = { kolay: { tepki: [0.55, 1.2], kacir: 0.35 }, orta: { tepki: [0.3, 0.75], kacir: 0.2 }, zor: { tepki: [0.12, 0.35], kacir: 0.05 } }[zorluk] || { tepki: [0.3, 0.75], kacir: 0.2 };
    return { ...Z, hedef: null, basT: null, basId: null };
  }
  function tuzakSkoru(tz, kosucular, t, akt) {
    let n = 0;
    for (const k of kosucular) {
      const w = { diken: 0.5, cokme: 0.35, batan: 0.8, tavan: 0.55, kaya: 1.2, lav: 0.9, kaygan: 0.6, lazer: 0.8, balta: 0, alev: 0.7, mizrak: 0.55, skarabe: 1.4, ezduvar: 1.8, testere: 0.5, firtina: 0.8, nil: 1.4, dikili: 1, mumya: 0.8 }[tz.tur];
      const px = k.x + Math.max(0, k.vx || 0) * w * 0.8;
      if (tz.tur === 'kaya') { if (k.x > 76 && k.x < 97 && k.z < 4) n += k.x > 90 ? 0.6 : 1; continue; }
      if (tz.tur === 'lav') { if (px > 97.5 && px < 115.5 && k.y < 0.6) n++; continue; }
      if (tz.tur === 'batan') { if (k.x > tz.x1 + 0.5 && k.x < tz.x2 - 0.5 && k.y > -0.3) n++; continue; }
      if (tz.tur === 'cokme') { if (px > tz.x1 + 0.4 && px < tz.x2 - 0.4 && k.y < 1) n++; continue; }
      if (tz.tur === 'lazer') { if (k.x > 137 && k.x < 154) n += 0.7; continue; }
      if (tz.tur === 'balta') { if (k.x > 156 && k.x < 175) n += 0.6; continue; }
      if (tz.tur === 'firtina') { if (k.x > 382.5 && px < 398) n++; continue; }
      if (tz.tur === 'nil') { if (px > 419 && px < 443 && k.x > 405) n++; continue; }
      if (px > tz.x1 + 0.6 && px < tz.x2 - 0.4) n++;
    }
    return n;
  }
  function botFiravun(b, p, t, akt, kosucuD, hazir) {
    const kosucular = kosucuD.map(k => { const Y = yerel(k.x, k.z); return { x: Y.s, y: k.y, z: Y.z, vx: (k.vx || 0) * (Y.kol === 2 ? -1 : 1) }; }).filter(k => k.x < 540);
    const g = { ileri: 0, yan: 0, zipla: false, yaw: p.yaw };
    let bas = null;
    if (t < 0) return { g, bas };
    // hedef tuzak seç
    let enIyi = null, enSkor = -1;
    TUZAKLAR.forEach(tz => {
      if (!hazir(tz.id)) return;
      let s = 0;
      kosucular.forEach(k => { if (k.x > tz.x1 - 28 && k.x < tz.x2) s += 1 - Math.max(0, tz.x1 - k.x) / 40; });
      if (s > enSkor + 0.3 || (Math.abs(s - enSkor) <= 0.3 && enIyi && tz.x1 < enIyi.x1 && s > 0)) { enSkor = s; enIyi = tz; }
    });
    b.hedef = enIyi;
    const kx = kosucular[0] ? dunyaX(clamp(kosucular[0].x, -10, 530)) : p.x, hx = enIyi ? enIyi.wx : clamp(kx, -10, 236), hz = enIyi ? (enIyi.kol === 1 ? -6.4 : -10.1) : GALERI_Z;
    const dx = hx - p.x, dz = hz - p.z, dd = Math.hypot(dx, dz);
    if (dd > 0.6) { g.ileri = Math.min(1, dd / 2); g.yaw = Math.atan2(dz, dx); } else if (enIyi) g.yaw = enIyi.kol === 1 ? Math.PI / 2 : -Math.PI / 2;
    // basma kararı
    if (b.basId !== null) {
      if (t >= b.basT) { bas = b.basId; b.basId = null; }
    } else {
      for (const tz of TUZAKLAR) {
        if (!hazir(tz.id) || Math.hypot(p.x - tz.wx, p.z - tz.wz) > 4.2) continue;
        if (tuzakSkoru(tz, kosucular, t, akt) >= 1) {
          if (Math.random() < b.kacir * 0.05) continue;
          b.basId = tz.id; b.basT = t + b.tepki[0] + Math.random() * (b.tepki[1] - b.tepki[0]);
          break;
        }
      }
    }
    return { g, bas };
  }
  // Düello botu: rakibe yaklaş, yanlara kay, menzildeyken asayı savur
  // ---------- Düello: Deagle ----------
  // gövde: (x,z) çevresinde R_GOVDE yarıçaplı, ayaktan omuza kutu; kafa: küre. Firavun 1.12 kat büyük.
  const SILAH = { govde: 34, kafa: 80, bekle: 0.4, sarjor: 7, doldur: 1.6, menzil: 70 };
  function hedefSekli(h, firavun) {
    const s = firavun ? 1.12 : 1, egik = !!h.egik;
    const ust = (egik ? 0.95 : 1.45) * s, kafaY = (egik ? 1.08 : 1.66) * s;
    return { ust, kafaY, kafaR: 0.24 * s, r: 0.36 * s };
  }
  // o: ışın başı, d: birim yön. Duvar (isinKes) daha yakınsa ıskalar. → { mesafe, kafa } | null
  function atesIsabet(ox, oy, oz, dx, dy, dz, h, firavun) {
    const S = hedefSekli(h, firavun), M_ = SILAH.menzil;
    let en = null;
    // kafa (küre)
    { const cx = h.x - ox, cy = h.y + S.kafaY - oy, cz = h.z - oz, b = cx * dx + cy * dy + cz * dz, c = cx * cx + cy * cy + cz * cz - S.kafaR * S.kafaR, D_ = b * b - c;
      if (D_ >= 0) { const tt = b - Math.sqrt(D_); if (tt > 0 && tt < M_) en = { mesafe: tt, kafa: true }; } }
    // gövde (kutu)
    { let t0 = 0, t1 = M_, ok = true;
      for (const [o, d, mn, mx] of [[ox, dx, h.x - S.r, h.x + S.r], [oy, dy, h.y, h.y + S.ust], [oz, dz, h.z - S.r, h.z + S.r]]) {
        if (Math.abs(d) < 1e-9) { if (o < mn || o > mx) { ok = false; break; } continue; }
        let ta = (mn - o) / d, tb = (mx - o) / d; if (ta > tb) { const q = ta; ta = tb; tb = q; }
        if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) { ok = false; break; }
      }
      if (ok && (!en || t0 < en.mesafe)) en = { mesafe: t0, kafa: false }; }
    if (!en) return null;
    const duvar = isinKes(ox, oy, oz, ox + dx * M_, oy + dy * M_, oz + dz * M_) * M_;
    return duvar < en.mesafe ? null : en;
  }
  // Bot düellocu: rakiple 6-12 m arası mesafe tutar, sağa sola kaçar, ara sıra zıplar ve nişan alıp ateş eder.
  function botDuello(b, p, rakip, t) {
    const g = { ileri: 0, yan: 0, zipla: false, yaw: p.yaw };
    const dx = rakip.x - p.x, dz = rakip.z - p.z, d = Math.hypot(dx, dz);
    g.yaw = Math.atan2(dz, dx);
    if (b.duS === undefined) { b.duS = Math.random() * 10; b.yanYon = Math.random() < 0.5 ? 1 : -1; b.yanT = t + 0.6 + Math.random() * 1.2; b.atesT = t + 0.7 + Math.random() * 0.5; }
    if (t > b.yanT) { b.yanYon = -b.yanYon; b.yanT = t + 0.5 + Math.random() * 1.3; }
    g.yan = b.yanYon;
    g.ileri = d > 12 ? 1 : d < 6 ? -0.8 : Math.sin(t * 0.9 + b.duS) * 0.4;
    // arena duvarına sıkıştıysa yönü çevir
    if (p.z > ARENA.z2 - 1.5 || p.z < ARENA.z1 + 1.5) { const ic = -Math.sign(p.z) * Math.cos(g.yaw); if (ic * g.yan < 0) { b.yanYon = -b.yanYon; g.yan = b.yanYon; } }
    if (p.yerde && Math.random() < 0.006) g.zipla = true;
    let ates = false;
    // ortalama ~2 sn'de bir (eskiden atışların yarısı motorda kayboluyordu; oyuncunun alıştığı hız korunuyor)
    if (t >= b.atesT) { ates = true; b.atesT = t + SILAH.bekle + 1.1 + Math.random() * 1.2; }
    return { g, ates };
  }
  // bot ateşinin isabet ihtimali: zorluk, mesafe, hedefin hızı ve botun kendi hareketi
  function botIsabet(zorluk, p, rakip) {
    const taban = { kolay: 0.3, orta: 0.42, zor: 0.55 }[zorluk] ?? 0.42;
    const d = Math.hypot(rakip.x - p.x, rakip.z - p.z);
    const rh = Math.hypot(rakip.vx || 0, rakip.vz || 0);
    let k = taban * clamp(1.25 - d / 30, 0.45, 1.1) * clamp(1 - rh * 0.035, 0.45, 1);
    if (!rakip.yerde) k *= 0.75;
    if (!p.yerde) k *= 0.5;
    return k;
  }

  return {
    R, BOY, EGIK_BOY, HIZ, FIR_HIZ, G, ZIPLA, GALERI_Y, GALERI_Z, GALERI_UST, VARIS_S, SON_S, KX, S2, Z2, HOL, TERAS, DIKITAS, terasYeri, yerel, dunyaX, dunyaZ, ikinci, ilerleme, KONTROL, kontrolYeri, TAVAN_Y, MERDIVEN, dugumBul, LAV_Y,
    MIZRAK, mizrakBoy, SK, SKTAS, SKTAS_Y, SKTAS_YARI, surOn, EZ, ezYuz, TESTERE, TEST_R, testereYer, ruzgar, NILUFER, NIL_YARI, KAIDE, KAIDE_Y, KAIDE_YARI, NIL, nilYuk, DIKILI, DIKILI_Y, dikiliAci, LAHIT, MEZAR, MEZAR_Z, mumyaUz, yum, KAYA_R, BALTA_PIVOT, BALTA_L, DUELLO, ARENA,
    TUZAKLAR, TUR_SURE, dolmaSuresi, KUTULAR, DINAMIK, TASLAR, TAS_YARI, SUTUNLAR, SUTUN_Y, NISLER, LAV_CUKUR, CUKURLAR, TAVANLAR, TAVAN_UST,
    BALTALAR, PLATFORMLAR, LAZER_N, LAV_TABAN, LAV_TEPE, YOL,
    faz, dikenBoy, cokmeAci, cokmeAcik, batanY, batanSalla, tasY, tavanAlt, kayaPos, lavY, kayganAktif, lazerX, alevAktif, alevUyari, baltaAci, baltaUc, platMerkez,
    yakinKutular, zeminY, isinKes, olumKontrol, olumYerel, govdeIt, cevreEtkisi, yeniGovde, adim,
    yeniKosucuBot, botKosucu, yeniFiravunBot, botFiravun, botDuello, botIsabet, SILAH, hedefSekli, atesIsabet, clamp, lerp,
    bosAkt: () => ({ t: {}, n: {} }),
  };
})();
if (typeof module !== 'undefined') module.exports = Dunya;
