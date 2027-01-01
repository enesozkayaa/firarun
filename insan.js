// =============================================================
// Zarena Savaşları - İNSAN (gerçekçi oyuncu modeli)
// Beden, baş, eller ve kumaş kıyafetler model.js'ten açılır; sert parçalar esya3b.js'ten gelir;
// bütün hareketi (yürüyüş, dövüş, düşüş) hareket.js hesaplar.
// Karakter +z yönüne bakar, sol tarafı +x. Ölçüler metre.
// =============================================================

const Insan = (() => {
  const T = THREE, PI = Math.PI;
  const TENLER = [0xf0c8a0, 0xdcab80, 0xc48a5a, 0x8d5a34, 0xf8dcc4];
  const TEN = [0xd9a27c, 0xc48d68, 0xa5744c, 0x6d4530, 0xe6b596].map(r => new T.Color(r));       // ışık altında doğal duran ten renkleri
  const RENKLER = [0xe8483a, 0x2f7de0, 0x3fbf4a, 0xffc21a, 0xa04ae0, 0xff7ab8, 0x1ac8c8, 0xff8a1a, 0x8a5a2a, 0xf4f4f4];
  const RENK_AD = ['Kırmızı', 'Mavi', 'Yeşil', 'Sarı', 'Mor', 'Pembe', 'Turkuaz', 'Turuncu', 'Kahve', 'Beyaz'];
  const SACLAR = [0x1c110a, 0x3a2412, 0x0d0c0c, 0x6b4220, 0xa8823e];
  const bezRengi = r => { const c = new T.Color(r), h = {}; c.getHSL(h); return new T.Color().setHSL(h.h, Math.min(0.78, h.s * 0.82), Math.min(0.80, h.l * 0.80)); };       // kumaş boyası gibi: biraz solgun

  // ================= İskelet =================
  const ISK = (() => {
    const I = Model.iskelet, J = I.J, V = a => new T.Vector3(...a), ay = (v, r) => (r ? new T.Vector3(-v.x, v.y, v.z) : v.clone());
    const KNO = Object.fromEntries(I.kemik.map((k, i) => [k, i])), yer = [], don = [], X = new T.Vector3(), m = new T.Matrix4();
    const dik = (y, z) => { const Y = y.clone().normalize(), Z = z.clone().addScaledVector(Y, -z.dot(Y)).normalize(); X.crossVectors(Y, Z); m.makeBasis(X, Y, Z); return new T.Quaternion().setFromRotationMatrix(m); };
    const kolY = V(I.kolY), onY = V(I.onY), elT = V(I.elT), ILERI = new T.Vector3(0, 0, 1);
    I.kemik.forEach(k => {
      const r = k.endsWith('R'), ad = /[LR]$/.test(k) ? k.slice(0, -1) : k, eklem = { kol: 'omuz', on: 'dirsek', onT: 'dirsek', el: 'elBilek', baldir: 'diz', ayak: 'bilek' }[ad] || ad;
      yer.push(ay(V(J[eklem]), r));
      let q = new T.Quaternion();
      if (ad === 'kol') q = dik(ay(kolY, r).negate(), ILERI); else if (ad === 'on' || ad === 'onT' || ad === 'el') q = dik(ay(onY, r).negate(), ay(elT, r));
      else if (ad === 'uyluk') q = dik(ay(V(J.uyluk).sub(V(J.diz)), r), ILERI); else if (ad === 'baldir') q = dik(ay(V(J.diz).sub(V(J.bilek)), r), ILERI);
      don.push(q);
    });
    const ters = I.kemik.map((k, i) => new T.Matrix4().compose(yer[i], don[i], new T.Vector3(1, 1, 1)).invert());
    return { I, J, KNO, kemik: I.kemik, yer, don, ters, L: { kol: V(J.omuz).distanceTo(V(J.dirsek)), on: V(J.dirsek).distanceTo(V(J.elBilek)), uyluk: V(J.uyluk).distanceTo(V(J.diz)), baldir: V(J.diz).distanceTo(V(J.bilek)) }, tutus: [new T.Vector3(-0.0245, -0.066, 0), new T.Vector3(0.0245, -0.066, 0)] };
  })();
  const K = ISK.KNO;

  // ================= Geometri yardımcıları =================
  const N16 = (a, n) => { const b = new T.BufferAttribute(a, n, true); return b; };
  // uv'si olmayan parça için: bağlama duruşunda en çok baktığı eksene göre düz izdüşüm (köşeler bölünür)
  function kutuUv(m) {
    const kim = new Map(), P = [], asil = [], U = [], I = new Array(m.I.length), al = (v, e, s) => { const k = v * 8 + e * 2 + (s > 0 ? 1 : 0); let q = kim.get(k); if (q === undefined) { q = asil.length; kim.set(k, q); asil.push(v); const x = m.P[v * 3], y = m.P[v * 3 + 1], z = m.P[v * 3 + 2]; if (e === 0) U.push(z * -s + 0.31, y); else if (e === 1) U.push(x, z * s + 0.17); else U.push(x * s, y + 0.05); } return q; };
    for (let t = 0; t < m.I.length; t += 3) { let nx = 0, ny = 0, nz = 0; for (let e = 0; e < 3; e++) { const v = m.I[t + e] * 4; nx += m.N[v]; ny += m.N[v + 1]; nz += m.N[v + 2]; } const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), e = ax > ay && ax > az ? 0 : ay > az * 1.15 ? 1 : 2, s = [nx, ny, nz][e]; for (let j = 0; j < 3; j++) I[t + j] = al(m.I[t + j], e, s); }
    const n = asil.length, r = { n, P: new Float32Array(n * 3), N: new Int16Array(n * 4), K: new Uint8Array(n * 4), W: new Uint8Array(n * 4), M: new Uint8Array(n * 4), U: Float32Array.from(U), I, u: m.u, u1: m.u1, asil: Int32Array.from(asil) };
    asil.forEach((v, i) => { for (let e = 0; e < 3; e++) r.P[i * 3 + e] = m.P[v * 3 + e]; for (let e = 0; e < 4; e++) { r.N[i * 4 + e] = m.N[v * 4 + e]; r.K[i * 4 + e] = m.K[v * 4 + e]; r.W[i * 4 + e] = m.W[v * 4 + e]; r.M[i * 4 + e] = m.M[v * 4 + e]; } });
    return r;
  }
  // sağ taraf için aynala: x ters, kemikler L→R, üçgen yönü ters
  const AYNA_K = ISK.kemik.map((k, i) => (k.endsWith('L') ? K[k.slice(0, -1) + 'R'] : k.endsWith('R') ? K[k.slice(0, -1) + 'L'] : i));
  function aynala(m) {
    const r = { ...m, P: Float32Array.from(m.P), N: Int16Array.from(m.N), K: Uint8Array.from(m.K, k => AYNA_K[k]), U: m.U ? Float32Array.from(m.U) : null, I: Array.from(m.I) };
    for (let i = 0; i < m.n; i++) { r.P[i * 3] *= -1; r.N[i * 4] *= -1; if (r.U) r.U[i * 2] *= -1; } for (let t = 0; t < r.I.length; t += 3) { const q = r.I[t + 1]; r.I[t + 1] = r.I[t + 2]; r.I[t + 2] = q; } return r;
  }
  // birkaç parçayı tek köşe deposunda topla → { ozellikler, dilim:[{b (ilk köşe), m}] }
  function depola(L) {
    const n = L.reduce((t, m) => t + m.n, 0), P = new Float32Array(n * 3), N = new Int16Array(n * 4), U = new Float32Array(n * 2), Ke = new Uint8Array(n * 4), W = new Uint8Array(n * 4), M = new Uint8Array(n * 4); let b = 0; const dilim = [];
    L.forEach(m => { P.set(m.P, b * 3); N.set(m.N, b * 4); if (m.U) U.set(m.U, b * 2); Ke.set(m.K, b * 4); W.set(m.W, b * 4); M.set(m.M, b * 4); dilim.push({ b, m }); b += m.n; });
    const o = { position: new T.BufferAttribute(P, 3), normal: N16(N, 4), uv: new T.BufferAttribute(U, 2), skinIndex: new T.BufferAttribute(Ke, 4), skinWeight: N16(W, 4), zM: N16(M, 4) };
    return { o, n, dilim };
  }
  const KURE = new T.Sphere(new T.Vector3(0, 1, 0), 3);
  function geoYap(o, I, n, yakin) { const g = new T.BufferGeometry(); Object.entries(o).forEach(([k, a]) => g.setAttribute(k, a)); g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.boundingSphere = KURE; g.userData.yakin = yakin; g.userData.uzak = I.length - yakin; g.setDrawRange(0, yakin); return g; }

  // ================= Ten =================
  const TEN_VERT = '#include <begin_vertex>\n\tvZM = zM; vBag = position;';
  const TEN_FRAG = /* glsl */`
	float zBol = vZM.w * 255.0, zAx = abs( vBag.x );
	zOyuk *= mix( 0.30, 1.0, vZM.x );
	vec4 zLek = texture2D( zGurultu, vBag.xy * 1.7 + vBag.z * vec2( 1.3, 0.9 ) ), zLek2 = texture2D( zGurultu, vBag.zy * 7.0 + vBag.x * vec2( 5.0, 3.0 ) );
	if ( zBol > 232.0 && zBol < 245.0 && length( vec3( zAx, vBag.yz ) - vec3( 0.0318, 1.6955, 0.0705 ) ) < 0.0145 ) {
		// göz: beyaz, iris, göz bebeği, ıslak parlaklık
		vec3 zg = normalize( vec3( zAx, vBag.yz ) - vec3( 0.0318, 1.6955, 0.0705 ) ); float zgr = length( zg.xy - vec2( zBakis.x * sign( vBag.x ), zBakis.y ) - vec2( -0.03, -0.02 ) );
		vec3 zak = mix( vec3( 0.74, 0.70, 0.66 ), vec3( 0.62, 0.34, 0.28 ), smoothstep( 0.45, 0.95, abs( zg.x ) ) * 0.55 );
		float zcz = texture2D( zGurultu, vec2( atan( zg.y - zBakis.y, zg.x ) * 1.9, zgr * 0.35 ) ).b;
		vec3 zir = zGoz * ( 0.45 + 1.25 * zcz ) * ( 0.75 + 0.7 * smoothstep( 0.20, 0.42, zgr ) );
		zir = mix( zir, zir * 0.22, smoothstep( 0.38, 0.47, zgr ) ); zir = mix( vec3( 0.004 ), zir, smoothstep( 0.165, 0.195, zgr ) );
		vec3 zgz = mix( zir, zak, smoothstep( 0.45, 0.50, zgr ) );
		// göz kapağı ve kirpik (zKirp: 0 açık, 1 kapalı)
		float zust2 = mix( 0.30, -0.52, zKirp ) - 0.30 * zg.x * zg.x + 0.05 * zg.x, zalt2 = -0.46 + 0.16 * zg.x * zg.x;
		zgz *= 1.0 - 0.70 * smoothstep( zust2 - 0.42, zust2, zg.y ); float zkp = max( smoothstep( zust2 - 0.015, zust2 + 0.015, zg.y ), smoothstep( zalt2 + 0.015, zalt2 - 0.015, zg.y ) ), zkr = smoothstep( 0.11, 0.0, abs( zg.y - zust2 - 0.03 ) );
		diffuseColor.rgb = mix( zgz, diffuseColor.rgb * vec3( 0.80, 0.62, 0.56 ) * ( 1.0 - 0.86 * zkr ), zkp ); roughnessFactor = mix( 0.07, 0.62, zkp );
	} else {
		vec3 zt = diffuseColor.rgb; float zkiz = vZM.y;
		zt *= mix( vec3( 1.0 ), vec3( 0.90, 0.80, 0.78 ), smoothstep( 0.35, 0.72, zLek.g ) * 0.55 );
		zt = mix( zt, zt * vec3( 1.10, 0.68, 0.62 ), zkiz * 0.62 + 0.18 * smoothstep( 0.55, 0.8, zLek2.r ) );
		float zyag = 0.0;
		if ( zBol < 220.0 ) {
			float zsac = vZM.z, zskl = min( 1.0, vZM.w * 255.0 / 199.0 ) * smoothstep( 1.535, 1.555, vBag.y );
			// kaş
			float zkx = ( zAx - 0.0300 ) / 0.0200, zky = vBag.y - ( 1.7150 + 0.0034 * ( 1.0 - ( zkx - 0.35 ) * ( zkx - 0.35 ) * 1.3 ) ), zkw = 0.0046 * ( 1.0 - 0.45 * smoothstep( 0.1, 1.0, zkx ) );
			float ztl = texture2D( zGurultu, vec2( zAx * 22.0 - vBag.y * 9.0, vBag.y * 40.0 + zAx * 16.0 ) ).b;
			float zkas = smoothstep( 1.05, 0.70, abs( zkx ) ) * smoothstep( zkw, zkw * 0.35, abs( zky ) + ( ztl - 0.5 ) * 0.0036 ) * step( 0.03, vBag.z );
			zt = mix( zt, zSac * 0.55, zkas * 0.90 );
			// kirpik dibi / göz çukuru gölgesi
			vec2 zgk = ( vec2( zAx, vBag.y ) - vec2( 0.0318, 1.6950 ) ) / vec2( 0.0155, 0.0072 ); float zgd = length( zgk );
			zt *= mix( vec3( 1.0 ), vec3( 0.50, 0.36, 0.34 ), smoothstep( 1.32, 0.85, zgd ) * step( 0.045, vBag.z ) * 0.75 );
			// dudak
			float zdu = 0.0322, zdx = zAx / zdu, zust = 1.6438 - 0.0014 * smoothstep( 0.20, 0.0, zdx ) - 0.0102 * zdx * zdx, zalt = 1.6198 + 0.0112 * zdx * zdx;
			float zdd = smoothstep( 0.0, 0.0022, zust - vBag.y ) * smoothstep( 0.0, 0.0026, vBag.y - zalt ) * smoothstep( 1.0, 0.86, zdx ) * step( 0.055, vBag.z );
			zt = mix( zt, zt * vec3( 0.90, 0.66, 0.63 ), zdd ); zyag += zdd * 0.35;
			zt *= 1.0 - 0.55 * zdd * smoothstep( 0.0016, 0.0, abs( vBag.y - 1.6322 ) );
			// kirli sakal ve kazınmış saç
			float zkt = texture2D( zGurultu, vMapUv * 3.0 ).b * 0.5 + texture2D( zGurultu, vMapUv * 7.3 ).b * 0.5;
			zt = mix( zt, mix( zt, zSac, 0.72 ), zSacVar.x * zsac * smoothstep( 0.10, 0.75, zkt + zsac * 0.42 ) );
			zt = mix( zt, mix( zt * vec3( 0.80, 0.84, 0.90 ), zSac, 0.42 ), zSacVar.y * zskl * smoothstep( 0.15, 0.80, zkt + zskl * 0.28 ) * ( 1.0 - zdd ) );
			zyag += 0.22 * smoothstep( 0.028, 0.0, zAx ) * step( 1.66, vBag.y ) * ( 1.0 - zsac );
		}
		// toz ve ter
		float ztoz = zToza * ( 0.35 + smoothstep( 0.75, 0.05, vBag.y ) * 0.9 ) * smoothstep( 0.30, 0.68, zLek.g * 0.6 + zLek2.g * 0.4 );
		zt = mix( zt, zToz * 1.05, clamp( ztoz, 0.0, 0.62 ) ); roughnessFactor = mix( roughnessFactor, 0.92, clamp( ztoz * 1.4, 0.0, 0.9 ) );
		roughnessFactor *= 1.0 - zyag - 0.20 * zTer * smoothstep( 0.45, 0.72, zLek.r ) * smoothstep( 1.0, 1.4, vBag.y );
		diffuseColor.rgb = zt;
	}
`;
  function tenMalzeme(renk, sac, goz) {
    const u = { zSac: { value: new T.Color(sac) }, zGoz: { value: new T.Color(goz) }, zBakis: { value: new T.Vector2() }, zKirp: { value: 0 }, zSacVar: { value: new T.Vector2(1, 0.4) }, zToza: { value: 0.35 }, zTer: { value: 1 } };
    const m = Doku.mat('ten', { puruz: 0.98, normal: 0.75, u, anahtar: 'insanten3', ekDerle(sh) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 zM; varying vec4 vZM; varying vec3 vBag;').replace('#include <begin_vertex>', TEN_VERT);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vZM; varying vec3 vBag; uniform vec3 zSac, zGoz; uniform vec2 zBakis, zSacVar; uniform float zToza, zTer, zKirp;').replace('#include <lights_physical_fragment>', TEN_FRAG + '\n#include <lights_physical_fragment>');
    } });
    m.defines.ZTEN = 1; m.color.copy(renk); m.userData.kendi = true; return m;
  }

  // ================= Kıyafet malzemesi: maskeli bölgeler + bağlama duruşuna boyanan desen =================
  // bol: { 1..7: { r: renk, p: pürüz, m: metal, d: dokunun etkisi } } ; desen: GLSL (vBag, vZM, vMapUv, zBolge; diffuseColor/roughnessFactor/metalnessFactor değiştirir)
  const depo = new Map();
  // Kıyafetin altından ten görünmesin: kumaş derinlikte biraz öne alınır (ekrandaki yeri değişmez). Dar kıyafete 5 mm yeter, etek gibi sallananlara daha çok.
  // alt: çok öne alma yalnız belden aşağıda, gövdede az, kol ağzında hiç (kollu uzun giysiler); yoksa kol ağzı elin ve silahın üstüne çizilir
  const KAT = (k, alt) => `#include <project_vertex>\n\t{ vec4 zkq = projectionMatrix * vec4( mvPosition.xyz * ( 1.0 - ${alt ? `mix( ${k.toFixed(4)}, mix( 0.030, 0.005, smoothstep( 0.42, 0.50, abs( vBag.x ) ) ), smoothstep( 0.90, 1.0, vBag.y ) )` : k.toFixed(4)} / max( length( mvPosition.xyz ), 0.2 ) ), 1.0 ); gl_Position.z = zkq.z / zkq.w * gl_Position.w; }`;
  function kumasMalzeme(ad, tarif, o = {}) {
    if (ad && depo.has(ad)) return depo.get(ad);
    if (tarif === 'kumas' && o.olcek === undefined) o = { ...o, olcek: 0.45 };        // iplikler gerçek boyuna yakın (yakından bakınca dokuma görünür)
    const R = [], P = []; for (let i = 0; i < 8; i++) { const b = o.bol?.[i]; R.push(new T.Color(b?.r ?? 0xffffff)); P.push(new T.Vector4(b?.p ?? -1, b?.m ?? 0, b?.d ?? 1, b?.i ?? 0)); }
    const des = o.desen || '', bolVar = !!o.bol, an = 'kiyafet' + (bolVar ? 'b' : '') + (o.ao ?? 0.32) + des.length + ':' + [...des].reduce((t, c) => (t * 31 + c.charCodeAt(0)) | 0, 7) + (o.titre ? 't' : '') + (o.kat ? 'k' + o.kat : '') + (o.katAlt ? 'a' : '');
    const m = Doku.mat(tarif, { renk: 0xffffff, puruz: o.puruz ?? 1, metal: o.metal ?? 0, normal: o.normal ?? 1, olcek: o.olcek, cift: o.cift ?? true, gecir: o.gecir, maske: o.maske, pas: o.pas, fizik: o.fizik, ek: o.ek, anahtar: an, u: { zBR: { value: R }, zBP: { value: P }, zRenk2: { value: new T.Color(o.renk2 ?? 0xffffff) }, zRenk3: { value: new T.Color(o.renk3 ?? 0x222222) }, zToza: { value: o.toz ?? 0.5 }, zOlc: { value: Doku.pisir(tarif).olcek * (o.olcek ?? 1) }, ...(o.u || {}) }, ekDerle(sh) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 zM; varying vec4 vZM; varying vec3 vBag;').replace('#include <begin_vertex>', TEN_VERT).replace('#include <project_vertex>', KAT(o.kat ?? 0.005, o.katAlt));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vZM; varying vec3 vBag; uniform vec3 zBR[ 8 ]; uniform vec4 zBP[ 8 ]; uniform vec3 zRenk2, zRenk3; uniform float zToza, zOlc;\nfloat zCiz( float a, float b, float x ) { float w = fwidth( x ) + 1e-5; return smoothstep( a - w, a + w, x ) - smoothstep( b - w, b + w, x ); }' + (o.on || '')).replace('#include <lights_physical_fragment>', `
	zOyuk *= mix( ${(o.ao ?? 0.32).toFixed(2)}, 1.0, vZM.x ); vec2 zm = vMapUv * zOlc;
	int zBolge = int( step( 0.5, vZM.y ) + 2.0 * step( 0.5, vZM.z ) + 4.0 * step( 0.5, vZM.w ) + 0.5 );
	${bolVar ? `if ( zBolge > 0 && zBP[ zBolge ].x >= 0.0 ) { vec3 zdk = zRenkT.rgb / max( 0.02, dot( zRenkT.rgb, vec3( 0.333 ) ) ) * 0.0 + vec3( dot( zRenkT.rgb, vec3( 0.333 ) ) ); diffuseColor.rgb = zBR[ zBolge ] * mix( vec3( 1.0 ), clamp( zdk * 1.6, 0.35, 1.5 ), zBP[ zBolge ].z ); roughnessFactor = zBP[ zBolge ].x * mix( 1.0, zPuruz, 0.4 ); metalnessFactor = zBP[ zBolge ].y; totalEmissiveRadiance += zBR[ zBolge ] * zBP[ zBolge ].w; }` : ''}
	${des}
	{ vec4 zl = texture2D( zGurultu, vBag.xy * 1.9 + vBag.z * vec2( 1.1, 0.7 ) ); float zt = zToza * ( 0.10 + 0.85 * smoothstep( 0.60, 0.02, vBag.y ) ) * smoothstep( 0.30, 0.66, zl.g );
	  diffuseColor.rgb = mix( diffuseColor.rgb, zToz * 1.05, clamp( zt, 0.0, 0.7 ) ); roughnessFactor = mix( roughnessFactor, 0.94, clamp( zt * 1.3, 0.0, 0.9 ) ); metalnessFactor *= 1.0 - clamp( zt, 0.0, 0.7 ); }
	#include <lights_physical_fragment>`);
    } });
    m.color.copy(o.renk instanceof T.Color ? o.renk : new T.Color(o.renk ?? 0xffffff)); m.userData.paylasimli = !!ad; if (ad) depo.set(ad, m); return m;
  }

  // ================= Pişmiş parça geometrileri (paylaşılır) =================
  const geoDepo = new Map();
  // Koşarken kumaşın bacağı izlemesi (pişmiş ağırlıkların üstüne).
  // Bol paçalar: [kalçaya bağlılık alt, üst; ağın yarı eni; ağ yüksekliği]. Kumaş yakınından geçen kola değil kalçayla bacaklara bağlanır; ağın altında iki paça birbirinden ayrılır, iç dikişleri kapanır
  const PACA = { salvar: [0.74, 1.0, 0.07, 0.60], pant_bol: [0.76, 1.0, 0.05, 0.76], palyaco: [0.66, 0.96, 0.09, 0.52], sort: [0.78, 1.0, 0.05, 0.74] };
  // Etek ve bornoz: eteğin önü/arkası bacakla birlikte gider, bacak kumaşı delip çıkmaz
  const ETEK = { bornoz: [0.72, 0.97], etek: [0.72, 0.97] };
  const yum = (p, q, x) => { const t = Math.min(1, Math.max(0, (x - p) / (q - p))); return t * t * (3 - 2 * t); };
  function agirlikYaz(m, i, L) { L.sort((p, q) => q[1] - p[1]); L.length = Math.min(4, L.length); const t = L.reduce((p, q) => p + q[1], 0) || 1; let kal = 255; for (let k = 3; k >= 0; k--) { const v = k ? Math.round((L[k]?.[1] || 0) / t * 255) : kal; m.K[i * 4 + k] = L[k]?.[0] ?? 0; m.W[i * 4 + k] = v; kal -= v; } }
  function etekBagla(m, [a, b]) { for (let i = 0; i < m.n; i++) { const y = m.P[i * 3 + 1], L = []; if (y > b || Math.abs(m.P[i * 3]) > 0.36) continue; for (let k = 0; k < 4; k++) if (m.W[i * 4 + k]) L.push([m.K[i * 4 + k], m.W[i * 4 + k] * (m.K[i * 4 + k] === K.kalca ? yum(a, b, y) + 0.02 : 1)]); agirlikYaz(m, i, L); } }
  function pacaBagla(m, [a, b, d, ag]) {
    const P = m.P, n0 = m.n, I0 = m.I, yk = m.u * 3, Y = p => P[p * 3 + 1], iki = 65536, GR = { [K.kalca]: 0, [K.bel]: 0 }, B = ['uyluk', 'baldir', 'ayak', 'parmak'].map((k, g) => ['L', 'R'].map(y => { GR[K[k + y]] = g + 1; return K[k + y]; }));
    // adalar: sol paça (1), sağ paça (-1), bel (0): dikişlerden ayrı parçalar
    const u = Int32Array.from({ length: n0 }, (_, i) => i), bul = i => { while (u[i] !== i) i = u[i] = u[u[i]]; return i; }; for (let i = 0; i < yk; i += 3) { const p = bul(I0[i]); u[bul(I0[i + 1])] = p; u[bul(I0[i + 2])] = p; }
    const tx = new Float64Array(n0), tn = new Int32Array(n0), lo = new Float64Array(n0).fill(9), yan = new Int8Array(n0); for (let i = 0; i < n0; i++) { const g = bul(i); tx[g] += P[i * 3]; tn[g]++; lo[g] = Math.min(lo[g], Y(i)); } for (let i = 0; i < n0; i++) { const g = bul(i), x = tx[g] / tn[g]; yan[i] = lo[g] < ag - 0.05 && Math.abs(x) > 0.03 ? Math.sign(x) : 0; }
    // iç dikiş: her paçanın öteki paçaya değen ön ve arka kenarı bulunur, orta çizgiye çekilir (yırtık gibi görünmesin)
    const boy = k => Y(k[k.length - 1]) - Y(k[0]), DK = [1, -1].map(t => {
      const son = new Map(), say = new Set(), ic = p => Y(p) < ag + 0.03 && Math.abs(P[p * 3]) < 0.055; for (let i = 0; i < yk; i += 3) if (yan[I0[i]] === t) for (let k = 0; k < 3; k++) { const p = I0[i + k], q = I0[i + (k + 1) % 3]; if (ic(p) || ic(q)) say.add(p * iki + q); }
      for (const e of say) { const q = e % iki, p = (e - q) / iki; if (!say.has(q * iki + p)) { const L = son.get(p); if (L) L.push(q); else son.set(p, [q]); } }
      const kol = []; let z = null;
      while (son.size) { let p = -1; for (const q of son.keys()) if (!ic(q)) { p = q; break; } if (p < 0) p = son.keys().next().value; z = null; while (son.has(p)) { const L = son.get(p), q = L.pop(); if (!L.length) son.delete(p); if (ic(p)) { if (!z) kol.push(z = []); z.push(p); } else z = null; p = q; } }
      const dal = kol.flatMap(k => { const e = k.reduce((t, p, n) => (Y(p) < Y(k[t]) ? n : t), 0); return [k.slice(0, e + 1).reverse(), k.slice(e)]; }).filter(k => k.length > 2 && boy(k) > 0.03).sort((p, q) => boy(q) - boy(p)), oz = k => k.reduce((x, p) => x + P[p * 3 + 2], 0) / k.length;
      return [t, dal.find(k => oz(k) > 0), dal.find(k => oz(k) < 0)];
    }).filter(([, A, C]) => A && C);
    const ara = (C, y) => { let j = 0; while (j < C.length - 2 && Y(C[j + 1]) < y) j++; const p = C[j], q = C[j + 1], f = Math.min(1, Math.max(0, (y - Y(p)) / (Y(q) - Y(p) || 1))); return [P[p * 3] + (P[q * 3] - P[p * 3]) * f, P[p * 3 + 2] + (P[q * 3 + 2] - P[p * 3 + 2]) * f]; }, asagi = y => yum(ag - 0.05, ag - 0.16, y);
    for (let i = 0; i < n0; i++) { const t = yan[i]; if (t && Y(i) < ag + 0.02 && P[i * 3] * t < 0.003) P[i * 3] = 0.003 * t; }
    for (const [t, A, C] of DK) {
      for (const p of [...A, ...C]) P[p * 3] = 0.032 * t * asagi(Y(p));
      for (const h of A[0] === C[0] ? [[...C.slice(1).reverse(), ...A]] : [A, C]) for (let n = 0; n < 14; n++) for (let i = 1; i < h.length - 1; i++) for (let e = 1; e < 3; e++) P[h[i] * 3 + e] = (P[h[i - 1] * 3 + e] + 2 * P[h[i] * 3 + e] + P[h[i + 1] * 3 + e]) / 4;
      const z = [A, C].map(k => k.map(v => { const f = 0.13 * asagi(Y(v)); return P[v * 3 + 2] * (1 - f) + ara(k === A ? C : A, Y(v))[1] * f; })); [A, C].forEach((k, n) => k.forEach((v, i) => { P[v * 3 + 2] = z[n][i]; }));
    }
    // dikişin çevresindeki kumaş da yumuşar
    const ko = new Map(), kn = new Map(), sabit = new Uint8Array(n0), icte = v => Math.abs(P[v * 3]) < 0.055 && Y(v) < ag;
    for (let i = 0; i < yk; i += 3) { const L = [icte(I0[i]), icte(I0[i + 1]), icte(I0[i + 2])]; if (L[0] || L[1] || L[2]) for (let k = 0; k < 3; k++) { const j = (k + 1) % 3, p = I0[i + k], q = I0[i + j]; if (L[k]) (ko.get(p) || ko.set(p, new Set()).get(p)).add(q); if (L[j]) (ko.get(q) || ko.set(q, new Set()).get(q)).add(p); const e = p < q ? p * iki + q : q * iki + p; kn.set(e, (kn.get(e) || 0) + 1); } }
    for (const [e, n] of kn) if (n === 1) { const q = e % iki; sabit[q] = sabit[(e - q) / iki] = 1; }
    for (let n = 0; n < 10; n++) for (const [v, L] of ko) { const t = yan[v]; if (!t || sabit[v]) continue; let x = 0, y = 0, z = 0; for (const w of L) { x += P[w * 3]; y += P[w * 3 + 1]; z += P[w * 3 + 2]; } const s = L.size; P[v * 3] += (x / s - P[v * 3]) * 0.6; P[v * 3 + 1] += (y / s - P[v * 3 + 1]) * 0.6; P[v * 3 + 2] += (z / s - P[v * 3 + 2]) * 0.6; P[v * 3] = t * Math.max(P[v * 3] * t, 0.003 + 0.030 * asagi(Y(v))); }
    // kemik payları: bel kalçayla, paçalar kendi bacağıyla gider
    for (let i = 0; i < n0; i++) {
      const x = P[i * 3], y = Y(i), w = [0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) { const g = GR[m.K[i * 4 + k]]; if (g !== undefined) w[g] += m.W[i * 4 + k]; } let bc = w[1] + w[2] + w[3] + w[4]; if (!bc) bc = w[1] = 1;
      const G = yum(a, b, y), t = yan[i] || Math.sign(x), o = yum(-d, d, x), s = o + ((t > 0 ? 1 : 0) - o) * yum(ag + 0.005, ag - 0.09, y), L = [[K.kalca, G]]; for (let g = 1; g < 5; g++) if (w[g]) L.push([B[g - 1][0], (1 - G) * w[g] / bc * s], [B[g - 1][1], (1 - G) * w[g] / bc * (1 - s)]);
      agirlikYaz(m, i, L);
    }
    // ön ve arka kenarın arası kendi yuvarlaklığı olan kumaşla kapanır (paçalar ayrılınca içi boş görünmesin)
    let pu = 0, pp = 0; for (let i = 0; i < Math.min(yk, 900); i += 3) { const p = I0[i], q = I0[i + 1]; pu += Math.hypot(m.U[p * 2] - m.U[q * 2], m.U[p * 2 + 1] - m.U[q * 2 + 1]); pp += Math.hypot(P[p * 3] - P[q * 3], Y(p) - Y(q), P[p * 3 + 2] - P[q * 3 + 2]); }
    const ek = [], yeni = [], olc = pu / pp, koy = (as, x, y, z, ic) => { yeni.push([as, x, y, z, ic]); return n0 + yeni.length - 1; }, Yy = v => yeni[v - n0][2];
    for (const [t, A, C] of DK) {
      const dip = Math.min(Y(A[0]), Y(C[0])), kop = v => koy(v, P[v * 3], Y(v), P[v * 3 + 2]), a1 = A.map(kop), c1 = C.map(kop), ucgen = (p, q, r) => { if (t > 0) ek.push(p, r, q); else ek.push(p, q, r); };
      const ST = [a1, ...[0.2, 0.5, 0.8].map(f => A.map(v => { const y = Y(v), [cx, cz] = ara(C, y), az = P[v * 3 + 2]; return koy(v, P[v * 3] * (1 - f) + cx * f - t * 0.9 * f * (1 - f) * Math.abs(az - cz) * yum(ag - 0.02, ag - 0.14, y) * yum(dip - 0.02, dip + 0.16, y), y, az + (cz - az) * f, 1); }))];
      for (let k = 0; k < 3; k++) for (let i = 0; i < A.length - 1; i++) { ucgen(ST[k][i], ST[k + 1][i], ST[k][i + 1]); ucgen(ST[k][i + 1], ST[k + 1][i], ST[k + 1][i + 1]); }
      const o1 = ST[3]; let i = 0, j = 0; while (i < o1.length - 1 || j < c1.length - 1) { if (j >= c1.length - 1 || (i < o1.length - 1 && Yy(o1[i + 1]) < Yy(c1[j + 1]))) { ucgen(o1[i], c1[j], o1[i + 1]); i++; } else { ucgen(o1[i], c1[j], c1[j + 1]); j++; } }
    }
    for (let i = 0; i < n0; i++) if (Math.abs(P[i * 3]) < 0.05 && Y(i) < ag) m.M[i * 4] = Math.max(m.M[i * 4], 160);
    const N = n0 + yeni.length, buyut = (T2, k2, k) => { const y = new T2(N * k); y.set(m[k2]); return y; }; m.P = buyut(Float32Array, 'P', 3); m.N = buyut(Int16Array, 'N', 4); for (const k of ['K', 'W', 'M']) m[k] = buyut(Uint8Array, k, 4); m.U = buyut(Float32Array, 'U', 2); m.n = N;
    yeni.forEach(([as, x, y, z], j) => { const i = n0 + j; m.P.set([x, y, z], i * 3); for (const k of ['K', 'W', 'M']) for (let e = 0; e < 4; e++) m[k][i * 4 + e] = m[k][as * 4 + e]; m.M[i * 4] = Math.max(m.M[i * 4], 190); m.U.set([z * olc, y * olc], i * 2); });
    const I = new (N > 65535 ? Uint32Array : Uint16Array)(I0.length + ek.length * 2); I.set(I0.subarray(0, yk)); I.set(ek, yk); I.set(I0.subarray(yk), yk + ek.length); I.set(ek, I0.length + ek.length); m.I = I; m.u += ek.length / 3; m.u1 += ek.length / 3;
    // ışık: paçanın kenarı ile iç kumaş tek parça gibi aydınlanır
    const es = i => (i < n0 || yeni[i - n0][4] ? i : yeni[i - n0][0]), T3 = new Float64Array(N * 3), V = m.P;
    for (let i = 0; i < m.u * 3; i += 3) { const p = I[i] * 3, q = I[i + 1] * 3, r = I[i + 2] * 3; if (Math.abs(V[p]) > 0.14) continue; const ax = V[q] - V[p], ay = V[q + 1] - V[p + 1], az = V[q + 2] - V[p + 2], bx = V[r] - V[p], by = V[r + 1] - V[p + 1], bz = V[r + 2] - V[p + 2]; for (let k = 0; k < 3; k++) { const v = es(I[i + k]) * 3; T3[v] += ay * bz - az * by; T3[v + 1] += az * bx - ax * bz; T3[v + 2] += ax * by - ay * bx; } }
    for (let i = 0; i < N; i++) { const w = i >= n0 ? 1 : yan[i] ? (1 - yum(0.05, 0.085, Math.abs(V[i * 3]))) * (1 - yum(ag - 0.02, ag + 0.05, V[i * 3 + 1])) : 0; if (!w) continue; const g = es(i) * 3, L = w / (Math.hypot(T3[g], T3[g + 1], T3[g + 2]) || 1), e = (1 - w) / 32767, x = T3[g] * L + m.N[i * 4] * e, y = T3[g + 1] * L + m.N[i * 4 + 1] * e, z = T3[g + 2] * L + m.N[i * 4 + 2] * e, B2 = 32767 / (Math.hypot(x, y, z) || 1); m.N[i * 4] = Math.round(x * B2); m.N[i * 4 + 1] = Math.round(y * B2); m.N[i * 4 + 2] = Math.round(z * B2); }
  }
  // bol pantolon ve etekler yükleme ekranında hazırlanır; ilk giyilişte oyun takılmaz
  const onHazir = ad => { if (PACA[ad] || ETEK[ad]) parcaGeo(ad); };
  function parcaGeo(ad) {
    if (geoDepo.has(ad)) return geoDepo.get(ad);
    const m = Model.al(ad); if (!m) return null; if (PACA[ad]) pacaBagla(m, PACA[ad]); if (ETEK[ad]) etekBagla(m, ETEK[ad]);
    const L = [m]; if (m.sol) L.push(aynala(m)); const D = depola(L), I = []; for (const s of [0, 1]) for (const { b, m: q } of D.dilim) { const a = s ? q.u * 3 : 0, z = s ? (q.u + q.u1) * 3 : q.u * 3; for (let i = a; i < z; i++) I.push(q.I[i] + b); }
    const yakin = D.dilim.reduce((t, { m: q }) => t + q.u * 3, 0); let g;
    if (m.kemik) { const b = ISK.yer[K[m.kemik]]; for (let i = 0; i < m.n; i++) { D.o.position.array[i * 3] -= b.x; D.o.position.array[i * 3 + 1] -= b.y; D.o.position.array[i * 3 + 2] -= b.z; } g = geoYap({ position: D.o.position, normal: D.o.normal, uv: D.o.uv, zM: D.o.zM }, I, D.n, yakin); g.boundingSphere = null; g.computeBoundingSphere(); g.userData.kemik = m.kemik; }
    else g = geoYap(D.o, I, D.n, yakin);
    g.userData.paylasimli = true; g.userData.ortu = m.ortu; geoDepo.set(ad, g); return g;
  }
  // uzaklığa göre seyrek/sık üçgen listesi; gölge haritasında hep seyreği yeter
  function lodBagla(mesh) {
    const g = mesh.geometry, u = g.userData; if (!u.uzak) return mesh;
    mesh.userData.lod = 0; mesh.onBeforeRender = () => { if (mesh.userData.lod) g.setDrawRange(u.yakin, u.uzak); else g.setDrawRange(0, u.yakin); };
    mesh.onBeforeShadow = () => { if (mesh.userData.lod || mesh.userData.golgeUzak) g.setDrawRange(u.yakin, u.uzak); else g.setDrawRange(0, u.yakin); }; return mesh;
  }

  // ================= Çıplak beden (baş + gövde + eller + gözler tek çizimde) =================
  const bedenDepo = {};
  function gozModel() {
    const [x, y, z] = ISK.I.goz, r = ISK.I.gozR, P = [], N = [], U = [], I = [], a = 14, b = 10; for (const s of [1, -1]) { const t = P.length / 3; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const f = i / a * PI * 2, g = j / b * PI * 0.62, n = [Math.sin(g) * Math.cos(f), Math.sin(g) * Math.sin(f), Math.cos(g)]; P.push(x * s + n[0] * r, y + n[1] * r, z + n[2] * r); N.push(...n.map(q => q * 32767), 0); U.push(f * 0.01, g * 0.01); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = t + j * (a + 1) + i, q = p + a + 1; I.push(p, q, p + 1, p + 1, q, q + 1); } }
    const n = P.length / 3; return { n, P: Float32Array.from(P), N: Int16Array.from(N), U: Float32Array.from(U), K: new Uint8Array(n * 4).map((_, i) => (i % 4 ? 0 : K.bas)), W: new Uint8Array(n * 4).map((_, i) => (i % 4 ? 0 : 255)), M: new Uint8Array(n * 4).map((_, i) => [255, 0, 0, 240][i % 4]), I, u: I.length / 3, u1: 0 };
  }
  function bedenDeposu(yuz) {
    if (bedenDepo[yuz]) return bedenDepo[yuz];
    const G = kutuUv(Model.al('govde')), B = kutuUv(Model.al('bas_' + yuz)), y = kutuUv(Model.al('el_yumruk')), a = kutuUv(Model.al('el_acik')), L = [G, B, gozModel(), y, a, aynala(y), aynala(a)];
    return (bedenDepo[yuz] = depola(L));
  }
  // örtülen (kıyafet altında kalan) üçgenler hiç çizilmez
  function bedenIndeks(D, ortuler, el, basGizle) {
    const L = [D.dilim[0], D.dilim[1], D.dilim[2], el[0] ? D.dilim[4] : D.dilim[3], el[1] ? D.dilim[6] : D.dilim[5]], G = D.dilim[0].m, or = ortuler.filter(Boolean), kap = new Uint8Array(G.n); if (or.length) for (let i = 0; i < G.n; i++) { const v = G.asil[i]; for (const o of or) if (typeof o === 'function' ? o(G.P[i * 3], G.P[i * 3 + 1], G.P[i * 3 + 2]) : o[v >> 3] & (1 << (v & 7))) { kap[i] = 1; break; } }
    const I = []; let yakin = 0; for (const s of [0, 1]) { L.forEach(({ b, m }, no) => { if (!m || (basGizle && (no === 1 || no === 2))) return; const e = s ? (m.u1 ? m.u * 3 : 0) : 0, z = s ? (m.u1 ? (m.u + m.u1) * 3 : m.u * 3) : m.u * 3; for (let i = e; i < z; i += 3) { const p = m.I[i], q = m.I[i + 1], r = m.I[i + 2]; if (no === 0 && kap[p] && kap[q] && kap[r]) continue; I.push(p + b, q + b, r + b); } }); if (!s) yakin = I.length; }
    return { I, yakin };
  }

  // ================= Karakter =================
  const _m = new T.Matrix4();
  const canlilar = new Set();      // sahnedeki bütün kişiler
  function yap(renkNo = 0, tenNo = 0) {
    const h = new T.Group(), kemikler = ISK.kemik.map((k, i) => { const b = new T.Bone(); b.name = k; b.position.copy(ISK.yer[i]); b.quaternion.copy(ISK.don[i]); h.add(b); return b; });
    const isk = new T.Skeleton(kemikler, ISK.ters.map(m => m.clone())), sac = SACLAR[(renkNo * 3 + tenNo) % SACLAR.length], yuz = 'abc'[(renkNo + tenNo) % 3];
    const ten = tenMalzeme(TEN[tenNo % TEN.length], sac, [0x3a2010, 0x1c4a6a, 0x2a4a22, 0x4a2a10, 0x20140c][(renkNo * 2 + tenNo) % 5]);
    const u = h.userData; Object.assign(u, { insan: true, renkNo, tenNo, kemik: kemikler, isk, ten, yuz, sacRenk: sac, yuva: {}, yuvaId: {}, kusam: {}, ek: [], renk: RENKLER[renkNo % RENKLER.length] });
    // kişiye özgü boy farkı
    u.boy = 0.965 + ((renkNo * 7 + tenNo * 3) % 8) / 8 * 0.07; h.scale.setScalar(1);
    // renk halkası (kim kimdir)
    const hal = new T.Mesh(HALKA_G(), new T.MeshBasicMaterial({ color: bezRengi(u.renk), transparent: true, opacity: 0.55, depthWrite: false, toneMapped: true })); hal.rotation.x = -PI / 2; hal.position.y = 0.02; hal.renderOrder = 1; hal.receiveShadow = false; h.add(hal); u.halka = hal;
    u.hareket = Hareket.kur(h, ISK);
    giydir(h, {}); canlilar.add(h);
    return h;
  }
  let _hg = null; const HALKA_G = () => { if (!_hg) { _hg = new T.RingGeometry(0.44, 0.50, 48); _hg.userData.paylasimli = true; } return _hg; };

  const SAC_T = ['sac_kisa', 'sac_orta', 'sac_kivircik', 'sac_uzun', 'sac_tepe'], SAKAL_T = ['sakal_kisa', 'biyik', null, 'sakal_uzun', null, null];
  function sacMalzeme(renk) {
    return kumasMalzeme('sac' + renk, 'sac', { renk: new T.Color(renk), puruz: 1, normal: 1, ao: 0.10, toz: 0.10, cift: true, bol: { 1: { r: 0x7a1c18, p: 0.7 } }, desen: `
	if ( zBolge == 0 ) { float zdl = vZM.z * 2.06; if ( zdl < 0.97 && zEk < 1.0 - zdl * 1.15 ) discard;
	  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 0.7 + zRenkT.rgb * 0.018, 0.5 ); }` });
  }

  function temizle(h) { h.userData.ek.forEach(m => { m.parent?.remove(m); m.traverse?.(o => { if (o.geometry && !o.geometry.userData.paylasimli) o.geometry.dispose(); if (o.material && !o.material.userData.paylasimli) o.material.dispose(); }); }); h.userData.ek = []; }
  function deri(h, geo, mat, o = {}) {
    const m = geo.userData.kemik ? new T.Mesh(geo, mat) : new T.SkinnedMesh(geo, mat); m.castShadow = o.golge ?? true; m.receiveShadow = true; m.frustumCulled = false;
    if (geo.userData.kemik) h.userData.kemik[K[geo.userData.kemik]].add(m); else { m.bind(h.userData.isk, _m.identity()); h.add(m); }
    return lodBagla(m);
  }
  // Kuşanılanları güncelle (değişen varsa baştan kur)
  function giydir(h, kusam, elAcik = false) {      // elAcik: alkışlarken yumruk yerine açık el
    const u = h.userData, y = ['kafa', 'govde', 'bacak', 'ayak', 'silah', 'kalkan'], imza = y.map(k => kusam?.[k] || '').join('|') + (elAcik ? '|acik' : ''); if (u.imza === imza) return; u.imza = imza;
    temizle(h); y.forEach(k => { if (kusam?.[k]) u.yuvaId[k] = kusam[k]; else delete u.yuvaId[k]; }); u.kusam = { ...kusam };
    const E = k => (kusam?.[k] ? Esya.al(kusam[k]) : null), k3 = Object.fromEntries(y.map(k => [k, E(k) ? Esya3b.kilik(E(k), u) : null])), or = [], ekle = m => { u.ek.push(m); return m; };
    // kumaş ve sert kıyafetler
    const giy = (L) => (L || []).forEach(p => { if (p.pisen) { const g = parcaGeo(p.pisen); if (!g) return; const m = deri(h, g, p.mat, p); if (p.kirp) m.onBeforeRender = m.onBeforeRender; ekle(m); if (g.userData.ortu && p.ortme !== false) or.push(g.userData.ortu); } else if (p.nesne) { const n = p.nesne; n.traverse(o => { if (o.isMesh) { o.castShadow = p.golge ?? true; o.receiveShadow = true; } }); u.kemik[K[p.kemik]].add(n); const b = ISK.yer[K[p.kemik]], q = ISK.don[K[p.kemik]].clone().invert(); if (p.bag !== false) { n.position.sub(b).applyQuaternion(q); n.quaternion.premultiply(q); } ekle(n); } if (p.ortuF) or.push(p.ortuF); });
    if (!k3.bacak) giy([{ pisen: 'boxer', mat: kumasMalzeme('temelb' + u.renkNo, 'kumas', { renk: bezRengi(u.renk), puruz: 0.95, renk2: 0xe8e4da, desen: 'if ( vBag.y > 1.005 ) { diffuseColor.rgb = zRenk2 * ( 0.75 + 0.25 * zPuruz ); }' }) }]);
    if (!k3.govde) giy([{ pisen: 'kusak', mat: kumasMalzeme('kusak' + u.renkNo, 'deri', { renk: bezRengi(u.renk), puruz: 0.85, renk2: 0xd8b878, desen: '{ float zk = 0.832 * vBag.x + 0.555 * vBag.y - 0.713; diffuseColor.rgb = mix( diffuseColor.rgb, zRenk2 * 0.6, zCiz( 0.028, 0.0315, abs( zk ) ) ); }' }) }]);
    ['bacak', 'govde', 'ayak'].forEach(k => giy(k3[k]?.parca));
    // baş: saç, sakal, başlık
    const bas = k3.kafa, sacGizle = bas?.sac === 0 || k3.govde?.sac === 0, sacNo = (u.renkNo * 2 + u.tenNo) % SAC_T.length, skNo = u.renkNo % 3 === 1 ? 1 : (u.renkNo + u.tenNo * 2) % SAKAL_T.length;
    if (!sacGizle && SAC_T[sacNo]) ekle(deri(h, parcaGeo(SAC_T[sacNo]), sacMalzeme(u.sacRenk)));
    if (SAKAL_T[skNo] && bas?.sakal !== 0 && k3.govde?.sakal !== 0) ekle(deri(h, parcaGeo(SAKAL_T[skNo]), sacMalzeme(u.sacRenk)));
    u.ten.userData.u.zSacVar.value.set(1, SAKAL_T[skNo] ? 0.9 : 0.35 + ((u.renkNo * 5 + u.tenNo) % 4) * 0.18);
    u.sapka = []; if (bas) { const once = u.ek.length; giy(bas.parca); u.sapka = u.ek.slice(once); }
    // eller, silah, kalkan
    const sl = k3.silah, kl = k3.kalkan, sagAcik = elAcik || !!sl?.sagAcik, solAcik = elAcik || (!!sl && !(kl || sl.solTut || sl.iki));
    u.silah = u.kalkan = u.solSilah = null;
    const tak = (n, kem, sag) => { const g = new T.Group(); g.position.copy(ISK.tutus[sag ? 1 : 0]); g.rotation.x = PI / 2; g.add(n); u.kemik[K[kem]].add(g); ekle(g); return g; };
    if (sl?.nesne) u.silah = tak(sl.nesne, sl.sol ? 'elL' : 'elR', !sl.sol); if (sl?.solNesne && !kl) u.solSilah = tak(sl.solNesne, 'elL', false); (sl?.ustNesne || []).forEach(n => { h.add(n); ekle(n); }); giy(sl?.parca);
    if (kl?.nesne) { if (sl?.sol) { const g = new T.Group(), b = u.kemik[K.onL]; g.matrixAutoUpdate = true; g.quaternion.setFromRotationMatrix(_m.makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0))); g.position.set(0.0, -0.13, 0); kl.nesne.position.z -= 0.022; g.add(kl.nesne); b.add(g); ekle(g); u.kalkan = g; u.kalkanKol = true; } else { u.kalkan = tak(kl.nesne, 'elL', false); u.kalkanKol = false; } }
    [u.silah, u.solSilah, u.kalkan].forEach(g => g?.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }));
    // ten: örtülmeyen üçgenler
    const D = bedenDeposu(u.yuz), { I, yakin } = bedenIndeks(D, or, [solAcik, sagAcik], bas?.basGizle || k3.govde?.basGizle), g = geoYap(D.o, I, D.n, yakin);
    if (!u.beden) { u.beden = deri(h, g, u.ten); } else { u.beden.geometry.dispose(); u.beden.geometry = g; lodBagla(u.beden); }
    u.kilik = k3; u.lodL = [u.beden, ...u.ek.filter(m => m.isMesh && m.geometry.userData.uzak)]; Hareket.kusandi(h, k3);
  }

  // Kemiğe sonradan parça tak (bağlama duruşunun koordinatıyla yapılmış nesne): şampiyonun defne tacı gibi
  function ekle(h, n, kemik) { const u = h.userData, i = K[kemik], q = ISK.don[i].clone().invert(); n.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); u.kemik[i].add(n); n.position.sub(ISK.yer[i]).applyQuaternion(q); n.quaternion.premultiply(q); u.ek.push(n); u.imza = null; return n; }

  function oynat(h, a) { Hareket.adim(h, a); }
  const saldir = (h, a) => Hareket.saldir(h, a), zarAt = (h, a) => Hareket.zarAt(h, a), darbe = (h, a) => Hareket.darbe(h, a), devir = (h, a) => Hareket.devir(h, a), takla = (h, a) => Hareket.takla(h, a);
  // Kameraya uzaklığa göre ayrıntı
  function ayrinti(h, uzaklik) { const l = uzaklik > (Gorsel.A.kisiUzak || 9) ? 1 : 0, gu = uzaklik > 5; h.userData.lodL.forEach(m => { m.userData.lod = l; m.userData.golgeUzak = gu; }); }
  function yokEt(h) { canlilar.delete(h); h.traverse(o => { if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } }); temizle(h); h.userData.beden?.geometry.dispose(); h.userData.ten.dispose(); h.userData.halka.material.dispose(); h.userData.isk.dispose(); Hareket.yokEt(h); h.removeFromParent(); }

  return { yap, giydir, ekle, oynat, canlilar, saldir, zarAt, darbe, devir, takla, ayrinti, yokEt, ISK, K, TENLER, RENKLER, RENK_AD, TEN, bezRengi, kumasMalzeme, parcaGeo, onHazir, depo, lodBagla,
    vitrin: id => Esya3b.vitrin(id), silahYap: x => Esya3b.silahYap(x), kalkanYap: x => Esya3b.kalkanYap(x), kafaYap: x => Esya3b.kafaYap(x) };
})();
if (typeof module !== 'undefined') module.exports = Insan;
