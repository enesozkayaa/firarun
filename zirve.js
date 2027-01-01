// =============================================================
// FiraRun - DIŞARISI: girişten görünen çöl (sfenksli yol, piramitler) ve piramidin ZİRVESİ (düello alanı, Nil, ufuk)
// Gökyüzü gok.js'ten; her turda günün başka bir saati seçilir. Ölçüler dunya.js'ten (ARENA, TERAS, DIKITAS).
// =============================================================
const Zirve = (() => {
  const T = THREE, S = Sekil, Y = S.yer, PI = Math.PI, D = Dunya; let giris = null, tepe = null, M = null, alev = [];
  const YER = -118;
  Object.assign(Gok.SAATLER, {
    fr_safak: { ad: 'Şafak', az: 276, el: 13, siddet: 8.6, renk: [1.0, 0.60, 0.34], poz: 0.80, bulanik: 1.6, bulut: 0.46, tohum: 17.3, sis: 0.0011, isin: 0.0052, sisR: [0.50, 0.42, 0.46], sisG: [2.5, 1.24, 0.58], gokGuc: 1.0 },
    fr_gunbatimi: { ad: 'Gün batımı', az: 264, el: 14, siddet: 8.8, renk: [1.0, 0.52, 0.22], poz: 0.78, bulanik: 2.0, bulut: 0.54, tohum: 29.1, sis: 0.0014, isin: 0.0060, sisR: [0.52, 0.38, 0.34], sisG: [2.8, 1.16, 0.42], gokGuc: 0.95 },
    fr_ikindi: { ad: 'İkindi', az: 262, el: 24, siddet: 10.8, renk: [1.0, 0.86, 0.66], poz: 0.58, bulanik: 1.1, bulut: 0.34, tohum: 8.2, sis: 0.0008, isin: 0.0030, sisR: [0.56, 0.58, 0.64], sisG: [1.6, 1.3, 0.95], gokGuc: 1.0 },
    fr_gece: { ad: 'Dolunay', az: 268, el: 26, siddet: 1.15, renk: [0.58, 0.72, 1.0], poz: 1.35, bulanik: 1.0, bulut: 0.28, tohum: 3.3, sis: 0.0010, isin: 0.0016, sisR: [0.012, 0.018, 0.036], sisG: [0.05, 0.07, 0.11], gokGuc: 1.0, gece: true },
  });
  const SAAT = ['fr_safak', 'fr_gece', 'fr_gunbatimi', 'fr_ikindi'];
  const kumul = (x, z) => S.fbm(x * 0.012, z * 0.012, 3, 4) * 9 + Math.pow(1 - Math.abs(S.gurultu(x * 0.021 + 3, z * 0.009, 7) * 2 - 1), 3) * 5;
  function col(w, n, y, f, olcek, renk) { const g = new T.PlaneGeometry(w, w, n, n).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); if (renk) { const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(renk(p.getX(i), p.getZ(i)), i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); } const m = new T.Mesh(g, Doku.ortak('kum', { renk: 0xffdcae, olcek, kose: !!renk, kir: 0.5 })); m.position.y = y; m.receiveShadow = true; return m; }
  // dört yüzlü piramit (taban ortası), uv metre
  function piramitGeo(b, h, ust = 0) { const P = [], U = [], k = b / 2, t = ust / 2, L = Math.hypot(k - t, h); [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([nx, nz]) => { const tx = nz, tz = -nx, v = (a, r, y) => [nx * r + tx * a, y, nz * r + tz * a]; const A = v(-k, k, 0), B = v(k, k, 0), C = v(t, t, h), E = v(-t, t, h); P.push(...A, ...B, ...C); U.push(-k, 0, k, 0, t, L); if (ust) { P.push(...A, ...C, ...E); U.push(-k, 0, t, L, -t, L); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; }
  function kur(scene) {
    M = Piramit.M; const uzakTas = Doku.ortak('piramit', { olcek: 2.5, renk: 0xffe6c0, kir: 0.8 });
    // ----- girişin önü -----
    giris = new T.Group(); scene.add(giris);
    { const o = new Piramit.Obek(giris, -1e9, 1e9); const g = col(620, 110, 0, (x, z) => { const X = x - 330, a = Math.max(Math.abs(z + 0) - 9, 0), k = D.clamp((-X - 22) / 120, 0, 1) * 0.5 + D.clamp(a / 40, 0, 1); return -0.06 + kumul(X, z) * Math.min(1, k) * 1.1 - 0.6 * Math.min(1, a / 10) * (1 - Math.min(1, k)); }, 2.2); g.position.x = -330 - 0; giris.add(g);
      Piramit.yerde(o, M.zemin, -60, -14, -4, 4, 0.01); const h = Kiyafet.heykelGeo('nemes'); for (let i = 0; i < 4; i++) for (const z of [-7.5, 7.5]) { const x = -22 - i * 9; Piramit.kutu(o, M.yazit, x - 1.3, x + 1.3, -0.5, 1.4, z - 1.3, z + 1.3, 0.06); const m4 = Y(x, 1.4, z, 0, z > 0 ? PI : 0, 0, 2.5); o.ekle(M.blok, h.tas, m4); o.ekle(M.blok, h.altin, m4); }
      Piramit.kutu(o, M.blok, -15.6, -14, -0.5, 9, -7.2, -4, 0.1); Piramit.kutu(o, M.blok, -15.6, -14, -0.5, 9, 4, 7.2, 0.1); Piramit.kutu(o, M.blok, -15.6, -14, 6.5, 9, -4, 4, 0.1); Piramit.gunesKurs(o, -15.7, 7.8, 0, -PI / 2, 1);
      [[-25, 13, 8], [-33, -14, 9], [-47, 15, 7.5], [-60, -11, 8.5], [-70, 9, 9.5]].forEach(([x, z, b], i) => Piramit.palmiye(o, x, -0.4, z, b, i + 5)); o.bitir(); [[-330, -150, 210, 134], [-470, 90, 150, 96], [-250, 190, 60, 40]].forEach(([x, z, b, y]) => { const m = new T.Mesh(piramitGeo(b, y), uzakTas); m.position.set(x, -4, z); m.receiveShadow = true; giris.add(m); }); }
    // ----- zirve -----
    tepe = new T.Group(); scene.add(tepe); const A = D.ARENA, TE = D.TERAS, o = new Piramit.Obek(tepe, -1e9, 1e9), cx = (TE.x1 + A.x2) / 2;
    Piramit.yerde(o, M.zemin, A.x1, A.x2, -14, 14, 0); Piramit.yerde(o, M.zemin, TE.x1, TE.x2, TE.z1, TE.z2, TE.y); Piramit.yerde(o, M.granit, 412, 419.4, -3.7, 3.7, 0.012);
    const kor = (x1, x2, y1, y2, z1, z2) => { Piramit.kutu(o, M.yazit, x1, x2, y1, y2 - 0.1, z1, z2, 0.04); Piramit.kutu(o, M.altin, x1 - 0.04, x2 + 0.04, y2 - 0.12, y2, z1 - 0.04, z2 + 0.04, 0.03); };
    D.KUTULAR.filter(b => b.m === 'korkuluk').forEach(b => kor(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2)); Piramit.kutu(o, M.blok, TE.x1, TE.x2 + 0.6, -1, TE.y - 0.02, TE.z1, TE.z2, 0.05);
    D.DIKITAS.forEach(([x, z]) => { const c = new T.CylinderGeometry(0.52 * 1.414, 0.80 * 1.414, 8.2, 4, 1, true).rotateY(PI / 4).toNonIndexed(); c.computeVertexNormals(); o.ekle(M.yazit, S.uvKutu(c), Y(x, 4.1, z)); const t = new T.ConeGeometry(0.52 * 1.414, 0.9, 4).rotateY(PI / 4).toNonIndexed(); t.computeVertexNormals(); o.ekle(M.altin, S.uvKutu(t), Y(x, 8.65, z)); Piramit.kutu(o, M.altin, x - 0.86, x + 0.86, 0, 0.18, z - 0.86, z + 0.86, 0.04); });
    // köşe mangalları
    [[A.x1 + 1.2, -12.8], [A.x1 + 1.2, 12.8], [A.x2 - 1.2, -12.8], [A.x2 - 1.2, 12.8]].forEach(([x, z]) => { o.ekle(M.tunc, Piramit.mangalG(), Y(x, 0, z)); Piramit.ates(-1, x, 1.16, z, 0, 0.9); });
    o.ekle(M.altin, S.silindir(1.5, 1.5, 0.03, 60), Y(415.7, 0.015, 0)); for (let i = 0; i < 12; i++) { const a = i * PI / 6; o.ekle(M.altin, S.kutu(1.5, 0.03, 0.14, 0.01), Y(415.7 + Math.cos(a) * 2.5, 0.016, Math.sin(a) * 2.5, 0, -a)); }
    // basamaklı tepe ve gövde
    for (let i = 0; i < 16; i++) { const e = 0.8 + i * 1.15, y = -0.9 - i * 1.5; Piramit.kutu(o, M.blok, TE.x1 - 0.6 - e, A.x2 + 0.8 + e, y - 1.5, y, -14.8 - e, 14.8 + e, 0.10); } o.bitir();
    const H = -YER - 24, g = new T.Mesh(piramitGeo(62 + 2 * H * 0.78, H, 62), uzakTas); g.position.set(cx, YER, 0); g.receiveShadow = true; tepe.add(g);
    // ova: kum, Nil'in iki yakası yeşil
    const nehir = z => 250 + Math.sin(z * 0.0042) * 90 + Math.sin(z * 0.011 + 1) * 26, yesil = (x, z) => { const d = Math.abs(x - nehir(z)); return D.clamp(1 - (d - 34) / 60, 0, 1) * D.clamp(0.4 + S.fbm(x * 0.03, z * 0.03, 2, 3), 0, 1); };
    const ova = col(3600, 150, YER, (x, z) => { const d = Math.abs(x - nehir(z)), r = Math.hypot(x, z); return kumul(x, z) * 0.9 * D.clamp((d - 40) / 90, 0, 1) * D.clamp((r - 130) / 60, 0, 1) - 3 * D.clamp(1 - (d - 24) / 14, 0, 1); }, 9, (x, z) => { const k = yesil(x, z); return [1 - 0.78 * k, 1 - 0.56 * k, 1 - 0.80 * k]; }); ova.position.x = cx; ova.castShadow = false; tepe.add(ova);
    { const n = 90, P = [], I = [], U = []; for (let i = 0; i <= n; i++) { const z = -1800 + i * 40, x = nehir(z); P.push(x - 30, 0, z, x + 30, 0, z); U.push(0, z / 30, 2, z / 30); if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); const m = M.su.clone(); m.transparent = false; m.opacity = 1; m.color.set(0x16403c); m.normalScale.set(0.16, 0.16); m.depthWrite = true; const s = new T.Mesh(q, m); s.position.set(cx, YER - 0.9, 0); tepe.add(s); }
    { const pg = new T.ConeGeometry(2.6, 3.2, 5, 1), m = new T.InstancedMesh(pg, new T.MeshStandardMaterial({ color: 0x3c5524, roughness: 0.9 }), 900), r = S.rastgele(4); let k = 0, t = 0; while (k < 900 && t++ < 9000) { const z = (r() - 0.5) * 2600, x = nehir(z) + (r() < 0.5 ? -1 : 1) * (36 + r() * r() * 80); m.setMatrixAt(k++, Y(cx + x, YER + 6, z, 0, r() * 6, 0, 0.8 + r() * 0.8)); } m.frustumCulled = false; tepe.add(m); }
    [[420, -330, 224, 142], [690, -120, 168, 108], [520, 360, 120, 76], [-460, 260, 190, 120]].forEach(([x, z, b, y]) => { const m = new T.Mesh(piramitGeo(b, y), uzakTas); m.position.set(cx + x, YER - 3, z); m.receiveShadow = true; tepe.add(m); });
  }
  function guncelle(kam, bolge) { if (!giris) return; giris.visible = bolge !== 'zirve' && kam.position.x < 74 && kam.position.z > -6; tepe.visible = bolge === 'zirve'; }
  return { kur, guncelle, SAAT, get giris() { return giris; }, get tepe() { return tepe; } };
})();
