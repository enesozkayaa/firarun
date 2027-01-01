// =============================================================
// Zarena Savaşları - HAREKET (gerçekçi yürüyüş, dövüş, düşüş)
// Hazır animasyon dosyası yok: adımlar yere basan ayaktan, vuruşlar elin izlediği yaydan hesaplanır.
// Ayak yere bastığında kaymaz; gövde hızlanınca eğilir; ölen oyuncu fizik kurallarıyla yığılır.
// =============================================================

const Hareket = (() => {
  const T = THREE, PI = Math.PI, V3 = T.Vector3, Q4 = T.Quaternion;
  const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, sar = a => Math.atan2(Math.sin(a), Math.cos(a)), frac = x => x - Math.floor(x);
  let ISK = null, K = null, OF = null;
  // dışarıya haber: ayak bastı / gövde yere çarptı (toz, iz, ses için)
  const haber = { adim: null, carpma: null, takla: null };

  // ---------- Geçici nesneler ----------
  const tv = Array.from({ length: 24 }, () => new V3()), tq = Array.from({ length: 14 }, () => new Q4()), tm = new T.Matrix4(), X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), eu = new T.Euler();
  const _x = new V3(), _y = new V3(), _z = new V3(), ACI = [0, 0, 0];
  // y ekseni kesin, z yaklaşık: dönüş
  function eksen(q, y, z) { _y.copy(y).normalize(); _x.crossVectors(_y, z); if (_x.lengthSq() < 1e-8) _x.crossVectors(_y, Math.abs(_y.z) < 0.9 ? Z : X); _x.normalize(); _z.crossVectors(_x, _y); tm.makeBasis(_x, _y, _z); return q.setFromRotationMatrix(tm); }
  function eksenX(q, y, x) { _y.copy(y).normalize(); _x.copy(x).addScaledVector(_y, -x.dot(_y)).normalize(); _z.crossVectors(_x, _y); tm.makeBasis(_x, _y, _z); return q.setFromRotationMatrix(tm); }
  const ypr = (q, yaw, pitch, roll) => q.setFromEuler(eu.set(pitch, yaw, roll, 'YXZ'));

  // ================= Duruşlar =================
  // El hedefi: [sapın yeri (omuz ortasına göre, metre), D (silahın/başparmağın yönü), F (parmakların/keskin yüzün yönü)]
  // x: karakterin solu, y: yukarı, z: ileri
  const P = (g, d, f) => [...g, ...d, ...f];
  const RAHAT = { R: P([-0.275, -0.630, 0.050], [0.18, 0.10, 1], [0.05, -1, 0.12]), L: P([0.275, -0.630, 0.050], [-0.18, 0.10, 1], [-0.05, -1, 0.12]), gy: 0, gp: 0.02, gr: 0, ky: 0, cm: 0, ot: 0 };
  const SOL_BOS = P([0.225, -0.275, 0.275], [-0.35, 0.80, 0.35], [-0.35, -0.10, 0.95]), KALKAN = P([0.170, -0.245, 0.355], [-0.10, 0.98, 0.06], [0.22, -0.05, 0.97]), KALKAN_BLOK = P([0.045, -0.095, 0.420], [0.0, 1, 0.02], [0.02, 0.0, 1]);
  const S = (R, L, gy = 0, gp = 0, gr = 0, ky = 0, cm = 0, ot = 0) => ({ R, L, gy, gp, gr, ky, cm, ot });
  const AILE = (() => {
    // --- yumruk ---
    const yR = P([-0.105, -0.085, 0.290], [0.40, 0.85, 0.20], [0.10, -0.15, 1]), yL = P([0.115, -0.045, 0.375], [-0.40, 0.85, 0.20], [-0.05, -0.15, 1]);
    const yumruk = { dur: S(yR, yL, -0.42, 0.08, 0, -0.30, 0.055), v: [
      [[0.045, S(P([-0.17, -0.06, 0.15], [0.45, 0.85, 0.1], [0.1, -0.1, 1]), yL, -0.75, 0.08, 0, -0.45, 0.07)], [0.11, S(P([0.015, 0.035, 0.640], [0.95, 0.15, 0.05], [0.02, 0.0, 1]), P([0.15, -0.02, 0.23], [-0.4, 0.85, 0.2], [0, -0.1, 1]), 0.50, 0.14, 0.05, 0.25, 0.09, 0.10)], [0.17, S(P([0.035, 0.030, 0.590], [0.95, 0.15, 0.05], [0.02, 0.0, 1]), yL, 0.45, 0.14, 0.05, 0.2, 0.09, 0.08)], [0.36, null]],
      [[0.03, S(yR, P([0.14, -0.05, 0.28], [-0.4, 0.85, 0.2], [0, -0.1, 1]), -0.55, 0.06, 0, -0.35, 0.06)], [0.09, S(P([-0.10, -0.04, 0.24], [0.4, 0.85, 0.2], [0.1, -0.1, 1]), P([0.005, 0.030, 0.660], [-0.95, 0.15, 0.05], [0, 0, 1]), -0.80, 0.12, -0.04, -0.45, 0.07, 0.08)], [0.15, S(yR, P([0.02, 0.025, 0.600], [-0.95, 0.15, 0.05], [0, 0, 1]), -0.75, 0.11, -0.04, -0.4, 0.07, 0.06)], [0.32, null]],
      [[0.05, S(P([-0.20, -0.36, 0.20], [0.7, 0.2, 0.6], [0.1, 0.5, 0.8]), yL, -0.70, 0.18, 0.10, -0.4, 0.14)], [0.12, S(P([-0.005, 0.10, 0.46], [0.90, -0.10, -0.40], [0, 0.95, 0.30]), P([0.16, -0.10, 0.22], [-0.4, 0.85, 0.2], [0, -0.1, 1]), 0.35, -0.10, -0.05, 0.2, 0.0, 0.10)], [0.19, S(P([0.0, 0.16, 0.40], [0.90, -0.10, -0.40], [0, 0.95, 0.30]), yL, 0.40, -0.12, -0.05, 0.2, 0.0, 0.08)], [0.42, null]]] };
    // --- tek elle kesen/vuran (kılıç, sopa, tava…) ---
    const kR = P([-0.215, -0.275, 0.335], [-0.10, 0.84, 0.50], [0.10, -0.45, 0.88]);
    const capraz = [[0.050, S(P([-0.365, 0.115, 0.015], [-0.42, 0.62, -0.66], [0.15, -0.62, -0.76]), null, -0.78, -0.04, -0.06, -0.45, 0.05)], [0.095, S(P([-0.225, 0.085, 0.425], [-0.32, 0.72, 0.60], [0.55, -0.55, 0.62]), null, -0.20, 0.06, 0.02, -0.1, 0.07, 0.10)], [0.130, S(P([-0.010, -0.085, 0.560], [0.30, 0.22, 0.93], [0.72, -0.66, -0.10]), null, 0.18, 0.18, 0.05, 0.15, 0.10, 0.16)], [0.185, S(P([0.225, -0.330, 0.400], [0.84, -0.40, 0.36], [0.10, -0.72, -0.68]), null, 0.48, 0.24, 0.06, 0.3, 0.11, 0.14)], [0.260, S(P([0.230, -0.400, 0.300], [0.86, -0.40, 0.10], [0.0, -0.4, -0.9]), null, 0.45, 0.20, 0.04, 0.25, 0.09, 0.08)], [0.50, null]];
    const ters = [[0.050, S(P([0.250, -0.040, 0.260], [0.82, 0.45, -0.30], [-0.35, -0.10, 0.93]), null, 0.55, 0.02, 0.05, 0.3, 0.05)], [0.095, S(P([0.160, -0.060, 0.480], [0.76, 0.26, 0.60], [-0.62, 0.0, 0.78]), null, 0.30, 0.08, 0.02, 0.15, 0.07, 0.08)], [0.130, S(P([-0.080, -0.095, 0.575], [0.05, 0.14, 0.99], [-0.99, -0.1, 0.05]), null, -0.10, 0.10, 0, -0.1, 0.09, 0.13)], [0.190, S(P([-0.400, -0.130, 0.330], [-0.90, 0.06, 0.42], [-0.40, -0.10, -0.90]), null, -0.62, 0.06, -0.05, -0.4, 0.08, 0.10)], [0.270, S(P([-0.430, -0.180, 0.200], [-0.96, 0.10, 0.10], [-0.1, -0.1, -0.98]), null, -0.70, 0.04, -0.05, -0.42, 0.07, 0.05)], [0.50, null]];
    const tepe = [[0.055, S(P([-0.170, 0.335, 0.040], [-0.05, 0.50, -0.86], [0, -0.86, -0.50]), null, -0.40, -0.14, 0, -0.25, 0.02)], [0.100, S(P([-0.130, 0.260, 0.430], [-0.02, 0.86, 0.50], [0, -0.50, 0.86]), null, -0.10, 0.10, 0, -0.05, 0.06, 0.10)], [0.135, S(P([-0.070, -0.060, 0.590], [0.02, 0.16, 0.98], [0, -0.98, 0.16]), null, 0.12, 0.30, 0, 0.1, 0.12, 0.18)], [0.195, S(P([-0.020, -0.400, 0.440], [0.06, -0.62, 0.78], [0, -0.78, -0.62]), null, 0.20, 0.42, 0, 0.12, 0.15, 0.14)], [0.290, S(P([-0.040, -0.430, 0.400], [0.05, -0.50, 0.86], [0, -0.86, -0.50]), null, 0.12, 0.34, 0, 0.1, 0.12, 0.08)], [0.56, null]];
    const kes = { dur: S(kR, SOL_BOS, -0.34, 0.06, 0, -0.26, 0.05), v: [capraz, ters, tepe] };
    // --- iki elle tutulan ağır silahlar ---
    const iR = P([-0.080, -0.330, 0.330], [-0.34, 0.80, 0.48], [0.25, -0.42, 0.87]);
    const agir = v => v.map(([t, d], i) => (d ? [t, S(P([d.R[0] * 0.80 + (i === 0 ? -0.02 : 0), d.R[1] + (i === 0 ? 0.02 : 0), d.R[2] * 0.92 + 0.02], d.R.slice(3, 6), d.R.slice(6)), null, d.gy * 1.1, d.gp * 1.15, d.gr, d.ky * 1.15, d.cm + 0.03, d.ot * 1.1)] : [t + 0.12, null]));
    const iki = { iki: 1, dur: S(iR, null, -0.30, 0.07, 0, -0.28, 0.06), v: [agir(capraz), agir(tepe), agir(ters)] };
    // --- mızrak: iki elle dürtme ---
    const dR = P([-0.235, -0.320, 0.040], [0.16, 0.10, 0.98], [0.0, -0.98, 0.10]);
    const durt = [[0.045, S(P([-0.270, -0.250, -0.100], [0.16, 0.06, 0.98], [0, -0.98, 0.06]), null, -0.75, 0.02, 0, -0.5, 0.08)], [0.110, S(P([-0.080, -0.170, 0.500], [0.05, 0.02, 1.0], [0, -1, 0.02]), null, -0.02, 0.20, 0, 0.0, 0.14, 0.24)], [0.165, S(P([-0.090, -0.175, 0.470], [0.05, 0.02, 1.0], [0, -1, 0.02]), null, -0.05, 0.19, 0, 0.0, 0.14, 0.22)], [0.300, S(P([-0.230, -0.270, 0.050], [0.14, 0.08, 0.98], [0, -0.98, 0.08]), null, -0.50, 0.06, 0, -0.35, 0.08, 0.05)], [0.46, null]];
    const mizrak = { iki: 1, sapOfs: 0.52, dur: S(dR, null, -0.52, 0.08, 0, -0.36, 0.07), v: [durt] };
    // --- yay: solda yay, sağda kiriş ---
    const yayL = P([0.070, -0.015, 0.640], [-0.10, 0.99, 0.0], [0, 0, 1]), yayR = P([-0.075, 0.045, 0.070], [0.0, 0.90, -0.30], [0.12, 0.05, 1]);
    const yay = { nisan: 1, dur: S(yayR, yayL, -0.95, 0.02, 0, -0.55, 0.03), v: [[[0.035, S(P([-0.200, 0.040, -0.020], [0.0, 0.85, -0.4], [0.1, 0.1, 1]), P([0.075, -0.020, 0.655], [-0.12, 0.98, 0.10], [0, 0, 1]), -1.05, 0.0, 0, -0.55, 0.03)], [0.20, S(P([-0.225, 0.060, -0.060], [0.0, 0.9, -0.3], [0.1, 0.1, 1]), P([0.090, -0.060, 0.630], [-0.10, 0.99, 0.0], [0, 0, 1]), -0.98, 0.0, 0, -0.55, 0.03)], [0.36, S(P([-0.150, 0.140, -0.130], [-0.2, -0.75, -0.6], [0.2, 0.55, -0.8]), P([0.100, -0.100, 0.600], [-0.1, 0.99, 0], [0, 0, 1]), -0.90, 0.02, 0, -0.5, 0.03)], [0.56, S(P([0.030, -0.080, 0.500], [0.0, 0.95, 0.0], [0.05, 0.0, 1]), P([0.090, -0.060, 0.600], [-0.1, 0.99, 0], [0, 0, 1]), -0.70, 0.04, 0, -0.45, 0.04)], [0.82, null]]] };
    // --- tabanca tutuşu: arbalet, su tabancası ---
    // (FiraRun: iki elle kabzadan tutulan tabanca; kollar ileride, namlu göz hizasının biraz altında)
    const nR = P([-0.060, 0.010, 0.470], [0.06, 0.99, -0.10], [0.0, 0.06, 1]), nLd = [[-0.60, 0.72, 0.20], [0.20, 0.60, 0.75]], nL = P([0.022, -0.028, 0.452], ...nLd);
    const nisan = { nisan: 1, dur: S(nR, nL, -0.26, 0.05, 0, -0.30, 0.045), v: [[[0.030, S(P([-0.066, 0.055, 0.395], [0.06, 0.92, -0.38], [0, 0.38, 1]), P([0.016, 0.018, 0.380], ...nLd), -0.31, -0.03, 0, -0.33, 0.045)], [0.12, S(P([-0.061, 0.024, 0.450], [0.06, 0.99, -0.15], [0, 0.12, 1]), P([0.021, -0.014, 0.434], ...nLd), -0.27, 0.03, 0, -0.31, 0.045)], [0.24, null]]] };
    // --- sapan / el lastiği: solda çatal, sağda gerilen lastik ---
    const sapL = P([0.060, -0.015, 0.600], [0.0, 1, 0.02], [0, 0, 1]), sapR = P([-0.060, 0.010, 0.170], [0.25, 0.85, -0.1], [0.05, 0.0, 1]);
    const sapan = { nisan: 1, dur: S(sapR, sapL, -0.78, 0.03, 0, -0.48, 0.045), v: [[[0.030, S(P([-0.040, 0.020, 0.280], [0.25, 0.85, -0.1], [0, 0.05, 1]), P([0.062, -0.030, 0.570], [0, 0.99, 0.14], [0, -0.1, 1]), -0.80, 0.02, 0, -0.48, 0.045)], [0.16, S(P([-0.070, -0.010, 0.230], [0.25, 0.85, -0.1], [0, 0.05, 1]), sapL, -0.75, 0.03, 0, -0.45, 0.045)], [0.32, S(P([0.020, -0.050, 0.470], [0.25, 0.85, -0.1], [0, 0, 1]), sapL, -0.62, 0.05, 0, -0.4, 0.045)], [0.56, null]]] };
    // --- omuz üstünden atış: domates, bomba, terlik ---
    const aR = P([-0.300, 0.040, 0.050], [0.30, 0.60, -0.72], [0.05, 0.72, 0.66]);
    const at = { nisan: 1, dur: S(aR, SOL_BOS, -0.58, -0.02, 0, -0.42, 0.05), v: [[[0.030, S(P([-0.320, 0.150, -0.080], [0.30, 0.45, -0.82], [0.0, 0.85, 0.45]), P([0.17, -0.06, 0.42], [-0.3, 0.8, 0.3], [-0.2, 0.1, 1]), -0.85, -0.10, -0.05, -0.55, 0.05)], [0.085, S(P([-0.170, 0.260, 0.420], [0.35, 0.80, 0.30], [0.05, 0.10, 1]), P([0.22, -0.20, 0.20], [-0.3, 0.8, 0.3], [-0.2, 0.1, 1]), 0.05, 0.12, 0.05, 0.05, 0.08, 0.12)], [0.140, S(P([0.020, -0.050, 0.580], [0.60, 0.40, 0.65], [0.1, -0.85, 0.50]), P([0.25, -0.33, 0.06], [-0.3, 0.6, 0.6], [-0.1, -0.6, 0.8]), 0.38, 0.30, 0.06, 0.25, 0.11, 0.16)], [0.230, S(P([0.160, -0.400, 0.360], [0.7, 0.1, 0.7], [0.1, -0.95, 0.1]), SOL_BOS, 0.42, 0.30, 0.04, 0.25, 0.10, 0.10)], [0.52, null]]] };
    // --- asa ---
    const sR = P([-0.270, -0.250, 0.320], [0.04, 0.985, 0.16], [0.15, -0.16, 0.97]);
    const asa = { nisan: 1, dur: S(sR, SOL_BOS, -0.30, 0.03, 0, -0.24, 0.035), v: [[[0.035, S(P([-0.280, -0.120, 0.180], [0.05, 0.92, -0.38], [0.1, 0.38, 0.92]), P([0.24, -0.16, 0.34], [-0.4, 0.8, 0.3], [-0.3, 0.2, 0.95]), -0.62, -0.10, 0, -0.4, 0.04)], [0.090, S(P([-0.110, -0.060, 0.540], [0.10, 0.60, 0.80], [0.0, -0.80, 0.60]), P([0.24, -0.10, 0.42], [-0.4, 0.8, 0.3], [-0.2, 0.3, 0.95]), 0.10, 0.18, 0, 0.1, 0.09, 0.14)], [0.200, S(P([-0.120, -0.070, 0.520], [0.10, 0.62, 0.78], [0, -0.78, 0.62]), P([0.24, -0.12, 0.40], [-0.4, 0.8, 0.3], [-0.2, 0.3, 0.95]), 0.08, 0.16, 0, 0.1, 0.08, 0.12)], [0.50, null]]] };
    // --- kısa bıçak: hızlı saplama ve kesme ---
    const hR = P([-0.170, -0.240, 0.330], [0.12, 0.55, 0.83], [0.05, -0.83, 0.55]);
    const hancer = { dur: S(hR, P([0.150, -0.140, 0.330], [-0.4, 0.8, 0.3], [-0.2, 0.1, 1]), -0.30, 0.13, 0, -0.24, 0.095), v: [
      [[0.035, S(P([-0.240, -0.220, 0.120], [0.10, 0.20, 0.97], [0, -0.97, 0.20]), null, -0.62, 0.10, 0, -0.4, 0.11)], [0.090, S(P([-0.020, -0.090, 0.600], [0.02, 0.06, 1.0], [0, -1, 0.06]), null, 0.25, 0.22, 0, 0.15, 0.13, 0.18)], [0.140, S(P([-0.030, -0.100, 0.560], [0.02, 0.06, 1.0], [0, -1, 0.06]), null, 0.22, 0.20, 0, 0.12, 0.13, 0.14)], [0.32, null]],
      [[0.035, S(P([0.200, -0.060, 0.330], [0.72, 0.30, 0.60], [-0.7, 0.0, 0.7]), null, 0.35, 0.10, 0, 0.2, 0.09)], [0.085, S(P([-0.060, -0.080, 0.570], [0.05, 0.12, 0.99], [-0.99, 0, 0.05]), null, -0.10, 0.12, 0, -0.05, 0.10, 0.12)], [0.140, S(P([-0.340, -0.120, 0.330], [-0.86, 0.10, 0.50], [-0.5, -0.1, -0.86]), null, -0.55, 0.10, 0, -0.35, 0.10, 0.08)], [0.32, null]]] };
    return { yumruk, kes, iki, mizrak, yay, nisan, sapan, at, asa, hancer };
  })();
  const ZAR = [[0.12, S(P([-0.300, -0.330, -0.060], [0.2, 0.3, 0.95], [0.1, -0.95, -0.2]), null, -0.35, 0.05, 0, -0.1, 0.02)], [0.26, S(P([-0.110, -0.170, 0.520], [0.75, 0.55, 0.2], [0.05, 0.1, 1]), null, 0.18, 0.22, 0, 0.08, 0.03)], [0.36, S(P([-0.080, -0.120, 0.560], [0.85, 0.35, 0.2], [0.05, 0.0, 1]), null, 0.20, 0.24, 0, 0.08, 0.03)], [0.62, null]];
  // alkış: eller göğüs önünde açılıp kapanır (sağ, sol)
  const ALKIS = [[P([-0.145, -0.150, 0.335], [0.10, 0.42, -0.9], [0.22, 0.86, 0.45]), P([0.145, -0.165, 0.330], [-0.10, 0.42, -0.9], [-0.22, 0.86, 0.45])], [P([0.020, -0.105, 0.375], [0.05, 0.42, -0.9], [0.05, 0.88, 0.46]), P([-0.020, -0.120, 0.370], [-0.05, 0.42, -0.9], [-0.05, 0.88, 0.46])]];
  const KUTLA = [S(P([-0.300, 0.420, 0.080], [0.3, 0.2, -1], [0.05, 1, 0.1]), P([0.300, 0.400, 0.080], [-0.3, 0.2, -1], [-0.05, 1, 0.1]), 0, -0.12, 0, 0, 0.0), S(P([-0.260, 0.230, 0.200], [0.4, 0.5, -0.8], [0.05, 0.85, 0.5]), P([0.260, 0.210, 0.200], [-0.4, 0.5, -0.8], [-0.05, 0.85, 0.5]), 0, 0.02, 0, 0, 0.06)];

  // ================= Yürüyüş ve koşu =================
  // Gerçek insan ölçümlerinden: [an, uyluğun açısı (öne +), dizin bükümü, ayak ucu (yukarı +)], derece.
  // bas: ayak yere değdiği andan parmakların kalktığı ana; sal: bacağın havada öne savrulması.
  const YURU = { bas: [[0, 22, 4, 20], [0.08, 22, 9, 8], [0.16, 20, 15, 0], [0.24, 16, 18, 0], [0.32, 12, 17, 0], [0.48, 3, 11, 0], [0.65, -6, 6, -3], [0.80, -14, 9, -18], [0.90, -16, 21, -38], [1, -12, 41, -58]],
    sal: [[0, -12, 41, -58], [0.08, -6, 50, -62], [0.21, 3, 60, -50], [0.34, 12, 61, -32], [0.47, 19, 50, -15], [0.60, 23, 33, 0], [0.74, 25, 14, 11], [0.87, 24, 4, 18], [1, 22, 4, 20]] };
  const KOSU = { bas: [[0, 27, 15, 8], [0.14, 24, 28, 0], [0.29, 18, 37, 0], [0.43, 11, 42, 0], [0.57, 2, 38, -2], [0.71, -9, 28, -14], [0.86, -19, 17, -36], [1, -26, 11, -62]],
    sal: [[0, -26, 11, -62], [0.077, -28, 24, -80], [0.154, -22, 47, -95], [0.23, -10, 72, -105], [0.31, 4, 91, -105], [0.385, 17, 101, -92], [0.46, 28, 100, -72], [0.54, 36, 88, -48], [0.615, 41, 69, -28], [0.69, 43, 47, -10], [0.77, 42, 28, 4], [0.85, 38, 16, 10], [0.92, 33, 11, 11], [1, 27, 15, 8]] };
  const EN = 49;
  // eşit aralıklı, yumuşak tablo (radyan)
  function tabloYap(L) { const o = new Float32Array(EN * 3); for (let i = 0; i < EN; i++) { const v = anDeger(L.map(e => [e[0], e]), i / (EN - 1) * 0.99999, e => e[1].slice(1)); for (let c = 0; c < 3; c++) o[i * 3 + c] = v[c] * PI / 180; } return o; }
  let EGRI = null;
  function egri(yer, kos, x, o) { const a = EGRI[yer], b = EGRI[yer + 'K'], f = kis(x, 0, 1) * (EN - 1), i = Math.min(EN - 2, f | 0), u = f - i, j = i * 3; for (let c = 0; c < 3; c++) { const A = a[j + c] + (a[j + 3 + c] - a[j + c]) * u, B = b[j + c] + (b[j + 3 + c] - b[j + c]) * u; o[c] = A + (B - A) * kos; } return o; }
  // Koşarken kollar: el önde göğüs hizasına çıkar, arkada kalçanın yanına iner (dirsek ~90°)
  const kolOn = g => P([g * 0.110, -0.085, 0.360], [-g * 0.15, 0.80, -0.50], [-g * 0.25, 0.50, 0.80]), kolArka = g => P([g * 0.250, -0.375, -0.090], [-g * 0.10, 0.89, 0.45], [0, -0.45, 0.89]), kolOrta = g => P([g * 0.205, -0.300, 0.145], [-g * 0.10, 1, 0], [-g * 0.10, 0.05, 1]);
  const POMPA = [1, -1].map(g => { const a = kolOn(g), b = kolArka(g), o = kolOrta(g); return c => o.map((v, i) => v + c * (a[i] - b[i]) / 2 + c * c * ((a[i] + b[i]) / 2 - v)); });      // [sol, sağ]
  const TASI_R = P([-0.235, -0.340, 0.180], [-0.10, 0.80, 0.58], [0.10, -0.52, 0.84]), TASI_IKI = P([-0.120, -0.370, 0.285], [0.42, 0.80, 0.42], [0.25, -0.45, 0.86]), TASI_DURT = P([-0.245, -0.330, 0.060], [0.12, 0.30, 0.94], [0.0, -0.94, 0.30]), TASI_KALKAN = P([0.205, -0.280, 0.300], [-0.10, 0.97, 0.20], [0.36, -0.18, 0.92]);

  // ================= Kurulum =================
  function kur(h, isk) {
    ISK = isk; K = isk.KNO; const J = Object.fromEntries(Object.entries(isk.J).map(([k, v]) => [k, new V3(...v)])), f = (a, b) => a.clone().sub(b), ay = v => new V3(-v.x, v.y, v.z);
    if (!OF) { OF = { bel: f(J.bel, J.kalca), gogus: f(J.gogus, J.bel), boyun: f(J.boyun, J.gogus), bas: f(J.bas, J.boyun), kopru: [f(J.kopru, J.gogus)], omuz: [f(J.omuz, J.kopru)], uyluk: [f(J.uyluk, J.kalca)], top: f(J.parmak, J.bilek), ayakY: J.bilek.y, kalcaY: J.kalca.y }; ['kopru', 'omuz', 'uyluk'].forEach(k => OF[k].push(ay(OF[k][0]))); OF.topR = ay(OF.top); EGRI = { bas: tabloYap(YURU.bas), sal: tabloYap(YURU.sal), basK: tabloYap(KOSU.bas), salK: tabloYap(KOSU.sal) }; }
    const s = {
      h, km: h.userData.kemik, ilk: true, v: new V3(), iv: new V3(), op: new V3(), oyon: 0, dyon: 0, faz: 0, geri: false, pelYaw: 0, har: 0, hop: 0,
      al: 0, on: 0, kolK: 0, ka: [0, 0], yol: 0, yan: 1, itx: 0, itz: 0, ayr: { x: 0, z: 0 }, ayrD: 0, ayak: [0, 1].map(() => ({ x: 0, z: 0, bx: 0, bz: 0, rx: 0, rz: 0, uz: 0, yaw: 0, hal: 'bas', x0: 0, z0: 0, yaw0: 0, t0: 0, tz: 0, s: null, e: [0, 0, 0, 0, 0], par: 0 })),
      R: RAHAT.R.slice(), L: RAHAT.L.slice(), g: { gy: 0, gp: 0, gr: 0, ky: 0, cm: 0, ot: 0 }, yay: { p: 0, r: 0, y: 0, vp: 0, vr: 0, vy: 0, bp: 0, vbp: 0, d: 0, vd: 0 }, egimP: 0, egimR: 0,
      vurus: null, sira: 0, blk: 0, savas: 1, kutla: 0, zaman: Math.random() * 20, solDon: 0, sagDon: 0, bakYaw: 0, bakT: 0, bakH: 0, kirp: 0, kirpT: 2, aile: AILE.yumruk, kalkan: false, ayk: { yuk: 0, topuk: 0 }, tarz: {}, rag: null, canli: [], kalcaY: 0.93, puls: 0, goster: 1,
    };
    return s;
  }
  function kusandi(h, k) {
    const s = h.userData.hareket; if (!s) return; s.silahB = k.silah || null; s.aile = AILE[k.silah?.aile] || AILE.yumruk; s.kalkan = !!k.kalkan && !k.silah?.sol; s.kolKalkan = !!k.kalkan && !!k.silah?.sol; s.ayk = { yuk: k.ayak?.yuk || 0, topuk: k.ayak?.topuk || 0 }; s.tarz = { ...(k.ayak?.tarz || {}), ...(k.bacak?.tarz || {}), ...(k.govde?.tarz || {}) }; s.vurus = null; s.agirlik = k.silah?.agirlik ?? 1; s.kolAc = k.govde?.kolAc || 0; s.gizle = !!k.silah?.mermiGizle;
    s.canli = ['kafa', 'govde', 'bacak', 'ayak', 'silah', 'kalkan'].map(y => k[y]?.canli).filter(Boolean);
  }

  // ================= Kol çözümü (omuz-dirsek-bilek) =================
  // bilek hedefine uzan; bilek ve önkol insan sınırlarında kalsın
  function kolCoz(s, sag, hd, gogusP, gogusQ, kutup) {
    const i = sag ? 1 : 0, km = s.km, kK = km[sag ? K.kopruR : K.kopruL], kU = km[sag ? K.kolR : K.kolL], kO = km[sag ? K.onR : K.onL], kT = km[sag ? K.onTR : K.onTL], kE = km[sag ? K.elR : K.elL], isr = sag ? -1 : 1;
    const D = tv[0].set(hd[3], hd[4], hd[5]).normalize(), F = tv[1].set(hd[6], hd[7], hd[8]); F.addScaledVector(D, -F.dot(D)).normalize();
    const Qh = tq[0]; _z.copy(D); _y.copy(F).negate(); _x.crossVectors(_y, _z); tm.makeBasis(_x, _y, _z); Qh.setFromRotationMatrix(tm);
    const W = tv[2].copy(ISK.tutus[i]).applyQuaternion(Qh).negate(); W.x += hd[0]; W.y += hd[1]; W.z += hd[2]; W.add(s.omOrta);       // bilek
    // köprücük: kol kalkınca omuz da kalkar
    const kp = kK.position.copy(OF.kopru[i]).applyQuaternion(gogusQ).add(gogusP), om0 = tv[3].copy(OF.omuz[i]).applyQuaternion(gogusQ).add(kp), kal = yum(-0.05, 0.42, W.y - om0.y), ile = yum(0.22, 0.52, Math.hypot(W.x - om0.x, W.z - om0.z) * Math.sign(W.z - om0.z));
    ypr(tq[1], -isr * ile * 0.30, 0, isr * kal * 0.42); kK.quaternion.copy(gogusQ).multiply(tq[1]);
    const O = tv[4].copy(OF.omuz[i]).applyQuaternion(kK.quaternion).add(kp), L1 = ISK.L.kol, L2 = ISK.L.on, d = tv[5].copy(W).sub(O); let L = d.length(); const en = (L1 + L2) * 0.988, mn = 0.12; const dh = tv[6].copy(d).multiplyScalar(1 / (L || 1)); L = kis(L, mn, en); W.copy(O).addScaledVector(dh, L);
    const a = kis((L1 * L1 + L * L - L2 * L2) / (2 * L), -L1, L1), b = Math.sqrt(Math.max(1e-6, L1 * L1 - a * a)), p0 = tv[7].copy(kutup).addScaledVector(dh, -kutup.dot(dh)); if (p0.lengthSq() < 1e-4) p0.set(isr, -0.2, 0).addScaledVector(dh, -(dh.x * isr - 0.2 * dh.y)); p0.normalize();
    const E = tv[8], p = tv[9], ax = tv[10], Qf = tq[2], rel = tq[3], coz = don => { p.copy(p0).applyAxisAngle(dh, don); E.copy(O).addScaledVector(dh, a).addScaledVector(p, b); ax.crossVectors(dh, p); eksenX(Qf, tv[11].copy(E).sub(W), ax); rel.copy(Qf).invert().multiply(Qh); if (rel.w < 0) rel.set(-rel.x, -rel.y, -rel.z, -rel.w); return sar(2 * Math.atan2(rel.y, rel.w)); };
    // önkol fazla burulacaksa dirseği döndür
    const an = sag ? 'sagDon' : 'solDon'; let tw = coz(s[an]); const dene = 0.30; { const t1 = Math.abs(coz(s[an] + dene)), t2 = Math.abs(coz(s[an] - dene)), t0 = Math.abs(tw); let hed = s[an]; if (t0 > 0.95) hed += t1 < t2 ? dene : -dene; else hed *= 0.94; s[an] += (kis(hed, -1.15, 1.15) - s[an]) * Math.min(1, s.dt * 9); tw = coz(s[an]); }
    tw = kis(tw, -1.62, 1.62);
    kU.position.copy(O); eksenX(kU.quaternion, tv[11].copy(O).sub(E), ax); kO.position.copy(E); kO.quaternion.copy(Qf); kT.position.copy(E); tq[4].setFromAxisAngle(Y, tw); kT.quaternion.copy(Qf).multiply(tq[4]);
    // bilek açısı en çok ~65°
    kE.position.copy(W); const fk = tq[5].copy(kT.quaternion).invert().multiply(Qh); if (fk.w < 0) fk.set(-fk.x, -fk.y, -fk.z, -fk.w); const ac = 2 * Math.acos(kis(fk.w, -1, 1)); const bs = s.takla ? 1.5 : 1.12; if (ac > bs) fk.slerp(tq[6].identity(), 1 - bs / ac); kE.quaternion.copy(kT.quaternion).multiply(fk);
  }

  // ================= Bacak çözümü =================
  function bacakCoz(s, sag, kalP, kalQ, ayakP, ayakQ, parmak, dizYon) {
    const km = s.km, i = sag ? 1 : 0, kU = km[sag ? K.uylukR : K.uylukL], kB = km[sag ? K.baldirR : K.baldirL], kA = km[sag ? K.ayakR : K.ayakL], kP = km[sag ? K.parmakR : K.parmakL], L1 = ISK.L.uyluk, L2 = ISK.L.baldir;
    const H = kU.position.copy(OF.uyluk[i]).applyQuaternion(kalQ).add(kalP), d = tv[0].copy(ayakP).sub(H); let L = d.length(); const dh = tv[1].copy(d).multiplyScalar(1 / (L || 1)); L = kis(L, 0.30, (L1 + L2) * 0.994); const A = tv[2].copy(H).addScaledVector(dh, L);
    const a = kis((L1 * L1 + L * L - L2 * L2) / (2 * L), -L1, L1), b = Math.sqrt(Math.max(1e-6, L1 * L1 - a * a)), p = tv[3].copy(dizYon).addScaledVector(dh, -dizYon.dot(dh)).normalize(), D = tv[4].copy(H).addScaledVector(dh, a).addScaledVector(p, b), ax = tv[5].crossVectors(p, dh);       // diz öne bükülür
    eksenX(kU.quaternion, tv[6].copy(H).sub(D), ax); kB.position.copy(D); eksenX(kB.quaternion, tv[6].copy(D).sub(A), ax); kA.position.copy(A); kA.quaternion.copy(ayakQ); kP.position.copy(sag ? OF.topR : OF.top).applyQuaternion(ayakQ).add(A); kP.quaternion.copy(ayakQ).multiply(tq[5].setFromAxisAngle(X, -parmak));
  }

  // iki doğru parçası (ab, cd) arasındaki en kısa uzaklık; o = cd'den ab'ye giden en kısa çizgi
  function parcaAra(a, b, c, d, o) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = d.x - c.x, vy = d.y - c.y, vz = d.z - c.z, wx = a.x - c.x, wy = a.y - c.y, wz = a.z - c.z, A = ux * ux + uy * uy + uz * uz, B = ux * vx + uy * vy + uz * vz, C = vx * vx + vy * vy + vz * vz, D = ux * wx + uy * wy + uz * wz, E = vx * wx + vy * wy + vz * wz, den = A * C - B * B;
    let p = den > 1e-9 ? kis((B * E - C * D) / den, 0, 1) : 0, q = (B * p + E) / C; if (q < 0) { q = 0; p = kis(-D / A, 0, 1); } else if (q > 1) { q = 1; p = kis((B - D) / A, 0, 1); }
    return o.set(wx + ux * p - vx * q, wy + uy * p - vy * q, wz + uz * p - vz * q).length();
  }

  // ================= Zaman çizgisi (Catmull-Rom) =================
  const KAN = ['gy', 'gp', 'gr', 'ky', 'cm', 'ot'];
  function cizgiYap(v, dur, s, hizK) { return v.map(([t, d]) => [t < 0.16 ? t : 0.16 + (t - 0.16) * hizK, d]); }
  function anDeger(L, t, al) { let i = 0; while (i < L.length - 1 && L[i + 1][0] <= t) i++; const n = L.length - 1; if (i >= n) return al(L[n]); const t1 = L[i][0], t2 = L[i + 1][0], u = (t - t1) / (t2 - t1), a = al(L[i]), b = al(L[i + 1]), p = i > 0 ? al(L[i - 1]) : a, q = i + 2 <= n ? al(L[i + 2]) : b, t0 = i > 0 ? L[i - 1][0] : t1 - (t2 - t1), t3 = i + 2 <= n ? L[i + 2][0] : t2 + (t2 - t1), u2 = u * u, u3 = u2 * u, h = t2 - t1; return a.map((v, k) => { const m1 = (b[k] - p[k]) / (t2 - t0) * h * 0.85, m2 = (q[k] - v) / (t3 - t1) * h * 0.85; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * m2; }); }

  // ================= Ana adım =================
  function adim(h, a) {
    const s = h.userData.hareket, dt = Math.min(0.05, a.dt || 0.016); s.dt = dt; s.zaman += dt; const u = h.userData;
    u.halka.visible = !a.olu && s.goster > 0;
    if (a.olu) { if (!s.rag) s.rag = ragKur(s, h, s.devirBek || { x: -Math.sin(h.rotation.y) * 2.2, z: -Math.cos(h.rotation.y) * 2.2, y: 0.5 }); s.devirBek = null; ragAdim(s, h, dt); s.canli.forEach(f => f(h, dt, s)); return; }
    if (s.rag) { s.rag = null; s.takla = null; s.ilk = true; }
    const px = h.position.x, pz = h.position.z, th = h.rotation.y, ct = Math.cos(th), st = Math.sin(th);
    if (s.ilk || Math.hypot(px - s.op.x, pz - s.op.z) > 2.5) { s.ilk = false; s.takla = null; s.op.copy(h.position); s.oyon = th; s.v.set(0, 0, 0); s.iv.set(0, 0, 0); s.dyon = 0; s.ayak.forEach((f, k) => { const g = k ? -1 : 1; f.x = px + ct * 0.11 * g; f.z = pz - st * 0.11 * g; f.yaw = th + g * 0.12; f.hal = 'bas'; f.s = null; f.e.fill(0); }); }
    // gerçek hız ve ivme
    const ivx = (px - s.op.x) / dt, ivz = (pz - s.op.z) / dt, kv = 1 - Math.exp(-dt * 16), ovx = s.v.x, ovz = s.v.z; s.v.x += (ivx - s.v.x) * kv; s.v.z += (ivz - s.v.z) * kv; const ka = 1 - Math.exp(-dt * 9); s.iv.x += ((s.v.x - ovx) / dt - s.iv.x) * ka; s.iv.z += ((s.v.z - ovz) / dt - s.iv.z) * ka; s.op.copy(h.position); s.dyon += (sar(th - s.oyon) / dt - s.dyon) * ka; s.oyon = th;
    const hz = Math.hypot(s.v.x, s.v.z), savasH = a.rahat ? 0 : 1; s.savas += (savasH - s.savas) * Math.min(1, dt * 5); s.blk += ((a.blk ? 1 : 0) - s.blk) * Math.min(1, dt * 16); s.kutla += ((a.kutla ? 1 : 0) - s.kutla) * Math.min(1, dt * 7);
    const A = s.aile, har = s.har += (yum(0.25, 1.0, hz) - s.har) * Math.min(1, dt * 14), kos = yum(1.7, 3.3, hz), tr = s.tarz, sek = tr.kuyruk ? 1 : 0;
    // on: göğüs karşıya dönük kalsın mı? (vuruş, kalkan, nişan)
    { const h1 = s.vurus || s.blk > 0.3 ? 1 : A.nisan ? 0.5 : 0; s.on += (h1 - s.on) * Math.min(1, dt * (h1 > s.on ? 14 : 3.5)); }
    // koşu yönü: öne ve yana koşarken kalça o yöne döner; geriye giderken geri geri koşar
    let cevir = false; if (hz > 0.35) { s.al = sar(Math.atan2(s.v.x, s.v.z) - th); if (!s.geri && Math.abs(s.al) > 2.10) s.geri = cevir = true; else if (s.geri && Math.abs(s.al) < 1.80) { s.geri = false; cevir = true; } }
    const al = s.al, sy = kar(1.15, 0.80, s.on), yn = s.geri ? kis(sar(al + PI), -0.8, 0.8) : kis(al, -sy, sy); s.pelYaw += (yn * har * (sek ? 0.6 : 1) - s.pelYaw) * (1 - Math.exp(-dt * (hz > 0.32 ? 13 : 7))); const pw = th + s.pelYaw + s.g.ky * (1 - har);
    // ----- adımlar -----
    // adım açıklığı hızla büyür; tempo, basan ayak yerde kaymayacak şekilde bulunur
    const gn = kar(kis(0.35 + 0.5 * hz, 0.35, 1.25), kis(1.15 + (hz - 4.2) * 0.07, 0.9, 1.34), kos) * (s.geri ? 0.82 : 1) * (tr.boy || 1), dk = (sek ? 0.42 : s.geri ? 0.78 : 1) * (tr.kaldir ? Math.min(1.15, 0.45 + 0.55 * tr.kaldir) : 1), pk = tr.kay ? 0.20 : (s.geri ? 0.55 : sek ? 0.6 : 1) * (tr.kaldir > 1.3 ? 0.62 : 1);       // kayak düz durur; paletin ucu yere saplanmaz
    const D = kis(kar(0.62, kis(0.335 - (hz - 4.2) * 0.022, 0.23, 0.37), kos) * (tr.basma || 1) * (s.geri ? 1.12 : 1), 0.2, 0.8), L1 = ISK.L.uyluk, L2 = ISK.L.baldir, ay = OF.ayakY, on2 = OF.top.z, TK = 0.065;
    const poz = (ne, x) => { egri(ne, kos, s.geri ? 1 - x : x, ACI); const u1 = ACI[0] * gn, d1 = ACI[1] * dk; return { x: L1 * Math.sin(u1) + L2 * Math.sin(u1 - d1), y: L1 * Math.cos(u1) + L2 * Math.cos(u1 - d1), e: -ACI[2] * pk }; };
    // ayak ucuna kalkınca / topuğa basınca bileğin yeri: [ileri kayma, yerden yükseklik]
    const kay = e => (e > 0 ? on2 * (1 - Math.cos(e)) + ay * Math.sin(e) : TK * (Math.cos(e) - 1) + ay * Math.sin(e)), bilY = e => (e > 0 ? on2 * Math.sin(e) + ay * Math.cos(e) : ay * Math.cos(e) - TK * Math.sin(e));
    const kyk = tr.kay ? 0.55 : 0, b0 = poz('bas', 0), b1 = poz('bas', 1), XB = b0.x - kay(b0.e), XS = b1.x - kay(b1.e), fr = kis(hz * (1 - kyk) * D / Math.max(0.12, Math.abs(XB - XS)), 0.3, 2.5);       // paten ve kayakta basan ayak da kayar
    const gy = s.geri ? -1 : 1, ux = hz > 0.05 ? s.v.x / hz : st, uz = hz > 0.05 ? s.v.z / hz : ct, hx = px + (s.ka[0] * ct + s.ka[1] * st) * har, hz2 = pz + (-s.ka[0] * st + s.ka[1] * ct) * har;
    const yuk = s.ayk.yuk, tp = s.ayk.topuk, lat = kar(0.090, 0.070, kos) * (tr.genis || 1) * (sek ? 0.2 : 1), kalY = s.kalcaY - 0.025, sonum = Math.exp(-dt * 12), bek = 0.19;
    // adım ekseni hız yönünü izler. Kalkışta ve ani dönüşte bacaklar, o anki duruşa en çok benzeyen adımdan devam eder
    const yuruyor = hz > 0.32, degisti = yuruyor !== !!s.yuruyor, mH = Math.atan2(ux * gy, uz * gy), fark = sar(mH - s.yol), esle = yuruyor && (degisti || cevir || Math.abs(fark) > 1.3); s.yuruyor = yuruyor;
    s.yol = esle || !yuruyor ? mH : s.yol + fark * (1 - Math.exp(-dt * 18)); const mF = s.yol, Fx = Math.sin(mF), Fz = Math.cos(mF), faz2 = (fz, k) => frac(fz + (sek ? 0 : k * 0.5)), boyu = f => (f.x - hx) * Fx + (f.z - hz2) * Fz;
    if (esle) {
      const yr = s.ayak.map(f => { const q = f.s || [f.x, ay, f.z]; return [(q[0] - hx) * Fx + (q[2] - hz2) * Fz, q[1]]; }); let en = 1e9;
      for (let i = 0; i < 40; i++) { let m = 0; for (let k = 0; k < 2; k++) { const p = faz2(i / 40, k), v = p < D ? poz('bas', p / D) : poz('sal', (p - D) / (1 - D)); m += (v.x - yr[k][0]) ** 2 + 1.6 * ((p < D ? bilY(v.e) : kalY - v.y) - yr[k][1]) ** 2; } if (m < en) { en = m; s.faz = i / 40; } }
    } else if (yuruyor) {
      // basan ayak gövdenin ne kadar gerisinde kaldıysa adım o kadar ilerlemiştir
      let duz = 0, n = 0; const df = fr * dt; for (let k = 0; k < 2; k++) { const f = s.ayak[k], p = faz2(s.faz, k); if (f.hal === 'bas' && p < D) { duz += D * (XB - boyu(f)) / (XB - XS) - p - df; n++; } } s.faz = frac(s.faz + df + (n ? kis(duz / n * 0.5, -0.5 * df, 1.4 * df) : 0));
    }
    const SA = s.ayak.map((f, k) => {
      const g = k ? -1 : 1, p = faz2(s.faz, k), q = f.s, e = f.e; let egim = 0, par = 0, X1, Y1, Z1, yaw, gecis = degisti || esle;
      if (gecis && q) { f.x = f.bx; f.z = f.bz; f.yaw = q[4]; }
      if (yuruyor) {
        f.tz = 0;
        if (p < D) {
          if (f.hal !== 'bas') { // ayak yere bastı: olduğu yere çakılır, gövde üstünden geçer
            f.hal = 'bas'; if (q) { f.x = f.bx; f.z = f.bz; f.yaw = q[4]; } e[0] = e[2] = e[4] = 0; s.takla || haber.adim?.(h, f.x, f.z, 0.35 + hz * 0.18, f.yaw, k); }
          if (kyk) { f.x += s.v.x * kyk * dt; f.z += s.v.z * kyk * dt; }
          { const il = boyu(f), lo = Math.min(XB, XS) - 0.24, hi = Math.max(XB, XS) + 0.24, di = il < lo ? il - lo : il > hi ? il - hi : 0; if (di) { const m = Math.min(1, dt * 12) * di; f.x -= Fx * m; f.z -= Fz * m; } }       // çok uzakta kalan ayak sürüklenir
          const v = poz('bas', p / D); egim = v.e; par = Math.max(0, egim) * (tr.kaldir > 1.3 ? 1.05 : 0.92); yaw = f.yaw; f.yaw0 = f.yaw;
        } else {
          if (f.hal === 'bas' || gecis) { f.hal = 'sal'; f.yaw0 = f.yaw; f.t0 = (p - D) / (1 - D); gecis = true; }
          const t = (p - D) / (1 - D), v = poz('sal', t), yl = (lat + 0.018 * Math.sin(PI * t)) * g, yT = pw + kis(sar(mF - pw), -0.7, 0.7) * 0.6 + g * (sek ? 0 : kar(0.12, 0.05, kos)); egim = v.e; X1 = hx + Fx * v.x + Fz * yl; Z1 = hz2 + Fz * v.x - Fx * yl; Y1 = kalY - v.y + (tr.kaldir > 1 ? (tr.kaldir - 1) * 0.10 * Math.sin(PI * t) : 0);
          yaw = f.yaw = f.yaw0 + sar(yT - f.yaw0) * yum(f.t0, Math.min(1, f.t0 + 0.70), t); par = f.par * Math.max(0, 1 - t * 4);
        }
      } else {
        // duruyor: ayaklar duruş yerine küçük adımlarla döner
        const sv = s.savas * (1 - s.kutla), dx = sek ? 0.012 * g : kar(0.105, k ? 0.145 : 0.120, sv) * g, dz = sek ? 0 : (k ? -bek : bek * 0.9) * sv * (s.g.ky < -0.05 ? 1 : 0.5), ty = th + (k ? kar(-0.14, -0.62, sv) : kar(0.14, 0.10, sv)) * (sek ? 0 : 1), dhx = px + ct * dx + st * dz, dhz = pz - st * dx + ct * dz; f.kal = 0;
        if (f.hal === 'sal') { if (!f.tz) { f.x0 = f.x; f.z0 = f.z; f.yaw0 = f.yaw; f.lk = 0.05 + Math.min(0.09, Math.hypot(dhx - f.x, dhz - f.z) * 0.2); } f.tz = Math.min(1, f.tz + dt / 0.21); const t = f.tz, u1 = t * t * (3 - 2 * t); f.x = kar(f.x0, dhx, u1); f.z = kar(f.z0, dhz, u1); f.yaw = f.yaw0 + sar(ty - f.yaw0) * u1; f.kal = f.lk * Math.sin(PI * t); egim = 0.30 * Math.sin(PI * Math.min(1, t * 1.4)) * (1 - t); if (t >= 1) { f.hal = 'bas'; f.tz = 0; s.takla || haber.adim?.(h, f.x, f.z, 0.22, f.yaw, k); } }
        else { const h2 = f.uz = Math.hypot(dhx - f.x, dhz - f.z) + Math.abs(sar(ty - f.yaw)) * 0.16, di = s.ayak[1 - k]; if (h2 > 0.085 && (sek || di.hal === 'bas' && (h2 >= di.uz || di.uz < 0.085))) { f.hal = 'sal'; f.tz = 0; } egim = 0; }
        yaw = f.yaw;
      }
      // bileğin yeri: basan ayak burnunun ya da topuğunun üstünde döner; havadaki ayağı bacağın açıları taşır
      const tE = egim + tp * (egim > 0 ? Math.max(0, 1 - egim * 0.4) : 1), yer = bilY(tE);
      if (X1 === undefined) { const k2 = kay(tE); X1 = f.x + Math.sin(yaw) * k2; Z1 = f.z + Math.cos(yaw) * k2; Y1 = yer + (f.kal || 0); f.kal = 0; } else Y1 = Math.max(Y1, yer + 0.010);
      // durum değişince (kalkış, dönüş, duruş) ayak sıçramaz: aradaki fark hızla erir
      if (!q) { e.fill(0); f.s = [0, 0, 0, 0, 0]; } else if (gecis) { e[0] = q[0] - X1; e[1] = q[1] - Y1; e[2] = q[2] - Z1; e[3] = q[3] - tE; e[4] = sar(q[4] - yaw); }
      for (let i = 0; i < 5; i++) e[i] *= sonum; if (q) { const a1 = X1 + e[0] - px - f.rx, b1 = Z1 + e[2] - pz - f.rz, m = Math.hypot(a1, b1), en = (8.5 + hz * 0.6) * dt; if (m > en) { const o = en / m - 1; e[0] += a1 * o; e[2] += b1 * o; } }      // ayak insanın savurabileceğinden hızlı gitmez
      f.par = par; const S0 = f.s; S0[0] = X1 + e[0]; S0[1] = Y1 + e[1]; S0[2] = Z1 + e[2]; S0[3] = tE + e[3]; S0[4] = yaw + e[4]; return { par: par + tp * (egim > -0.05 ? 1 : 0.6) };
    });
    // havadaki ayak, basan bacağın yanından geçer; içinden değil
    if (!sek) {
      const [f0, f1] = s.ayak, h0 = f0.hal !== 'bas' ? 1 : 0, h1 = f1.hal !== 'bas' ? 1 : 0, dx = f0.s[0] - f1.s[0], dz = f0.s[2] - f1.s[2]; let hx1 = 0, hz1 = 0;
      if (h0 + h1) {
        if (yuruyor) { const ara = Math.abs(dx * Fx + dz * Fz), yn2 = dx * Fz - dz * Fx, w = 1 - yum(0.16, 0.34, ara); if (w <= 0 || esle || degisti) s.yan = yn2 < 0 ? -1 : 1; const m = w * kis(0.135 - yn2 * s.yan, 0, 0.17) * s.yan; hx1 = Fz * m; hz1 = -Fx * m; }
        else { const m = Math.hypot(dx, dz), it = 0.18 - m; if (it > 0) { const n = m > 0.02 ? 1 / m : 0; hx1 = (n ? dx * n : ct) * it; hz1 = (n ? dz * n : -st) * it; } }
      }
      const ki = 1 - Math.exp(-dt * 32); s.itx += (hx1 - s.itx) * ki; s.itz += (hz1 - s.itz) * ki; if (h0 + h1 && Math.abs(s.itx) + Math.abs(s.itz) > 1e-4) s.ayak.forEach((f, k) => { const m = (k ? -h1 : h0) / (h0 + h1); f.s[0] += s.itx * m; f.s[2] += s.itz * m; });
    }
    const ayakYer = s.ayak.map((f, k) => { const S0 = f.s, k2 = kay(S0[3]), rx = f.rx = S0[0] - px, rz = f.rz = S0[2] - pz; f.bx = S0[0] - Math.sin(S0[4]) * k2; f.bz = S0[2] - Math.cos(S0[4]) * k2; return { p: new V3(rx * ct - rz * st, S0[1] + yuk + s.hop, rx * st + rz * ct), q: new Q4().copy(ypr(tq[7 + k], S0[4] - th, 0, 0)).multiply(tq[9].setFromAxisAngle(X, S0[3])), par: SA[k].par, bas: f.hal === 'bas', yaw: S0[4] - th }; });
    { const hv = a.hava || 0; if (hv > 0.01) ayakYer.forEach((f, k) => { const e = (s.zipAyak ? k : 1 - k) ? [0.26, 0.40] : [-0.30, 0.26]; f.p.z += (e[0] - f.p.z) * hv * 0.85; f.p.y += (e[1] - f.p.y) * hv * 0.85; f.p.x += ((k ? -0.12 : 0.12) - f.p.x) * hv * 0.6; f.bas = false; }); else if (Math.random() < 0.02) s.zipAyak = !s.zipAyak; }
    const fazO = s.geri ? frac(D - s.faz) : s.faz;       // geri giderken adım tersine oynar
    // ----- vuruş / duruş -----
    const dur = A.dur, rahat = 1 - s.savas, nefes = Math.sin(s.zaman * 1.9), hed = { R: null, L: null, g: {} };
    const solT = s.kalkan ? KALKAN : A.iki ? null : dur.L || SOL_BOS; const yarR = s.silahB || s.savas > 0.5 ? dur.R : RAHAT.R;
    const harmanla = (a1, b1, t) => a1.map((v, i) => v + (b1[i] - v) * t);
    let gR = harmanla(rahat > 0.02 ? (s.silahB ? harmanla(dur.R, RAHAT.R, 0.62) : RAHAT.R) : dur.R, dur.R, s.savas), gL = solT ? harmanla(s.kalkan ? harmanla(KALKAN, RAHAT.L, 0.6) : RAHAT.L, solT, s.savas) : null; const gG = {}; KAN.forEach(c => { gG[c] = kar(RAHAT[c], dur[c], s.savas); });
    if (s.kalkan && s.savas > 0.5) { gG.gy = Math.min(gG.gy, -0.40); }
    if (s.blk > 0.01) { if (s.kalkan) gL = harmanla(gL, KALKAN_BLOK, s.blk); else if (gL) gL = harmanla(gL, s.kolKalkan ? P([-0.080, -0.060, 0.330], [0, 0.97, 0.20], [-1, 0, 0.12]) : P([0.120, 0.010, 0.330], [-0.75, 0.60, 0.1], [0, 0.4, 0.9]), s.blk); gR = harmanla(gR, s.silahB && !A.nisan ? P([-0.150, -0.080, 0.330], [0.55, 0.80, 0.15], [0.1, -0.2, 1]) : gR, s.blk * 0.75); gG.gy = kar(gG.gy, s.kalkan ? -0.55 : -0.2, s.blk); gG.gp = kar(gG.gp, 0.20, s.blk); gG.cm = kar(gG.cm, 0.13, s.blk); }
    // koşarken kollar bacaklara ters sallanır; silah ve kalkan taşınır
    const cR = Math.cos(2 * PI * (fazO - 0.84)), sal2 = Math.cos(fazO * 4 * PI) * har; { const w1 = kos * (1 - s.on) * (sek ? 0.5 : 1); s.kolK += (w1 - s.kolK) * Math.min(1, dt * (w1 > s.kolK ? 7 : 18)); }
    const kw = s.kolK, ct2 = Math.cos(s.pelYaw * 0.5 * kw), st2 = Math.sin(s.pelYaw * 0.5 * kw), don = v => { const r = v.slice(); for (const o of [0, 3, 6]) { const a1 = v[o], c1 = v[o + 2]; r[o] = a1 * ct2 + c1 * st2; r[o + 2] = -a1 * st2 + c1 * ct2; } return r; }, tasi = (v, c, g) => { const r = v.slice(); r[1] += c * 0.045 * g; r[2] += c * 0.120 * g; r[5] += (0 - c) * 0.16 * g; return r; };
    if (har > 0.01) {
      const am = (A.nisan ? 0.02 : 0.045) * har * (1 - kw); gR = gR.slice(); gR[2] += cR * am; gR[1] += sal2 * 0.012; if (gL) { gL = gL.slice(); gL[2] -= cR * am * (s.kalkan ? 0.5 : 1); gL[1] += sal2 * 0.012; }
      if (rahat > 0.5) { const f = (g, c) => P([g * 0.27, -0.60 + Math.abs(c) * 0.03, 0.03 + c * 0.24], [-g * 0.2, 0.25, 1], [0, -1, 0.25 + c * 0.5]), u1 = har * (1 - kos); gR = harmanla(gR, f(-1, cR), u1); if (gL) gL = harmanla(gL, f(1, -cR), u1); }
      if (kw > 0.01) {
        const gc = Math.min(1, 0.72 + hz * 0.05); gR = harmanla(gR, don(!s.silahB ? POMPA[1](cR * gc) : A === AILE.mizrak ? tasi(TASI_DURT, cR, 0.5) : A.iki ? tasi(TASI_IKI, cR, 0.35) : tasi(TASI_R, cR, 1)), kw * (A.nisan && s.silahB ? 0.5 : 0.94));
        if (gL) gL = harmanla(gL, don(s.kalkan ? tasi(TASI_KALKAN, -cR, 0.4) : POMPA[0](-cR * gc)), kw * (A.nisan && s.silahB ? 0.5 : 0.94)); }
    }
    gR = gR.slice(); gR[1] += nefes * 0.0045; if (gL) { gL = gL.slice(); gL[1] += nefes * 0.0045; }
    if (s.kolAc) { const c = s.kolAc; gR[0] -= 0.115 * c; gR[1] += 0.05 * c * (1 - s.savas); gR[2] += 0.05 * c * s.savas; if (gL) { gL[0] += 0.115 * c; gL[1] += 0.05 * c * (1 - s.savas); gL[2] += 0.05 * c * s.savas; } }        // fıçı, kutu, simit: kollar açık durur
    // kutlama
    if (s.kutla > 0.01) { s.puls += dt * 7.4; const t = 0.5 + 0.5 * Math.sin(s.puls), k = s.kutla; gR = harmanla(gR, harmanla(KUTLA[1].R, KUTLA[0].R, t), k); if (gL) gL = harmanla(gL, harmanla(KUTLA[1].L, KUTLA[0].L, t), k); KAN.forEach(c => { gG[c] = kar(gG[c], kar(KUTLA[1][c], KUTLA[0][c], t), k); }); s.hop = a.zipla === false ? 0 : Math.max(0, Math.sin(s.puls - 0.9)) * 0.085 * k; } else s.hop = 0;
    if (a.alkis || s.alkis > 0.01) { s.alkis = (s.alkis || 0) + ((a.alkis ? 1 : 0) - (s.alkis || 0)) * Math.min(1, dt * 5); s.alkP = (s.alkP ?? Math.random() * 6) + dt * (15 + 3 * Math.sin(s.zaman * 0.7)); const t = 0.5 + 0.62 * Math.sin(s.alkP), k = s.alkis; gR = harmanla(gR, harmanla(ALKIS[0][0], ALKIS[1][0], t), k); if (gL) gL = harmanla(gL, harmanla(ALKIS[0][1], ALKIS[1][1], t), k); }
    // vuruş çizgisi
    if (s.vurus) {
      const w = s.vurus; w.t += dt; const son = w.L[w.L.length - 1][0]; const c0 = w.bas; const alR = e => (e[1] === 0 ? c0.R : e[1] ? e[1].R : gR), alL = e => (e[1] === 0 ? c0.L : e[1] ? e[1].L || gL : gL), alG = e => { const q = e[1] === 0 ? c0.g : e[1] ? e[1] : gG; return KAN.map(c => q[c] ?? 0); };
      s.R = anDeger(w.L, w.t, alR); if (gL && !(s.kalkan && w.kalkanSabit)) { const l = anDeger(w.L, w.t, alL); s.L = s.kalkan ? harmanla(l, gL, 0.65) : l; } else if (gL) s.L = harmanla(s.L, gL, Math.min(1, dt * 12)); const g = anDeger(w.L, w.t, alG); KAN.forEach((c, i) => { s.g[c] = g[i]; }); if (w.t >= son) s.vurus = null;
    } else { const k = 1 - Math.exp(-dt * (s.blk > 0.2 ? 20 : 11)); s.R = harmanla(s.R, gR, k); if (gL) s.L = harmanla(s.L, gL, k); KAN.forEach(c => { s.g[c] += (gG[c] - s.g[c]) * k; }); }
    // ----- yaylar: darbe tepkisi, hızlanınca eğilme -----
    const y = s.yay; for (const [d, v, sr, so] of [['p', 'vp', 150, 15], ['r', 'vr', 150, 15], ['y', 'vy', 130, 14], ['bp', 'vbp', 210, 13], ['d', 'vd', 120, 13]]) { y[v] += (-y[d] * sr - y[v] * so) * dt; y[d] += y[v] * dt; }
    const fa = s.iv.x * st + s.iv.z * ct, la = s.iv.x * ct - s.iv.z * st, fv = s.v.x * st + s.v.z * ct, lv = s.v.x * ct - s.v.z * st, ke = 1 - Math.exp(-dt * 8); s.egimP += (kis(fa * 0.016 + fv * (fv > 0 ? 0.034 : 0.004), -0.20, 0.36) - s.egimP) * ke; s.egimR += (kis(la * 0.016 + lv * 0.020, -0.26, 0.26) - s.egimR) * ke;
    // ----- kalça -----
    const G = s.g, km = s.km, co = Math.cos(2 * PI * (2 * fazO - D)), bob = har * kar(0.016, -0.027 * (tr.zip || 1), kos) * co, kalP = km[K.kalca].position, kalQ = km[K.kalca].quaternion;       // yürürken basan bacağın üstünde yükselir, koşarken basınca çöker
    s.egik = (s.egik || 0) + ((a.egik ? 1 : 0) - (s.egik || 0)) * Math.min(1, dt * 12);
    let ky = OF.kalcaY - 0.40 * s.egik + yuk + (tp ? Math.sin(tp) * 0.10 : 0) - 0.012 - G.cm * (1 - har * 0.55) - har * kar(0.020, 0.052, kos) + bob + nefes * 0.0015 + s.hop - Math.abs(y.p) * 0.05;
    const sal = Math.sin(2 * PI * (fazO + 0.5 * (0.5 - D))) * har * kar(0.022, 0.012, kos) * (sek ? 0 : 1), kax = Math.cos(s.pelYaw) * sal + y.r * 0.10,       // ağırlık basan ayağın üstüne geçer
      kaz = -Math.sin(s.pelYaw) * sal + G.ot * (1 - har * 0.6) - s.egimP * 0.05 - G.cm * 0.12 * (1 - har) - y.p * -0.10; const ayO = (ayakYer[0].p.x + ayakYer[1].p.x) / 2, ayOz = (ayakYer[0].p.z + ayakYer[1].p.z) / 2, tk = 1 - har;
    let kx = kax + ayO * 0.55 * tk, kz = kaz + ayOz * 0.55 * tk;
    // basan bacak yetişsin diye kalça iner
    const enL = (ISK.L.uyluk + ISK.L.baldir) * 0.990; for (let k = 0; k < 2; k++) { const f = ayakYer[k]; if (!f.bas && !(!yuruyor)) continue; const hxo = kx + (k ? -1 : 1) * OF.uyluk[0].x, dh = Math.hypot(f.p.x - hxo, f.p.z - kz), mx = dh < enL ? f.p.y + Math.sqrt(enL * enL - dh * dh) - OF.uyluk[0].y : ky - 0.10; if (ky > mx) ky = Math.max(mx, ky - 0.13); }
    s.kalcaY += (ky - s.kalcaY) * Math.min(1, dt * (har > 0.3 ? 30 : 18)); kalP.set(kx, s.kalcaY, kz); s.ka[0] = kx; s.ka[1] = kz;
    const gy2 = -Math.cos(2 * PI * (fazO + 0.06)) * har * kar(0.07, 0.17, kos) * (sek ? 0 : 1), gr2 = Math.sin(2 * PI * (fazO + 0.5 * (0.5 - D))) * har * kar(0.060, 0.075, kos) * (sek ? 0 : 1);
    // eğilme koşulan yöne doğrudur, kalçanın döndüğü yöne değil
    const egil = (q, kP, kR) => { const a1 = s.egimP * kP, b1 = s.egimR * kR, m = Math.hypot(a1, b1); return m < 1e-4 ? q : q.premultiply(tq[11].setFromAxisAngle(_x.set(a1 / m, 0, -b1 / m), m)); };
    egil(ypr(kalQ, s.pelYaw + G.ky * (1 - har) + gy2 + y.y * 0.4, G.gp * 0.35 + y.p * 0.35 + G.cm * 0.35 * (1 - har * 0.6), gr2 + y.r * 0.35), 0.55, 0.6);
    // ----- omurga: göğüs kalçayı yarı yola kadar izler, omuzlar kalçaya ters döner -----
    const bakP = (a.egim || 0) - s.egik * (A.nisan ? 0.15 : 0.9), gQ = km[K.gogus].quaternion; egil(ypr(gQ, G.gy * (1 - har * 0.25 - kw * 0.60) - gy2 * kar(0.9, 1.2, kw) + s.pelYaw * kar(s.geri ? 0.42 : 0.55, 0.20, s.on) + y.y, G.gp + y.p + G.cm * 0.55 * (1 - har * 0.6) + nefes * 0.006 - bakP * (A.nisan ? 0.35 : 0.15), G.gr + y.r - gr2 * 0.6), 0.95, 0.95);
    const beQ = km[K.bel].quaternion.copy(kalQ).slerp(gQ, 0.46); km[K.bel].position.copy(OF.bel).applyQuaternion(kalQ).add(kalP); km[K.gogus].position.copy(OF.gogus).applyQuaternion(beQ).add(km[K.bel].position); const gP = km[K.gogus].position;
    // ----- baş: karşıya bakar, ara sıra çevreye -----
    s.bakT -= dt; if (s.bakT < 0) { s.bakT = 1.2 + Math.random() * 3.2; s.bakH = Math.random() < 0.45 ? (Math.random() - 0.5) * (s.savas > 0.5 ? 0.5 : 1.1) : 0; } const bh = a.bakYaw !== undefined ? kis(a.bakYaw, -1.15, 1.15) : s.bakH; s.bakYaw += (bh - s.bakYaw) * Math.min(1, dt * 5);
    const bQ = km[K.bas].quaternion; ypr(bQ, s.bakYaw * (hz > 1 ? 0.3 : 1) + y.y * 0.5, 0.03 - bakP * 0.75 + s.egimP * 0.25 + y.bp + (a.basEgim || 0) + s.blk * 0.10 - s.kutla * 0.25, -s.egimR * 0.35 + y.r * 0.6 + (dur === AILE.nisan.dur || dur === AILE.yay.dur ? -0.10 * s.savas : 0));
    const noQ = km[K.boyun].quaternion.copy(gQ).slerp(bQ, 0.45); km[K.boyun].position.copy(OF.boyun).applyQuaternion(gQ).add(gP); km[K.bas].position.copy(OF.bas).applyQuaternion(noQ).add(km[K.boyun].position);
    // ----- bacaklar -----
    const py = s.pelYaw + G.ky * (1 - har) * 0.5, bacaklar = () => { for (let k = 0; k < 2; k++) { const f = ayakYer[k], yy = py + sar(f.yaw - py) * 0.55 + (k ? -1 : 1) * (0.04 + s.ayrD); bacakCoz(s, !!k, kalP, kalQ, f.p, f.q, f.par, tv[20].set(Math.sin(yy), 0.05, Math.cos(yy))); } };
    bacaklar();
    // iki bacak birbirine değecek kadar yaklaşırsa havadaki bacak açılır
    if (!sek) {
      const hL = km[K.uylukL].position, hR = km[K.uylukR].position, dL = km[K.baldirL].position, dR = km[K.baldirR].position, bL = km[K.ayakL].position, bR = km[K.ayakR].position, cx = Math.cos(py), cz = -Math.sin(py), yan = (p, q) => (p.x - q.x) * cx + (p.z - q.z) * cz, hd = tv[12].set(0, 0, 0), o = tv[13]; let diz = 0;
      if (yan(bL, bR) < 0.12 || yan(dL, dR) < 0.14) {
        const oL = tv[14].copy(hL).lerp(dL, 0.45), oR = tv[15].copy(hR).lerp(dR, 0.45); let en = 0; const bk2 = (a1, b1, c1, d1, r1) => { const m = parcaAra(a1, b1, c1, d1, o), ek = r1 - m; if (ek > en && m > 1e-4) { en = ek; hd.copy(o).multiplyScalar(ek / m); } return Math.max(0, ek); };
        bk2(dL, bL, dR, bR, 0.112); diz = bk2(oL, dL, oR, dR, 0.135) + Math.max(bk2(oL, dL, dR, bR, 0.120), bk2(dL, bL, oR, dR, 0.120)); hd.y = 0;
      }
      const ki = 1 - Math.exp(-dt * 40); s.ayr.x += (hd.x - s.ayr.x) * ki; s.ayr.z += (hd.z - s.ayr.z) * ki; s.ayrD += (Math.min(0.5, diz * 3.5) - s.ayrD) * ki;
      if (Math.abs(s.ayr.x) + Math.abs(s.ayr.z) + s.ayrD > 0.003) { const h0 = ayakYer[0].bas ? 0 : 1, h1 = ayakYer[1].bas ? 0 : 1, m0 = h0 + h1 ? h0 / (h0 + h1) : 0.3, m1 = h0 + h1 ? h1 / (h0 + h1) : 0.3; ayakYer[0].p.x += s.ayr.x * m0 * 1.6; ayakYer[0].p.z += s.ayr.z * m0 * 1.6; ayakYer[1].p.x -= s.ayr.x * m1 * 1.6; ayakYer[1].p.z -= s.ayr.z * m1 * 1.6; bacaklar(); }
    }
    // ----- kollar -----
    const om = s.omOrta ||= new V3(); om.set(0, 0.225, 0.012).applyQuaternion(gQ).add(gP);
    let R = s.R, L = s.L; if (A.nisan && (a.goz || Math.abs(bakP) > 0.01)) { const c = Math.cos(bakP), si = Math.sin(bakP), e = a.goz ? 0.2 : 0, d = v => { const r = v.slice(); if (e) { r[0] -= 0.055; r[1] += 0.050 - e; r[2] += 0.045; } for (const o of [0, 3, 6]) { const Yy = r[o + 1], Zz = r[o + 2]; r[o + 1] = Yy * c + Zz * si; r[o + 2] = -Yy * si + Zz * c; } r[1] += e; return r; }; R = d(R); if (!s.kalkan) L = d(L); }
    const dkx = kar(0.62, 0.34, kw), dkz = kar(-0.34, -0.80, kw); kolCoz(s, true, R, gP, gQ, tv[21].set(-dkx, R[1] > 0.12 ? -0.25 : kar(-0.78, -0.50, kw), dkz));
    if (A.iki && !s.kalkan) { L = sapTut(s, km, om); if (rahat > 0.4 && !s.vurus) L = harmanla(L, RAHAT.L, yum(0.4, 0.8, rahat)); s.L = L; }
    kolCoz(s, false, L, gP, gQ, tv[21].set(dkx, L[1] > 0.12 ? -0.25 : kar(-0.78, -0.50, kw), dkz));
    if (s.gizle && u.silah) { const t = s.vurus ? s.vurus.t : 9; u.silah.visible = t < 0.105 || t > 0.40; }        // fırlatılan şey elden çıkar, sonra yenisi alınır
    if (s.takla) taklaPoz(s, h, dt, th, ayakYer, R, L, dkx, kar(-0.78, -0.50, kw), dkz);
    // gözler ve kırpma
    const bk = u.ten.userData.u.zBakis.value; bk.x = kis((bh - s.bakYaw) * 0.5, -0.25, 0.25); bk.y = 0; s.kirpT -= dt; if (s.kirpT < -0.16) s.kirpT = 1.4 + Math.random() * 3.6; u.ten.userData.u.zKirp.value = s.kirpT < 0 ? Math.sin(-s.kirpT / 0.16 * PI) : s.blk > 0.5 ? 0.18 : 0;
    s.canli.forEach(f => f(h, dt, s));
  }
  // iki elli silahta sol el, sağ elin tuttuğu sapın altını (mızrakta önünü) tutar
  function sapTut(s, km, om) {
    const eR = km[K.elR], D = tv[16].set(0, 0, 1).applyQuaternion(eR.quaternion), F = tv[17].set(0, -1, 0).applyQuaternion(eR.quaternion), g = tv[18].copy(ISK.tutus[1]).applyQuaternion(eR.quaternion).add(eR.position).sub(om), of = s.silahB?.sapOfs ?? s.aile.sapOfs ?? -0.17, L = [g.x + D.x * of, g.y + D.y * of, g.z + D.z * of, D.x, D.y, D.z, F.x, F.y, F.z];
    if (of > 0.3) { L[6] = 0.3; L[7] = 0.9; L[8] = 0; } return L;
  }

  // ================= Takla =================
  // Öne takla: eller yere uzanır, gövde ellerin üstünden aşar, top gibi toplanıp sırtın üstünde yuvarlanır, ayakların üstüne kalkar. Geriye: oturup arkaya yuvarlanır.
  // Duruş önce ayakta kurulur, sonra bütün kemikler birlikte bir tam tur döndürülür; en alttaki yer hep kuma değer. Silah dönüş ekseni boyunca yana tutulur, yere saplanmaz.
  // [kalça y, z, eğim | göğüs, baş eğimi | bilek x, y, z, eğim | dönüş merkezi y, z]; eller gövdeye göre değil, ayak ucuna göre
  const DALIS = { ky: 0.72, kz: -0.10, kp: 0.50, gp: 1.05, bp: 1.85, ax: 0.115, ay: 0.20, az: -0.34, ap: 0.75, my: 0.74, mz: 0.05 }, TOP = { ky: 0.335, kz: -0.235, kp: 0.75, gp: 1.75, bp: 2.50, ax: 0.115, ay: 0.055, az: -0.205, ap: 0.45, my: 0.31, mz: 0 };
  const ELD = { bosR: P([-0.22, 0.96, 0.72], [1, 0, 0], [0, 1, 0]), bosL: P([0.22, 0.96, 0.72], [-1, 0, 0], [0, 1, 0]), silah: P([-0.25, 0.96, 0.70], [-1, 0.05, 0.05], [0, -0.1, 1]), iki: P([-0.19, 0.95, 0.70], [-1, 0, 0], [0, -0.1, 1]), mizrak: P([-0.26, 0.95, 0.66], [1, 0, 0], [0, -0.1, 1]), nisan: P([-0.24, 0.94, 0.62], [0.1, 0.35, -0.9], [-0.95, 0.1, 0.3]), kalkan: P([0.24, 0.98, 0.66], [-0.1, 1, 0.1], [0.10, -0.1, 1]), yay: P([0.22, 0.96, 0.66], [1, 0.05, 0], [0, -0.1, 1]) };
  const ELT = { bosR: P([-0.225, 0.150, 0.015], [0.30, 0.66, 0.70], [0.50, -0.72, -0.45]), bosL: P([0.225, 0.150, 0.015], [-0.30, 0.66, 0.70], [-0.50, -0.72, -0.45]), silah: P([-0.285, 0.170, -0.010], [-1, 0, 0], [0, -0.86, -0.50]), iki: P([-0.200, 0.085, 0.070], [-1, 0, 0], [0, -0.80, -0.60]), mizrak: P([-0.250, 0.085, 0.070], [1, 0, 0], [0, -0.80, -0.60]), nisan: P([-0.290, 0.250, 0.060], [0, 0.45, -0.90], [-0.95, -0.25, -0.1]), kalkan: P([0.310, 0.260, 0.010], [0, 0.45, 0.89], [0.90, -0.38, -0.20]), yay: P([0.200, 0.100, 0.075], [1, 0, 0], [0, -0.80, -0.60]) };
  // yere değebilecek yerler: [kemik, x, y, z, yarıçap, ayak mı]
  const DEG = [['kalca', 0, 0, 0, 0.115], ['kalca', 0, -0.05, -0.055, 0.095], ['gogus', 0, 0.21, -0.01, 0.112], ['gogus', 0, 0.05, -0.02, 0.105], ['bas', 0, 0.115, 0.01, 0.112], ['kolL', 0, 0, 0, 0.066], ['kolR', 0, 0, 0, 0.066], ['onL', 0, 0, 0, 0.046], ['onR', 0, 0, 0, 0.046], ['elL', 0, -0.055, 0, 0.040], ['elR', 0, -0.055, 0, 0.040], ['baldirL', 0, 0, 0.01, 0.060], ['baldirR', 0, 0, 0.01, 0.060], ['ayakL', 0, 0, 0, 0.056], ['ayakR', 0, 0, 0, 0.056], ['ayakL', 0, -0.035, -0.045, 0.036, 1], ['ayakR', 0, -0.035, -0.045, 0.036, 1], ['parmakL', 0, 0, 0.045, 0.020, 1], ['parmakR', 0, 0, 0.045, 0.020, 1]];
  const hv = Array.from({ length: 10 }, () => new V3()), hq = Array.from({ length: 7 }, () => new Q4()), egik = (q, a) => q.setFromAxisAngle(X, a);
  // eldeki eşyanın 26 yöndeki en uç noktaları, el kemiğine göre (kuma girmesin diye)
  const UCY = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) UCY.push(new V3(x, y, z).normalize());
  function uclar(g, kem) {
    if (!g) return null; if (g.userData.uc) return g.userData.uc; const en = UCY.map(() => -9), L = UCY.map(() => new V3()), ters = new T.Matrix4().copy(kem.matrixWorld).invert(), m = new T.Matrix4(), v = new V3();
    g.traverse(o => { const p = o.isMesh && o.geometry.attributes.position; if (!p) return; m.multiplyMatrices(ters, o.matrixWorld); const a = Math.max(1, Math.floor(p.count / 900)); for (let i = 0; i < p.count; i += a) { v.fromBufferAttribute(p, i).applyMatrix4(m); for (let j = 0; j < 26; j++) { const n = v.dot(UCY[j]); if (n > en[j]) { en[j] = n; L[j].copy(v); } } } });
    return g.userData.uc = L.filter((_, j) => en[j] > -8);
  }
  // gövdeye ve başa takılı sert eşyalar (fıçı, kutu, simit, şapka): gövde bunların üstünden yuvarlanır. Şapka biraz ezilir, tül iyice ezilir
  function giyUclari(u) {
    const L = []; for (const n of u.ek || []) { const i = n.isSkinnedMesh || n.userData.dunya ? -1 : u.kemik.indexOf(n.parent); if (i < 0 || ![K.kalca, K.bel, K.gogus, K.bas].includes(i)) continue; let yum1 = 0; if (i === K.kalca) n.traverse(o => { if (o.isMesh && o.material.transparent) yum1 = 1; }); const uc = uclar(n, u.kemik[i]); if (uc.length) L.push([i, uc, i === K.bas ? 0.10 : yum1 ? 0.18 : 0.01]); }
    return L;
  }
  // kayak ve palet gibi uzun ayakkabının ön ve arka ucu, bilek kemiğine göre; kısa ayakkabıda null
  function ayakUclari(u) {
    const J = ISK.J.bilek; for (const m of u.ek || []) {
      if (!m.isSkinnedMesh) continue; const g = m.geometry; if (g.userData.ayakUc === undefined) { const p = g.attributes.position; let ust = 0, on = 0, ar = 0, yo = 0, ya = 0; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (y > ust) ust = y; if (z > on) { on = z; yo = y; } if (z < ar) { ar = z; ya = y; } } g.userData.ayakUc = ust < 0.6 && (on > 0.26 || ar < -0.22) ? [new V3(0, yo - J[1], on - J[2]), new V3(0, ya - J[1], ar - J[2])] : null; }
      if (g.userData.ayakUc) return g.userData.ayakUc;
    }
    return null;
  }
  // el yerleri göğse göre: kollar gövdeyle birlikte gider, omzun içinden geçmez
  let ELC = null; const gogseGore = (z, L) => { const kq = egik(new Q4(), z.kp), gq = egik(new Q4(), z.gp), gp = OF.gogus.clone().applyQuaternion(kq.clone().slerp(gq, 0.46)).add(OF.bel.clone().applyQuaternion(kq)).add(new V3(0, z.ky, z.kz)), t = gq.invert(); return [new V3(L[0], L[1], L[2]).sub(gp).applyQuaternion(t), new V3(L[3], L[4], L[5]).applyQuaternion(t), new V3(L[6], L[7], L[8]).applyQuaternion(t)]; };
  function takla(h, o) {
    const s = h.userData.hareket; if (!s || s.rag) return; const geri = Math.abs(sar(o.yon - h.rotation.y)) > 1.85;
    const u = h.userData; h.updateMatrixWorld(true);
    s.takla = { t: 0, sure: o.sure || 0.6, git: o.yon, yon: o.yon + (geri ? PI : 0), geri, an: 0, sagDon: 0, solDon: 0, giy: giyUclari(u), ucA: ayakUclari(u), ucR: u.silah && s.aile !== AILE.yay && s.aile !== AILE.sapan ? uclar(u.silah, u.kemik[K.elR]) : null, ucL: u.kalkan && !u.kalkanKol ? uclar(u.kalkan, u.kemik[K.elL]) : u.silah && s.silahB?.sol ? uclar(u.silah, u.kemik[K.elL]) : uclar(u.solSilah, u.kemik[K.elL]) };
  }
  function taklaPoz(s, h, dt, th, ay, elR, elL, dkx, dky, dkz) {
    const w = s.takla; w.t += dt; const u = w.t / w.sure, g = w.geri; if (u >= 1.14) { s.takla = null; return; }
    const km = s.km, A = s.aile, kalP = km[K.kalca].position, kalQ = km[K.kalca].quaternion, gP = km[K.gogus].position, gQ = km[K.gogus].quaternion, bQ = km[K.bas].quaternion, son = 1 - yum(0.68, 1.10, u);
    const D = g ? 0 : yum(0, 0.18, u) * son, t = (g ? yum(0, 0.24, u) : yum(0.22, 0.47, u)) * son, kar3 = (a, b, c) => kar(kar(a, b, D), c, t), don = (q, a, b) => q.slerp(egik(hq[0], a), D).slerp(egik(hq[0], b), t);
    // gövde
    kalP.set(kar3(kalP.x, 0, 0), kar3(kalP.y, DALIS.ky, TOP.ky), kar3(kalP.z, DALIS.kz, TOP.kz)); don(kalQ, DALIS.kp, TOP.kp); don(gQ, DALIS.gp, TOP.gp); don(bQ, DALIS.bp, TOP.bp);
    const beQ = km[K.bel].quaternion.copy(kalQ).slerp(gQ, 0.46); km[K.bel].position.copy(OF.bel).applyQuaternion(kalQ).add(kalP); gP.copy(OF.gogus).applyQuaternion(beQ).add(km[K.bel].position);
    const noQ = km[K.boyun].quaternion.copy(gQ).slerp(bQ, 0.45); km[K.boyun].position.copy(OF.boyun).applyQuaternion(gQ).add(gP); km[K.bas].position.copy(OF.bas).applyQuaternion(noQ).add(km[K.boyun].position);
    // bacaklar
    { const bs = 1 - yum(0.60, 0.96, u), Db = g ? 0 : yum(0, 0.18, u) * bs, tb = (g ? yum(0, 0.24, u) : yum(0.20, 0.45, u)) * bs, b3 = (a, b, c) => kar(kar(a, b, Db), c, tb);
      for (let k = 0; k < 2; k++) { const f = ay[k], y = k ? -1 : 1, yy = f.yaw * 0.55; f.p.set(b3(f.p.x, DALIS.ax * y, TOP.ax * y), b3(f.p.y, DALIS.ay, TOP.ay), b3(f.p.z, DALIS.az, TOP.az)); f.q.slerp(egik(hq[0], DALIS.ap), Db).slerp(egik(hq[0], TOP.ap), tb); bacakCoz(s, !!k, kalP, kalQ, f.p, f.q, f.par * (1 - Math.max(Db, tb)), hv[0].set(b3(Math.sin(yy), 0.12 * y, 0.16 * y), b3(0.05, 0.10, 0.12), b3(Math.cos(yy), 1, 1))); } }
    // kollar: boş avuç yere düz basar, dönerken de basılı kalır
    const aci = (g ? -1 : 1) * 2 * PI * yum(0.03, 0.82, u), av = kis(aci, 0.5, 2.1); if (!ELC) { ELC = {}; for (const k in ELD) ELC[k] = [gogseGore(DALIS, ELD[k]), gogseGore(TOP, ELT[k])]; }
    const om = s.omOrta.set(0, 0.225, 0.012).applyQuaternion(gQ).add(gP), iki = A.iki && !s.kalkan, solSil = A === AILE.yay || A === AILE.sapan, tur = !s.silahB || solSil || A === AILE.at ? 'bosR' : A === AILE.mizrak ? 'mizrak' : iki || A === AILE.asa ? 'iki' : A === AILE.nisan ? 'nisan' : 'silah', sTur = s.kalkan ? 'kalkan' : solSil && A === AILE.yay ? 'yay' : 'bosL';
    const W = (g ? yum(0, 0.24, u) : yum(0, 0.18, u)) * son, te = g ? 1 : yum(0.27, 0.56, u);
    const yap = (el, k) => { const [a, b] = ELC[k], r = []; for (let i = 0; i < 3; i++) { const v = hv[9].copy(a[i]); if (i === 2 && k[0] === 'b') v.set(k === 'bosL' ? 0.10 : -0.10, Math.sin(av), Math.cos(av)).applyQuaternion(hq[5].copy(gQ).invert()); v.lerp(b[i], te).applyQuaternion(gQ); if (!i) v.add(gP).sub(om); r.push(v.x, v.y, v.z); } return el.map((x, i) => kar(x, r[i], W)); };
    const sd = s.sagDon, ld = s.solDon, sd1 = kar(sd, w.sagDon, W), ld1 = kar(ld, w.solDon, W), gP0 = hv[7].copy(gP), gQ0 = hq[6].copy(gQ), dirsek = (y, e) => hv[1].set(y * dkx, e[1] > 0.12 ? -0.25 : dky, dkz).lerp(hv[8].set(y * 0.95, -0.30, -0.25).applyQuaternion(gQ0), W), kolR = r => { s.sagDon = sd1; kolCoz(s, true, r, gP0, gQ0, dirsek(-1, elR)); }, kolL = l => { s.solDon = ld1; kolCoz(s, false, l, gP0, gQ0, dirsek(1, elL)); };
    kolR(yap(elR, tur)); kolL(iki ? sapTut(s, km, om) : yap(elL, sTur));
    // hepsi birlikte döner: önce gidilen yöne, sonra o yöne bir tam tur
    const don1 = yum(0, 0.17, u) * (1 - yum(0.74, 1.12, u)), my = kar3(0.95, DALIS.my, TOP.my), mz = kar3(0, DALIS.mz, TOP.mz), Q = hq[1].setFromAxisAngle(Y, sar(w.yon - th) * don1).multiply(hq[2].setFromAxisAngle(X, aci)), mr = hv[2].set(0, my, mz);
    let yk = 0; const cev = b => { b.position.sub(mr).applyQuaternion(Q); b.position.y += my + yk; b.quaternion.premultiply(Q); }; for (const b of km) cev(b);
    let alt = 9; for (const [k, x, y, z, r, ayak] of DEG) { const b = km[K[k]], q = hv[3].set(x, ayak ? y - s.ayk.yuk : y, z).applyQuaternion(b.quaternion).add(b.position); if (q.y - r < alt) alt = q.y - r; }
    for (const [i, uc, ez] of w.giy) { const b = km[i]; for (const p of uc) { const y = hv[3].copy(p).applyQuaternion(b.quaternion).y + b.position.y + ez; if (y < alt) alt = y; } }
    yk = -alt * yum(0, 0.07, u) * (1 - yum(0.90, 1.13, u)) + (g ? 0 : 0.07 * Math.sin(PI * kis((u - 0.06) / 0.22, 0, 1))); for (const b of km) b.position.y += yk;
    // uzun ayakkabının ucu kuma saplanmaz: ayak bilekten yatar
    if (w.ucA) for (let i = 0; i < 2; i++) { const b = km[i ? K.ayakR : K.ayakL], p = km[i ? K.parmakR : K.parmakL]; for (let n = 0; n < 3; n++) { let en = 0, v = null; for (const c of w.ucA) { const y = hv[3].copy(c).applyQuaternion(b.quaternion).y + b.position.y; if (y < en) { en = y; v = c; } } if (!v) break; const d = hv[3].copy(v).applyQuaternion(b.quaternion), yt = Math.hypot(d.x, d.z) || 1e-3, q = hq[4].setFromAxisAngle(hv[6].set(-d.z / yt, 0, d.x / yt), Math.asin(kis(-b.position.y / d.length(), -1, 1)) - Math.atan2(d.y, yt)); b.quaternion.premultiply(q); p.quaternion.premultiply(q); p.position.sub(b.position).applyQuaternion(q).add(b.position); } }
    // eldekiler kuma girmez: önce bilek yatar, yetmezse el kalkar
    const duz = (i, uc) => {
      const b = km[i ? K.elR : K.elL], tt = ISK.tutus[i], q = hq[3].copy(b.quaternion), e = hv[4].copy(tt).applyQuaternion(q).add(b.position), pay = 0.012; let oldu = false;
      for (let n = 0; n < 8; n++) {
        let en = pay - 0.002, r = null; for (const p of uc) { const y = hv[5].copy(p).sub(tt).applyQuaternion(q).y + e.y; if (y < en) { en = y; r = p; } } if (!r) break; oldu = true;
        const v = hv[5].copy(r).sub(tt).applyQuaternion(q), yt = Math.hypot(v.x, v.z), gir = pay - en; if (n > 5 || yt < 0.02) { e.y += gir; continue; }
        const p2 = yt * yt + 0.04; e.y += gir * 0.04 / p2; q.premultiply(hq[4].setFromAxisAngle(hv[6].set(-v.z / yt, 0, v.x / yt), Math.min(0.7, gir * yt / p2)));   // uzaktaki uç bileği yatırır, sapa yakın yer eli kaldırır
      }
      if (!oldu) return null; hq[5].copy(Q).invert(); q.premultiply(hq[5]); e.y -= my + yk; e.applyQuaternion(hq[5]).add(mr).sub(om); const a = hv[5].set(0, 0, 1).applyQuaternion(q), f = hv[6].set(0, -1, 0).applyQuaternion(q); return [e.x, e.y, e.z, a.x, a.y, a.z, f.x, f.y, f.z];
    };
    for (let n = 0; n < 3; n++) { const r = w.ucR && duz(1, w.ucR), l = !iki && w.ucL && duz(0, w.ucL); if (!r && !l) break; if (r) kolR(r); if (l || r && iki) kolL(l || sapTut(s, km, om)); if (r) for (const k of ['kopruR', 'kolR', 'onR', 'onTR', 'elR']) cev(km[K[k]]); if (l || r && iki) for (const k of ['kopruL', 'kolL', 'onL', 'onTL', 'elL']) cev(km[K[k]]); }
    w.sagDon = s.sagDon; w.solDon = s.solDon; s.sagDon = sd; s.solDon = ld;
    // ses ve toz: hız alma, sırtın yere değmesi, ayakların basması
    if (w.an < 1) { w.an = 1; haber.takla?.(h, 0, w.git); } if (w.an < 2 && u > (g ? 0.24 : 0.44)) { w.an = 2; haber.takla?.(h, 1, w.git); } if (w.an < 3 && u > 0.84) { w.an = 3; haber.takla?.(h, 2, w.git); }
  }

  // ================= Olaylar =================
  function saldir(h, o = {}) {
    const s = h.userData.hareket; if (!s || s.rag) return; const A = s.aile, no = o.no ?? s.sira++ % A.v.length, bek = s.silahB?.bekleme || 0.4, hizK = kis(bek / 0.5, 0.72, 1.9); s.sira = no + 1;
    s.vurus = { t: 0, L: [[0, 0], ...cizgiYap(A.v[no], A.dur, s, hizK)], bas: { R: s.R.slice(), L: s.L.slice(), g: { ...s.g } } }; h.userData.saldiriAn = s.zaman; s.silahB?.saldiri?.(h, s);
  }
  function zarAt(h) { const s = h.userData.hareket; if (s.rag) return; s.vurus = { t: 0, L: [[0, 0], ...ZAR], bas: { R: s.R.slice(), L: s.L.slice(), g: { ...s.g } }, kalkanSabit: true }; }
  // darbe: { x, z (dünya yönünde itiş), guc 0..2, blk }
  function darbe(h, o) { const s = h.userData.hareket; if (!s || s.rag) return; const th = h.rotation.y, cx = o.x * Math.cos(th) - o.z * Math.sin(th), cz = o.x * Math.sin(th) + o.z * Math.cos(th), g = (o.guc ?? 1) * (o.blk ? 0.45 : 1); s.yay.vp += cz * 4.2 * g; s.yay.vr += -cx * 4.2 * g; s.yay.vy += (cx * 2.0 + (Math.random() - 0.5) * 3) * g; s.yay.vbp += cz * 5.5 * g; }
  function devir(h, o) { const s = h.userData.hareket; if (s) s.devirBek = o; }

  // ================= Yığılma (verlet fizik) =================
  const RP = [['kalca', 0.115, 1.6], ['gogusU', 0.115, 1.6], ['kafa', 0.105, 0.9], ['omuzL', 0.075, 1], ['omuzR', 0.075, 1], ['dirL', 0.046, 0.55], ['dirR', 0.046, 0.55], ['elL', 0.040, 0.35], ['elR', 0.040, 0.35], ['kalL', 0.095, 1.4], ['kalR', 0.095, 1.4], ['dizL', 0.060, 0.9], ['dizR', 0.060, 0.9], ['bilL', 0.050, 0.5], ['bilR', 0.050, 0.5], ['on', 0.030, 0.8], ['topL', 0.030, 0.25], ['topR', 0.030, 0.25]];
  const RB = [[3, 4, 1], [9, 10, 1], [0, 9, 1], [0, 10, 1], [1, 3, 1], [1, 4, 1], [15, 3, 1], [15, 4, 1], [15, 1, 1], [3, 9, 0.35], [4, 10, 0.35], [3, 10, 0.35], [4, 9, 0.35], [15, 0, 0.3], [1, 0, 0.8], [2, 1, 1], [2, 3, 0.12], [2, 4, 0.12], [2, 15, 0.10], [3, 5, 1], [5, 7, 1], [4, 6, 1], [6, 8, 1], [9, 11, 1], [11, 13, 1], [10, 12, 1], [12, 14, 1], [13, 16, 1], [14, 17, 1], [11, 16, 0.25], [12, 17, 0.25]];
  const RMIN = [[3, 7, 0.20], [4, 8, 0.20], [9, 13, 0.34], [10, 14, 0.34], [11, 12, 0.15], [13, 14, 0.12], [7, 8, 0.10], [5, 0, 0.24], [6, 0, 0.24], [2, 7, 0.15], [2, 8, 0.15], [11, 15, 0.42], [12, 15, 0.42], [2, 0, 0.55], [7, 0, 0.17], [8, 0, 0.17]];
  function ragKur(s, h, itis) {
    const km = s.km, dn = v => v.clone().applyQuaternion(h.quaternion).add(h.position), al = (k, x = 0, yy = 0, z = 0) => dn(new V3(x, yy, z).applyQuaternion(km[K[k]].quaternion).add(km[K[k]].position)), N = [al('kalca'), al('gogus', 0, 0.20, 0), al('bas', 0, 0.115, 0.01), al('kolL'), al('kolR'), al('onL'), al('onR'), al('elL', 0, -0.05, 0), al('elR', 0, -0.05, 0), al('uylukL'), al('uylukR'), al('baldirL'), al('baldirR'), al('ayakL'), al('ayakR'), al('gogus', 0, 0.06, 0.12), al('parmakL', 0, 0, 0.03), al('parmakR', 0, 0, 0.03)];
    const p = N.map((q, i) => ({ x: q.x, y: q.y, z: q.z, ox: 0, oy: 0, oz: 0, r: RP[i][1], w: 1 / RP[i][2], yer: 0 })), hz = s.v, dt = 1 / 120; const g = Math.hypot(itis.x, itis.z), yon = new V3(itis.x, 0, itis.z).normalize();
    // vurulan yer: göğüs/baş; bacaklar geride kalır, gövde savrulur
    p.forEach((q, i) => { const ust = kis((q.y - h.position.y - 0.45) / 1.0, 0, 1.25), rs = (Math.random() - 0.5) * 0.6, vx = hz.x * 0.9 + itis.x * ust + rs, vy = (itis.y ?? 0.6) * (0.4 + ust * 0.6), vz = hz.z * 0.9 + itis.z * ust + rs; q.ox = q.x - vx * dt; q.oy = q.y - vy * dt; q.oz = q.z - vz * dt; });
    return { p, b: RB.map(([a, b, k]) => [a, b, k, Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y, p[a].z - p[b].z)]), t: 0, biri: 0, uyku: false, yer: h.position.y, ses: 0, yon, g, engel: s.engel, sinir: s.sinir };
  }
  function ragAdim(s, h, dt) {
    const r = s.rag; if (!r.uyku) {
      r.t += dt; r.biri += dt; const D = 1 / 120; let n = 0, enHiz = 0;
      while (r.biri >= D && n < 8) {
        r.biri -= D; n++; enHiz = 0; const P2 = r.p;
        for (const q of P2) { const vx = (q.x - q.ox) * 0.9992, vy = (q.y - q.oy) * 0.9992, vz = (q.z - q.oz) * 0.9992; q.ox = q.x; q.oy = q.y; q.oz = q.z; q.x += vx; q.y += vy - 9.81 * D * D; q.z += vz; const v = Math.hypot(vx, vy, vz) / D; if (v > enHiz) enHiz = v; }
        const kas = Math.max(0, 0.30 - r.t) / 0.30;       // ilk anda kaslar hâlâ biraz gergin
        for (let it = 0; it < 9; it++) {
          for (const [a, b, k, L] of r.b) { const A = P2[a], B = P2[b], dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, l = Math.hypot(dx, dy, dz) || 1e-6, f = (l - L) / l * k / (A.w + B.w); A.x += dx * f * A.w; A.y += dy * f * A.w; A.z += dz * f * A.w; B.x -= dx * f * B.w; B.y -= dy * f * B.w; B.z -= dz * f * B.w; }
          for (const [a, b, L] of RMIN) { const A = P2[a], B = P2[b], dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, l = Math.hypot(dx, dy, dz) || 1e-6; if (l >= L) continue; const f = (l - L) / l * 0.6 / (A.w + B.w); A.x += dx * f * A.w; A.y += dy * f * A.w; A.z += dz * f * A.w; B.x -= dx * f * B.w; B.y -= dy * f * B.w; B.z -= dz * f * B.w; }
          // diz ve dirsek ters yöne bükülmez
          const ox = P2[15].x - P2[1].x, oy = P2[15].y - P2[1].y, oz = P2[15].z - P2[1].z, ol = Math.hypot(ox, oy, oz) || 1, fx = ox / ol, fy = oy / ol, fz = oz / ol;
          for (const [a, b, c, g2] of [[9, 11, 13, 1], [10, 12, 14, 1], [3, 5, 7, -1], [4, 6, 8, -1]]) { const A = P2[a], B = P2[b], C = P2[c], mx = (A.x + C.x) / 2, my = (A.y + C.y) / 2, mz = (A.z + C.z) / 2, d = ((B.x - mx) * fx + (B.y - my) * fy + (B.z - mz) * fz) * g2; if (d < 0) { const k = -d * 0.35 * g2; B.x += fx * k; B.y += fy * k; B.z += fz * k; A.x -= fx * k * 0.3; A.y -= fy * k * 0.3; A.z -= fz * k * 0.3; C.x -= fx * k * 0.3; C.y -= fy * k * 0.3; C.z -= fz * k * 0.3; } }
          for (const q of P2) { const y0 = r.yer + q.r; if (q.y < y0) { const gir = y0 - q.y; q.y = y0; const vx = q.x - q.ox, vz = q.z - q.oz, sr = Math.min(1, (gir * 3 + 0.0006) / (Math.hypot(vx, vz) + 1e-6)); q.x -= vx * sr * 0.8; q.z -= vz * sr * 0.8; if (!q.yer) { q.yer = 1; const vh = (q.oy - q.y) / D; } } else if (q.y > y0 + 0.05) q.yer = 0; }
          if (r.engel) for (const e of r.engel) for (const q of P2) { const dx = q.x - e.x, dz = q.z - e.z, l = Math.hypot(dx, dz), m = e.r + q.r; if (l < m && l > 1e-4) { q.x = e.x + dx / l * m; q.z = e.z + dz / l * m; } }
          const Rr = r.sinir; if (Rr) for (const q of P2) { const l = Math.hypot(q.x, q.z), m = Rr - q.r; if (l > m) { q.x *= m / l; q.z *= m / l; } }
        }
        if (!r.ses1 && P2[0].y < r.yer + 0.24) { r.ses1 = 1; haber.carpma?.(h, P2[0].x, P2[0].z, 1); } if (!r.ses2 && P2[1].y < r.yer + 0.20) { r.ses2 = 1; haber.carpma?.(h, P2[1].x, P2[1].z, 0.8); }
      }
      if (n >= 8) r.biri = 0; if (r.t > 1.4 && enHiz < 0.05 || r.t > 6) r.uyku = true;
      ragGiy(s, h);
    }
  }
  const rv = Array.from({ length: 12 }, () => new V3());
  function ragGiy(s, h) {
    const P2 = s.rag.p, km = s.km, tQ = tq[10].copy(h.quaternion).invert(), y = (i, o) => o.set(P2[i].x, P2[i].y, P2[i].z).sub(h.position).applyQuaternion(tQ);
    const p0 = y(0, rv[0]), kl = y(9, rv[1]), kr = y(10, rv[2]), g1 = y(1, rv[3]), ol = y(3, rv[4]), or = y(4, rv[5]), up = rv[6].copy(g1).sub(p0).normalize(), on = y(15, rv[7]).sub(g1); 
    const xk = rv[8].copy(kl).sub(kr), kq = eksenX(km[K.kalca].quaternion, up, xk); km[K.kalca].position.copy(p0); const xg = rv[9].copy(ol).sub(or), gq = eksenX(km[K.gogus].quaternion, up, xg), bq = km[K.bel].quaternion.copy(kq).slerp(gq, 0.5);
    km[K.bel].position.copy(OF.bel).applyQuaternion(kq).add(p0); km[K.gogus].position.copy(OF.gogus).applyQuaternion(bq).add(km[K.bel].position); const gP = km[K.gogus].position;
    const bs = y(2, rv[10]), byn = km[K.boyun].position.copy(OF.boyun).applyQuaternion(gq).add(gP), bQ = eksenX(km[K.bas].quaternion, tv[0].copy(bs).sub(byn), xg); km[K.boyun].quaternion.copy(gq).slerp(bQ, 0.5); km[K.bas].position.copy(OF.bas).applyQuaternion(km[K.boyun].quaternion).add(byn);
    const zg = tv[1].set(0, 0, 1).applyQuaternion(gq).clone(), zk = tv[1].set(0, 0, 1).applyQuaternion(kq).clone();
    for (const i of [0, 1]) {
      const e = i ? 'R' : 'L', O = km[K['kopru' + e]]; O.position.copy(OF.kopru[i]).applyQuaternion(gq).add(gP); O.quaternion.copy(gq); const U = km[K['kol' + e]], F = km[K['on' + e]], Tw = km[K['onT' + e]], E = km[K['el' + e]]; U.position.copy(OF.omuz[i]).applyQuaternion(gq).add(O.position);
      const d1 = tv[2].copy(y(5 + i, rv[11])).sub(U.position).normalize().clone(), D = U.position.clone().addScaledVector(d1, ISK.L.kol), d2 = y(7 + i, rv[11]).sub(D).normalize().clone(), ax = tv[3].crossVectors(d2, d1).negate(); if (ax.lengthSq() < 0.002) ax.copy(xg); eksenX(U.quaternion, tv[4].copy(d1).negate(), ax); F.position.copy(D); eksenX(F.quaternion, tv[4].copy(d2).negate(), ax); Tw.position.copy(D); Tw.quaternion.copy(F.quaternion); E.position.copy(D).addScaledVector(d2, ISK.L.on); E.quaternion.copy(F.quaternion);
      const Uy = km[K['uyluk' + e]], Ba = km[K['baldir' + e]], Ay = km[K['ayak' + e]], Pa = km[K['parmak' + e]]; Uy.position.copy(OF.uyluk[i]).applyQuaternion(kq).add(p0); const c1 = y(11 + i, rv[11]).sub(Uy.position).normalize().clone(), Dz = Uy.position.clone().addScaledVector(c1, ISK.L.uyluk), c2 = y(13 + i, rv[11]).sub(Dz).normalize().clone(), bx = tv[5].crossVectors(c1, c2).negate(); if (bx.lengthSq() < 0.004) bx.copy(xk); if (bx.dot(xk) < 0) bx.negate(); eksenX(Uy.quaternion, tv[4].copy(c1).negate(), bx); Ba.position.copy(Dz); eksenX(Ba.quaternion, tv[4].copy(c2).negate(), bx); Ay.position.copy(Dz).addScaledVector(c2, ISK.L.baldir);
      const tp = y(16 + i, rv[11]).sub(Ay.position).normalize(); tv[6].copy(tp).applyAxisAngle(tv[7].copy(bx).normalize(), -0.42); _z.copy(tv[6]); _x.copy(bx).addScaledVector(_z, -bx.dot(_z)).normalize(); _y.crossVectors(_z, _x); tm.makeBasis(_x, _y, _z); Ay.quaternion.setFromRotationMatrix(tm); Pa.position.copy(i ? OF.topR : OF.top).applyQuaternion(Ay.quaternion).add(Ay.position); Pa.quaternion.copy(Ay.quaternion);
    }
  }
  // ölünün gövdesinin dünya yeri (kamera, etiket ve efektler için)
  function govdeYeri(h, o) { const s = h.userData.hareket; if (s.rag) return o.set(s.rag.p[1].x, s.rag.p[1].y, s.rag.p[1].z); return o.copy(s.km[K.gogus].position).applyQuaternion(h.quaternion).add(h.position); }
  // silahın ucunun ve sapının dünya yeri (savurma izi için)
  function silahUcu(h, uz, o) { const m = h.userData.silah; if (!m) { const e = h.userData.kemik[K.elR]; return e.localToWorld(o.set(0, -0.09, 0)); } return m.localToWorld(o.set(0, uz, 0)); }
  function yokEt(h) { h.userData.hareket = null; }

  return { kur, kusandi, adim, saldir, zarAt, darbe, devir, takla, govdeYeri, silahUcu, yokEt, haber, AILE, get OF() { return OF; } };
})();
if (typeof module !== 'undefined') module.exports = Hareket;
