// Interactive Game — ORTAK DOĞA PARÇALARI (v6.0): yaprak yaprak taç, iğne dallı çam, palmiye yaprağı, çimen tutamı, çiçek, mantar, kabarık bulut.
// Hepsi köşe renkli saf geometridir (saydam doku yok): birlestir ile tek ağa girer, mobilde ucuzdur, rüzgârda yuzey.js sallar.
export function dogaKur(THREE, { ince = true } = {}) {
  const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const rast = t => () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
  function yap() {      // küçük ağ yazıcı: köşe (konum, normal, ton) + üçgen
    const P = [], N = [], C = [], I = [];
    return { P, I, k(p, n, t) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); if (t.length) C.push(...t); else C.push(t, t, t); return P.length / 3 - 1; },
      u(a, b, c, cift) { I.push(a, b, c); if (cift) I.push(a, c, b); },
      bit(yuz) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.userData.ton = true; g.userData.yuz = yuz; return g; } };
  }
  const cekirdek = (a, r, ton, bol = 1, dalga = 0.12) => {      // yaprakların arkasını dolduran koyu, eğri büğrü gövde
    const g = new THREE.IcosahedronGeometry(1, bol), p = g.attributes.position, h = new Map();
    for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), id = v.toArray().map(q => Math.round(q * 1e3)).join();
      if (!h.has(id)) { const n = v.clone().normalize(), k = r * (1 + dalga * Math.sin(5 * v.x + 3 * v.z) * Math.cos(6 * v.y - 2 * v.z)); h.set(id, a.k(n.clone().multiplyScalar(k), n, ton * (0.75 + 0.35 * n.y))); }
      a.I.push(h.get(id)); }
  };
  // Yaprak: tabandan uca orta damardan katlanmış dörtgen. n: tacın dışa bakan normali (yumuşak gölge için karışır)
  function yaprak(a, kok, yon, dis, boy, en, ton) {
    const yan = yon.clone().cross(dis).normalize(), uc = kok.clone().addScaledVector(yon, boy).addScaledVector(dis, -boy * 0.12), or = kok.clone().addScaledVector(yon, boy * 0.45);
    const n = dis.clone().addScaledVector(yon, 0.15).normalize(), koy = ton.map(t => t * 0.72);
    const A = a.k(kok, n, koy), B = a.k(or.clone().addScaledVector(yan, en).addScaledVector(dis, en * 0.35), n.clone().addScaledVector(yan, -0.35).normalize(), ton),
      D = a.k(or.clone().addScaledVector(yan, -en).addScaledVector(dis, en * 0.35), n.clone().addScaledVector(yan, 0.35).normalize(), ton), U = a.k(uc, n, ton.map(t => t * 1.12));
    const dogru = (x, y, z) => { const q = i => V().fromArray(a.P, i * 3), s = q(y).sub(q(x)).cross(q(z).sub(q(x))); if (s.dot(dis) < 0) a.u(x, z, y); else a.u(x, y, z); };
    dogru(A, B, U); dogru(A, U, D);
  }
  // Taç: 1 birim yarıçaplı yaprak kümesi. Aynı imza: eski tacGeo'nun yerine geçer
  function tac(adet, boy, tohum, yuz = "yaprak") {
    const a = yap(), r = rast(tohum); cekirdek(a, 0.83, 0.5);
    for (let i = 0; i < adet; i++) {
      const y = 1 - 2 * (i + 0.5) / adet, q = Math.sqrt(1 - y * y), f = i * 2.39996 + r() * 0.5, d = V(Math.cos(f) * q, y, Math.sin(f) * q);
      const t = V(r() - 0.5, r() - 0.62, r() - 0.5).cross(d).normalize().applyAxisAngle(d, r() * 6.28), yon = t.multiplyScalar(0.86).addScaledVector(d, 0.35 + r() * 0.3).normalize();
      const v = (0.66 + 0.36 * Math.max(0, y + 0.25)) * (0.84 + r() * 0.34), sicak = r() * 0.16;
      yaprak(a, d.clone().multiplyScalar(0.74 + r() * 0.14), yon, d, boy * (0.8 + r() * 0.5), boy * 0.3, [v * (1 + sicak), v, v * (0.92 - sicak)]);
    }
    return a.bit(yuz);
  }
  const tacGeo = tac(ince ? 124 : 80, ince ? 0.45 : 0.54, 71), tacKaba = tac(ince ? 52 : 40, ince ? 0.64 : 0.72, 19), tacMini = (() => { const a = yap(), r = rast(3); for (let i = 0; i < 20; i++) { const y = 1 - 1.5 * (i + 0.5) / 20, q = Math.sqrt(Math.max(0, 1 - y * y)), f = i * 2.4, d = V(Math.cos(f) * q, y, Math.sin(f) * q); yaprak(a, d.clone().multiplyScalar(0.35), V(d.z, 0.3, -d.x).normalize().addScaledVector(d, 0.6).normalize(), d, 0.95, 0.34, [0.8 + r() * 0.35, 0.8 + r() * 0.35, 0.8 + r() * 0.3]); } return a.bit("yaprak"); })();      // tacMini: pencere çiçekliği

  // Çam katı: yarıçap 1, boy 1 (merkez y=0): aşağı sarkan iğneli dallar + koyu iç koni
  function camKat(dal, tohum, kar = false) {
    const a = yap(), r = rast(tohum), n0 = V(0, 1, 0);
    { const n = 12, tepe = a.k(V(0, 0.46, 0), n0, 0.42), alt = []; for (let i = 0; i <= n; i++) { const f = i / n * PI * 2, d = V(Math.sin(f), 0.5, Math.cos(f)).normalize(); alt.push(a.k(V(Math.sin(f) * 0.62, -0.34, Math.cos(f) * 0.62), d, 0.34)); }
      const m = a.k(V(0, -0.3, 0), V(0, -1, 0), 0.22); for (let i = 0; i < n; i++) { a.u(tepe, alt[i], alt[i + 1]); a.u(m, alt[i + 1], alt[i]); } }
    for (let j = 0; j < dal; j++) {
      const f = j * 2.39996 + r() * 0.3, ust = (j % 3) / 3, boy = (1 - ust * 0.42) * (0.88 + r() * 0.2), cs = Math.cos(f), sn = Math.sin(f), y0 = -0.12 + ust * 0.42;
      const nok = t => V(cs * boy * t, y0 + 0.1 * t - 0.42 * t * t, sn * boy * t), yan = V(-sn, 0, cs), v = (0.72 + ust * 0.3) * (0.86 + r() * 0.28);
      const say = kar ? 4 : 6;
      for (let i = 0; i < say; i++) {      // her boğumda iki yana iğne demeti
        const t = 0.22 + i / say * 0.78, k = nok(t), u = nok(Math.min(1.12, t + 0.24)), g = (kar ? 0.2 : 0.23) * (1 - t * 0.62) * (0.9 + r() * 0.25);
        for (const s of [-1, 1]) {
          const n = V(cs * 0.35, 1, sn * 0.35).addScaledVector(yan, s * 0.4).normalize(), A = a.k(k, n, v * 0.7), B = a.k(u.clone().addScaledVector(yan, s * g).add(V(0, -g * 0.35, 0)), n, v * 1.12), D = a.k(nok(Math.min(1.06, t + 0.15)), n, v);
          if (s > 0) a.u(A, B, D); else a.u(A, D, B);
        }
      }
    }
    return a.bit(kar ? "kar" : "yaprak");
  }
  const camKatGeo = camKat(ince ? 24 : 15, 33), camKarGeo = camKat(15, 55, true), camKaba = camKat(11, 21);

  // Palmiye yaprağı: +x yönünde uzar (boy 1), iki yanda sarkan ince yaprakçıklar
  const palmiyeYaprakGeo = (() => {
    const a = yap(), nok = t => V(t, 0.34 * t - 0.72 * t * t, 0), n = ince ? 17 : 10, r = rast(5);
    for (let i = 0; i < n; i++) { const t = 0.08 + i / n * 0.9, k = nok(t), g = 0.3 * Math.sin(Math.min(1, t * 1.25 + 0.12) * PI * 0.82) + 0.03, v = 0.72 + r() * 0.36;
      for (const s of [-1, 1]) { const N = V(0, 1, s * 0.35).normalize(), A = a.k(k, N, v * 0.8), B = a.k(V(k.x + 0.075, k.y + 0.012, k.z), N, v), D = a.k(V(k.x + g * 0.55 + 0.05, k.y - g * 0.42, s * g), N, v * 1.15); a.u(A, B, D, true); } }
    for (let i = 0; i < 8; i++) { const A = nok(i / 8), B = nok((i + 1) / 8), w = 0.014 * (1 - i / 9), N = V(0, 1, 0); const q = [V(A.x, A.y + 0.008, -w), V(A.x, A.y + 0.008, w), V(B.x, B.y + 0.008, -w), V(B.x, B.y + 0.008, w)].map(p => a.k(p, N, [1.25, 1.1, 0.8])); a.u(q[0], q[1], q[3], true); a.u(q[0], q[3], q[2], true); }
    return a.bit("yaprak");
  })();

  // Çimen tutamı: birim boy; her tel iki boğumlu, uca doğru açılır
  function cimen(tel, tohum) {
    const a = yap(), r = rast(tohum);
    for (let i = 0; i < tel; i++) {
      const f = r() * 6.28, d = 0.3 * Math.sqrt(r()), x = Math.cos(f) * d, z = Math.sin(f) * d, b = 0.55 + r() * 0.45, e = 0.03 + r() * 0.022, g = r() * 6.28, ex = Math.cos(g), ez = Math.sin(g), eg = 0.12 + r() * 0.34, N = V(ex * 0.25, 1, ez * 0.25).normalize(), v = 0.82 + r() * 0.36, s = r() * 0.22;
      const T = k => [v * k * (1 + s), v * k, v * k * (0.9 - s)], A = a.k(V(x - ez * e, 0, z + ex * e), N, T(0.5)), B = a.k(V(x + ez * e, 0, z - ex * e), N, T(0.5)),
        C = a.k(V(x + ex * eg * 0.35 - ez * e * 0.7, b * 0.58, z + ez * eg * 0.35 + ex * e * 0.7), N, T(0.9)), D = a.k(V(x + ex * eg * 0.35 + ez * e * 0.7, b * 0.58, z + ez * eg * 0.35 - ex * e * 0.7), N, T(0.9)), U = a.k(V(x + ex * eg, b, z + ez * eg), N, T(1.25));
      a.u(A, B, D, true); a.u(A, D, C, true); a.u(C, D, U, true);
    }
    return a.bit("cimen");
  }
  const cimenGeo = cimen(ince ? 11 : 7, 91);

  // Çiçek tacı (birim yarıçap, +y'ye bakar): yaprakları kepçe biçimli
  function cicekTac(adet, kat = 1) {
    const a = yap();
    for (let k = 0; k < kat; k++) for (let i = 0; i < adet; i++) {
      const f = (i + k * 0.5) / adet * PI * 2, cs = Math.cos(f), sn = Math.sin(f), R = 1 - k * 0.3, e = 2.5 / adet * R, yk = 0.1 + k * 0.16, q = (t, s, y) => V(cs * t * R - sn * s, y + yk, sn * t * R + cs * s), N = V(cs * -0.2, 1, sn * -0.2).normalize();
      const A = a.k(q(0.12, 0, 0), N, 0.72), B = a.k(q(0.62, e, 0.1), N, 0.97), C = a.k(q(0.62, -e, 0.1), N, 0.97), D = a.k(q(0.62, 0, 0.03), N, 0.88), U = a.k(q(1, e * 0.45, 0.06), N, 1.08), W = a.k(q(1, -e * 0.45, 0.06), N, 1.08);
      a.u(A, B, U, true); a.u(A, U, W, true); a.u(A, W, C, true);
    }
    return a.bit("boya");
  }
  // Çiçek sapı + iki yaprak (birim boy) ve düşük bölüntülü göbek
  const sapGeo = (() => { const a = yap(), N = V(0.2, 1, 0.2).normalize(), S = (b, u, w, t) => { const y = V(-(u.z - b.z), 0, u.x - b.x); if (y.length() < 1e-4) y.set(1, 0, 0); y.normalize().multiplyScalar(w); const A = a.k(b.clone().add(y), N, t * 0.8), B = a.k(b.clone().sub(y), N, t * 0.8), C = a.k(u, N, t * 1.1); a.u(A, B, C, true); };
    S(V(-0.02, 0, 0), V(0, 1, 0), 0.03, 0.9); S(V(0, 0, -0.02), V(0, 1, 0.001), 0.03, 0.9); for (const [x, z, h] of [[0.34, 0.12, 0.55], [-0.3, 0.2, 0.46], [0.06, -0.34, 0.5]]) S(V(0, 0, 0), V(x, h, z), 0.055, 1); return a.bit("cimen"); })();
  const gobekGeo = new THREE.SphereGeometry(1, 8, 4, 0, PI * 2, 0, PI / 2); gobekGeo.userData.sabit = true;
  const papatyaGeo = cicekTac(9), laleGeo = (() => { const g = new THREE.SphereGeometry(1, 12, 6, 0, PI * 2, 0, PI * 0.72); g.rotateX(PI); const p = g.attributes.position, a = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = Math.atan2(z, x), k = 1 + 0.1 * Math.cos(f * 6) * Math.max(0, y + 0.4), u = y > 0.5 ? 0.35 * Math.abs(Math.cos(f * 3)) : 0; p.setXYZ(i, x * k, y * 1.35 + u, z * k); const v = 0.78 + 0.26 * (y + 1) / 1.7; a.push(v, v, v); }
    g.computeVertexNormals(); g.setAttribute("color", new THREE.Float32BufferAttribute(a, 3)); g.userData.ton = true; g.userData.yuz = "boya"; return g; })();

  // Bulut: karnabahar gibi üst üste binmiş yüzlerce yumru; altı düz ve gölgeli. Yarı en ≈ 1, tek yumuşak ağ
  function bulut(tohum, bol = 9) {
    const g0 = new THREE.IcosahedronGeometry(1, ince ? bol : Math.max(3, bol >> 1)), p0 = g0.attributes.position, h = new Map(), a = yap(), r = rast(tohum), Y = [];
    for (let i = 0; i < 26; i++) { const f = r() * 6.28, y = r() * 0.95, q = Math.sqrt(1 - y * y); Y.push([Math.cos(f) * q, y, Math.sin(f) * q, 0.3 + r() * 0.42, 0.16 + r() * 0.2]); }
    for (let i = 0; i < 70; i++) { const f = r() * 6.28, y = -0.3 + r() * 1.25, q = Math.sqrt(Math.max(0, 1 - y * y)); Y.push([Math.cos(f) * q, y, Math.sin(f) * q, 0.12 + r() * 0.14, 0.05 + r() * 0.05]); }
    for (let i = 0; i < p0.count; i++) {
      const v = V().fromBufferAttribute(p0, i).normalize(), id = v.toArray().map(q => Math.round(q * 2e3)).join();
      if (!h.has(id)) { let k = 0.72; for (const [x, y, z, R, g] of Y) { const d = Math.hypot(v.x - x, v.y - y, v.z - z) / R; if (d < 1) k = Math.max(k, 0.72 + g * Math.sqrt(1 - d * d) + (R > 0.27 ? 0 : (k - 0.72) * 0.85)); }
        const q = v.clone().multiplyScalar(k); if (q.y < -0.28) q.y = -0.28 + (q.y + 0.28) * 0.25; h.set(id, a.k(q, v, 1)); }
      a.I.push(h.get(id));
    }
    const g = a.bit("bulut"); g.computeVertexNormals();
    const n = g.attributes.normal, p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < n.count; i++) { const v = 0.8 + 0.2 * Math.min(1, Math.max(0, n.getY(i) * 0.75 + 0.5 + p.getY(i) * 0.35)); c.setXYZ(i, v * 0.98, v * 0.995, v * 1.01); }
    return g;
  }
  const bulutGeo = bulut(17), bulutKucuk = bulut(43, 5);
  return { sapGeo, gobekGeo, tacMini, camKaba, tacGeo, tacKaba, camKatGeo, camKarGeo, palmiyeYaprakGeo, cimenGeo, papatyaGeo, laleGeo, bulutGeo, bulutKucuk, yap, rast };
}
