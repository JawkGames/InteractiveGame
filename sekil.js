// Interactive Game — ŞEKİL ÜRETİCİ (v6.0): bütün oyunların parçaları buradan geçer.
//  • Kenarlar pahlı: düz kutu ve silindirlerin kenarı ışığı yakalar (köşe sayısı artmaz, yalnız üçgen eklenir). Pah gerçek ölçüyle
//    hesaplanır, ölçeklenince bozulmaz.
//  • Uyarlamalı yuvarlaklık: küre / silindir / koni, sahnedeki yarıçapına göre bölünür (büyük nesnede köşeli kenar kalmaz).
//  • Parça başına yüzey: her parça yüzey türünü (ahşap, metal, kauçuk, taş, yaprak…) "yuz" niteliğiyle taşır; yuzey.js tek malzemede
//    hepsini ayrı pürüz / metallik / dokuyla çizer. Böylece tekerleği kauçuk, jantı metal olan araba hâlâ TEK çizim çağrısıdır.
import { YUZ, yuzBul } from "./yuzey.js";

export default function sekilKur(THREE, { ince = true } = {}) {
  const PI = Math.PI, gc = new Map();
  const al = (k, f) => { let g = gc.get(k); if (!g) gc.set(k, g = f()); return g; };

  const kure = (seg = 14) => al("k" + seg, () => new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.7))));
  const sil = (seg = 14) => al("s" + seg, () => new THREE.CylinderGeometry(1, 1, 1, seg));
  const koni = (seg = 14) => al("n" + seg, () => new THREE.ConeGeometry(1, 1, seg));
  const kapsul = (r, boy) => new THREE.CapsuleGeometry(r, boy, 6, r > 0.12 ? 20 : 12);
  function simit(r, kalinlik, yay = PI * 2, seg = 22) {
    const boru = kalinlik > 0.12 ? 16 : kalinlik > 0.03 ? 12 : 8;
    if (ince) seg = Math.max(seg, Math.ceil((r > 2 ? 72 : r > 0.6 ? 48 : r > 0.2 ? 32 : 20) * yay / (PI * 2)));
    return new THREE.TorusGeometry(r, kalinlik, boru, seg, yay);
  }

  // Yumuşak kutu: yüzler düz, kenar ve köşeler gerçek yuvarlak (normaller kesintisiz)
  function yKutu(w, h, d, r = 0.06) {
    const b = Math.max(0.001, Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002)), s = b < 0.022 ? 1 : b < 0.1 || !ince ? 2 : 3;
    return al(`y${w.toFixed(4)}/${h.toFixed(4)}/${d.toFixed(4)}/${b.toFixed(4)}`, () => {
      const n = 2 * s + 2, P = [], N = [], I = [], ic = [w / 2 - b, h / 2 - b, d / 2 - b], k = [];
      for (let i = 0; i < n; i++) k.push(i <= s ? [-1, Math.tan((-1 + i / s) * PI / 4)] : [1, Math.tan((i - s - 1) / s * PI / 4)]);
      for (let e = 0; e < 3; e++) for (const yon of [-1, 1]) {
        const u = (e + 1) % 3, v = (e + 2) % 3, bas = P.length / 3;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const q = [0, 0, 0], y = [0, 0, 0]; y[e] = yon; y[u] = k[i][1]; y[v] = k[j][1];
          const L = Math.hypot(y[0], y[1], y[2]); q[e] = yon; q[u] = k[i][0]; q[v] = k[j][0];
          for (let a = 0; a < 3; a++) { P.push(q[a] * ic[a] + y[a] / L * b); N.push(y[a] / L); }
        }
        for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
          const a = bas + j * n + i, c = a + 1, f = a + n, g = f + 1;
          if (yon > 0) I.push(a, c, g, a, g, f); else I.push(a, g, c, a, f, g);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
      return g;
    });
  }

  // ---- birlestir içindeki gizli dönüşümler ----
  // Pahlı kutu şablonu: 24 köşe (yüz normalleri), 12 yüz + 24 kenar + 8 köşe üçgeni. Konum = işaret * (yarı ölçü - pah) + yüz yönü * pah
  const PAH = (() => {
    const v = [], I = [], yer = {};
    for (let e = 0; e < 3; e++) for (const y of [-1, 1]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const s = [0, 0, 0], n = [0, 0, 0]; s[e] = y; s[(e + 1) % 3] = a; s[(e + 2) % 3] = b; n[e] = y; yer[e + s.join()] = v.length; v.push([s, n]);
    }
    const dogru = (a, b, c) => {      // üçgeni dışa baktır
      const P = i => v[i][0].map((s, k) => s + v[i][1][k] * 0.3), [A, B, C] = [P(a), P(b), P(c)];
      const u = B.map((x, k) => x - A[k]), w = C.map((x, k) => x - A[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]) < 0) I.push(a, c, b); else I.push(a, b, c);
    };
    const S = (e, o) => yer[e + o.join()];
    for (let e = 0; e < 3; e++) for (const y of [-1, 1]) {
      const q = (a, b) => { const s = [0, 0, 0]; s[e] = y; s[(e + 1) % 3] = a; s[(e + 2) % 3] = b; return S(e, s); };
      dogru(q(-1, -1), q(1, -1), q(1, 1)); dogru(q(-1, -1), q(1, 1), q(-1, 1));
    }
    for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, g = (e + 2) % 3;      // e ile f yüzleri arasındaki kenarlar (g boyunca)
      for (const a of [-1, 1]) for (const b of [-1, 1]) { const u = [0, 0, 0], w = [0, 0, 0]; u[e] = w[e] = a; u[f] = w[f] = b; u[g] = -1; w[g] = 1;
        dogru(S(e, u), S(e, w), S(f, w)); dogru(S(e, u), S(f, w), S(f, u)); } }
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) dogru(S(0, [a, b, c]), S(1, [a, b, c]), S(2, [a, b, c]));
    return { v, I };
  })();
  const pahKutu = (w, h, d) => {
    const y = [Math.abs(w) / 2, Math.abs(h) / 2, Math.abs(d) / 2], m = Math.min(...y), b = Math.min(m * 0.36, 0.035);
    return { n: 24, I: PAH.I, P: i => PAH.v[i][0].map((s, k) => PAH.v[i][1][k] ? s * y[k] : s * (y[k] - b)), N: i => PAH.v[i][1] };
  };
  // Pahlı silindir / kesik koni: yan halka + kapak halkası; aradaki şerit yumuşak geçer
  const daire = n => al("d" + n, () => Array.from({ length: n + 1 }, (_, i) => [Math.sin(i / n * PI * 2), Math.cos(i / n * PI * 2)]));
  const silIx = n => al("si" + n, () => {
    const I = [], H = n + 1;      // 0: alt kapak, 1: alt yan, 2: üst yan, 3: üst kapak halkası, sonra iki merkez
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = k * H + i, b = a + 1, c = a + H, d = c + 1; I.push(a, b, d, a, d, c); }
    for (let i = 0; i < n; i++) I.push(4 * H, i + 1, i, 4 * H + 1, 3 * H + i, 3 * H + i + 1);
    return I;
  });
  const pahSil = (rU, rA, h, n, sx, sz) => {
    const D = daire(n), H = n + 1, b = Math.min(0.03, Math.min(rU || 9, rA || 9) * 0.22, h * 0.2), egim = (rA - rU) / h, L = Math.hypot(1, egim), sn = Math.sign(sx) * Math.sign(sz) || 1;
    return { n: 4 * H + 2, I: silIx(n),
      P: i => { if (i >= 4 * H) return [0, i === 4 * H ? -h / 2 : h / 2, 0]; const k = Math.floor(i / H), [s, c] = D[i % H], r = k < 2 ? (k ? rA : Math.max(0, rA - b)) : k === 2 ? rU : Math.max(0, rU - b);
        return [s * r * sx, k === 0 ? -h / 2 : k === 1 ? -h / 2 + b : k === 2 ? h / 2 - b : h / 2, c * r * sz]; },
      N: i => { if (i >= 4 * H) return [0, i === 4 * H ? -1 : 1, 0]; const k = Math.floor(i / H), [s, c] = D[i % H]; return k === 0 ? [0, -1, 0] : k === 3 ? [0, 1, 0] : [s / L / sx, egim / L, c / L / sz]; } };
  };
  const dilim = r => r < 0.05 ? 10 : r < 0.14 ? 14 : r < 0.35 ? 20 : r < 0.9 ? 28 : r < 3 ? 38 : 52;
  const temiz = (g, x, y, z) => { const a = g.attributes.position; return Math.abs(a.getX(0) - x) < 1e-5 && Math.abs(a.getY(0) - y) < 1e-5 && Math.abs(a.getZ(0) - z) < 1e-5; };
  // Parçanın çizilecek şeklini seç: { n, I, P(i), N(i) } (ölçeklenmiş yerel) ya da null (kaynak geometri aynen kullanılır)
  function donustur(q) {
    const g = q.geo, o = g.parameters; if (!o || q.sade || g.userData.ton || g.userData.sabit) return null;
    if (g.type === "BoxGeometry" && o.widthSegments * o.heightSegments * o.depthSegments === 1 && temiz(g, o.width / 2, o.height / 2, o.depth / 2)) {
      const w = o.width * q.sx, h = o.height * q.sy, d = o.depth * q.sz;
      return Math.min(Math.abs(w), Math.abs(h), Math.abs(d)) < 0.012 || w * h * d < 0 ? null : pahKutu(w, h, d);
    }
    if (g.type === "CylinderGeometry" && !o.openEnded && o.heightSegments === 1 && o.radialSegments >= 8 && o.thetaLength > 6.28 && temiz(g, 0, o.height / 2, o.radiusTop) && q.sx > 0 && q.sy > 0 && q.sz > 0 && o.radiusTop > 0.012 && o.radiusBottom > 0.012) {
      const r = Math.max(o.radiusTop, o.radiusBottom) * Math.max(q.sx, q.sz);
      return pahSil(o.radiusTop, o.radiusBottom, o.height * q.sy, ince ? Math.max(o.radialSegments, dilim(r)) : o.radialSegments, q.sx, q.sz);
    }
    if (!ince) return null;
    if (g.type === "SphereGeometry" && o.phiLength > 6.28 && o.thetaLength > 3.14 && temiz(g, 0, o.radius, 0)) {
      const n = Math.max(o.widthSegments, dilim(o.radius * Math.max(Math.abs(q.sx), Math.abs(q.sy), Math.abs(q.sz)) * 0.9));
      if (n > o.widthSegments) return { geo: al(`K${o.radius}/${n}`, () => new THREE.SphereGeometry(o.radius, n, Math.round(n * 0.7))) };
    }
    if (g.type === "ConeGeometry" && !o.openEnded && o.radialSegments >= 8 && o.heightSegments === 1 && o.thetaLength > 6.28 && temiz(g, 0, o.height / 2, 0)) {
      const n = Math.max(o.radialSegments, dilim(o.radius * Math.max(Math.abs(q.sx), Math.abs(q.sz))));
      if (n > o.radialSegments) return { geo: al(`N${o.radius}/${o.height}/${n}`, () => new THREE.ConeGeometry(o.radius, o.height, n, 3)) };
    }
    return null;
  }

  // p: parça tanımı (geometri, renk, konum, dönüş, ölçek). İsteğe bağlı .yuz = "ahsap" | "metal"… (p(...).yuz yerine y(parca, tur))
  function p(geo, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy, sz) {
    return { geo, renk, x, y, z, rx, ry, rz, sx, sy: sy === undefined ? sx : sy, sz: sz === undefined ? sx : sz };
  }
  // sade: çok sayıda kopyası olan küçük nesnelerde (kuş, süs) ek yuvarlatma yapılmaz
  const sade = l => { for (const q of l) q.sade = true; return l; };
  const y = (tur, ...parcalar) => { for (const q of parcalar.flat()) q.yuz = tur; return parcalar.flat(); };

  const M = new THREE.Matrix4(), poz = new THREE.Vector3(), kuat = new THREE.Quaternion(), olc = new THREE.Vector3(), eul = new THREE.Euler(), renkC = new THREE.Color(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), BIR = new THREE.Vector3(1, 1, 1);
  function birlestir(parcalar, dokulu = false) {
    let toplam = 0, adet = 0;
    const D = parcalar.map(q => {
      const d = donustur(q), geo = d && d.geo || q.geo, s = d && !d.geo ? d : null;
      const n = s ? s.n : geo.attributes.position.count, a = s ? s.I.length : geo.index ? geo.index.count : n;
      toplam += n; adet += a; return { q, geo, s, n, a };
    });
    const I = toplam < 65536 ? new Uint16Array(adet) : new Uint32Array(adet);
    const P = new Float32Array(toplam * 3), N = new Float32Array(toplam * 3), C = new Float32Array(toplam * 3), Y = new Uint8Array(toplam * 4), U = dokulu ? new Float32Array(toplam * 2) : null;
    const boyalar = []; let o = 0, im = 0;
    for (const { q, geo, s, n, a } of D) {
      M.compose(poz.set(q.x, q.y, q.z), kuat.setFromEuler(eul.set(q.rx, q.ry, q.rz)), s ? BIR : olc.set(q.sx, q.sy, q.sz));
      nm.getNormalMatrix(M);
      const ters = !s && q.sx * q.sy * q.sz < 0, ix = s ? s.I : geo.index && geo.index.array;
      for (let j = 0; j < a; j++) I[im++] = o + (ix ? ix[j] : j);
      if (ters) for (let j = im - a; j < im; j += 3) { const t = I[j + 1]; I[j + 1] = I[j + 2]; I[j + 2] = t; }      // aynalanan parça içe dönmesin
      const gp = geo.attributes.position, gn = geo.attributes.normal; let yAlt = Infinity, yUst = -Infinity;
      for (let j = 0; j < n; j++) {
        if (s) v.fromArray(s.P(j)); else v.fromBufferAttribute(gp, j);
        v.applyMatrix4(M).toArray(P, (o + j) * 3); if (v.y < yAlt) yAlt = v.y; if (v.y > yUst) yUst = v.y;
        if (s) v.fromArray(s.N(j)); else v.fromBufferAttribute(gn, j);
        v.applyNormalMatrix(nm).toArray(N, (o + j) * 3);
      }
      renkC.set(q.renk);
      const oyuncu = q.renk?.oyuncu, tonlar = oyuncu === undefined ? null : new Float32Array(n);
      if (tonlar) boyalar.push({ i: oyuncu, ilk: o, ao: tonlar });
      // Yüzey türü + lif yönü (parçanın en uzun ekseni: ahşap damarı ve fırça izi boyuna gitsin)
      let tur = q.yuz || geo.userData.yuz || yuzBul(renkC, oyuncu !== undefined); if (tur === "metal" && !q.yuz && !geo.userData.yuz && geo.type !== "CylinderGeometry" && Math.max(Math.abs(q.sx), Math.abs(q.sz)) > 5) tur = "tas";      // dev gri kütle: çelik değil taş / beton
      const [ruz, met, kod] = YUZ[tur] || YUZ.boya;
      if (!geo.boundingBox) geo.computeBoundingBox();
      const bb = q.geo.boundingBox || (q.geo.computeBoundingBox(), q.geo.boundingBox), bx = (bb.max.x - bb.min.x) * Math.abs(q.sx), by = (bb.max.y - bb.min.y) * Math.abs(q.sy), bz = (bb.max.z - bb.min.z) * Math.abs(q.sz);
      v.set(0, 0, 0)[bx >= by && bx >= bz ? "x" : by >= bz ? "y" : "z"] = 1; v.applyQuaternion(kuat);
      const ex = Math.abs(v.x), ey = Math.abs(v.y), ez = Math.abs(v.z), lif = ex >= ey && ex >= ez ? 0 : ey >= ez ? 127 : 255;
      // Pişmiş ortam gölgesi: parçanın altı ve aşağı bakan yüzleri koyu, üstü hafif aydınlık
      const yBoy = Math.max(1e-4, yUst - yAlt), guc = q.ao === undefined ? 1 : q.ao, kT = geo.userData.ton ? geo.attributes.color : null;
      for (let k = 0; k < n; k++) {
        const j = (o + k) * 3, ny = N[j + 1], alt = 1 - Math.min(1, (P[j + 1] - yAlt) / yBoy / 0.45);
        const ao = 1 - guc * (0.2 * alt * alt * (3 - 2 * alt) + 0.15 * Math.max(0, -ny) - 0.035 * Math.max(0, ny));
        if (tonlar) tonlar[k] = ao;
        C[j] = renkC.r * ao * (kT ? kT.getX(k) : 1); C[j + 1] = renkC.g * ao * (kT ? kT.getY(k) : 1); C[j + 2] = renkC.b * ao * (kT ? kT.getZ(k) : 1);
        const m = (o + k) * 4; Y[m] = ruz * 255; Y[m + 1] = met * 255; Y[m + 2] = kod; Y[m + 3] = lif;
        if (U) { const ax = Math.abs(N[j]), ay = Math.abs(ny), az = Math.abs(N[j + 2]), u = (o + k) * 2;
          U[u] = (ax > ay && ax > az ? P[j + 2] : P[j]) * 18; U[u + 1] = (ay > ax && ay > az ? P[j + 2] : P[j + 1]) * 18; }
      }
      o += n;
    }
    const g = new THREE.BufferGeometry();
    g.setIndex(new THREE.BufferAttribute(I, 1));
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("yuz", new THREE.BufferAttribute(Y, 4, true));
    if (U) g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    if (boyalar.length) g.userData.boya = boyalar;
    g.computeBoundingSphere();
    return g;
  }
  return { kure, sil, koni, kapsul, simit, yKutu, p, y, sade, birlestir };
}
