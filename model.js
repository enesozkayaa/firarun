// =============================================================
// Zarena Savaşları - MODEL AÇICI
// insan-veri.js içindeki sıkıştırılmış beden/kıyafet modellerini açar (deflate + bayt düzlemleri + fark kodlaması).
// =============================================================

const Model = (() => {
  let HAM = null; const acik = {};

  // ---------- Küçük bir "inflate" (deflate açıcı): her tarayıcıda çalışır ----------
  const UB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], UE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const MB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], ME = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], SR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  // kod uzunluklarından tek adımlık arama tablosu
  function tablo(uz) {
    let en = 0; for (const u of uz) if (u > en) en = u; const say = new Uint16Array(16), son = new Uint16Array(16), T = new Uint32Array(1 << en); for (const u of uz) say[u]++; say[0] = 0; let k = 0; for (let b = 1; b < 16; b++) { k = (k + say[b - 1]) << 1; son[b] = k; }
    for (let s = 0; s < uz.length; s++) { const u = uz[s]; if (!u) continue; let kod = son[u]++, t = 0; for (let i = 0; i < u; i++) { t = (t << 1) | (kod & 1); kod >>= 1; } for (; t < T.length; t += 1 << u) T[t] = (s << 4) | u; }
    return { T, m: (1 << en) - 1 };
  }
  let sabit = null;
  function sis(a, p, boy) {
    const C = new Uint8Array(boy); let c = 0, bit = 0, say = 0, bitti = 0;
    const al = n => { while (say < n) { bit |= a[p++] << say; say += 8; } const v = bit & ((1 << n) - 1); bit >>>= n; say -= n; return v; };
    const oku = t => { while (say < 15) { bit |= (a[p++] || 0) << say; say += 8; } const e = t.T[bit & t.m], u = e & 15; bit >>>= u; say -= u; return e >> 4; };
    while (!bitti) {
      bitti = al(1); const tur = al(2);
      if (tur === 0) { bit = 0; say = 0; const n = a[p] | (a[p + 1] << 8); p += 4; C.set(a.subarray(p, p + n), c); p += n; c += n; continue; }
      let H, M;
      if (tur === 1) { if (!sabit) { const u = new Uint8Array(288); u.fill(8, 0, 144); u.fill(9, 144, 256); u.fill(7, 256, 280); u.fill(8, 280); sabit = [tablo(u), tablo(new Uint8Array(30).fill(5))]; } [H, M] = sabit; }
      else {
        const nh = al(5) + 257, nm = al(5) + 1, nk = al(4) + 4, ku = new Uint8Array(19); for (let i = 0; i < nk; i++) ku[SR[i]] = al(3); const K = tablo(ku), uz = new Uint8Array(nh + nm); let i = 0;
        while (i < nh + nm) { const s = oku(K); if (s < 16) uz[i++] = s; else { let v = 0, t; if (s === 16) { v = uz[i - 1]; t = 3 + al(2); } else if (s === 17) t = 3 + al(3); else t = 11 + al(7); while (t--) uz[i++] = v; } }
        H = tablo(uz.subarray(0, nh)); M = tablo(uz.subarray(nh));
      }
      for (;;) { const s = oku(H); if (s < 256) C[c++] = s; else if (s === 256) break; else { let n = UB[s - 257] + (UE[s - 257] ? al(UE[s - 257]) : 0); const m = oku(M), d = MB[m] + (ME[m] ? al(ME[m]) : 0); while (n--) { C[c] = C[c - d]; c++; } } }
    }
    return C;
  }

  // ---------- Parçayı aç ----------
  // → { n, P:Float32[3n], N:Int16[4n], K:Uint8[4n] (kemik), W:Uint8[4n] (ağırlık), M:Uint8[4n] (karartma + 3 maske), U:Float32[2n]|null, I (yakın+uzak), u, u1, ortu, sol, kemik }
  function al(ad) {
    if (acik[ad]) return acik[ad];
    const k = InsanVeri.parca[ad]; if (!k) return null;
    if (!HAM) { const s = atob(InsanVeri.b64); HAM = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) HAM[i] = s.charCodeAt(i); InsanVeri.b64 = null; }
    const D = sis(HAM, k.of, k.ham), n = k.n; let o = 0;
    const fark = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), K = new Uint8Array(n * 4), W = new Uint8Array(n * 4), M = new Uint8Array(n * 4), U = k.uv ? new Float32Array(n * 2) : null;
    for (let e = 0; e < 3; e++) fark((i, v) => { P[i * 3 + e] = k.lo[e] + v * k.q; });
    const ox = new Int16Array(n); fark((i, v) => { ox[i] = v; });
    fark((i, v) => { let x = ox[i] / 255, y = v / 255; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / Math.hypot(x, y, z); N[i * 4] = x * L; N[i * 4 + 1] = y * L; N[i * 4 + 2] = z * L; });
    for (let e = 0; e < 4; e++) { for (let i = 0; i < n; i++) K[i * 4 + e] = D[o + i]; o += n; }
    for (let i = 0; i < n; i++) W[i * 4] = 255;
    for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) { const w = Math.round(D[o + i] * 5.1); W[i * 4 + e] = w; W[i * 4] -= w; } o += n; }
    for (let i = 0; i < n; i++) M[i * 4] = Math.min(255, D[o + i] * 4 + 3); o += n;
    for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) M[i * 4 + e] = D[o + i]; o += n; }
    if (U) for (let e = 0; e < 2; e++) fark((i, v) => { U[i * 2 + e] = v / 1024; });
    const t = (k.u + k.u1) * 3, I = n > 65535 ? new Uint32Array(t) : new Uint16Array(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    return (acik[ad] = { ad, n, P, N, K, W, M, U, I, u: k.u, u1: k.u1, sol: !!k.sol, kemik: k.kemik, ortu: k.ortu ? Uint8Array.from(atob(k.ortu), c => c.charCodeAt(0)) : null });
  }
  return { al, sis, get iskelet() { return InsanVeri.iskelet; }, adlar: () => Object.keys(InsanVeri.parca), hazir: ad => !!acik[ad], unut(ad) { delete acik[ad]; } };
})();
if (typeof module !== 'undefined') module.exports = Model;
