// Efektlerin (Sahte Haydut'tan) beklediği küçük ortam bilgisi: neresi kapalı alan, kurşun nereye çarpar
const Kasaba = { icBina: (x) => (x > -13 && x < 300 ? Kasaba : null), duvarY: () => 1e9, serifOdasi: { x: 1e6, z: 1e6, g: 1, d: 1 }, engeller: [], binalar: [], SINIR: 600 };
const Fizik = {
  // (x, z) altındaki zemin; boşluklarda derin
  yerY(x, z, y = 2) { const k = Dunya.zeminY(x, z, y + 0.3, 0, { t: {}, n: {} }); return k === -Infinity ? -12 : k; },
  // bos kovan gibi kucuk parcalar: duser, seker, durur
  _p: new Set(),
  birak(n, o) { const c = { n, o, v: o.v, w: o.w, t: 0, sil() { Fizik._p.delete(c); } }; Fizik._p.add(c); return c; },
  guncelle(dt) {
    for (const c of [...Fizik._p]) {
      c.t += dt; const p = c.n.position, r = c.n.rotation;
      if (!c.dur) { c.v[1] -= 9.81 * dt; p.x += c.v[0] * dt; p.y += c.v[1] * dt; p.z += c.v[2] * dt; r.x += c.w[0] * dt; r.y += c.w[1] * dt; r.z += c.w[2] * dt; const y = Fizik.yerY(p.x, p.z, p.y + 0.1) + 0.007; if (p.y < y) { p.y = y; const h = -c.v[1]; c.o.carpinca?.(h, p.x, p.y, p.z); if (h < 0.6) { c.dur = true; r.set(Math.PI / 2, 0, r.z); } else { c.v[1] = h * (c.o.sekme || 0.4); c.v[0] *= 0.6; c.v[2] *= 0.6; } } }
      if (c.t > (c.o.omur || 10)) { c.sil(); c.o.bitince?.(); }
    }
  },
  kur() { }, isin(x, y, z, dx, dy, dz, uz = 80) {
    let en = uz, n = null; const o = [x, y, z], d = [dx, dy, dz];
    for (const b of Dunya.yakinKutular(Math.min(x, x + dx * uz) - 1, Math.max(x, x + dx * uz) + 1, 0, { t: {}, n: {} }, [])) {
      if (b.m === 'gorunmez') continue; let t0 = -1e9, t1 = 1e9, e = -1; const mn = [b.x1, b.y1, b.z1], mx = [b.x2, b.y2, b.z2]; let ok = true;
      for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < mn[i] || o[i] > mx[i]) { ok = false; break; } continue; } let a = (mn[i] - o[i]) / d[i], c = (mx[i] - o[i]) / d[i]; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; e = i; } if (c < t1) t1 = c; }
      if (ok && t0 <= t1 && t0 > 0 && t0 < en) { en = t0; n = [0, 0, 0]; n[e] = -Math.sign(d[e]); }
    }
    return n ? { t: en, uz: en, x: x + dx * en, y: y + dy * en, z: z + dz * en, nx: n[0], ny: n[1], nz: n[2], tur: 'tas', damar: 0 } : null;
  },
};
