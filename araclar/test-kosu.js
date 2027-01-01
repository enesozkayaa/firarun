// Parkur denetimi: botlar tek başına koşar. Çalıştır: node araclar/test-kosu.js [bot sayısı] [zorluk] [tuzak no | yok | hepsi]
//   yok: hiçbir tuzağa basılmaz (herkes varmalı) · sayı: yalnız o tuzağa sürekli basılır · hepsi: dolan her tuzağa basılır
const D = require('../dunya.js');
const n = +(process.argv[2] || 24), zorluk = process.argv[3] || 'zor', mod = process.argv[4] || 'yok';
const say = { vardi: 0, takildi: 0 }, olum = {}, sureler = []; const YER = {}, yaz = k => { YER[k] = (YER[k] || 0) + 1; };
for (let k = 0; k < n; k++) {
  const akt = D.bosAkt(), hazir = {}, tek = mod !== 'yok' && mod !== 'hepsi' ? +mod : null;
  let p = D.yeniGovde(-9, 0, (k % 5) - 2, 0), b = D.yeniKosucuBot(zorluk, k), t = -1, son = null;
  if (tek !== null) { const s0 = Math.min(D.TUZAKLAR[tek].x1 - 4, tek === 17 ? 401 : 999); p = D.yeniGovde(D.dunyaX(s0), 0, D.dunyaZ(s0, 0), 0); b.i = D.dugumBul(s0); b.durT = 0; t = Math.random() * 5; }
  const t0 = t, h = 1 / 60;
  while (t - t0 < 260) {
    t += h;
    for (const tz of D.TUZAKLAR) {
      if (mod === 'yok' || (tek !== null && tz.id !== tek) || t < (hazir[tz.id] ?? 0)) continue;
      const s = D.ilerleme(p); if (s > tz.x1 + 1 && s < tz.x2 - 1 && Math.random() < 0.03) { akt.t[tz.id] = t; akt.n[tz.id] = (akt.n[tz.id] || 0) + 1; hazir[tz.id] = t + D.dolmaSuresi(tz, 'orta'); }
    }
    const g = D.botKosucu(b, p, t, akt, null); D.adim(p, g, t, h, akt);
    const ne = D.olumKontrol(p, t, akt); if (ne) { son = ne; break; }
    const s = D.ilerleme(p); if (s > D.VARIS_S || (tek !== null && s > D.TUZAKLAR[tek].x2 + 4)) { son = 'vardi'; break; }
  }
  if (son === 'vardi') { say.vardi++; sureler.push(t - t0); } else { const s = D.ilerleme(p); if (!son) { say.takildi++; yaz('takıldı@' + Math.round(s)); } else { olum[son] = (olum[son] || 0) + 1; yaz(son + '@' + Math.round(s / 4) * 4); } }
}
sureler.sort((a, b) => a - b);
console.log(`${mod} ${zorluk}: vardı ${say.vardi}/${n} takılan ${say.takildi} süre ${sureler.length ? [0, sureler.length >> 1, sureler.length - 1].map(i => sureler[i].toFixed(0)).join('-') : '-'} yer ${JSON.stringify(YER)}`);
