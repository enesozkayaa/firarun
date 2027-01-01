// =============================================================
// FiraRun - PİRAMİT MALZEMELERİ: hiyeroglifler, tanrı figürlü duvar resimleri, yıldızlı tavan, piramit taşı, granit, altın
// Hiç resim dosyası yok: figürler burada çizilir (renk + oyma derinliği), doku.js bunları taşa işler ve yıpratır.
// =============================================================
const FiravunDoku = (() => {
  const T = THREE;
  // ---------- Hiyeroglifler: 100x100 kutuda yol çizimi; 's' çizgi, 'f' dolu ----------
  const GLIF = [
    ['s', 'M50 50C30 42 30 8 50 8C70 8 70 42 50 50M50 50V94M24 58H76'], ['s', 'M8 46C28 22 70 22 92 44C70 60 32 62 8 46M50 32a9 9 0 1 0 .1 0M30 18C50 6 76 8 94 24M46 58L40 88M60 57C66 76 84 86 90 72'],
    ['s', 'M6 42L17 56L28 42L39 56L50 42L61 56L72 42L83 56L94 42M6 62L17 76L28 62L39 76L50 62L61 76L72 62L83 76L94 62'], ['f', 'M30 14C42 6 52 14 50 26C66 40 78 58 84 86L70 78L58 92L56 76C40 70 30 52 34 30L22 24ZM46 74H50V94H62V98H46Z'],
    ['f', 'M46 94V40C40 26 46 10 58 6C64 22 62 36 54 42V94Z'], ['s', 'M50 16a34 34 0 1 0 .1 0M50 42a8 8 0 1 0 .1 0'], ['f', 'M8 50C30 28 70 28 92 50C70 72 30 72 8 50Z'], ['f', 'M8 38H92C88 72 12 72 8 38Z'],
    ['s', 'M6 62C26 62 30 46 46 54C62 62 70 50 84 48M84 48L92 36M84 48L80 34'], ['s', 'M40 94C70 94 72 74 52 72C30 70 34 40 44 30C52 14 70 16 70 28M40 94H20'],
    ['f', 'M50 14C60 14 64 22 62 28C80 36 82 80 50 90C18 80 20 36 38 28C36 22 40 14 50 14ZM22 40L8 30L10 26L26 36ZM78 40L92 30L90 26L74 36ZM22 64L8 74L10 78L26 70ZM78 64L92 74L90 78L74 70Z'], ['f', 'M44 94V30C42 12 58 4 68 14C74 28 64 36 54 36V94Z'],
    ['f', 'M40 94V40H26V32H74V40H60V94ZM26 27H74V20H26ZM28 15H72V8H28Z'], ['s', 'M44 94V24L28 12L52 16L66 26M36 94L44 86L52 94'], ['f', 'M18 66C20 30 80 30 82 66Z'], ['f', 'M40 10H58V70C70 74 84 78 88 88H40Z'],
    ['f', 'M32 16C44 6 62 6 70 18C74 36 66 50 74 78L60 72V92H50V74C34 64 30 40 32 16Z'], ['f', 'M50 6L60 38L94 38L66 58L77 92L50 71L23 92L34 58L6 38L40 38Z'], ['s', 'M12 74V28H88V74H62'], ['s', 'M40 94C66 76 34 62 56 46C72 34 60 10 48 10C36 10 28 30 44 46C62 62 34 78 62 94'],
    ['f', 'M28 10H46V60H76V92H28Z'], ['f', 'M6 56H50C54 44 62 44 64 52H94V60H66V66H90V74H60C48 78 30 72 6 72Z'],
  ];
  const BOYA = { mavi: '#2c5aa0', turkuaz: '#2a9d94', kirmizi: '#a63a22', hardal: '#d69a2c', siyah: '#221d1a', beyaz: '#eadfc6', yesil: '#4c7a3c', ten: '#a9552c', altin: '#dca637', lacivert: '#1d2f6b' };
  const rast = t => { let a = t * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
  function tuvalCift(w, h) { const k = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); }); k[1].fillStyle = '#808080'; k[1].fillRect(0, 0, w, h); return k; }
  // renk: R tuvali; derinlik: Y tuvali (gri 128 = yüzey, koyu = oyuk)
  function glif(R, Y, i, x, y, b, renk) {
    const [tip, yol] = GLIF[i % GLIF.length], p = new Path2D(yol);
    for (const c of [R, Y]) { c.save(); c.translate(x, y); c.scale(b / 100, b / 100); c.lineJoin = c.lineCap = 'round'; }
    R.fillStyle = R.strokeStyle = renk; Y.fillStyle = '#4a4a4a'; Y.strokeStyle = '#3c3c3c'; R.lineWidth = Y.lineWidth = 10;
    if (tip === 'f') { R.fill(p); Y.fill(p); Y.lineWidth = 5; Y.strokeStyle = '#2c2c2c'; Y.stroke(p); } else { R.stroke(p); Y.stroke(p); }
    R.restore(); Y.restore();
  }
  // ---------- Tanrı figürleri (100 x 216 kutu, sağa bakar) ----------
  const BAS = {
    cakal: [['lacivert', 'M42 12C33 20 33 46 37 58L53 58L51 30Z'], ['siyah', 'M45 36L43 14L38 -14L49 3L55 -12L59 8C68 12 84 20 93 25L90 31L66 31L60 39Z'], ['altin', 'M40 50H53V54H39Z']],
    sahin: [['lacivert', 'M44 12C34 20 33 46 37 58L53 58L52 30Z'], ['turkuaz', 'M47 10C56 0 71 5 74 15L85 22L74 26C72 34 60 39 50 37Z'], ['kirmizi', 'M58 -24a13 13 0 1 0 .1 0Z'], ['altin', 'M58 -24a13 13 0 1 0 .1 0ZM58 -20a9 9 0 1 1 -.1 0Z']],
    aynak: [['lacivert', 'M44 12C34 20 33 46 37 58L53 58L52 30Z'], ['siyah', 'M46 13C56 2 70 8 73 16C92 22 99 38 94 54C89 40 80 31 68 29L52 37Z'], ['beyaz', 'M58 -18a11 11 0 1 0 .1 0Z']],
    firavun: [['ten', 'M50 8C62 4 73 10 73 18L77 24L72 27L71 34L59 39L49 34Z'], ['altin', 'M47 6C56 -3 71 1 73 11L57 13L54 34L59 58L41 58L35 30Z'], ['mavi', 'M41 16L56 14L55 18L39 20ZM38 25L54 23L54 27L37 29ZM36 34L54 32L55 36L37 38ZM39 43L56 42L57 46L40 47Z'], ['altin', 'M72 10C80 4 76 -4 72 -2C76 2 74 6 71 8Z']],
    tanrica: [['siyah', 'M44 8C54 -2 70 2 72 12L60 14L56 34L60 62L40 62L37 28Z'], ['ten', 'M56 12L72 12L76 22L71 26L70 33L59 37L55 32Z'], ['hardal', 'M50 -2C44 -16 46 -24 50 -28L53 -10H66L70 -28C74 -24 76 -14 69 -2Z'], ['kirmizi', 'M60 -26a10 10 0 1 0 .1 0Z']],
  };
  function figur(R, Y, tip, x, y, o) {       // (x, y): ayak altı; o: ölçek
    const P = [['ten', 'M44 118L40 160L30 204L27 216L52 216L50 208L43 204L55 160L60 118Z'], ['ten', 'M52 118L62 160L66 204L65 216L92 216L89 208L78 204L75 158L72 118Z'], ['ten', 'M28 50L21 80L17 112L26 115L32 85L37 58Z'],
      ['ten', 'M28 50C36 45 72 45 81 50C77 66 71 78 69 95H40C38 78 33 66 28 50Z'], ['ten', 'M79 50L92 76L113 66L115 74L93 89L73 62Z'], ['ten', 'M48 34H61V50H46Z'],
      [tip === 'tanrica' ? 'kirmizi' : 'beyaz', tip === 'tanrica' ? 'M38 84H70L76 196H42Z' : 'M39 92L70 92L86 133L33 130Z'], ['altin', 'M39 92H70L71 98H38Z'], ['turkuaz', 'M36 50C46 66 62 66 73 50C62 45 46 45 36 50Z'], ['kirmizi', 'M40 51C48 60 60 60 69 51C60 47 48 47 40 51Z'],
      ['altin', 'M19 96L30 98L29 103L18 101ZM100 70L104 79L109 76L106 67Z'], ...BAS[tip]];
    for (const c of [R, Y]) { c.save(); c.translate(x - 55 * o, y - 216 * o); c.scale(o, o); c.lineJoin = 'round'; }
    P.forEach(([k, d]) => { const p = new Path2D(d); R.fillStyle = BOYA[k]; R.fill(p); Y.fillStyle = '#9a9a9a'; Y.fill(p); Y.strokeStyle = '#2e2e2e'; Y.lineWidth = 2; Y.stroke(p); R.strokeStyle = 'rgba(50,20,10,.55)'; R.lineWidth = 1; R.stroke(p); });
    // asa ve ankh
    const A = new Path2D('M113 34L104 26M113 34L124 30M113 34V216'); R.strokeStyle = BOYA.hardal; R.lineWidth = 3.2; R.stroke(A); Y.strokeStyle = '#b0b0b0'; Y.lineWidth = 3.4; Y.stroke(A);
    // göz ve etek kıvrımları
    const G = new Path2D('M60 17L68 18M40 128L46 96M50 130L53 97M60 131L61 97M72 132L67 97'); Y.strokeStyle = '#3a3a3a'; Y.lineWidth = 1.3; Y.stroke(G); R.strokeStyle = BOYA.siyah; R.lineWidth = 1; R.stroke(G);
    R.restore(); Y.restore(); glif(R, Y, 0, x - 55 * o + 6 * o, y - 216 * o + 112 * o, 26 * o, BOYA.altin);
  }
  // ---------- Duvar resmi: 6 x 6 m (alt kuşak, figür alayı, yazı kuşağı, saçak) ----------
  function alayCiz() {
    const N = 2048, m = N / 6, [R, Y] = tuvalCift(N, N), r = rast(7), Yk = v => N - v * m;
    const serit = (a, b, k, d = 128) => { R.fillStyle = BOYA[k]; R.fillRect(0, Yk(b), N, (b - a) * m); Y.fillStyle = `rgb(${d},${d},${d})`; Y.fillRect(0, Yk(b), N, (b - a) * m); };
    // alt kuşak: saray cephesi
    serit(0, 0.12, 'siyah', 150); serit(0.86, 0.9, 'altin', 165); serit(0.9, 0.98, 'kirmizi', 110);
    for (let i = 0; i < 48; i++) { const x = i * N / 48, k = ['lacivert', 'hardal', 'kirmizi', 'hardal'][i % 4]; R.fillStyle = BOYA[k]; R.fillRect(x + 4, Yk(0.84), N / 48 - 8, 0.7 * m); Y.fillStyle = i % 2 ? '#8c8c8c' : '#5c5c5c'; Y.fillRect(x + 4, Yk(0.84), N / 48 - 8, 0.7 * m); }
    // figürler ve aralarındaki yazı sütunları
    ['cakal', 'firavun', 'sahin', 'tanrica'].forEach((t, i) => {
      const x = (i + 0.42) * N / 4; figur(R, Y, t, x, Yk(0.99), m * 3.05 / 216);
      const sx = (i + 0.90) * N / 4; for (let k = 0; k < 11; k++) glif(R, Y, Math.floor(r() * 22), sx - 0.135 * m, Yk(4.35 - k * 0.285), 0.25 * m, BOYA[['mavi', 'kirmizi', 'siyah', 'turkuaz'][Math.floor(r() * 4)]]);
      for (const c of [R, Y]) { c.strokeStyle = c === R ? BOYA.siyah : '#303030'; c.lineWidth = 3; c.strokeRect(sx - 0.18 * m, Yk(4.42), 0.36 * m, 3.34 * m); }
    });
    // yazı kuşağı ve saçak
    serit(4.5, 4.56, 'altin', 165); serit(5.06, 5.12, 'altin', 165); for (let i = 0; i < 14; i++) glif(R, Y, Math.floor(r() * 22), (i + 0.5) * N / 14 - 0.2 * m, Yk(5.0), 0.4 * m, BOYA[['lacivert', 'kirmizi', 'yesil', 'siyah'][i % 4]]);
    for (let i = 0; i < 30; i++) { const x = (i + 0.5) * N / 30; for (const c of [R, Y]) { c.fillStyle = c === R ? BOYA[['mavi', 'kirmizi', 'yesil'][i % 3]] : '#a2a2a2'; c.beginPath(); c.moveTo(x - 22, Yk(5.16)); c.lineTo(x - 22, Yk(5.5)); c.quadraticCurveTo(x - 30, Yk(5.72), x, Yk(5.9)); c.quadraticCurveTo(x + 30, Yk(5.72), x + 22, Yk(5.5)); c.lineTo(x + 22, Yk(5.16)); c.fill(); } R.fillStyle = BOYA.hardal; R.fillRect(x - 22, Yk(5.52), 44, 10); R.beginPath(); R.arc(x, Yk(5.66), 10, 0, 7); R.fill(); }
    return [R, Y];
  }
  // ---------- Yazıt duvarı: 4 x 4 m, sekiz sütun hiyeroglif ----------
  function yazitCiz() {
    const N = 1024, b = N / 8, [R, Y] = tuvalCift(N, N), r = rast(3);
    for (let i = 0; i < 8; i++) {
      for (const c of [R, Y]) { c.fillStyle = c === R ? 'rgba(40,26,16,.9)' : '#2c2c2c'; c.fillRect(i * b - 2, 0, 4, N); }
      for (let k = 0; k < 8; k++) { const iki = r() < 0.35, renk = () => BOYA[['mavi', 'kirmizi', 'siyah', 'turkuaz', 'hardal', 'yesil'][Math.floor(r() * 6)]]; if (iki) { glif(R, Y, Math.floor(r() * 22), i * b + 8, k * b + 34, b * 0.45, renk()); glif(R, Y, Math.floor(r() * 22), i * b + b * 0.5, k * b + 34, b * 0.45, renk()); } else glif(R, Y, Math.floor(r() * 22), i * b + b * 0.13, k * b + b * 0.12, b * 0.76, renk()); }
    }
    return [R, Y];
  }
  const dokuYap = c => { const t = new T.CanvasTexture(c.canvas); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData = { paylasimli: true }; return t; };
  const cizim = {}; const al = ad => (cizim[ad] ??= (ad === 'alay' ? alayCiz() : yazitCiz()).map(dokuYap));

  // ---------- Tarifler ----------
  const OYMA = k => ({ ao: 5, u: () => { const [r, y] = al(k); return { tRes: { value: r }, tYuk: { value: y } }; }, y: /* glsl */`
uniform sampler2D tYuk;
vec4 y( vec2 u ) {
	float g = texture2D( tYuk, u ).r - 0.5, n = fbm( u, vec2( 18.0 ), 6, 1.0 ), dk = smoothstep( 0.60, 0.665, fbm( u + ( n - 0.5 ) * 0.05, vec2( 5.0 ), 6, 3.0 ) );
	float cat = smoothstep( 0.90, 0.985, sirt( u + ( n - 0.5 ) * 0.04, vec2( 3.0 ), 5, 6.0 ) );
	return vec4( mix( g * 0.034 + n * 0.006 + fbm( u, vec2( 90.0 ), 4, 2.0 ) * 0.003, -0.016 + n * 0.026, dk ) - cat * 0.007, g + 0.5, dk, cat ); }`, b: /* glsl */`
uniform sampler2D tRes;
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	vec4 r = texture2D( tRes, u ); float n = fbm( u, vec2( 6.0 ), 6, 11.0 ), k = fbm( u, vec2( 4.0 ), 5, 14.0 );
	vec3 siva = mix( R( 188.0, 150.0, 98.0 ), R( 228.0, 198.0, 148.0 ), n ), tas = mix( R( 132.0, 98.0, 62.0 ), R( 184.0, 144.0, 96.0 ), fbm( u, vec2( 30.0 ), 5, 15.0 ) );
	float as = smoothstep( 0.27, 0.58, fbm( u, vec2( 9.0 ), 6, 21.0 ) + 0.10 ) * ( 0.62 + 0.38 * smoothstep( 0.32, 0.62, gk( u, vec2( 170.0 ), 22.0 ) ) );
	c = mix( siva, pow( r.rgb, vec3( 2.2 ) ) * ( 0.78 + 0.45 * n ), r.a * as ); c = mix( c, R( 96.0, 74.0, 52.0 ), smoothstep( 0.58, 0.80, k ) * 0.4 );
	c = mix( c, tas, h.z ); c *= ( 1.0 - 0.5 * h.w ) * mix( 0.50, 1.0, smoothstep( 0.16, 0.46, h.y ) ); p = mix( 0.80, 0.95, h.z ); e = 0.0; }` });
  Object.assign(Doku.TARIF, {
    alay: { olcek: 6, boy: 2, ...OYMA('alay') }, yazit: { olcek: 4, boy: 1.5, ...OYMA('yazit') },
    // piramidin iri taş blokları
    piramit: { olcek: 4, boy: 2, ao: 6, y: /* glsl */`
vec4 y( vec2 u ) {
	vec2 p = u * 4.0; float k = p.y / 0.8, s = mod( floor( k ), 5.0 ), f = fract( k ), kx = p.x / 1.33333 + 0.5 * mod( s, 2.0 ) + h12( vec2( s, 5.0 ) ) * 0.2, fx = fract( kx ), id = mod( floor( kx ), 3.0 ) + s * 3.0;
	float n = fbm( u, vec2( 20.0 ), 6, 1.0 ), n2 = fbm( u, vec2( 6.0 ), 5, 2.0 ), d = min( min( f, 1.0 - f ) * 0.8, min( fx, 1.0 - fx ) * 1.33333 ); d += ( n - 0.52 ) * 0.06 * smoothstep( 0.35, 0.75, n2 + 0.1 );
	float t = smoothstep( 0.002, 0.018, d ), yv = smoothstep( 0.0, 0.10, d ), cat = smoothstep( 0.87, 0.97, sirt( u + ( n2 - 0.5 ) * 0.06, vec2( 3.0, 2.0 ), 4, 7.0 ) ) * step( 0.6, h12( vec2( id, 2.0 ) ) );
	vec4 g = vor( u, vec2( 46.0 ), 5.0 ); float cuk = smoothstep( 0.42, 0.10, g.x ) * step( 0.90, g.z ) * smoothstep( 0.50, 0.70, n2 );
	return vec4( t * 0.022 + yv * 0.014 + ( h12( vec2( id, 3.0 ) ) - 0.5 ) * 0.024 * t + n * 0.016 + gk( u, vec2( 12.0, 240.0 ), 4.0 ) * 0.0018 - cat * 0.010 - cuk * 0.008, t, h12( vec2( id, 9.0 ) ), max( cat, cuk * 0.7 ) ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 4.0 ), 6, 11.0 ), s = fbm( u + n * 0.03, vec2( 2.0, 20.0 ), 5, 12.0 ), k = fbm( u, vec2( 5.0 ), 6, 13.0 );
	c = mix( R( 142.0, 104.0, 64.0 ), R( 214.0, 174.0, 118.0 ), sat( n * 0.5 + s * 0.45 + ( h.z - 0.5 ) * 0.5 ) ); c = mix( c, R( 108.0, 84.0, 60.0 ), smoothstep( 0.54, 0.8, k ) * 0.5 );
	c *= 0.86 + 0.28 * gk( u, vec2( 260.0 ), 14.0 ); c *= mix( 0.52, 1.0, h.y ) * ( 1.0 - 0.35 * h.w ); p = 0.93; e = 0.0; }` },
    // kum dolmuş zemin taşları
    zeminp: { olcek: 4, boy: 2, ao: 5, y: /* glsl */`
vec4 y( vec2 u ) {
	vec2 p = u * 4.0; float s = mod( floor( p.y ), 4.0 ), kx = p.x / 1.33333 + 0.5 * mod( s, 2.0 ), fx = fract( kx ), fy = fract( p.y ), id = mod( floor( kx ), 3.0 ) + s * 3.0;
	float n = fbm( u, vec2( 16.0 ), 6, 1.0 ), d = min( min( fy, 1.0 - fy ), min( fx, 1.0 - fx ) * 1.33333 ) + ( n - 0.5 ) * 0.05, t = smoothstep( 0.004, 0.03, d );
	float tas = t * 0.020 + ( h12( vec2( id, 3.0 ) ) - 0.5 ) * 0.016 * t + n * 0.010 + fbm( u, vec2( 90.0 ), 4, 3.0 ) * 0.003;
	float ky = fbm( u, vec2( 3.0 ), 5, 7.0 ), kum = 0.010 + ( ky - 0.5 ) * 0.075 + sirt( u + n * 0.02, vec2( 16.0, 8.0 ), 2, 8.0 ) * 0.004; float m = smoothstep( -0.003, 0.004, kum - tas );
	return vec4( max( tas, kum ), t, h12( vec2( id, 9.0 ) ), m ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 5.0 ), 6, 11.0 ), g = gk( u, vec2( 300.0 ), 14.0 ); c = mix( R( 146.0, 114.0, 78.0 ), R( 206.0, 168.0, 120.0 ), sat( n * 0.7 + ( h.z - 0.3 ) * 0.4 ) ); c *= mix( 0.45, 1.0, h.y ) * ( 0.88 + 0.24 * g );
	c = mix( c, mix( R( 186.0, 146.0, 92.0 ), R( 222.0, 186.0, 130.0 ), fbm( u, vec2( 40.0 ), 4, 16.0 ) ) * ( 0.85 + 0.3 * g ), h.w ); p = mix( 0.72, 0.96, max( h.w, n ) ); e = h.w; }` },
    // cilalı siyah granit, altın derz
    granitz: { olcek: 4, boy: 1.5, ao: 2, y: /* glsl */`
vec4 y( vec2 u ) { vec2 p = u * 2.0, f = fract( p ), a = min( f, 1.0 - f ); float d = min( a.x, a.y ) * 2.0, der = 1.0 - smoothstep( 0.022, 0.028, d ), n = fbm( u, vec2( 60.0 ), 5, 1.0 ); vec4 g = vor( u, vec2( 190.0 ), 2.0 );
	return vec4( n * 0.0006 - der * 0.001 + fbm( u, vec2( 5.0 ), 3, 3.0 ) * 0.003, g.z, n, der ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float k = h12( vec2( floor( h.y * 97.0 ), 3.0 ) ), cz = smoothstep( 0.62, 0.90, sirt( u, vec2( 40.0, 46.0 ), 4, 5.0 ) ) * 0.25, t = smoothstep( 0.46, 0.72, fbm( u, vec2( 4.0 ), 6, 8.0 ) );
	c = mix( R( 20.0, 19.0, 22.0 ), R( 58.0, 50.0, 48.0 ), step( 0.72, k ) ); c = mix( c, R( 118.0, 74.0, 58.0 ), step( 0.93, k ) ); c = mix( c, R( 236.0, 176.0, 74.0 ), h.w ); c = mix( c, R( 168.0, 132.0, 88.0 ), t * 0.30 ); p = 0.16 + cz + t * 0.42; e = h.w; }` },
    // gece mavisi tavan, altın yıldızlar
    yildiz: { olcek: 3, boy: 1.5, ao: 3, y: /* glsl */`
vec4 y( vec2 u ) { vec2 p = u * 8.0, q = fract( p + vec2( 0.5 * mod( floor( p.y ), 2.0 ), 0.0 ) ) - 0.5; float a = atan( q.x, q.y ), r = length( q ), k = cos( floor( 0.5 + a / 1.2566 ) * 1.2566 - a ) * r, s = 1.0 - smoothstep( 0.10, 0.125, mix( k, r, 0.35 ) ), n = fbm( u, vec2( 14.0 ), 6, 1.0 );
	float dk = smoothstep( 0.665, 0.71, fbm( u + n * 0.03, vec2( 5.0 ), 6, 3.0 ) ); return vec4( s * 0.003 + n * 0.006 - dk * 0.014, s, dk, n ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float n = fbm( u, vec2( 7.0 ), 6, 9.0 ); c = mix( R( 20.0, 30.0, 74.0 ), R( 46.0, 68.0, 128.0 ), n ); c = mix( c, R( 236.0, 190.0, 88.0 ) * ( 0.7 + 0.5 * n ), h.y * smoothstep( 0.30, 0.50, n + 0.06 ) ); c = mix( c, R( 168.0, 130.0, 86.0 ), h.z ); p = 0.78; e = h.y * ( 1.0 - h.z ); }` },
    // dövme altın / tunç (renk malzemeden gelir)
    altin: { olcek: 0.8, boy: 1, ao: 2, y: /* glsl */`
vec4 y( vec2 u ) { vec4 v = vor( u, vec2( 26.0 ), 1.0 ); float n = fbm( u, vec2( 8.0 ), 6, 2.0 ); return vec4( v.x * v.x * 0.0009 + n * 0.0016, n, v.z, 0.0 ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float k = smoothstep( 0.52, 0.78, fbm( u, vec2( 5.0 ), 6, 5.0 ) ); c = vec3( 0.86 + 0.14 * h.y ) * ( 1.0 - 0.42 * k ); p = 0.24 + 0.34 * k + 0.12 * fbm( u, vec2( 90.0, 20.0 ), 4, 6.0 ); e = 1.0 - k * 0.3; }` },
    dalga: { olcek: 3, boy: 0.5, ao: 1, y: 'vec4 y( vec2 u ) { return vec4( fbm( u, vec2( 7.0 ), 5, 1.0 ) * 0.10 + sirt( u, vec2( 5.0 ), 4, 2.0 ) * 0.05, 0.0, 0.0, 0.0 ); }', b: 'void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { c = vec3( 1.0 ); p = 1.0; e = 0.0; }' },
  });
  return { GLIF, BOYA, glif, tuvalCift, rast };
})();
