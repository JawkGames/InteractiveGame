// Interactive Game — GERÇEK ÇİMEN (v6.0): kameranın önünde sarmalayan tek örnekli ağ. Dünya ne kadar büyük olursa olsun aynı sayıda tel çizilir:
// tutamlar kameradan uzaklaşınca karşı kenardan geri gelir (gölgelendiricide mod), yol / saha üstünde büyümez, uzakta yere karışır.
// Yeni oyunda çimen: TABLO'ya satır. bant: |x| < bant boş (yol), kutu: [x, z] yarı ölçüsünün içi boş, ic: true → yalnız kutunun içi, boy: tel boyu (m), maske: (x, z) → 0..1 (doku olarak pişer, alan: yarı ölçü)
const TABLO = {
  kosu: { bant: 3.7 }, kosu2: { bant: 5.7 }, araba: { bant: 5.2 }, motor: { bant: 4.35 }, araba2: { bant: 7.65 }, motor2: { bant: 6.95 },
  durkalk: { bant: 2.5, boy: 0.24 }, durkalk2: { bant: 2.5, boy: 0.24 }, dusman: { bant: 4.1 }, dusman2: { bant: 6.6 }, ucurtma: { yol: 1 }, ucurtma2: { yol: 1 },
  park: { kutu: [17.4, 17.4] }, park2: { kutu: [17.4, 17.4] }, cim: { kutu: [18.6, 18.6] }, cim2: { kutu: [18.6, 18.6] }, yilan: { kutu: [18.6, 18.6] }, yilan2: { kutu: [18.6, 18.6] }, kule: { kutu: [24, 12.2] }, kule2: { kutu: [24, 12.2] },
  tren: { boy: 0.17 }, tren2: { boy: 0.17 }, gokart: { maske: "gokart", alan: 90 }, gokart2: { maske: "gokart", alan: 90 }, gazete: { bant: 6.8 }, itfaiye: { bant: 9 }, okcu: { boy: 0.4 }, vurus: { kutu: [40, 26] }, tirmanis: {}
};
export function cimenKur(O, doga) {
  const { THREE } = O, S = 46, ADET = [9500, 5200, 0, 0], ortak = { merkez: { value: new THREE.Vector2() }, kay: { value: 0 }, bant: { value: 0 }, kutu: { value: new THREE.Vector4() }, boy: { value: 1 }, maske: { value: null }, alan: { value: 0 }, dalga: { value: new THREE.Vector4() }, yzZaman: O.yuzeyZaman };
  const maskeler = {}, yon = new THREE.Vector3(); let ag, cicek, acik = false;
  function malzeme(tel) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, envMapIntensity: 0.45, side: THREE.DoubleSide });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, ortak);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
        attribute vec4 yer; uniform vec2 merkez; uniform float kay, bant, boy, alan, yzZaman; uniform vec4 kutu, dalga; uniform sampler2D maske;`)
        .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(vec3(normal.x * 0.4, 1.0, normal.z * 0.4));")
        .replace("#include <begin_vertex>", `
          vec2 q = yer.xy; q.y += kay; q = mod(q - merkez + ${(S / 2).toFixed(1)}, ${S.toFixed(1)}) - ${(S / 2).toFixed(1)}; vec2 w = q + merkez;
          float b = smoothstep(1.0, 0.72, length(q) / ${(S / 2).toFixed(1)});
          if (bant > 0.0) b *= smoothstep(bant, bant + 0.7, abs(w.x) + 0.25 * sin(yer.x * 40.0));
          if (kutu.x > 0.0) b *= max(smoothstep(kutu.x, kutu.x + 0.7, abs(w.x)), smoothstep(kutu.y, kutu.y + 0.7, abs(w.y)));
          if (dalga.w > 0.0) b *= smoothstep(dalga.w, dalga.w + 0.5, abs(w.x - dalga.x - dalga.y * sin(w.y * dalga.z)));      // kıvrılan patika
          if (alan > 0.0) b *= texture2D(maske, w / alan * 0.5 + 0.5).r;
          b *= 0.62 + 0.5 * fract(yer.w * 7.31) + 0.25 * sin(w.x * 0.37) * sin(w.y * 0.29);
          float c = cos(yer.z), sn = sin(yer.z); vec3 transformed = vec3(position.x * c - position.z * sn, position.y, position.x * sn + position.z * c);
          float en = min(1.0, b * 1.6) * ${tel ? "(0.55 + 0.35 * yer.w)" : "1.0"}; transformed.xz *= en; transformed.y *= b * boy * ${tel ? "1.0" : "0.0 + b"};
          float r = sin(yzZaman * 1.7 + w.x * 0.5 + w.y * 0.7) + 0.4 * sin(yzZaman * 4.1 + w.x * 1.9 - w.y * 1.3); transformed.x += r * 0.16 * transformed.y * position.y; transformed.z += r * 0.08 * transformed.y * position.y;
          transformed.xz += w; if (b < 0.02) transformed.y = -5.0;
          ${tel ? "vColor.rgb *= mix(vec3(0.17, 0.40, 0.07), vec3(0.40, 0.62, 0.13), fract(yer.w * 3.7) * 0.7 + 0.3 * sin(w.x * 0.21 + 1.0) * sin(w.y * 0.17)); vColor.rgb *= 0.55 + 0.6 * position.y;" : ""}`);
      s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;")
        .replace("#include <opaque_fragment>", "outgoingLight += diffuseColor.rgb * diffuseColor.rgb * vec3(0.9, 1.0, 0.3) * 0.5;\n#include <opaque_fragment>");
    };
    m.customProgramCacheKey = () => "cimen6" + tel;
    return m;
  }
  function orn(geo, adet, tel, tohum) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k of ["position", "normal", "color"]) g.setAttribute(k, geo.attributes[k]);
    const r = doga.rast(tohum), y = new Float32Array(adet * 4); for (let i = 0; i < adet * 4; i += 4) { y[i] = r() * S; y[i + 1] = r() * S; y[i + 2] = r() * 6.283; y[i + 3] = r(); }
    g.setAttribute("yer", new THREE.InstancedBufferAttribute(y, 4)); g.instanceCount = adet;
    const m = new THREE.Mesh(g, malzeme(tel)); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; O.sahne.add(m); return m;
  }
  function kur() {      // tel tutamı: 5 yaprak, her biri 3 üçgen (çift yüz malzemeden)
    const a = doga.yap(), r = doga.rast(7), V = (x, y, z) => new THREE.Vector3(x, y, z);
    for (let i = 0; i < 6; i++) { const f = i * 2.4, d = 0.16 * Math.sqrt(r()), x = Math.cos(f) * d, z = Math.sin(f) * d, h = 0.6 + r() * 0.4, e = 0.026 + r() * 0.014, g = r() * 6.28, ex = Math.cos(g), ez = Math.sin(g), eg = 0.1 + r() * 0.26, N = V(ex * 0.3, 1, ez * 0.3).normalize(), v = 0.86 + r() * 0.28;
      const A = a.k(V(x - ez * e, 0, z + ex * e), N, v), B = a.k(V(x + ez * e, 0, z - ex * e), N, v), C = a.k(V(x + ex * eg * 0.35 - ez * e * 0.75, h * 0.55, z + ez * eg * 0.35 + ex * e * 0.75), N, v), D = a.k(V(x + ex * eg * 0.35 + ez * e * 0.75, h * 0.55, z + ez * eg * 0.35 - ex * e * 0.75), N, v), U = a.k(V(x + ex * eg, h, z + ez * eg), N, v);
      a.u(A, B, D); a.u(A, D, C); a.u(C, D, U); }
    ag = orn(a.bit("cimen"), ADET[0], true, 11);
    const l = []; O.cevre.cicekL(l, 0, 0, 0.9, 0xffffff, 0, "papatya"); O.cevre.cicekL(l, 0.5, 0.3, 0.8, 0xffd23a, 0, "papatya"); O.cevre.cicekL(l, -0.3, 0.55, 0.95, 0xff6f91, 0, "lale"); O.cevre.cicekL(l, 0.2, -0.5, 0.75, 0xb98cff, 0, "papatya");
    cicek = orn(O.birlestir(l), 110, false, 29);
  }
  function maskeYap(ad) {
    if (!maskeler[ad]) { const f = O.cimenMaske && O.cimenMaske[ad]; if (!f) return null; const d = O.dokuYap(256, 256, (c, w, h) => f(c, w, h)); d.wrapS = d.wrapT = THREE.ClampToEdgeWrapping; d.flipY = false; d.needsUpdate = true; d.colorSpace = THREE.NoColorSpace; maskeler[ad] = d; }
    return maskeler[ad];
  }
  return {
    TABLO,
    sec(id) {
      const T = TABLO[id]; acik = !!T; if (acik && !ag) kur(); if (!ag) return; ag.visible = cicek.visible = acik; if (!acik) return;
      ortak.kay.value = 0; ortak.bant.value = T.bant || 0; ortak.kutu.value.set(...(T.kutu || [0, 0]), 0, 0); ortak.boy.value = T.boy || 0.32; ortak.alan.value = 0; ortak.dalga.value.set(...(T.yol && O.cimenYol || [0, 0, 0, 0]));
      if (T.maske) { const d = maskeYap(T.maske); if (d) { ortak.maske.value = d; ortak.alan.value = T.alan; } }
    },
    kayma: () => ortak.kay.value,
    kaydir(adim) { ortak.kay.value = (ortak.kay.value + adim) % S; },
    izle(k) { if (!acik) return; const n = ADET[Math.min(3, O.grafikDuzeyi.value | 0)]; ag.visible = n > 0; ag.geometry.instanceCount = n; k.getWorldDirection(yon); const L = Math.hypot(yon.x, yon.z) || 1; ortak.merkez.value.set(k.position.x + yon.x / L * S * 0.42, k.position.z + yon.z / L * S * 0.42); }
  };
}
