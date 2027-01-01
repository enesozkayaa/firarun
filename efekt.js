// =============================================================
// Sahte Haydut - EFEKTLER (sürüm 44)
// Kara barut dumanı, namlu alevi, kurşun çarpması (tahta, taş, kerpiç, toprak, metal, cam…), kurşun deliği,
// ayak tozu, ayak izi, damla, baca dumanı, demirci ocağı, fırın, fener pervaneleri, güneş huzmesinde toz, hortum.
// Bütün tanecikler tek çizimde; hepsi güneşi, gölgeyi, lamba ışığını ve sisi gerçekten alır.
// KURAL: oyuncu ile kasabalı için hiçbir efekt farklı değildir; duman ve toz kimseyi saklayacak kadar koyu olmaz.
// =============================================================

const Efekt = (() => {
  const T = THREE, PI = Math.PI, K = Kasaba, rs = (a = 1, b = 0) => b + Math.random() * (a - b), rn = a => (Math.random() - 0.5) * 2 * a, kis = (v, a, b) => v < a ? a : v > b ? b : v;
  let ek = null, ana = null, hazir = false, gece = 0, saat = 0, kare = 0, isindi = false; const kamP = new T.Vector3();
  const O = () => Gorsel.ORTAK, PC = () => Gorsel.A.parcacik, F3 = () => typeof Fizik === 'undefined' ? null : Fizik;
  function ses(ad, x, y, z, guc = 1) { if (typeof Ses !== 'undefined' && Ses.yer) Ses.yer(ad, x, y, z, { guc }); }
  const yer = (x, y, z) => { const f = F3(); return f ? f.yerY(x, z, y) : 0; };
  // Açık havada mı? (bina içindeki toz içerinin loş ışığını, dışarıdaki gökyüzünü alır)
  function acikMi(x, y, z) { const b = K.icBina(x, z); if (b) return y > K.duvarY(b); const o = K.serifOdasi; return !(Math.abs(x - o.x) < o.g / 2 && Math.abs(z - o.z) < o.d / 2 && y < 3.2); }

  // ================= 0) Rüzgâr: herkes aynı rüzgârı kullanır (bayrak, duman, şapka) =================
  const ruzgar = { x: 0.8, z: 0.6, guc: 1 };
  function ruzgarGuncelle(dt) {
    saat += dt; const a = 0.64 + 0.5 * Math.sin(saat * 0.021) + 0.22 * Math.sin(saat * 0.083 + 1.3), es = Math.max(0, Math.sin(saat * 0.19 + Math.sin(saat * 0.047) * 2.2));
    ruzgar.x = Math.cos(a); ruzgar.z = Math.sin(a); ruzgar.guc = 0.55 + 0.22 * Math.sin(saat * 0.31 + 0.7) + es * es * es * 0.9; const r = O().zRuzgar.value; r.x = ruzgar.x; r.y = ruzgar.z; r.z = ruzgar.guc; r.w = (r.w + dt * ruzgar.guc) % 6283.185;
  }

  // ================= 1) Ortak gölgelendirici parçaları =================
  const ISIK2 = { value: [new T.Vector4(0, -99, 0, 1), new T.Vector4(0, -99, 0, 1)] }, ISIKR = { value: [new T.Vector3(), new T.Vector3()] };
  const U = { zGunesD: { value: new T.Vector3(0, 1, 0) }, zGunesR: { value: new T.Color() }, zCevreR: { value: new T.Color(0.4, 0.4, 0.4) }, tGolge: { value: null }, zGolgeM: { value: new T.Matrix4() }, zGolgeVar: { value: 0 }, zAlevG: { value: 1 }, zIsikP: ISIK2, zIsikR: ISIKR, zSisE: { value: 0.004 }, zSisR: { value: new T.Color() }, zSisGR: { value: new T.Color() } };
  const ISIKKOD = /* glsl */`
uniform vec3 zGunesD, zGunesR, zCevreR, zSisR, zSisGR, zLamba; uniform sampler2D tGolge, zIsikH; uniform mat4 zGolgeM; uniform float zGolgeVar, zZaman, zSisE, zLambaDis; uniform vec4 zIsikP[ 2 ]; uniform vec3 zIsikR[ 2 ];
#include <packing>
float gunesTek( vec3 w ) { vec3 s = ( zGolgeM * vec4( w, 1.0 ) ).xyz; if ( s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 || s.z > 1.0 ) return 1.0; return step( s.z - 0.003, unpackRGBAToDepth( texture2D( tGolge, s.xy ) ) ); }
float gunesVar( vec3 w, float b ) { if ( zGolgeVar < 0.5 ) return 1.0; return ( gunesTek( w ) + gunesTek( w + vec3( b, b * 0.6, 0.0 ) ) + gunesTek( w + vec3( - b * 0.5, b, b ) ) ) * 0.3333; }
// içeride loş, kapı ve pencere yanında aydınlık, lamba çevresinde sıcak (kasabanın ışık haritası)
vec3 cevreIsik( vec3 w, float acik ) {
	vec4 h = texture2D( zIsikH, w.xz / 192.0 + 0.5 ); h *= h; float u = smoothstep( 3.06, 3.16, w.y ), g = mix( h.r, mix( h.g, 1.0, acik ), u ), l = mix( mix( h.b, h.a, u ), h.b * exp( - max( 0.0, w.y - 2.6 ) * 0.75 ), acik );
	l *= mix( 1.0, zLambaDis, smoothstep( 0.30, 0.80, h.r ) * ( 1.0 - u ) ); vec3 t = zCevreR * g + zLamba * l * 0.30;
	for ( int i = 0; i < 2; i ++ ) { vec3 d = zIsikP[ i ].xyz - w; float m = max( zIsikP[ i ].w, 0.1 ), k = clamp( 1.0 - dot( d, d ) / ( m * m ), 0.0, 1.0 ); t += zIsikR[ i ] * 0.22 * k * k / ( dot( d, d ) + 0.6 ); }
	return t;
}
vec4 sisle( vec3 w ) { vec3 d = w - cameraPosition; float L = length( d ), od = L * zSisE; return vec4( mix( zSisR, zSisGR, pow( max( dot( d / max( L, 0.01 ), zGunesD ), 0.0 ), 6.0 ) ), exp( - od * 0.55 - od * od * 0.75 ) ); }`;
  const YUMUSAK = /* glsl */`
uniform sampler2D tDerin; uniform mat4 zTersProj; uniform vec2 zEkran; uniform float zYumusak;
float yumusat( float derin, float kalin ) { if ( zYumusak < 0.5 ) return 1.0; vec2 u = gl_FragCoord.xy / zEkran; vec4 p = zTersProj * vec4( u * 2.0 - 1.0, texture2D( tDerin, u ).r * 2.0 - 1.0, 1.0 ); return clamp( ( - p.z / p.w - derin ) / kalin, 0.0, 1.0 ); }
vec3 alevRenk( float t ) { return vec3( 1.0, 0.30 + 0.42 * t, 0.035 + 0.42 * t * t * t ) * ( 0.35 + 7.5 * t * t ); }`;
  const SON = '\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n';
  const derinU = () => ({ tDerin: Gorsel.KARE.derin, zTersProj: Gorsel.KARE.tersProj, zEkran: Gorsel.KARE.ekran, zYumusak: Gorsel.KARE.yumusak });
  const ortakU = () => { const o = O(); return { zGurultu: o.zGurultu, zZaman: o.zZaman, zRuzgar: o.zRuzgar, zIsikH: o.zIsikH, zLamba: o.zLamba, zLambaDis: o.zLambaDis }; };
  const KARISIM = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide };

  // ================= 2) Uçuşan tanecikler =================
  const EN = 2600; let say = 0;
  const X = new Float32Array(EN * 3), V = new Float32Array(EN * 3), C = new Float32Array(EN * 4), B = new Float32Array(EN * 4), Y = new Float32Array(EN * 4), F = new Float32Array(EN * 4), G = new Float32Array(EN), A = new Uint8Array(EN);
  // B: boy ilk, son · dönüş, dönüş hızı   Y: yaş, ömür, tür, tohum   F: hava direnci, yerçekimi, uzama (toz ve dumanda: belirme süresi), rüzgâr   G: altındaki yer   A: bayraklar
  const TOZ = 0, DUMAN = 1, ALEV = 2, KIVILCIM = 3, DAMLA = 4, PARILTI = 5, YAPRAK = 6, KIYMIK = 7, NAMLU = 8, IZ = 9, PERVANE = 10, YILDIZ = 11, ACIK = 1, KAN = 2, HORTUM = 4;
  let dP, dR, dT, dV, geo, ag;
  function tanecikKur() {
    geo = new T.InstancedBufferGeometry(); const q = new T.PlaneGeometry(1, 1); geo.index = q.index; geo.setAttribute('position', q.attributes.position);
    const yeni = () => { const a = new T.InstancedBufferAttribute(new Float32Array(EN * 4), 4); a.setUsage(T.DynamicDrawUsage); return a; };
    geo.setAttribute('iP', dP = yeni()); geo.setAttribute('iR', dR = yeni()); geo.setAttribute('iT', dT = yeni()); geo.setAttribute('iV', dV = yeni()); geo.instanceCount = 0;
    const mat = new T.ShaderMaterial({ ...KARISIM, uniforms: { ...ortakU(), ...derinU(), ...U },
      vertexShader: ISIKKOD + /* glsl */`
attribute vec4 iP, iR, iT, iV; varying vec2 vK; varying vec4 vRenk, vT, vSis; varying float vDerin, vBoy; varying vec3 vG, vA, vGY;
void main() {
	float tam = iT.y + 0.01, tur = floor( tam ), acik = step( 0.2, tam - tur ); vec3 w = iP.xyz; vec4 mv = viewMatrix * vec4( w, 1.0 ); vec2 k = position.xy; vK = k * 2.0; vT = vec4( iT.x, tur, iT.z, iT.w ); vRenk = iR; vBoy = iP.w;
	if ( tur > 7.5 && tur < 9.5 ) {      // namlu alevi, kurşunun havada bıraktığı iz: bir doğru boyunca
		vec3 a = mv.xyz, b = ( viewMatrix * vec4( w + iV.xyz * iV.w, 1.0 ) ).xyz, m = mix( a, b, k.y + 0.5 ), yan = cross( b - a, m ); yan /= max( length( yan ), 1e-5 );
		mv.xyz = m + yan * k.x * ( tur > 8.5 ? max( iP.w, - m.z * 0.0016 ) : iP.w );
	} else if ( iV.w > 0.0 ) {           // hızına doğru uzayan (kıvılcım, damla)
		vec3 vv = ( viewMatrix * vec4( iV.xyz, 0.0 ) ).xyz; float L = length( vv.xy ); vec2 d = L > 1e-4 ? vv.xy / L : vec2( 0.0, 1.0 ); float en = max( iP.w, - mv.z * 0.0011 );
		mv.xy += d * k.y * ( en + L * iV.w ) + vec2( d.y, - d.x ) * k.x * en;
	} else {
		float s = sin( iT.x ), c = cos( iT.x ); vec2 kk = k; if ( tur > 5.5 && tur < 7.5 ) { float f = cos( iT.x * 2.3 + iT.w * 40.0 ); kk.x *= f * 0.85 + 0.15 * sign( f ); }
		mv.xy += vec2( c * kk.x - s * kk.y, s * kk.x + c * kk.y ) * iP.w;
	}
	vDerin = - mv.z; gl_Position = projectionMatrix * mv; vSis = sisle( w );
	float on = max( dot( normalize( w - cameraPosition ), zGunesD ), 0.0 ); vGY = ( viewMatrix * vec4( zGunesD, 0.0 ) ).xyz;
	vG = zGunesR * 0.32 * gunesVar( w, min( iP.w * 0.3, 0.6 ) ) * ( 1.0 + 1.6 * on * on * on * on ); vA = cevreIsik( w, acik );
}`,
      fragmentShader: YUMUSAK + /* glsl */`
uniform sampler2D zGurultu; uniform float zAlevG, zZaman; varying vec2 vK; varying vec4 vRenk, vT, vSis; varying float vDerin, vBoy; varying vec3 vG, vA, vGY;
void main() {
	float r = length( vK ), tur = vT.y, yas = vT.z; vec4 c = vec4( 0.0 );
	if ( tur < 2.5 ) {
		if ( r > 1.0 ) discard;
		vec2 nu = vK * ( tur > 0.5 && tur < 1.5 ? 0.21 : 0.15 ) + vec2( vT.w, fract( vT.w * 7.31 ) );
		vec4 a = texture2D( zGurultu, nu + vec2( 0.0, yas * 0.05 ) ), b = texture2D( zGurultu, nu * 2.7 - vec2( yas * 0.08, 0.3 ) );
		float n = a.r * 0.62 + b.g * 0.38, ken = ( 1.0 - smoothstep( 0.08, 0.98, r + ( a.g - 0.5 ) * 0.62 + ( b.b - 0.5 ) * 0.34 ) ) * smoothstep( 1.0, 0.78, r );
		if ( tur < 1.5 ) {
			float d = smoothstep( 0.05, tur < 0.5 ? 0.95 : 0.72, ken * ( 0.35 + n * 1.35 ) - yas * 0.16 );
			if ( tur > 0.5 ) { float ky = texture2D( zGurultu, nu * 5.3 + vec2( yas * 0.06, 0.61 ) ).r; d *= smoothstep( 0.36, 0.94, n * 0.80 + ky * 0.50 + ken * 0.36 - yas * 0.16 ); }
			vec3 nn = normalize( vec3( vK * 0.85 + ( vec2( a.g, b.r ) - 0.5 ) * 2.2, sqrt( max( 0.0, 1.0 - r * r ) ) + 0.2 ) ); float g = clamp( ( dot( nn, vGY ) + 0.55 ) / 1.55, 0.0, 1.0 ); g = tur > 0.5 ? 0.42 + 0.58 * g : 0.24 + 0.76 * g;
			float al = d * vRenk.a * yumusat( vDerin, max( 0.05, vBoy * 0.45 ) ) * smoothstep( 0.35, 1.6, vDerin );
			c = vec4( vRenk.rgb * ( vG * g + vA * ( tur > 0.5 ? 1.15 + 0.30 * nn.y : 0.90 + 0.35 * nn.y ) ) * al, al );
		} else {
			vec4 y1 = texture2D( zGurultu, nu * 1.9 + vec2( vT.w * 3.1, - yas * 0.10 ) ), y2 = texture2D( zGurultu, nu * 4.6 - vec2( 0.17, yas * 0.16 ) );
			float rr = r + ( y1.r - 0.5 ) * 1.15 + ( y2.g - 0.5 ) * 0.55, d = ( 1.0 - smoothstep( 0.05, 0.92, rr ) ) * smoothstep( 1.0, 0.80, r );
			d = clamp( d * ( 0.55 + 0.9 * y2.b ) * ( 1.18 - yas * 0.75 ) - yas * 0.30, 0.0, 1.0 ); float al = smoothstep( 0.02, 0.42, d ) * yumusat( vDerin, max( 0.05, vBoy * 0.35 ) );
			c = vec4( alevRenk( clamp( d * ( 0.98 - yas * 0.50 ), 0.0, 0.92 ) ) * vRenk.rgb * zAlevG * vRenk.a * ( 1.0 - yas * yas ) * al, al * ( 0.22 + 0.35 * yas ) );
		}
	} else if ( tur < 3.5 ) {
		float x = 1.0 - abs( vK.x ), y = 1.0 - abs( vK.y ), s = x * x * smoothstep( 0.0, 0.7, y ) * yumusat( vDerin, 0.03 ); c = vec4( vRenk.rgb * vRenk.a * s * ( 1.0 - yas * yas ) * zAlevG, 0.0 );
	} else if ( tur < 4.5 ) {
		float d = 1.0 - smoothstep( 0.70, 1.0, r ); if ( d <= 0.0 ) discard; vec3 nn = vec3( vK, sqrt( max( 0.0, 1.0 - r * r ) ) );
		float al = d * vRenk.a * yumusat( vDerin, 0.02 ), par = pow( max( dot( normalize( vGY + vec3( 0.0, 0.0, 1.0 ) ), nn ), 0.0 ), 60.0 );
		c = vec4( vRenk.rgb * ( vG * ( 0.35 + 0.65 * max( dot( nn, vGY ), 0.0 ) ) + vA * ( 0.7 + 0.5 * nn.y ) ) * al + ( vG * 5.0 * par + vA * 0.30 * pow( r, 4.0 ) ) * al, al );
	} else if ( tur < 5.5 ) {
		float ku = max( 0.0, 1.0 - r * r ), s = exp( - r * r * 4.2 ) * ku * ku; c = vec4( vRenk.rgb * vRenk.a * s * sin( 3.14159265 * clamp( yas, 0.0, 1.0 ) ) * zAlevG * yumusat( vDerin, max( 0.05, vBoy * 0.5 ) ), 0.0 );
	} else if ( tur < 7.5 ) {
		vec2 q = vK; float d; if ( tur < 6.5 ) { q.y += 0.22 * q.x * q.x; d = 1.0 - smoothstep( 0.80, 0.95, length( vec2( q.x * ( 1.75 + 0.7 * q.y ), q.y * 1.02 ) ) ); }
		else { float en = ( 0.045 + 0.075 * vT.w ) * ( 1.0 - 0.6 * smoothstep( 0.2, 1.0, abs( q.y ) ) ); d = ( 1.0 - smoothstep( en, en + 0.05, abs( q.x + 0.12 * q.y * q.y * ( vT.w - 0.5 ) ) ) ) * step( abs( q.y ), 0.97 ); }
		if ( d <= 0.02 ) discard; float al = d * vRenk.a * yumusat( vDerin, 0.015 ); c = vec4( vRenk.rgb * ( 0.80 + 0.28 * q.y ) * ( vG * ( 0.45 + 0.45 * abs( vGY.z ) ) + vA ) * al, al );
	} else if ( tur < 8.5 ) {      // namlu alevi: ağızda dar, ortada şişkin, ucu yırtık diller
		float v = vK.y * 0.5 + 0.5, u = vK.x, n1 = texture2D( zGurultu, vec2( u * 0.09 + vT.w * 3.7, v * 0.20 - yas * 0.22 + vT.w ) ).r - 0.5, n2 = texture2D( zGurultu, vec2( u * 0.20 - vT.w * 2.1, v * 0.52 - yas * 0.45 ) ).g - 0.5;
		float w = mix( 0.13, 0.92, smoothstep( 0.0, 0.48, v ) ) * ( 1.0 - 0.80 * smoothstep( 0.55, 1.0, v ) ), x = abs( u + ( n1 * 1.25 + n2 * 0.7 ) * smoothstep( 0.10, 0.8, v ) ), g = 1.0 - smoothstep( w * 0.12, w, x );
		float s = clamp( g * ( 1.0 - smoothstep( 0.40, 0.98, v + ( n1 + n2 ) * 0.85 + yas * 0.22 ) ) * smoothstep( 0.0, 0.03, v ) * smoothstep( 1.0, 0.86, abs( u ) ), 0.0, 1.0 );
		c = vec4( alevRenk( clamp( s * 1.22 - yas * 0.42, 0.0, 1.0 ) ) * smoothstep( 0.03, 0.35, s ) * vRenk.rgb * vRenk.a * zAlevG * yumusat( vDerin, 0.05 ), s * 0.55 );
	} else if ( tur < 9.5 ) {      // kurşunun izi: incecik buğu
		float v = vK.y * 0.5 + 0.5, n = texture2D( zGurultu, vec2( v * 2.3 + vT.w * 5.0, vK.x * 0.05 + vT.w ) ).r, uc = smoothstep( 0.0, 0.10, yas * 7.0 + 0.05 - v );
		float al = exp( - vK.x * vK.x * 5.0 ) * ( 1.0 - abs( vK.x ) ) * smoothstep( 0.25, 0.75, n ) * uc * smoothstep( 0.0, 0.06, v ) * vRenk.a * ( 1.0 - yas ) * yumusat( vDerin, 0.05 ); c = vec4( vRenk.rgb * ( vG * 0.8 + vA ) * al, al );
	} else if ( tur < 10.5 ) {     // pervane: çırpan iki kanat
		float ka = 0.35 + 0.65 * abs( sin( zZaman * 34.0 + vT.w * 40.0 ) ); vec2 q = vec2( abs( vK.x ) / ka, vK.y ); float d = 1.0 - smoothstep( 0.32, 0.44, length( ( q - vec2( 0.42, 0.10 + 0.25 * q.x ) ) * vec2( 1.0, 1.5 ) ) ); d = max( d, 1.0 - smoothstep( 0.07, 0.12, length( vK * vec2( 1.0, 0.36 ) ) ) );
		if ( d <= 0.02 ) discard; float al = d * vRenk.a * yumusat( vDerin, 0.02 ); c = vec4( vRenk.rgb * ( vG + vA ) * al, al );
	} else {                       // öne bakan patlama: düzensiz dikenli yıldız
		float ac = atan( vK.y, vK.x ) * 0.1591549, n = texture2D( zGurultu, vec2( ac * 2.0 + vT.w * 5.0, vT.w * 3.0 ) ).g, n2 = texture2D( zGurultu, vec2( ac * 5.0 - vT.w * 3.0, r * 0.12 ) ).b, kk = 0.22 + 1.15 * n * n + 0.22 * ( n2 - 0.5 ), s = clamp( 1.0 - smoothstep( 0.0, kk, r ), 0.0, 1.0 );
		s *= smoothstep( 1.0, 0.85, r ); c = vec4( alevRenk( clamp( s * 1.25 - yas * 0.45, 0.0, 1.0 ) ) * smoothstep( 0.02, 0.30, s ) * vRenk.rgb * vRenk.a * zAlevG * yumusat( vDerin, 0.05 ), s * 0.5 );
	}
	gl_FragColor = vec4( c.rgb * vSis.a + vSis.rgb * c.a * ( 1.0 - vSis.a ), c.a );` + SON + '}' });
    ag = new T.Mesh(geo, mat); ag.frustumCulled = false; ag.renderOrder = 10; ek.add(ag);
  }
  // Bir tanecik ekle. o: { renk, a, b0, b1 boy, omur, dir hava direnci, g yerçekimi, uz, gir, ruz, don, dh, acik, bayrak, yer }
  function ekle(tur, x, y, z, vx, vy, vz, o) {
    let i = say; if (say >= EN) i = Math.random() * EN | 0; else say++;
    const a = i * 3, b = i * 4, r = o.renk; X[a] = x; X[a + 1] = y; X[a + 2] = z; V[a] = vx; V[a + 1] = vy; V[a + 2] = vz;
    C[b] = r[0]; C[b + 1] = r[1]; C[b + 2] = r[2]; C[b + 3] = o.a ?? 1; B[b] = o.b0; B[b + 1] = o.b1 ?? o.b0; B[b + 2] = o.don ?? rs(6.28); B[b + 3] = o.dh ?? rn(0.7);
    Y[b] = 0; Y[b + 1] = o.omur; Y[b + 2] = tur; Y[b + 3] = Math.random(); F[b] = o.dir ?? 1.5; F[b + 1] = o.g ?? 0; F[b + 2] = tur < 2 ? o.gir ?? 0.08 : o.uz ?? 0; F[b + 3] = o.ruz ?? 0;
    A[i] = (o.acik === false ? 0 : ACIK) | (o.bayrak || 0); G[i] = o.yer ?? (tur === KIVILCIM || tur === DAMLA || tur === YAPRAK || tur === KIYMIK ? yer(x, y + 0.3, z) : 0);
  }
  function tasi(a, b) { if (a === b) return; X.copyWithin(a * 3, b * 3, b * 3 + 3); V.copyWithin(a * 3, b * 3, b * 3 + 3); a *= 4; b *= 4; C.copyWithin(a, b, b + 4); B.copyWithin(a, b, b + 4); Y.copyWithin(a, b, b + 4); F.copyWithin(a, b, b + 4); a /= 4; b /= 4; G[a] = G[b]; A[a] = A[b]; }
  function tanecikYurut(dt) {
    const wx = ruzgar.x * ruzgar.guc * 1.6, wz = ruzgar.z * ruzgar.guc * 1.6;
    for (let i = 0; i < say; i++) {
      const b = i * 4, a = i * 3; Y[b] += dt; if (Y[b] >= Y[b + 1]) { say--; tasi(i, say); i--; continue; }
      const tur = Y[b + 2]; B[b + 2] += B[b + 3] * dt; if (tur === NAMLU || tur === IZ || tur === YILDIZ) continue;
      if (A[i] & HORTUM) { V[a] += dt * 5.5 / (0.6 + V[a + 2]); X[a + 1] += V[a + 1] * dt; const h = X[a + 1] - hort.y, R = V[a + 2] * (0.40 + h * 0.16); X[a] = hort.x + h * hort.ex + Math.cos(V[a]) * R; X[a + 2] = hort.z + h * hort.ez + Math.sin(V[a]) * R; continue; }
      if (tur === PERVANE) { const L = fener[G[i]]; if (!L) { Y[b] = 99; continue; } const dx = L.x - X[a], dy = L.y - X[a + 1], dz = L.z - X[a + 2], q = i * 2.17, k = 5 * dt; V[a] += (dx * 2.2 - dz * 2.6 * Math.sin(q) + Math.sin(saat * 5.1 + q) * 2.4) * k; V[a + 1] += (dy * 2.4 + Math.sin(saat * 6.7 + q * 1.7) * 1.6) * k; V[a + 2] += (dz * 2.2 + dx * 2.6 * Math.sin(q) + Math.cos(saat * 4.3 + q) * 2.4) * k; const h = Math.hypot(V[a], V[a + 1], V[a + 2]), e = h > 1.7 ? 1.7 / h : 1; V[a] *= e; V[a + 1] *= e; V[a + 2] *= e; }
      else { const k = Math.exp(-F[b] * dt), w = F[b + 3] * (1 - k); V[a] = V[a] * k + wx * w; V[a + 1] = V[a + 1] * k - 9.81 * F[b + 1] * dt; V[a + 2] = V[a + 2] * k + wz * w; if (tur === YAPRAK || tur === KIYMIK) { V[a] += Math.sin(saat * 3 + i) * dt * 1.4; V[a + 2] += Math.cos(saat * 2.6 + i * 1.7) * dt * 1.4; } }
      X[a] += V[a] * dt; X[a + 1] += V[a + 1] * dt; X[a + 2] += V[a + 2] * dt;
      if (tur === KIVILCIM || tur === DAMLA || tur === YAPRAK || tur === KIYMIK) {
        const y0 = G[i] + 0.012; if (X[a + 1] >= y0) continue;
        if (tur === KIVILCIM) { X[a + 1] = y0; if (V[a + 1] < -0.6) { V[a + 1] *= -0.44; V[a] *= 0.76; V[a + 2] *= 0.76; } else V[a + 1] = 0; }
        else if (tur === DAMLA) { if (A[i] & KAN) kanLeke(X[a], G[i], X[a + 2], V[a], V[a + 2]); say--; tasi(i, say); i--; }
        else { X[a + 1] = y0 + 0.003 * (i % 3); V[a] = V[a + 1] = V[a + 2] = 0; B[b + 3] = 0; F[b + 1] = 0; F[b + 3] = 0; Y[b + 2] = tur; }
      }
    }
  }
  const kova = new Uint16Array(130), sirala = new Uint16Array(EN), anahtar = new Uint8Array(EN);
  function tanecikYaz(kam) {      // uzaktan yakına sırala, ekran kartına yolla
    const m = kam.matrixWorldInverse.elements; kova.fill(0);
    for (let i = 0; i < say; i++) { const a = i * 3, z = -(m[2] * X[a] + m[6] * X[a + 1] + m[10] * X[a + 2] + m[14]), k = z <= 0 ? 127 : Math.max(0, 127 - Math.min(127, Math.log2(1 + z) * 16) | 0); anahtar[i] = k; kova[k + 1]++; }
    for (let k = 1; k < 130; k++) kova[k] += kova[k - 1]; for (let i = 0; i < say; i++) sirala[kova[anahtar[i]]++] = i;
    const P1 = dP.array, R1 = dR.array, T1 = dT.array, V1 = dV.array;
    for (let j = 0; j < say; j++) {
      const i = sirala[j], a = i * 3, b = i * 4, q = j * 4, yas = Y[b], t = yas / Y[b + 1], tur = Y[b + 2]; P1[q] = X[a]; P1[q + 1] = X[a + 1]; P1[q + 2] = X[a + 2]; P1[q + 3] = B[b] + (B[b + 1] - B[b]) * (tur < 2 ? Math.sqrt(t) : t);
      const s = tur < 2 ? Math.min(1, yas / F[b + 2]) * (1 - t) * (1 - t * 0.35) : tur === ALEV ? Math.min(1, t * 8) : tur === YAPRAK || tur === KIYMIK ? Math.min(1, (1 - t) * 6) : tur === DAMLA || tur === PERVANE ? Math.min(1, (1 - t) * 5, t * 9 + 0.3) : 1;
      R1[q] = C[b]; R1[q + 1] = C[b + 1]; R1[q + 2] = C[b + 2]; R1[q + 3] = C[b + 3] * s; T1[q] = B[b + 2]; T1[q + 1] = tur + (A[i] & ACIK ? 0.4 : 0); T1[q + 2] = t; T1[q + 3] = Y[b + 3]; V1[q] = V[a]; V1[q + 1] = V[a + 1]; V1[q + 2] = V[a + 2]; V1[q + 3] = tur < 2 ? 0 : F[b + 2];
    }
    geo.instanceCount = say; yolla(dP, say); yolla(dR, say); yolla(dT, say); yolla(dV, say); ag.visible = say > 0;
  }
  function yolla(d, n) { d.clearUpdateRanges(); d.addUpdateRange(0, n * 4); d.needsUpdate = true; }

  // ================= 3) İzler: ayak izi, kurşun deliği, damla lekesi =================
  // Görüntüye değil YÜZEYE yapışır: derinlikten gerçek yüzeyi bulur, tahtanın girintisini, fıçının kavisini izler.
  // Basılan yer yüzeyin kendi rengini koyultur (ayak izi, çukur, ıslaklık); kopan yer kendi rengini gösterir (ham tahta, taş, cam, kan).
  const AYAK = 400, DELIK = 60, LEKE = 60, CUKUR = 40, IZN = AYAK + DELIK + LEKE + CUKUR, KUME = { ayak: [0, AYAK, 0], delik: [AYAK, DELIK, 0], leke: [AYAK + DELIK, LEKE, 0], cukur: [AYAK + DELIK + LEKE, CUKUR, 0] };
  const H = { cizme: 0, tahta: 1, tas: 2, kerpic: 3, toprak: 4, cam: 5, metal: 6, kan: 7, kanUzun: 8, is: 9, nal: 10, islak: 11, duz: 12 };
  let zP, zN, zD, izMesh, atlas = null, izSira = 0; const zSira = { value: 0 }, zPik = { value: 0.001 };
  const IZKOD = /* glsl */`
varying vec2 vUv; uniform sampler2D zGurultu;
float dol( float a, float b, float x ) { return 1.0 - smoothstep( a, b, x ); }
float tane( float x ) { return fract( sin( x * 91.73 ) * 437.58 ); }
vec3 iz( float no, vec2 p ) {      // yükseklik · renk çarpanı (en çok 2) · örtme
	float r = length( p ), a = atan( p.y, p.x ), ac = a * 0.1591549 + 0.5, n = texture2D( zGurultu, p * 0.11 + no * 0.137 ).r - 0.5, m = texture2D( zGurultu, p * 0.17 + no * 0.31 ).b - 0.5, h = 0.0, b = 1.0, k = 0.0;
	if ( no < 0.5 ) {              // çizme: sivri taban + ayrı ökçe
		vec2 q = p + vec2( n, m ) * 0.05; float yy = ( q.y - 0.27 ) / 0.62, w = 0.285 * sqrt( max( 0.0, 1.0 - yy * yy ) ) * ( 1.0 - 0.20 * smoothstep( 0.35, 0.85, q.y ) ) * ( 1.0 - 0.35 * exp( - pow( ( q.y + 0.20 ) / 0.16, 2.0 ) ) );
		float d1 = abs( q.x + 0.05 * smoothstep( 0.1, 0.9, q.y ) ) - w; if ( abs( yy ) > 1.0 ) d1 = max( d1, 0.0 ) + ( abs( yy ) - 1.0 ) * 0.62; vec2 e = abs( q - vec2( 0.0, - 0.66 ) ) - vec2( 0.13, 0.12 ); float d2 = length( max( e, 0.0 ) ) + min( max( e.x, e.y ), 0.0 ) - 0.07;
		float i1 = dol( - 0.05, 0.03, d1 ), i2 = dol( - 0.05, 0.03, d2 ), d = min( d1, d2 ), ke = exp( - pow( ( d - 0.055 ) / 0.035, 2.0 ) ); h = - 0.085 * i1 - 0.125 * i2 + 0.030 * ke * ( 0.7 + n ); b = 1.0 - 0.20 * max( i1, i2 ) + 0.07 * ke + m * 0.16 * max( i1, i2 ); k = dol( 0.05, 0.16, d );
	} else if ( no < 1.5 ) {       // tahta: lif boyunca kopmuş açık renk yara, ortası kara delik
		float lif = texture2D( zGurultu, vec2( p.x * 0.75, p.y * 0.07 ) + 0.21 ).b, yr = smoothstep( 0.0, 0.14, 0.26 - abs( p.x ) * 1.25 - abs( p.y ) * 0.33 + ( lif - 0.5 ) * 0.72 + n * 0.2 ), de = dol( 0.085, 0.13, r + m * 0.06 ), is = dol( 0.13, 0.30, r );
		h = - 0.10 * yr * ( 0.4 + lif ) - 0.30 * de; b = ( 1.15 + ( lif - 0.5 ) * 1.3 ) * ( 1.0 - 0.60 * is ); b = mix( b, 0.03, de ); k = max( yr, max( de, is * 0.8 ) );
	} else if ( no < 2.5 ) {       // taş: soluk çentik, kılcal çatlaklar
		float kr = 0.37 + n * 0.34 + 0.05 * sin( a * 5.0 + 2.0 ), ic = dol( kr - 0.10, kr + 0.03, r ), de = dol( 0.05, 0.13, r ), ca = dol( 0.004, 0.022, abs( sin( a * 2.5 + n * 5.0 ) ) * r ) * dol( 0.30, 0.85, r ) * step( kr, r );
		h = - 0.22 * ic * max( 0.0, 1.0 - 0.7 * r / kr ); b = 1.05 + m * 0.7; b = mix( b, 0.12, de ); b = mix( b, 0.25, ca * 0.8 ); k = max( ic, ca * 0.8 );
	} else if ( no < 3.5 ) {       // kerpiç: dökülmüş sıva
		float kr = 0.50 + n * 0.46, ic = dol( kr - 0.06, kr + 0.02, r ), de = dol( 0.06, 0.16, r ), ke = exp( - pow( ( r - kr ) / 0.045, 2.0 ) ); h = - 0.26 * ic * ( 1.0 - 0.6 * r ) + m * 0.10 * ic; b = 0.72 + m * 0.6 + 0.35 * ke; b = mix( b, 0.12, de ); k = max( ic, ke * 0.8 );
	} else if ( no < 4.5 ) {       // toprak: küçük çukur, savrulmuş ışınlar
		float kr = 0.36 + n * 0.14, ic = dol( kr - 0.18, kr + 0.05, r ), ke = exp( - pow( ( r - kr - 0.07 ) / 0.09, 2.0 ) ), sv = smoothstep( 0.45, 0.75, texture2D( zGurultu, vec2( ac * 3.0, 0.3 ) ).g ) * dol( 0.45, 1.0, r ) * step( kr, r ); h = - 0.24 * ic + 0.09 * ke * ( 0.7 + n ); b = 1.0 - 0.28 * ic + 0.10 * ke + 0.10 * sv; k = max( max( ic, ke * 0.9 ), sv * 0.6 );
	} else if ( no < 5.5 ) {       // cam: delik, buzlu halka, ışınsal çatlaklar
		float f = ac * 11.0, id = floor( f ), q = fract( f ) - 0.5, ji = tane( id + 1.0 ) - 0.5, u = ( q - ji * 0.55 - m * 0.22 ) * r * 0.57, uz = 0.45 + 0.5 * tane( id + 7.0 ), cz = dol( 0.003, 0.015, abs( u ) ) * dol( uz - 0.25, uz, r ), hl = dol( 0.003, 0.013, abs( r - 0.30 - 0.05 * sin( a * 7.0 ) ) ) * step( 0.35, tane( id + 3.0 ) ), de = dol( 0.045, 0.065, r + n * 0.03 ), bz = dol( 0.07, 0.17, r );
		b = mix( 1.95, 0.04, de ); k = max( max( cz, hl ), max( de, bz * 0.85 ) ); h = ( cz + hl ) * 0.05;
	} else if ( no < 6.5 ) {       // metal: parlak ezik
		float cu = dol( 0.0, 0.42, r ), de = dol( 0.10, 0.17, r ), ha = exp( - pow( ( r - 0.34 ) / 0.10, 2.0 ) ); h = - 0.35 * cu; b = mix( 1.0 + 0.9 * ha, 0.10, de ); k = max( ha * 0.9, dol( 0.34, 0.42, r ) );
	} else if ( no < 8.5 ) {       // damla lekesi: tırtıklı kenar, çevresinde ufak sıçramalar
		vec2 q = no > 7.5 ? vec2( p.x * 1.75, p.y * 0.86 ) : p; float rr = length( q ), kn = texture2D( zGurultu, vec2( ac * 2.0, no * 0.37 ) ).g - 0.5, kt = texture2D( zGurultu, vec2( ac * 5.0, no * 0.71 ) ).b - 0.5, kr = 0.37 + kn * 0.26 + kt * 0.06 + n * 0.06; k = dol( kr - 0.03, kr + 0.015, rr ); h = 0.10 * sqrt( max( 0.0, 1.0 - rr * rr / ( kr * kr ) ) );
		for ( float i = 0.0; i < 11.0; i ++ ) { float g = tane( i * 1.7 + 11.0 ) * 6.283, u = 0.42 + 0.50 * tane( i + 23.0 ), c = 0.014 + 0.060 * tane( i + 41.0 ) * tane( i + 5.0 ) * ( 1.3 - u ); vec2 e = p - vec2( cos( g ), sin( g ) ) * u; float t = dol( c - 0.015, c + 0.012, length( e ) ); k = max( k, t ); h = max( h, t * 0.03 ); }
	} else if ( no < 9.5 ) { k = dol( 0.05, 0.95, r + n * 0.5 ) * 0.75; b = 0.35; }
	else if ( no < 10.5 ) {        // nal
		float d = max( abs( length( p * vec2( 1.0, 0.86 ) ) - 0.50 ) - 0.115, - ( p.y + 0.42 ) ), ic = dol( - 0.04, 0.03, d + n * 0.04 ), ke = exp( - pow( ( d - 0.055 ) / 0.035, 2.0 ) ); h = - 0.12 * ic + 0.03 * ke; b = 1.0 - 0.22 * ic + 0.06 * ke; k = dol( 0.05, 0.14, d );
	} else if ( no < 11.5 ) { float kr = 0.62 + n * 0.6; k = dol( kr - 0.14, kr, r ) * 0.9; b = 0.55; }
	else { float de = dol( 0.10, 0.16, r + n * 0.05 ), ha = dol( 0.16, 0.30, r + n * 0.1 ); b = mix( 0.9, 0.08, de ); k = max( de, ha * 0.55 ); h = - 0.25 * de; }
	return vec3( h, b, k );
}
void main() {
	vec2 g = vUv * 4.0, hc = min( floor( g ), 3.0 ); float no = hc.x + hc.y * 4.0; vec2 p = ( ( g - hc - 0.5 ) / 0.96875 ) * 2.0; vec3 t = iz( no, p ); float e = 0.012;
	vec2 ng = vec2( t.x - iz( no, p + vec2( e, 0.0 ) ).x, t.x - iz( no, p + vec2( 0.0, e ) ).x ) / e; vec3 nn = normalize( vec3( ng * 0.9, 1.0 ) ); float ke = 1.0 - smoothstep( 0.93, 1.0, max( abs( p.x ), abs( p.y ) ) );
	gl_FragColor = vec4( nn.xy * 0.5 + 0.5, clamp( t.y * 0.5, 0.0, 1.0 ), t.z * ke );
}`;
  function atlasPisir() {
    if (!atlas) atlas = new T.WebGLRenderTarget(1024, 1024, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
    const m = Gorsel.gecis(IZKOD, { zGurultu: O().zGurultu }); m.toneMapped = false; Gorsel.gec(m, atlas); m.dispose?.();
  }
  function izKur() {
    atlasPisir(); Gorsel.onarinca?.(atlasPisir);
    const g = new T.InstancedBufferGeometry(), q = new T.BoxGeometry(2, 2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); const yeni = () => { const a = new T.InstancedBufferAttribute(new Float32Array(IZN * 4), 4); a.setUsage(T.DynamicDrawUsage); return a; };
    g.setAttribute('dP', zP = yeni()); g.setAttribute('dN', zN = yeni()); g.setAttribute('dD', zD = yeni()); g.instanceCount = IZN;
    const tint = Array.from({ length: 16 }, () => new T.Vector4(0, 0, 0, 0)); tint[1].set(0.40, 0.285, 0.175, 1); tint[2].set(0.36, 0.325, 0.28, 1); tint[3].set(0.50, 0.37, 0.25, 1); tint[5].set(0.36, 0.40, 0.40, 1); tint[6].set(0.42, 0.42, 0.43, 1); tint[7].set(0.058, 0.0032, 0.0028, 1); tint[8].copy(tint[7]); tint[12].set(0.16, 0.13, 0.10, 1);      // w 1: kendi rengi · 0: yüzeyi koyultur
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      uniforms: { ...ortakU(), ...derinU(), ...U, zSira, zPik, tIz: { value: atlas.texture }, zTint: { value: tint } },
      vertexShader: ISIKKOD + /* glsl */`
attribute vec4 dP, dN, dD; uniform float zSira, zYumusak; varying vec3 vO, vTa, vBi, vNo, vGun, vCev, vL; varying vec2 vQ; varying vec4 vE; varying float vDerin, vSis;
void main() {
	float yas = zZaman - dD.y, al = dD.z > 0.0 ? ( 1.0 - smoothstep( dD.z * 0.7, dD.z, yas ) ) : 0.0; if ( dD.w > 0.0 ) al *= clamp( ( dD.w - zSira ) / 60.0, 0.0, 1.0 );
	if ( al <= 0.004 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
	vec3 N = dN.xyz, yu = abs( N.y ) > 0.9 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 0.0, 1.0, 0.0 ), sx = normalize( cross( yu, N ) ), sy = cross( N, sx ); float c = cos( dN.w ), s = sin( dN.w ); vec3 Ta = sx * c - sy * s, Bi = sy * c + sx * s;
	float ya = dP.w * 0.5, ka = abs( N.y ) > 0.9 ? 0.05 : 0.085; vec3 w = dP.xyz + ( Ta * position.x + Bi * position.y ) * ya + N * ( zYumusak > 0.5 ? position.z * ka : 0.010 );
	vO = ( viewMatrix * vec4( dP.xyz, 1.0 ) ).xyz; vTa = ( viewMatrix * vec4( Ta, 0.0 ) ).xyz; vBi = ( viewMatrix * vec4( Bi, 0.0 ) ).xyz; vNo = ( viewMatrix * vec4( N, 0.0 ) ).xyz; vL = ( viewMatrix * vec4( zGunesD, 0.0 ) ).xyz;
	vGun = zGunesR * 0.32 * gunesVar( dP.xyz + N * 0.12, 0.05 ); vCev = cevreIsik( dP.xyz + N * 0.05, 1.0 ) + 0.002; vQ = position.xy; vE = vec4( floor( dD.x ), fract( dD.x ) > 0.25 ? - 1.0 : 1.0, al, dP.w ); vec4 mv = viewMatrix * vec4( w, 1.0 ); vDerin = - mv.z; vSis = sisle( dP.xyz ).a; gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: /* glsl */`
uniform sampler2D tDerin, tIz; uniform mat4 zTersProj; uniform vec2 zEkran; uniform float zYumusak, zPik; uniform vec4 zTint[ 16 ]; varying vec3 vO, vTa, vBi, vNo, vGun, vCev, vL; varying vec2 vQ; varying vec4 vE; varying float vDerin, vSis;
void main() {
	vec2 q = vQ; float de = vDerin;
	if ( zYumusak > 0.5 ) { vec2 u = gl_FragCoord.xy / zEkran; vec4 p = zTersProj * vec4( u * 2.0 - 1.0, texture2D( tDerin, u ).r * 2.0 - 1.0, 1.0 ); vec3 g = p.xyz / p.w, l = g - vO; if ( abs( dot( l, vNo ) ) > 0.085 ) discard; q = vec2( dot( l, vTa ), dot( l, vBi ) ) / ( vE.w * 0.5 ); de = - g.z; }
	if ( max( abs( q.x ), abs( q.y ) ) > 1.0 ) discard; q.x *= vE.y; vec2 hc = vec2( mod( vE.x, 4.0 ), floor( vE.x / 4.0 ) ), uv = ( hc + 0.5 + q * 0.5 * 0.96875 ) / 4.0;
	vec4 t = textureLod( tIz, uv, clamp( log2( de * zPik * 256.0 / vE.w ) - 0.35, 0.0, 5.0 ) ); vec2 nx = t.xy * 2.0 - 1.0; nx.x *= vE.y; vec3 n = normalize( vTa * nx.x + vBi * nx.y + vNo * sqrt( max( 0.05, 1.0 - dot( nx, nx ) ) ) );
	vec4 tn = zTint[ int( vE.x + 0.5 ) ]; vec3 s0 = vGun * max( dot( vNo, vL ), 0.0 ) + vCev, s1 = vGun * max( dot( n, vL ), 0.0 ) + vCev * ( 0.55 + 0.45 * dot( n, vNo ) ); float k = clamp( t.a * vE.z * vSis, 0.0, 1.0 ); vec4 c;
	if ( tn.w > 0.5 ) {
		vec3 e = tn.rgb * ( t.z * 2.0 ) * s1; if ( vE.x > 6.5 && vE.x < 8.5 ) e += pow( max( dot( n, normalize( vL + normalize( - vO ) ) ), 0.0 ), 90.0 ) * 0.5 * vGun + vCev * 0.03;      // ıslak parıltı
		#ifdef TONE_MAPPING
			e = toneMapping( e );
		#endif
		c = vec4( linearToOutputTexel( vec4( e, 1.0 ) ).rgb * k, 1.0 - k );
	} else { float f = t.z * 2.0 * clamp( dot( s1, vec3( 0.3, 0.6, 0.1 ) ) / max( dot( s0, vec3( 0.3, 0.6, 0.1 ) ), 1e-4 ), 0.0, 2.6 ); if ( zYumusak < 0.5 ) f = pow( clamp( f, 0.0, 1.0 ), 0.4545 ); c = vec4( 0.0, 0.0, 0.0, mix( 1.0, f, k ) ); }
	gl_FragColor = c;
}` });
    izMesh = new T.Mesh(g, mat); izMesh.frustumCulled = false; izMesh.renderOrder = 2; izMesh.visible = false; ek.add(izMesh);
  }
  // küme: 'ayak' | 'delik' | 'leke' | 'cukur' (her kümenin yeri sınırlı; en eskisi silinir, ayak izi silinmeden önce solar)
  function izKoy(kume, hucre, x, y, z, nx, ny, nz, don, boy, omur, ayna) {
    const k = KUME[kume], n = kume === 'ayak' ? Math.round(kis(AYAK * PC(), 160, AYAK)) : k[1], i = (k[0] + k[2] % n) * 4; k[2] = (k[2] + 1) % n; const p = zP.array, q = zN.array, d = zD.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = boy; q[i] = nx; q[i + 1] = ny; q[i + 2] = nz; q[i + 3] = don; d[i] = hucre + (ayna ? 0.5 : 0); d[i + 1] = O().zZaman.value; d[i + 2] = omur; d[i + 3] = kume === 'ayak' ? ++izSira + n : 0; zSira.value = izSira;
    parcaYolla(zP, i); parcaYolla(zN, i); parcaYolla(zD, i); izMesh.visible = true;
  }
  function parcaYolla(a, i) { if (a.updateRanges.length > 48) { a.clearUpdateRanges(); a.addUpdateRange(0, IZN * 4); } else a.addUpdateRange(i, 4); a.needsUpdate = true; }

  // ================= 4) Kırıntılar: kıymık, taş, cam parçası; boş kovan =================
  const KN = 200, KX = new Float32Array(KN * 3), KV = new Float32Array(KN * 3), KW = new Float32Array(KN * 3), KQ = new Float32Array(KN * 4), KS = new Float32Array(KN * 3), KT = new Float32Array(KN * 3); let kMesh, kSon = 0, kVar = 0;      // KT: yaş, ömür (0: boş), yer yüksekliği (yerde: -99)
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color(), _r = new T.Quaternion();
  function kirintiKur() {
    const g = new T.IcosahedronGeometry(1, 0), p = g.attributes.position, h = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(2) + p.getY(i).toFixed(2) + p.getZ(i).toFixed(2); if (!h.has(k)) h.set(k, rs(1.15, 0.6)); const f = h.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals();
    kMesh = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.8 }), KN); kMesh.frustumCulled = false; kMesh.receiveShadow = true; kMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); kMesh.setColorAt(0, _c.setRGB(1, 1, 1)); kMesh.instanceColor.setUsage(T.DynamicDrawUsage); _m.makeScale(0, 0, 0); for (let i = 0; i < KN; i++) kMesh.setMatrixAt(i, _m); kMesh.visible = false; ana.add(kMesh);
  }
  // o: { renk, boy, hiz, nx,ny,nz yön, yay, uzun (kıymık), omur }
  function kirinti(x, y, z, n, o) {
    n = Math.round(n * (0.5 + 0.5 * Math.min(1, PC()))); const r = o.renk, hz = o.hiz || 3, nx = o.nx || 0, ny = o.ny ?? 1, nz = o.nz || 0;
    for (let j = 0; j < n; j++) {
      const i = kSon, a = i * 3, q = i * 4, v = hz * rs(1.1, 0.35), t = rs(1.2, 0.72), b = (o.boy || 0.02) * rs(1.4, 0.45), u = o.uzun ? rs(4.5, 2) : 1; kSon = (i + 1) % KN;
      KX[a] = x + rn(0.02); KX[a + 1] = y + rn(0.02); KX[a + 2] = z + rn(0.02); KV[a] = nx * v + rn(hz * 0.55); KV[a + 1] = ny * v + rs(0.75, -0.25) * hz; KV[a + 2] = nz * v + rn(hz * 0.55); KW[a] = rn(26); KW[a + 1] = rn(26); KW[a + 2] = rn(26); _q.set(rn(1), rn(1), rn(1), rn(1)).normalize().toArray(KQ, q);
      KS[a] = b * (o.uzun ? 0.26 : rs(1.2, 0.6)); KS[a + 1] = b * (o.uzun ? 0.16 : rs(0.8, 0.35)); KS[a + 2] = b * u; KT[a] = 0; KT[a + 1] = (o.omur || 7) * rs(1.2, 0.7); KT[a + 2] = yer(x + nx * 0.4, y + 0.1, z + nz * 0.4); kMesh.setColorAt(i, _c.setRGB(r[0] * t, r[1] * t, r[2] * t));
    }
    kMesh.instanceColor.needsUpdate = true; kVar = 1;
  }
  function kirintiYurut(dt) {
    if (!kVar) return; let v = 0;
    for (let i = 0; i < KN; i++) {
      const a = i * 3, q = i * 4; if (!KT[a + 1]) continue; v = 1; KT[a] += dt; const kal = KT[a + 1] - KT[a]; if (kal <= 0) { KT[a + 1] = 0; kMesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; } if (KT[a + 2] < -50 && kal > 0.7) continue;
      if (KT[a + 2] > -50) {
        KV[a + 1] -= 9.81 * dt; const s = 1 - 0.5 * dt; KV[a] *= s; KV[a + 2] *= s; KX[a] += KV[a] * dt; KX[a + 1] += KV[a + 1] * dt; KX[a + 2] += KV[a + 2] * dt; const w = Math.hypot(KW[a], KW[a + 1], KW[a + 2]); _q.fromArray(KQ, q); if (w > 0.01) { _r.setFromAxisAngle(_p.set(KW[a] / w, KW[a + 1] / w, KW[a + 2] / w), w * dt); _q.premultiply(_r); _q.toArray(KQ, q); }
        const y0 = KT[a + 2] + KS[a + 1] * 0.6; if (KX[a + 1] < y0) { KX[a + 1] = y0; if (KV[a + 1] < -0.9) { KV[a + 1] *= -0.34; KV[a] *= 0.6; KV[a + 2] *= 0.6; KW[a] *= 0.5; KW[a + 1] *= 0.5; KW[a + 2] *= 0.5; } else { KT[a + 2] = -99; _q.setFromAxisAngle(_p.set(0, 1, 0), KX[a] * 40).toArray(KQ, q); } }
      }
      _q.fromArray(KQ, q); const f = Math.min(1, kal * 1.5); kMesh.setMatrixAt(i, _m.compose(_p.fromArray(KX, a), _q, _s.set(KS[a] * f, KS[a + 1] * f, KS[a + 2] * f)));
    }
    kMesh.instanceMatrix.needsUpdate = true; kMesh.visible = !!v; kVar = v;
  }
  // Boş kovan: pirinç, gerçek fizikle düşer, yuvarlanır
  const KOV = 10; let kovMesh = null, kovSon = 0; const kovN = [];
  function kovan(x, y, z, o = {}) {
    const f = F3(); if (!hazir || !f) return;
    if (!kovMesh) { const g = Sekil.torna ? Sekil.torna([[0, -0.0165], [0.0068, -0.0165], [0.0068, -0.0148], [0.0060, -0.0140], [0.0060, 0.0165], [0.0052, 0.0165], [0.0052, -0.012], [0, -0.012]], 14) : new T.CylinderGeometry(0.006, 0.006, 0.033, 12); kovMesh = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: new T.Color(0.83, 0.58, 0.22), metalness: 1, roughness: 0.3 }), KOV); kovMesh.frustumCulled = false; kovMesh.castShadow = false; ana.add(kovMesh); for (let i = 0; i < KOV; i++) { const n = new T.Object3D(); n.visible = false; kovN.push({ n, var: false }); } }
    const n = o.sayi || 1; for (let j = 0; j < n; j++) { const e = kovN[kovSon]; kovSon = (kovSon + 1) % KOV; if (e.c) e.c.sil(); e.n.position.set(x + rn(0.02), y, z + rn(0.02)); e.n.rotation.set(rn(3), rn(3), rn(3)); e.var = true; const v = o.v || [0, 0, 0]; e.c = f.birak(e.n, { v: [v[0] + rn(0.4), v[1] + rs(0.4), v[2] + rn(0.4)], w: [rn(18), rn(18), rn(18)], kutu: [0.013, 0.033, 0.013], omur: 14, sekme: 0.42, surtunme: 0.32, carpinca: (h, a, b, c) => { if (h > 0.8) ses('kovan', a, b, c, Math.min(1, h / 3)); }, bitince: () => { e.var = false; e.c = null; e.n.removeFromParent(); } }); }
  }
  function kovanYaz() { if (!kovMesh) return; let v = false; for (let i = 0; i < KOV; i++) { const e = kovN[i]; if (e.var) { v = true; e.n.updateMatrix(); kovMesh.setMatrixAt(i, e.n.matrix); } else kovMesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); } kovMesh.visible = v; if (v) kovMesh.instanceMatrix.needsUpdate = true; }

  // ================= 5) Alevler (ocak, fırın) ve gece fener halesi =================
  const AN = 64; let aGeo, aA, aB, aMesh, aSay = 0;
  function alevKur() {
    aGeo = new T.InstancedBufferGeometry(); const q = new T.PlaneGeometry(1, 1); q.translate(0, 0.5, 0); aGeo.index = q.index; aGeo.setAttribute('position', q.attributes.position); aGeo.setAttribute('uv', q.attributes.uv); aGeo.setAttribute('iA', aA = new T.InstancedBufferAttribute(new Float32Array(AN * 4), 4)); aGeo.setAttribute('iB', aB = new T.InstancedBufferAttribute(new Float32Array(AN * 4), 4)); aA.setUsage(T.DynamicDrawUsage); aB.setUsage(T.DynamicDrawUsage); aGeo.instanceCount = 0;
    const m = new T.ShaderMaterial({ ...KARISIM, uniforms: { ...ortakU(), ...derinU(), zAlevG: U.zAlevG }, vertexShader: /* glsl */`
attribute vec4 iA, iB; varying vec2 vU; varying float vDerin, vToh, vGuc, vEn, vTur;
void main() { vU = vec2( uv.x * 2.0 - 1.0, uv.y ); vToh = iB.z; vGuc = iB.y; vTur = iB.w; vEn = iB.x / iA.w; vec3 w = iA.xyz, bak = cameraPosition - w; float yat = max( length( bak.xz ), 0.3 ); vec3 sag = normalize( vec3( bak.z, 0.0, - bak.x ) + vec3( 1e-5, 0.0, 0.0 ) ), yuk = normalize( vec3( - bak.x * bak.y / yat, yat, - bak.z * bak.y / yat ) );
	if ( iB.w < 1.5 ) yuk = normalize( mix( vec3( 0.0, 1.0, 0.0 ), yuk, 0.45 ) ); w += sag * position.x * iB.x + yuk * ( position.y - ( iB.w > 1.5 ? 0.5 : 0.0 ) ) * iA.w; vec4 mv = viewMatrix * vec4( w, 1.0 ); vDerin = - mv.z; gl_Position = projectionMatrix * mv; }`, fragmentShader: YUMUSAK + /* glsl */`
uniform sampler2D zGurultu; uniform float zZaman, zAlevG; varying vec2 vU; varying float vDerin, vToh, vGuc, vEn, vTur;
void main() {
	vec4 cik;
	if ( vTur > 1.5 ) { float r = length( vec2( vU.x, vU.y * 2.0 - 1.0 ) ), s = max( 0.0, 1.0 - r ), t = 0.93 + 0.07 * sin( zZaman * 11.0 + vToh * 40.0 ) * sin( zZaman * 7.3 + vToh * 17.0 ); cik = vec4( vec3( 1.0, 0.52, 0.18 ) * ( s * s * s * 0.9 + exp( - r * r * 26.0 ) * 1.6 ) * vGuc * t * zAlevG * yumusat( vDerin, 0.35 ), 0.0 ); }
	else {
		float y = vU.y, t = zZaman * 1.05, e = max( vEn, 0.25 ), n1 = texture2D( zGurultu, vec2( vU.x * 0.11 * e + vToh, y * 0.17 - t * 0.34 ) ).r - 0.5, n2 = texture2D( zGurultu, vec2( vU.x * 0.23 * e - vToh * 1.7, y * 0.36 - t * 0.72 ) ).g - 0.5, n3 = texture2D( zGurultu, vec2( vU.x * 0.5 * e + vToh * 2.3, y * 0.8 - t * 1.45 ) ).b - 0.5;
		float x = vU.x + ( n1 * 2.3 + n2 * 1.1 ) * smoothstep( 0.02, 0.7, y ), w = mix( ( 0.62 * pow( 1.0 - y, 0.75 ) + 0.10 ) * smoothstep( - 0.10, 0.16, y ), 0.94 * pow( 1.0 - y, 0.8 ) + 0.05, vTur ), g = 1.0 - smoothstep( w * 0.15, w, abs( x ) ), ham = g * ( 1.0 - smoothstep( 0.42, 1.0, y - ( n1 + n2 ) * 1.1 ) ) + ( n2 * 0.9 + n3 * 0.8 ) * g * ( 0.35 + y ) * 1.1;
		float d = smoothstep( 0.06, 0.78, ham ) * smoothstep( 0.0, 0.05, y ) * smoothstep( 1.0, 0.93, abs( vU.x ) ), si = clamp( ( ham * 0.80 + n3 * 0.75 + n2 * 0.35 ) * ( 1.12 - y * 0.62 ), 0.0, 1.0 ), al = yumusat( vDerin, 0.10 ); vec3 c = alevRenk( si ) * d + vec3( 0.10, 0.22, 0.9 ) * g * smoothstep( 0.16, 0.02, y ) * 0.35; cik = vec4( c * al * vGuc * zAlevG, d * al * 0.45 );
	}
	gl_FragColor = cik;` + SON + '}' });
    aMesh = new T.Mesh(aGeo, m); aMesh.frustumCulled = false; aMesh.renderOrder = 9; aMesh.visible = false; ek.add(aMesh);
  }
  function alevYaz(x, y, z, boy, en, guc, tohum, tur) { if (aSay >= AN) return; const i = aSay++ * 4, a = aA.array, b = aB.array; a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = boy; b[i] = en; b[i + 1] = guc; b[i + 2] = tohum; b[i + 3] = tur; }

  // ================= 6) Güneş huzmesinde uçuşan toz (kamera nereye giderse oradadır; işlemciye yükü yok) =================
  let tozMesh = null;
  function huzmeTozuKur() {
    const n = 520, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), d = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) d[i] = Math.random(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('tP', new T.InstancedBufferAttribute(d, 4)); g.instanceCount = n;
    const m = new T.ShaderMaterial({ ...KARISIM, uniforms: { ...ortakU(), ...derinU(), ...U, zPik }, vertexShader: ISIKKOD + /* glsl */`
attribute vec4 tP; uniform vec4 zRuzgar; uniform float zPik; varying vec2 vK; varying vec3 vI; varying float vDerin;
void main() {
	vec3 ku = vec3( 9.0, 4.4, 9.0 ), p = tP.xyz * ku, k = cameraPosition - ku * 0.5; float t = zZaman, f = tP.w * 6.283; p += vec3( zRuzgar.x * t * 0.05 + sin( t * 0.31 + f ) * 0.30, sin( t * 0.23 + f * 2.0 ) * 0.22 - t * 0.012, zRuzgar.y * t * 0.05 + cos( t * 0.27 + f * 3.0 ) * 0.30 ); p = mod( p - k, ku ) + k;
	vec4 mv = viewMatrix * vec4( p, 1.0 ); float z = - mv.z, gb = 0.0035 + 0.0045 * tP.w * tP.w, en = max( gb, z * zPik * 1.7 ); vK = position.xy * 2.0; mv.xy += position.xy * en; vDerin = z; gl_Position = projectionMatrix * mv;
	float ic = 1.0 - smoothstep( 0.35, 0.8, texture2D( zIsikH, p.xz / 192.0 + 0.5 ).r ), on = max( dot( normalize( p - cameraPosition ), zGunesD ), 0.0 ), u = length( p - cameraPosition );
	vI = zGunesR * 0.32 * gunesVar( p, 0.02 ) * ( 0.30 + 2.6 * on * on * on ) * mix( 0.16, 1.0, ic ) * min( 1.0, gb * gb / ( en * en ) * 3.0 ) * smoothstep( 0.35, 1.0, z ) * ( 1.0 - smoothstep( 3.2, 4.5, u ) ) * ( 0.55 + 0.45 * sin( t * 1.7 + f * 9.0 ) );
	if ( dot( vI, vec3( 1.0 ) ) < 0.004 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`, fragmentShader: YUMUSAK + /* glsl */`
varying vec2 vK; varying vec3 vI; varying float vDerin; void main() { float r = 1.0 - length( vK ); if ( r <= 0.0 ) discard; gl_FragColor = vec4( vI * vec3( 1.0, 0.93, 0.82 ) * smoothstep( 0.0, 0.6, r ) * yumusat( vDerin, 0.02 ), 0.0 );` + SON + '}' });
    tozMesh = new T.Mesh(g, m); tozMesh.frustumCulled = false; tozMesh.renderOrder = 8; ek.add(tozMesh);
  }

  // ================= 7) Kısa ışık çakmaları (ışık sayısı hiç değişmez) =================
  const lamba = [], cak = [{ t: 9, sure: 1 }, { t: 9, sure: 1 }]; let cakSon = 0;
  function isikKur() { for (let i = 0; i < (Gorsel.kalite === 'yuksek' || Gorsel.kalite === 'ultra' ? 2 : 1); i++) { const l = new T.PointLight(0xffffff, 0, 12, 2); l.position.set(0, -90, 0); ana.add(l); lamba.push(l); } }
  function cakma(x, y, z, r, g, b, guc, sure, menzil = 11) { const n = Math.max(1, lamba.length), c = cak[cakSon % n]; cakSon++; c.x = x; c.y = y; c.z = z; c.r = r; c.g = g; c.b = b; c.guc = guc; c.sure = sure; c.m = menzil; c.t = 0; }
  function isikYurut(dt) {
    for (let i = 0; i < lamba.length; i++) { const l = lamba[i], c = cak[i], q = ISIK2.value[i], r = ISIKR.value[i]; if (c.t >= c.sure) { if (l.intensity) { l.intensity = 0; l.position.y = -90; r.set(0, 0, 0); q.set(0, -99, 0, 1); } continue; } const k = 1 - c.t / c.sure, g = c.guc * k * k * k; c.t += dt; l.position.set(c.x, c.y, c.z); l.color.setRGB(c.r, c.g, c.b); l.intensity = g; l.distance = c.m; q.set(c.x, c.y, c.z, c.m); r.set(c.r * g, c.g * g, c.b * g); }
  }

  // ================= 8) Atış ve çarpma =================
  const BARUT = [0.76, 0.755, 0.74], TOPRAK = [0.56, 0.42, 0.275], KIV = [15, 7, 2];
  const bekleyen = [];
  // { o, d: Vector3 (kopyalanır), uz: çarpma uzaklığı, hedef: birine isabet etti mi, uzaklik, kendi: kendi gözümden mi · yuzey, normal verilirse onlar kullanılır }
  function atis(p) {
    if (!hazir) return; const o = p.o, d = p.d, l = Math.hypot(d.x, d.y, d.z) || 1, dx = d.x / l, dy = d.y / l, dz = d.z / l, yt = Math.hypot(dx, dz) || 1, sx = -dz / yt, sz = dx / yt, x = o.x, y = o.y, z = o.z;
    const ku = Math.hypot(x - kamP.x, y - kamP.y, z - kamP.z), q = PC() * (ku > 45 ? 0.6 : 1), acik = acikMi(x, y, z), kendi = !!p.kendi, gz = kendi ? 0.62 : 1;
    if (!kendi) {      // namlu alevi: öne uzanan diller, öne bakan patlama, top ile namlu arasından iki yana kaçan alev
      const b = rs(1.15, 0.9), gk = 1 - 0.5 * gece; ekle(NAMLU, x, y, z, dx, dy, dz, { renk: [1, 0.86, 0.66], a: 3.4 * gk, b0: 0.17 * b, b1: 0.36 * b, omur: 0.075, uz: 0.62 * b, acik }); ekle(NAMLU, x, y, z, dx + rn(0.10), dy + rn(0.08), dz + rn(0.10), { renk: [1, 0.80, 0.55], a: 2.4 * gk, b0: 0.20 * b, b1: 0.30 * b, omur: 0.055, uz: 0.36 * b, acik });
      ekle(YILDIZ, x + dx * 0.10, y + dy * 0.10, z + dz * 0.10, 0, 0, 0, { renk: [1, 0.86, 0.66], a: 2.8 * gk, b0: 0.24 * b, b1: 0.46 * b, omur: 0.06, dh: 0, acik }); for (const s of [-1, 1]) ekle(NAMLU, x - dx * 0.19 + sx * s * 0.02, y - dy * 0.19, z - dz * 0.19 + sz * s * 0.02, sx * s + dx * 0.25, 0.12, sz * s + dz * 0.25, { renk: [1, 0.72, 0.42], a: 1.8, b0: 0.045, b1: 0.08, omur: 0.045, uz: 0.15, acik });
    }
    for (let i = Math.round(12 * q); i > 0; i--) { const v = rs(13, 3); ekle(KIVILCIM, x + dx * 0.1, y + dy * 0.1, z + dz * 0.1, dx * v + rn(1.9), dy * v + rn(1.6), dz * v + rn(1.9), { renk: KIV, b0: 0.006, b1: 0.002, omur: rs(0.30, 0.07), dir: 9, g: 0.6, uz: 0.009, acik }); }
    cakma(x + dx * 0.35, y + dy * 0.35 + 0.05, z + dz * 0.35, 1, 0.58, 0.24, gece > 0.5 ? 28 : 38, 0.10, 12);
    // kara barut dumanı: önce fışkırır, sonra asılı kalıp rüzgârla dağılır
    for (let i = Math.round(17 * q); i > 0; i--) { const v = rs(15, 1.2), t = rs(0.22); ekle(DUMAN, x + dx * t, y + dy * t, z + dz * t, dx * v + rn(0.9), dy * v + rn(0.7) + 0.2, dz * v + rn(0.9), { renk: BARUT, a: rs(0.50, 0.30) * gz, b0: rs(0.28, 0.13), b1: rs(1.4, 0.8) * (0.6 + v * 0.035), omur: rs(2.6, 1.3), dir: 6.5, g: -0.025, ruz: 0.5, gir: 0.03, dh: rn(1.2), acik }); }
    for (let i = Math.round(8 * q); i > 0; i--) { const t = rs(1.9, 0.3); ekle(DUMAN, x + dx * t + rn(0.14), y + dy * t + rn(0.10) + 0.03, z + dz * t + rn(0.14), dx * 0.5 + rn(0.25), rs(0.26, 0.08), dz * 0.5 + rn(0.25), { renk: BARUT, a: rs(0.27, 0.16) * gz, b0: rs(0.5, 0.3), b1: rs(2.6, 1.6), omur: rs(6.5, 4.2), dir: 1.1, g: -0.016, ruz: 0.55, gir: 0.28, dh: rn(0.4), acik }); }
    if (!kendi) for (const s of [-1, 1]) ekle(DUMAN, x - dx * 0.19 + sx * s * 0.05, y - dy * 0.19 + 0.02, z - dz * 0.19 + sz * s * 0.05, sx * s * 2.2, 0.7, sz * s * 2.2, { renk: BARUT, a: 0.22, b0: 0.06, b1: 0.42, omur: 1.2, dir: 5, g: -0.02, ruz: 0.9, gir: 0.03, acik });
    // kurşun: nereye vurdu?
    let uz = p.uz * (p.hedef ? 1 : l), h = null, ox = x, oy = y, oz = z; if (kendi && p.hedef) { ox += sx * 0.35 + dx * 0.2; oz += sz * 0.35 + dz * 0.2; }
    if (!p.hedef) { if (p.yuzey) h = { x: x + dx * uz, y: y + dy * uz, z: z + dz * uz, nx: p.normal?.x ?? -dx, ny: p.normal?.y ?? -dy, nz: p.normal?.z ?? -dz, tur: p.yuzey }; else { const r = F3()?.isin(x, y, z, dx, dy, dz, 44); if (r) { uz = r.t; h = { ...r }; } else uz = 44; } } else h = { x: ox + dx * uz, y: oy + dy * uz, z: oz + dz * uz, nx: -dx, ny: 0.1, nz: -dz, tur: 'insan' };
    if (uz > 1.6) ekle(IZ, x + dx * 0.7, y + dy * 0.7, z + dz * 0.7, dx, dy, dz, { renk: [0.85, 0.85, 0.84], a: 0.075, b0: 0.008, b1: 0.05, omur: 0.36, uz: uz - 0.8, dh: 0, acik });
    if (h) bekleyen.push({ t: Math.min(0.16, uz / 280), h, dx, dy, dz });      // kurşun ~280 m/sn: uzaktaki duvara bir an sonra varır
  }
  const dusuncesi = { x: 0, z: 0 };
  // Çarpma: yüzeyin cinsine göre kıymık, taş tozu, kıvılcım, cam… (kasabalıya isabet: yalnız giysiden kalkan toz)
  function vurus(h, dx, dy, dz) {
    const { x, y, z, nx, ny, nz } = h, ku = Math.hypot(x - kamP.x, y - kamP.y, z - kamP.z), q = PC() * (ku > 45 ? 0.6 : 1), acik = acikMi(x + nx * 0.2, y, z + nz * 0.2), cami = h.sekil?.bina?.id === 'kilise';
    const toz = (n, renk, a, b1, hz, om = 1.2, yk = 0) => { for (let i = Math.round(n * q); i > 0; i--) { const v = rs(hz * 2.6, hz * 0.3), t = 1 - v / (hz * 3); ekle(i & 1 ? DUMAN : TOZ, x + nx * 0.02, y + ny * 0.02, z + nz * 0.02, nx * v + rn(hz * 0.75) * (0.4 + t), ny * v + rn(hz * 0.6) * (0.4 + t) + yk, nz * v + rn(hz * 0.75) * (0.4 + t), { renk, a: rs(a * 1.15, a * 0.55), b0: rs(0.045, 0.02), b1: rs(b1, b1 * 0.4) * (0.65 + 0.6 * t), omur: rs(om * 1.4, om * 0.5), dir: 12, g: 0.03, ruz: 0.8, gir: 0.02, dh: rn(1.5), acik }); } };
    const kiv = (n, hz, om = 0.4) => { const rx = dx - 2 * nx * (dx * nx + dy * ny + dz * nz), ry = dy - 2 * ny * (dx * nx + dy * ny + dz * nz), rz = dz - 2 * nz * (dx * nx + dy * ny + dz * nz); for (let i = Math.round(n * q); i > 0; i--) { const v = rs(hz, hz * 0.2); ekle(KIVILCIM, x + nx * 0.01, y + ny * 0.01, z + nz * 0.01, (rx * 0.6 + nx * 0.4) * v + rn(hz * 0.35), (ry * 0.6 + ny * 0.4) * v + rn(hz * 0.35), (rz * 0.6 + nz * 0.4) * v + rn(hz * 0.35), { renk: KIV, b0: 0.007, b1: 0.003, omur: rs(om, om * 0.3), dir: 2.2, g: 0.9, uz: 0.020, acik }); } };
    const kiymik = (n, renk, b, hz) => { for (let i = Math.round(n * q); i > 0; i--) ekle(KIYMIK, x + nx * 0.02, y, z + nz * 0.02, nx * rs(hz) + rn(hz * 0.5), ny * rs(hz) + rs(hz * 0.6, -0.2), nz * rs(hz) + rn(hz * 0.5), { renk: renk.map(c => c * rs(1.2, 0.8)), b0: b * rs(1.4, 0.6), omur: rs(6, 3), dir: 2.6, g: 0.55, ruz: 0.6, dh: rn(16), acik }); };
    const delik = (c, b, om, don = rs(6.283)) => { if (!cami) izKoy(c === H.toprak ? 'cukur' : 'delik', c, x, y, z, nx, ny, nz, don, b, om); };
    switch (h.tur) {
      case 'insan': toz(6, [0.42, 0.36, 0.30], 0.34, 0.5, 1.5, 0.7); kiymik(5, [0.5, 0.45, 0.38], 0.02, 1.4); ses('kumas', x, y, z, 0.7); break;
      case 'tahta': case 'agac': { const ag = h.tur === 'agac', r = ag ? [0.30, 0.21, 0.14] : [0.58, 0.41, 0.25]; kirinti(x, y, z, 9 * q, { renk: r, boy: 0.013, hiz: 3.2, nx, ny, nz, uzun: 1 }); kiymik(12, r.map(c => c * 1.25), 0.050, 3); toz(8, ag ? [0.38, 0.30, 0.22] : [0.60, 0.48, 0.34], 0.60, 0.6, 2.4); delik(H.tahta, ag ? 0.15 : 0.20, 40, h.damar ? rn(0.08) : PI / 2 + rn(0.08)); ses('tahta', x, y, z); if (h.su && y < h.suY) sizinti(x, y, z, nx, nz); break; }
      case 'tas': kirinti(x, y, z, 8 * q, { renk: [0.40, 0.33, 0.26], boy: 0.013, hiz: 3.4, nx, ny, nz }); kiv(7, 7, 0.28); toz(11, [0.58, 0.55, 0.50], 0.70, 0.75, 2.8); delik(H.tas, 0.15, 40); if (Math.random() < 0.45) { sekme(x, y, z, nx, ny, nz, dx, dy, dz, acik); } ses('tas', x, y, z); break;
      case 'kerpic': kirinti(x, y, z, 10 * q, { renk: [0.46, 0.31, 0.18], boy: 0.017, hiz: 2.4, nx, ny, nz }); toz(14, [0.66, 0.53, 0.39], 0.75, 1.0, 2.6, 1.5); delik(H.kerpic, 0.22, 40); ses('toprak', x, y, z); break;
      case 'metal': kiv(20, 9, 0.5); cakma(x + nx * 0.1, y + 0.05, z + nz * 0.1, 1, 0.7, 0.4, 5, 0.06, 5); toz(2, [0.5, 0.5, 0.5], 0.25, 0.3, 1.5, 0.6); delik(H.metal, 0.07, 40); sekme(x, y, z, nx, ny, nz, dx, dy, dz, acik); ses('metal', x, y, z); break;
      case 'cam': kirinti(x, y, z, 14 * q, { renk: [0.62, 0.74, 0.72], boy: 0.010, hiz: 2.6, nx, ny, nz }); for (let i = Math.round(9 * q); i > 0; i--) ekle(PARILTI, x + rn(0.12), y + rn(0.12), z + rn(0.12), nx * rs(1.6) + rn(0.7), rs(0.6, -1.2), nz * rs(1.6) + rn(0.7), { renk: [1.6, 1.8, 1.8], a: acik && gece < 0.5 ? 1 : 0.15, b0: 0.03, b1: 0.02, omur: rs(0.5, 0.15), dir: 1, g: 0.8, acik }); delik(H.cam, 0.36, 40); ses('cam', x, y, z); break;
      case 'yaprak': for (let i = Math.round(12 * q); i > 0; i--) ekle(YAPRAK, x + rn(0.3), y + rn(0.3), z + rn(0.3), dx * rs(1.5) + rn(0.8), rs(0.8, -0.4), dz * rs(1.5) + rn(0.8), { renk: [0.16 * rs(1.3, 0.8), 0.22 * rs(1.2, 0.8), 0.06], b0: rs(0.07, 0.04), omur: rs(9, 6), dir: 2.4, g: 0.20, ruz: 0.9, dh: rn(5), acik }); break;
      case 'saman': kiymik(14, [0.70, 0.56, 0.27], 0.07, 2); toz(5, [0.66, 0.55, 0.36], 0.32, 0.6, 1.8); ses('kumas', x, y, z); break;
      case 'kaktus': kirinti(x, y, z, 7 * q, { renk: [0.20, 0.30, 0.12], boy: 0.012, hiz: 2.4, nx, ny, nz }); for (let i = 0; i < 5; i++) ekle(DAMLA, x, y, z, nx * rs(1.8) + rn(0.5), rs(1), nz * rs(1.8) + rn(0.5), { renk: [0.35, 0.42, 0.22], a: 0.8, b0: 0.012, omur: 1.4, dir: 0.4, g: 1, uz: 0.012, acik }); delik(H.duz, 0.10, 40); ses('kumas', x, y, z); break;
      case 'at': case 'hali': case 'kumas': toz(6, h.tur === 'hali' ? [0.44, 0.34, 0.28] : [0.60, 0.54, 0.44], 0.34, 0.6, 1.7, 0.9); if (h.tur === 'kumas') delik(H.duz, 0.08, 40); ses('kumas', x, y, z); break;
      default: {      // toprak: yukarı fışkıran kum, geriye küçük çukur
        for (let i = Math.round(16 * q); i > 0; i--) { const v = rs(8.5, 0.8), t = 1 - v / 10; ekle(i % 3 ? DUMAN : TOZ, x, y + 0.02, z, dx * 0.9 + rn(2.1) * (0.25 + t), v, dz * 0.9 + rn(2.1) * (0.25 + t), { renk: TOPRAK, a: rs(0.62, 0.36), b0: rs(0.06, 0.03), b1: rs(0.95, 0.4) * (0.55 + 0.75 * t), omur: rs(1.8, 0.7), dir: 5, g: 0.20, ruz: 0.7, gir: 0.02, dh: rn(1.4), acik }); }
        kiymik(10, [0.42, 0.31, 0.20], 0.022, 4.2);
        toz(6, TOPRAK, 0.34, 1.1, 1.0, 1.8); kirinti(x, y + 0.02, z, 16 * q, { renk: [0.36, 0.27, 0.17], boy: 0.013, hiz: 3.4, nx: dx * 0.3, ny: 0.9, nz: dz * 0.3, omur: 6 }); delik(H.toprak, 0.34, 40); ses('toprak', x, y, z);
      }
    }
  }
  function sekme(x, y, z, nx, ny, nz, dx, dy, dz, acik) {      // seken kurşun: kısa parlak çizgi + vınlama
    const n = dx * nx + dy * ny + dz * nz, rx = dx - 1.7 * nx * n + rn(0.25), ry = dy - 1.7 * ny * n + rs(0.35), rz = dz - 1.7 * nz * n + rn(0.25); ekle(KIVILCIM, x + nx * 0.03, y + 0.02, z + nz * 0.03, rx * 34, ry * 34, rz * 34, { renk: [22, 11, 4], b0: 0.012, b1: 0.004, omur: 0.30, dir: 0.6, g: 1, uz: 0.03, acik }); ses('sekme', x, y, z);
  }
  // Delinen fıçı: birkaç saniye su sızar
  function sizinti(x, y, z, nx, nz) { for (const s of kaynaklar) if (s.tur === 'sizinti' && s.t > 0.2 && kaynaklar.length > 40) s.omur = 0; kaynaklar.push({ ad: 'su' + saat, tur: 'sizinti', x: x + nx * 0.02, y, z: z + nz * 0.02, nx, nz, t: 0, art: 0, omur: 3.2, acik: acikMi(x + nx, y, z + nz) }); }

  // ================= 9) Yürüyenlerin bıraktıkları (oyuncu ve kasabalı için birebir aynı) =================
  // Her adımda: ayak ucundan belli belirsiz toz. 8 metreden uzakta görünmez.
  function adimTozu(x, y, z, yaw, h = 1) {
    if (!hazir) return; const f = F3(); if (f && f.zeminTur(x, z, y) !== 'toprak') return; const k = h === 2 ? 1.5 : 1, s = Math.sin(yaw), c = Math.cos(yaw);
    for (let i = 0; i < 2; i++) ekle(TOZ, x - s * 0.08 + rn(0.05), (y || 0) + 0.03, z - c * 0.08 + rn(0.05), -s * 0.35 * k + rn(0.22), rs(0.32, 0.12) * k, -c * 0.35 * k + rn(0.22), { renk: TOPRAK, a: rs(0.26, 0.14), b0: 0.05, b1: rs(0.30, 0.18) * k, omur: rs(0.85, 0.5), dir: 3, g: 0.01, ruz: 0.6, gir: 0.05, acik: true });
  }
  // Koşanın tozu ('toz' özelliği): uzaktan net görünmeli; kalite ayarı bunu AZALTMAZ
  function kosuTozu(x, y, z, yaw) {
    if (!hazir) return; const s = Math.sin(yaw || 0), c = Math.cos(yaw || 0), acik = acikMi(x, 1, z), k = kis((Math.hypot(x - kamP.x, z - kamP.z) - 15) / 45, 0, 1), bk = 1 + 0.35 * k, pr = 1 + 0.25 * k;
    ekle(TOZ, x, y + 0.10, z, -s * 0.55 + rn(0.35), rs(0.75, 0.45), -c * 0.55 + rn(0.35), { renk: [0.62 * pr, 0.45 * pr, 0.28 * pr], a: rs(1.0, 0.86), b0: rs(0.62, 0.48) * bk, b1: rs(2.6, 2.1) * bk, omur: rs(1.45, 1.25), dir: 1.2, g: 0.006, ruz: 0.45, gir: 0.07, acik });
    ekle(TOZ, x + rn(0.15), y + 0.02, z + rn(0.15), -s * 0.9 + rn(0.5), rs(0.4, 0.15), -c * 0.9 + rn(0.5), { renk: [0.54, 0.39, 0.24], a: rs(0.85, 0.6), b0: rs(0.30, 0.2), b1: rs(1.5, 1.0), omur: rs(1.2, 0.8), dir: 2.2, g: 0.01, ruz: 0.45, gir: 0.05, acik });
  }
  // Toprakta çizme izi (sol: sol ayak mı). Kaldırımda, içeride iz kalmaz.
  function ayakIzi(x, z, yaw, sol) { if (!hazir) return; const f = F3(); if (f && f.zeminTur(x, z) !== 'toprak') return; izKoy('ayak', H.cizme, x, 0, z, 0, 1, 0, -yaw + rn(0.05), 0.35, 55, sol); }
  const KANR = [0.11, 0.0055, 0.0045];
  // Kanlı elden düşen damla: düşer, yerde 4,5 sn kalan küçük leke bırakır (oyun ipucu: süresi ve boyu eskisiyle aynı)
  function kanDamla(x, y, z) { if (!hazir) return; const g = yer(x, y - 0.2, z); ekle(DAMLA, x, y, z, 0, 0, 0, { renk: KANR, a: 1, b0: 0.034, b1: 0.030, omur: 2, dir: 0.05, g: 1, uz: 0.014, yer: g, bayrak: KAN, dh: 0, acik: acikMi(x, y, z) }); }
  function kanLeke(x, y, z) { izKoy('leke', H.kan, x, y, z, 0, 1, 0, rs(6.283), rs(0.30, 0.25), 4.05); }
  function kanIzi(x, y, z, yaw = 0) { if (hazir) izKoy('leke', H.kanUzun, x, y, z, 0, 1, 0, -yaw, 0.30, 4.05); }
  // Yere düşen insan, sandık: çevreye yayılan alçak toz
  function dusme(x, y, z, r = 0.6) { if (!hazir) return; const t = F3()?.zeminTur(x, z, y) === 'toprak', acik = acikMi(x, y + 0.5, z); for (let i = Math.round((t ? 16 : 6) * PC()); i > 0; i--) { const a = rs(6.283), v = rs(1.7, 0.5); ekle(TOZ, x + Math.cos(a) * r * rs(1, 0.3), y + 0.06, z + Math.sin(a) * r * rs(1, 0.3), Math.cos(a) * v, rs(0.5, 0.1), Math.sin(a) * v, { renk: t ? TOPRAK : [0.5, 0.45, 0.38], a: (t ? 0.45 : 0.2) * rs(1, 0.6), b0: 0.14, b1: rs(1.1, 0.6), omur: rs(1.8, 0.9), dir: 3, g: 0.01, ruz: 0.7, gir: 0.05, acik }); } }

  // ================= 10) Sürekli kaynaklar =================
  const kaynaklar = []; let kaynakVar = false, fener = [];
  // tur: 'baca' | 'ocak' | 'firin' | 'buhar' | 'lamba' (yanan gaz lambası çevresi)
  function kaynak(ad, o) {
    kaynakSil(ad); kaynakVar = true; const s = { ad, tur: o.tur, x: o.x, y: o.y, z: o.z, guc: o.guc ?? 1, t: rs(9), art: Math.random(), omur: o.omur ?? Infinity, ko: rs(3, 1), no: Math.random(), acik: o.acik ?? acikMi(o.x, o.y, o.z) };
    if (o.tur === 'ocak' || o.tur === 'firin') { const b = K.icBina(o.x, o.z), g = b && b.kapi === 'k' ? 1 : -1; s.z += g * (o.tur === 'ocak' ? 0.37 : 0.42); s.y += o.tur === 'ocak' ? -0.19 : -0.16; s.dy = -g; }
    kaynaklar.push(s); return s;
  }
  function kaynakSil(ad) { for (let i = kaynaklar.length - 1; i >= 0; i--) if (kaynaklar[i].ad === ad) kaynaklar.splice(i, 1); }
  function otomatik() { if (typeof Yapilar !== 'undefined') (Yapilar.bacalar || []).forEach((b, i) => { if (i % 3 !== 2) kaynak('baca' + i, { ...b, tur: 'baca' }); }); if (typeof Ic !== 'undefined') Ic.lambalar.filter(l => l.ates).forEach((l, i) => kaynak('ates' + i, { x: l.x, y: l.y, z: l.z, tur: l.bina === 'firin' ? 'firin' : 'ocak' })); }
  const BACA = { a: 0, renk: [0.50, 0.50, 0.51], b0: 0.34, b1: 0, omur: 0, dir: 0.5, g: -0.015, ruz: 0.95, gir: 0.30, dh: 0, acik: true };
  function kaynakYurut(dt) {
    aSay = 0;
    for (let i = kaynaklar.length - 1; i >= 0; i--) {
      const s = kaynaklar[i]; s.t += dt; if (s.t > s.omur) { kaynaklar.splice(i, 1); continue; } const u = Math.hypot(s.x - kamP.x, s.z - kamP.z);
      if (s.tur === 'baca') { s.art += dt * (u > 75 ? 1.7 : 3.1) * (0.5 + 0.5 * Math.min(1, PC())); while (s.art > 1) { s.art--; const uz = u > 75 ? 1.35 : 1; BACA.a = rs(0.72, 0.52) * s.guc; BACA.b1 = rs(3.4, 2.3) * uz; BACA.omur = rs(8.5, 6); BACA.dh = rn(0.35); const c = 0.50 + 0.18 * s.no; BACA.renk[0] = BACA.renk[1] = c; BACA.renk[2] = c * 1.02; ekle(DUMAN, s.x + rn(0.06), s.y + 0.02, s.z + rn(0.06), rn(0.10), rs(1.25, 0.85), rn(0.10), BACA); } }
      else if (s.tur === 'ocak') {
        if (u > 42) continue; const n = 11; for (let j = 0; j < n; j++) { const f = j / (n - 1) - 0.5, ti = 0.82 + 0.18 * Math.sin(s.t * (3 + j * 0.7) + j * 5), or = 1 - 2.4 * f * f, ge = j % 3 === 0; alevYaz(s.x + f * 0.78 + Math.sin(j * 7.1) * 0.03, s.y - 0.02, s.z + Math.sin(j * 4.3) * 0.13, (ge ? 0.26 + 0.20 * or : 0.22 + 0.32 * or) * ti, ge ? 0.60 : 0.30 + 0.14 * or, (ge ? 0.55 : 0.75) * s.guc, j * 0.37 + s.no, ge ? 1 : 0); } alevYaz(s.x, s.y + 0.12, s.z, 1.15, 1.7, 0.20, s.no, 2);
        s.ko -= dt; if (s.ko < 0) { s.ko = rs(2.6, 0.7); for (let j = Math.round(rs(9, 4) * PC()); j > 0; j--) ekle(KIVILCIM, s.x + rn(0.35), s.y + 0.08, s.z + rn(0.12), rn(0.5), rs(2.6, 1.0), s.dy * rs(0.7) + rn(0.3), { renk: [11, 4.4, 1.1], b0: 0.006, b1: 0.003, omur: rs(1.3, 0.5), dir: 1.6, g: 0.12, uz: 0.016, acik: false }); }
        s.art += dt * 1.4; while (s.art > 1) { s.art--; ekle(DUMAN, s.x + rn(0.3), s.y + 0.45, s.z + rn(0.1), rn(0.1), rs(0.9, 0.6), rn(0.1), { renk: [0.35, 0.34, 0.33], a: 0.14, b0: 0.2, b1: 0.8, omur: 2.2, dir: 0.5, g: -0.02, gir: 0.4, acik: false }); }
      } else if (s.tur === 'firin') { if (u > 42) continue; for (let j = 0; j < 7; j++) { const f = j / 6 - 0.5, ge = j % 2 === 0; alevYaz(s.x + f * 0.56, s.y - 0.05, s.z + 0.10 * Math.cos(j * 5), (0.40 + 0.06 * Math.sin(s.t * (2.4 + j) + j * 3)) * (1 - 1.1 * f * f), ge ? 0.50 : 0.30, (ge ? 0.55 : 0.75) * s.guc, j * 0.61 + s.no, ge ? 1 : 0); } alevYaz(s.x, s.y + 0.16, s.z + s.dy * 0.08, 0.95, 1.25, 0.26, s.no, 2); }
      else if (s.tur === 'lamba') { if (u < 60) alevYaz(s.x, s.y, s.z, 0.8, 0.8, 0.16 * s.guc, s.no, 2); }
      else if (s.tur === 'buhar') { s.art += dt * 7 * PC() * s.guc; while (s.art > 1) { s.art--; if (u < 90) ekle(DUMAN, s.x + rn(0.05), s.y, s.z + rn(0.05), rn(0.2), rs(1.4, 0.8), rn(0.2), { renk: [0.88, 0.88, 0.88], a: 0.28, b0: 0.10, b1: 0.7, omur: rs(1.5, 0.9), dir: 1.2, g: -0.02, ruz: 0.8, gir: 0.06, acik: s.acik }); } }
      else if (s.tur === 'sizinti') { const k = 1 - s.t / s.omur; s.art += dt * 60 * (0.3 + 0.7 * k); while (s.art > 1) { s.art--; const v = 1.9 * Math.sqrt(k) + 0.15; ekle(DAMLA, s.x, s.y, s.z, s.nx * v + rn(0.06), rn(0.06), s.nz * v + rn(0.06), { renk: [0.30, 0.32, 0.32], a: 0.55, b0: 0.016, b1: 0.011, omur: 1.6, dir: 0.1, g: 1, uz: 0.016, acik: s.acik }); } if (!s.iz && s.t > 0.5) { s.iz = 1; const g = yer(s.x + s.nx * 0.5, s.y, s.z + s.nz * 0.5), v = 1.5 * Math.sqrt(2 * Math.max(0, s.y - g) / 9.81); izKoy('cukur', H.islak, s.x + s.nx * v, g, s.z + s.nz * v, 0, 1, 0, rs(6), 0.75, 45); } }
    }
    if (gece > 0.05) for (let i = 0; i < fener.length; i++) { const f = fener[i]; if (Math.hypot(f.x - kamP.x, f.z - kamP.z) < 80) alevYaz(f.x, f.y, f.z, 1.5, 1.5, 0.30 * gece, i * 0.13, 2); }
    aGeo.instanceCount = aSay; aMesh.visible = aSay > 0; if (aSay) { yolla(aA, aSay); yolla(aB, aSay); }
  }

  // ================= 11) Çevre: tül gibi süzülen toz, uzak hortum, düşen yaprak, fener pervanesi =================
  const hort = { var: false, x: 0, y: 0, z: 0, ex: 0, ez: 0, vx: 0, vz: 0, t: 0, art: 0 }; let tulT = 2, hortT = 26, yapT = 3, perT = 1, agaclar = null;
  function cevreYurut(dt) {
    const acik = acikMi(kamP.x, Math.min(kamP.y, 2), kamP.z), q = PC();
    // rüzgâr esince yerden kalkan ince toz perdesi: alçak ve saydam, kimseyi saklamaz
    tulT -= dt * (0.35 + ruzgar.guc); if (tulT < 0) { tulT = rs(4.2, 2.2) / q; const a = rs(6.283), u = rs(34, 14), x = kamP.x + Math.cos(a) * u - ruzgar.x * 6, z = kamP.z + Math.sin(a) * u - ruzgar.z * 6; if (Math.abs(x) < 105 && Math.abs(z) < 105 && acikMi(x, 0.5, z)) for (let i = 0; i < 3; i++) ekle(TOZ, x + ruzgar.x * i * 1.6 + rn(1), 0.35, z + ruzgar.z * i * 1.6 + rn(1), ruzgar.x * 1.2, 0.06, ruzgar.z * 1.2, { renk: TOPRAK, a: 0.13 * Math.min(1.3, ruzgar.guc), b0: 1.6, b1: rs(5, 3.4), omur: rs(7, 4.5), dir: 0.8, g: 0, ruz: 1.25, gir: 1.2, dh: rn(0.12), acik: true }); }
    // hortum: yalnız kasabanın dışında, uzakta
    if (!hort.var) { hortT -= dt; if (hortT < 0) { const a = rs(6.283), u = rs(138, 112); hort.var = true; hort.t = 0; hort.x = Math.cos(a) * u; hort.z = Math.sin(a) * u; hort.y = zeminY(hort.x, hort.z); hort.vx = -Math.sin(a) * 1.7; hort.vz = Math.cos(a) * 1.7; hort.ex = rn(0.10); hort.ez = rn(0.10); hort.art = 0; } }
    else { hort.t += dt; hort.x += (hort.vx + Math.sin(saat * 0.7) * 0.8) * dt; hort.z += (hort.vz + Math.cos(saat * 0.6) * 0.8) * dt; hort.y = zeminY(hort.x, hort.z); if (hort.t < 24) { hort.art += dt * 15 * q; while (hort.art > 1) { hort.art--; ekle(TOZ, hort.x, hort.y + 0.1, hort.z, rs(6.283), rs(3.4, 1.9), rs(2.3, 0.7), { renk: TOPRAK, a: rs(0.30, 0.18) * Math.min(1, hort.t / 4), b0: 0.8, b1: rs(4, 2.4), omur: rs(4.6, 3), gir: 0.3, bayrak: HORTUM, acik: true }); } } else if (hort.t > 30) { hort.var = false; hortT = rs(120, 55); } }
    // ağaçtan tek tük düşen yaprak
    yapT -= dt; if (yapT < 0) { yapT = rs(3.2, 1.2); agaclar ??= K.engeller.filter(e => e.tur === 'agac'); for (const e of agaclar) if (Math.hypot(e.x - kamP.x, e.z - kamP.z) < 26 && Math.random() < 0.6) ekle(YAPRAK, e.x + rn(1.3), 3 + (e.cesit || 0) * 0.8 + rn(0.5), e.z + rn(1.3), 0, -0.2, 0, { renk: Math.random() < 0.5 ? [0.30, 0.26, 0.08] : [0.17, 0.22, 0.07], b0: rs(0.065, 0.045), omur: 14, dir: 2.2, g: 0.11, ruz: 0.9, dh: rn(3), acik: true }); }
    // gece fenerin çevresinde dönen pervaneler
    if (gece > 0.5) { perT -= dt; if (perT < 0) { perT = 0.7; for (let i = 0; i < fener.length; i++) { const f = fener[i], u = Math.hypot(f.x - kamP.x, f.z - kamP.z); if (u < 26 && Math.random() < 0.33) ekle(PERVANE, f.x + rn(0.7), f.y + rn(0.4), f.z + rn(0.7), rn(1), rn(0.5), rn(1), { renk: [0.95, 0.86, 0.70], a: 1, b0: rs(0.075, 0.05), omur: rs(10, 6), dh: rn(2), yer: i, acik: true }); } } }
    tozMesh.visible = gece < 0.6; tozMesh.geometry.instanceCount = Math.round(kis(q, 0.4, 1) * (acik ? 260 : 520));
  }
  function zeminY(x, z) { return typeof Doga !== 'undefined' ? Doga.yukseklik?.(x, z) ?? Doga.zeminY?.(x, z) ?? 0 : 0; }

  // ================= 12) Tek öbekler (öteki parçalar kullanır) =================
  const _d = { renk: null, a: 0, b0: 0, b1: 0, omur: 0, dir: 0, g: 0, ruz: 0, gir: 0, acik: true };
  function duman(x, y, z, o = {}) { if (!hazir) return; const b = o.boy ?? 0.5, v = o.v; _d.renk = o.renk || BARUT; _d.a = o.yogun ?? 0.6; _d.b0 = b; _d.b1 = b * (o.buyu ?? 3); _d.omur = o.omur ?? 2.5; _d.dir = o.dir ?? 0.9; _d.g = o.g ?? -0.015; _d.ruz = o.ruz ?? 0.9; _d.gir = o.gir ?? Math.min(0.12, _d.omur * 0.1); _d.acik = o.acik ?? true; ekle(DUMAN, x, y, z, v ? v[0] : 0, v ? v[1] : 0.4, v ? v[2] : 0, _d); }
  function toz(x, y, z, o = {}) { if (!hazir) return; const b = o.boy ?? 0.4, v = o.v; _d.renk = o.renk || TOPRAK; _d.a = o.yogun ?? 0.45; _d.b0 = b; _d.b1 = b * (o.buyu ?? 2.6); _d.omur = o.omur ?? 1.4; _d.dir = o.dir ?? 1.8; _d.g = 0.008; _d.ruz = o.ruz ?? 0.7; _d.gir = 0.06; _d.acik = o.acik ?? true; ekle(TOZ, x, y, z, v ? v[0] : 0, v ? v[1] : 0.3, v ? v[2] : 0, _d); }
  function kivilcim(x, y, z, n = 8, o = {}) { if (!hazir) return; const h = o.hiz ?? 3, v = o.v || [0, 0, 0], acik = acikMi(x, y, z); for (let i = Math.round(n * PC()); i > 0; i--) ekle(KIVILCIM, x, y, z, v[0] + rn(h), v[1] + rs(h, h * 0.15), v[2] + rn(h), { renk: o.renk || KIV, b0: 0.007, b1: 0.003, omur: rs(o.omur ?? 0.6, 0.15), dir: 1.6, g: 0.9, uz: 0.02, acik }); }
  const SAC = { saman: [[0.70, 0.56, 0.27], 0.07], talas: [[0.66, 0.48, 0.30], 0.05], kagit: [[0.80, 0.76, 0.66], 0.09], sac: [[0.12, 0.08, 0.05], 0.03] };
  // ad: 'saman' | 'talas' | 'kagit' | 'sac' (havada savrulup yere düşen hafif şeyler) · 'cam' | 'para' | 'tas' (sert kırıntı)
  function savur(ad, x, y, z, n = 8, o = {}) {
    if (!hazir) return; const s = SAC[ad], h = o.hiz ?? 1.4, v = o.v || [0, 0, 0]; if (!s) { kirinti(x, y, z, n, { renk: ad === 'cam' ? [0.62, 0.74, 0.72] : ad === 'para' ? [0.85, 0.62, 0.22] : [0.44, 0.40, 0.35], boy: o.boy ?? 0.012, hiz: h * 1.6 }); return; } const acik = acikMi(x, y, z);
    for (let i = Math.round(n * PC()); i > 0; i--) ekle(ad === 'kagit' ? YAPRAK : KIYMIK, x + rn(0.1), y + rn(0.05), z + rn(0.1), v[0] + rn(h), v[1] + rs(h, h * 0.2), v[2] + rn(h), { renk: s[0].map(c => c * rs(1.15, 0.8)), b0: (o.boy ?? s[1]) * rs(1.3, 0.7), omur: rs(7, 4), dir: 2.6, g: 0.4, ruz: 0.7, dh: rn(12), acik });
  }
  function su(x, y, z, n = 12, o = {}) { if (!hazir) return; const h = o.hiz ?? 1.8, acik = acikMi(x, y, z); for (let i = Math.round(n * PC()); i > 0; i--) ekle(DAMLA, x + rn(0.05), y, z + rn(0.05), rn(h * 0.6), rs(h, h * 0.3), rn(h * 0.6), { renk: [0.30, 0.32, 0.32], a: 0.6, b0: rs(0.022, 0.010), omur: 2, dir: 0.2, g: 1, uz: 0.014, acik }); }
  // Bir noktadaki yüzey: { tur, nx, ny, nz, damar } · d verilirse o yönden gelen kurşunun gördüğü yüzey
  function yuzey(x, y, z, dx = 0, dy = -1, dz = 0) { const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const r = F3()?.isin(x - dx * 0.5, y - dy * 0.5, z - dz * 0.5, dx, dy, dz, 1.2); return r ? { tur: r.tur, nx: r.nx, ny: r.ny, nz: r.nz, damar: r.damar } : { tur: 'toprak', nx: 0, ny: 1, nz: 0, damar: 0 }; }

  // ================= 13) Kuruluş ve her kare =================
  function kur(scene) {
    if (hazir) return; ana = scene; ek = Gorsel.ekSahne || (Gorsel.ekSahne = new T.Scene()); ek.matrixWorldAutoUpdate = true; F3()?.kur(scene); tanecikKur(); izKur(); kirintiKur(); alevKur(); huzmeTozuKur(); isikKur(); hazir = true;
  }
  function ortamYaz(kam) {
    const g = Gorsel.golgeUzak, i = Gorsel.gunesIsik, R = Gorsel.ORT; U.zGunesD.value.copy(Gorsel.gunes); if (i) U.zGunesR.value.copy(i.color).multiplyScalar(i.intensity); if (cevreRenk) U.zCevreR.value.copy(cevreRenk); else U.zCevreR.value.copy(R.sisRenk).multiplyScalar(0.92);
    U.tGolge.value = g ? g.harita : null; U.zGolgeVar.value = g ? 1 : 0; if (g) U.zGolgeM.value.copy(g.matris); U.zSisE.value = R.sis; U.zSisR.value.copy(R.sisRenk); U.zSisGR.value.copy(R.sisGunes); U.zAlevG.value = 1 - 0.55 * gece; const h = Gorsel.KARE.ekran.value.y || innerHeight; zPik.value = 2 * Math.tan((kam.fov || 60) * PI / 360) / h;
  }
  let cevreRenk = null;
  function ortam(o = {}) { if (o.gece !== undefined) gece = +o.gece; if (o.cevre !== undefined) cevreRenk = o.cevre ? new T.Color(...(Array.isArray(o.cevre) ? o.cevre : [o.cevre])) : null; if (gece < 0.5) for (let i = 0; i < say; i++) if (Y[i * 4 + 2] === PERVANE) Y[i * 4] = 1e3; }
  function isit() {      // oyun açıldığında bacalar çoktan tütüyor olsun
    isindi = true; if (!kaynakVar) otomatik(); if (typeof Ic !== 'undefined') fener = Ic.lambalar.filter(l => !l.bina).map(l => ({ x: l.x, y: l.y, z: l.z })); for (let i = 0; i < 62; i++) { kaynakYurut(0.12); tanecikYurut(0.12); }
  }
  function guncelle(dt, kam) {
    if (!hazir) return; dt = Math.min(dt || 0, 0.1); kare++; kamP.setFromMatrixPosition(kam.matrixWorld); ruzgarGuncelle(dt); if (!isindi) isit(); ortamYaz(kam);
    for (let i = bekleyen.length - 1; i >= 0; i--) { const b = bekleyen[i]; b.t -= dt; if (b.t <= 0) { bekleyen.splice(i, 1); vurus(b.h, b.dx, b.dy, b.dz); } }
    kaynakYurut(dt); if (!K.icBina(kamP.x, kamP.z)) cevreYurut(dt); tanecikYurut(dt); tanecikYaz(kam); kirintiYurut(dt); kovanYaz(); isikYurut(dt);
  }
  function temizle() {
    if (!hazir) return; say = 0; isindi = false; bekleyen.length = 0; hort.var = false; for (let i = kaynaklar.length - 1; i >= 0; i--) if (kaynaklar[i].tur === 'sizinti') kaynaklar.splice(i, 1); zD.array.fill(0); zD.clearUpdateRanges(); zD.addUpdateRange(0, IZN * 4); zD.needsUpdate = true; izMesh.visible = false; for (const k in KUME) KUME[k][2] = 0;
    for (let i = 0; i < KN; i++) if (KT[i * 3 + 1]) { KT[i * 3 + 1] = 1e-4; KT[i * 3] = 1; KT[i * 3 + 2] = 0; } kVar = 1; cak.forEach(c => { c.t = 9; }); F3()?.temizle();
  }

  return { kirinti, cakma,
    kur, guncelle, temizle, ortam, ruzgar, atis, vurus, yuzey, kaynak, kaynakSil, adimTozu, kosuTozu, ayakIzi, kanDamla, kanIzi, dusme, kovan, duman, toz, kivilcim, savur, su,
    saman: (x, y, z, n, o) => savur('saman', x, y, z, n, o), talas: (x, y, z, n, o) => savur('talas', x, y, z, n, o), cam: (x, y, z, n, o) => savur('cam', x, y, z, n, o), para: (x, y, z, n, o) => savur('para', x, y, z, n, o),
    nalIzi: (x, z, yaw) => { if (hazir) izKoy('ayak', H.nal, x, 0, z, 0, 1, 0, -yaw, 0.20, 55); }, get sayi() { return say; }, get kaynaklar() { return kaynaklar; }, get atlas() { return atlas; }, get hortum() { return hort; },
  };
})();
