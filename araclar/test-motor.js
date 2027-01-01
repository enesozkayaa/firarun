// FiraRun motor testi: yalnız botlarla bütün oyun. node araclar/test-motor.js [bot] [zorluk] [bekleme] [dogma: yok|hak|nokta|bastan] [süre]
const Motor = require('../motor.js'), D = require('../dunya.js');
const n = +(process.argv[2] || 5), ayar = { kez: 1, sure: +(process.argv[6] || 360), botZorluk: process.argv[3] || 'orta', bekleme: process.argv[4] || 'orta', dogma: process.argv[5] || 'hak' };
let son = null, tur = null; const top = { firavun: 0, kosucu: 0 };
Motor.baslat(Array.from({ length: n }, (_, i) => ({ id: 'b' + i, ad: 'Bot' + i, bot: true, renk: i })), ayar, { elle: true, herkese: m => {
  if (m.tip === 'tur') tur = { bas: 0, olum: {}, vardi: 0, duello: 0, nokta: 0 };
  if (m.tip === 'tuzak') tur.bas++; if (m.tip === 'nokta') tur.nokta++;
  if (m.tip === 'oldu') tur.olum[m.neden] = (tur.olum[m.neden] || 0) + 1;
  if (m.tip === 'vardi') tur.vardi++; if (m.tip === 'duello') tur.duello++;
  if (m.tip === 'turSonu') { top[m.kazanan]++; console.log('T' + Motor.durum.tur + ' ' + m.kazanan + '/' + m.neden + ' t=' + Motor.durum.t.toFixed(0) + ' basılan ' + tur.bas + ' vardı ' + tur.vardi + ' düello ' + tur.duello + ' nokta ' + tur.nokta + ' ölüm ' + JSON.stringify(tur.olum)); }
  if (m.tip === 'son') son = m;
} });
for (let i = 0; i < 30 * 60 * 90 && !son; i++) Motor.tik(1 / 30);
console.log(ayar.dogma, ayar.botZorluk, 'sonuç', JSON.stringify(top)); if (!son) { console.log('HATA: oyun bitmedi'); process.exit(1); }
