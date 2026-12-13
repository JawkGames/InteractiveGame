// Cimcime — esmer tenli, kıvırcık siyah saçlı kız. Başının iki yanında yukarıda iki kabarık afro topuz (renkli lastik tokalı),
// önde kısa kıvırcık kenar. Nane yeşili tişört (önünde pembe kalp), turuncu şort, uzun beyaz çorap, mor ayakkabı.
const PI = Math.PI;

// Birim yöne bakan halka için dönüş (simit ekseni z'dir): Euler XYZ ile z eksenini d'ye çevirir
function yonle(dx, dy, dz) {
  const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
  return [Math.atan2(-dy, dz), Math.asin(dx)];
}
// Küre üzerinde düzgün dağılmış noktalar (Fibonacci)
function noktalar(n) {
  const a = [], g = PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), t = g * i; a.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
  return a;
}

export default {
  id: "defne", ad: "Cimcime", cinsiyet: "kiz",
  ust: "tisort", alt: "sort",
  renk: {
    ten: 0x8d5a3b, tenGolge: 0x6a3f27, yanak: 0xc0645a, dudak: 0x8e3a36, agizIc: 0x5e1a22,
    goz: 0x3b2414, kirpik: 0x150d0a, kas: 0x1a110c,
    sac: 0x1d1512, sacAcik: 0x45332a, sacKoyu: 0x0e0907,
    ust: 0x9fe3c6, yaka: 0xff8fb8, alt: 0xff8a2a, kemer: 0xe0661a,
    tayt: 0xfafafa, corap: 0xfafafa, ayakkabi: 0x8a4fd8, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, simit, R, bas } = B;
    const renk3 = i => [R.sac, R.sacAcik, R.sacKoyu][i % 3];
    // Kafa kabuğu (yüzü açık bırakır)
    // (merkez biraz yukarı/arkada: alın saç çizgisi y≈0.13'te kalır, kaşlar açık)
    const KY = 0.09, KZ = 0.05, SX = 0.318, SY = 0.28, SZ = 0.31;
    const s = [p(kure(24), R.sac, 0, KY, KZ, 0, 0, 0, SX, SY, SZ)];
    // Kabuğun üstüne kıvırcık doku: küçük kürecikler
    let i = 0;
    for (const [nx, ny, nz] of noktalar(56)) {
      const x = nx * SX, y = KY + ny * SY, z = KZ + nz * SZ;
      const yuz = z < 0.02 && y < 0.17;               // yüz bölgesi
      const kulak = Math.abs(x) > 0.2 && y < 0.06;     // kulak çevresi
      if (yuz || kulak || y < -0.16) continue;
      s.push(p(kure(8), renk3(i++), x * 1.01, y, z * 1.01, 0, 0, 0, 0.03, 0.026, 0.03));
    }
    // Önde kısa kıvırcık kenar (alın çizgisi, kaşların üstünde)
    for (let k = -5; k <= 5; k++) {
      const x = k * 0.042, y = 0.175 + Math.abs(k) * 0.006 + (k % 2 ? 0.012 : 0);
      const q = 1 - (x / SX) ** 2 - ((y - KY) / SY) ** 2;
      const z = KZ - SZ * Math.sqrt(Math.max(0, q)) - 0.006;
      s.push(p(kure(8), renk3(k + 6), x, y, z, 0, 0, 0, 0.034, 0.032, 0.03));
    }
    // Şakaklarda küçük kıvrımlar
    for (const k of [-1, 1]) s.push(
      p(kure(8), R.sacAcik, k * 0.262, 0.1, -0.12, 0, 0, 0, 0.032, 0.04, 0.03),
      p(kure(8), R.sac, k * 0.282, 0.05, -0.07, 0, 0, 0, 0.026, 0.034, 0.026)
    );
    // İki afro topuz (başın iki yanında yukarıda)
    const tokaRenk = [0xff4f9a, 0xffd23a];
    for (const k of [-1, 1]) {
      // Topuz yönü (baş merkezinden yukarı-yana); toka kabuk yüzeyinde, topuz onun üstünde
      const d = [k * 0.6, 0.79, 0.1], dl = Math.hypot(...d); d[0] /= dl; d[1] /= dl; d[2] /= dl;
      let t = 0.2;
      while (((t * d[0]) / SX) ** 2 + ((t * d[1] - KY) / SY) ** 2 + ((t * d[2] - KZ) / SZ) ** 2 < 1) t += 0.005;
      const tx = d[0] * (t + 0.012), ty = d[1] * (t + 0.012), tz = d[2] * (t + 0.012);
      const r = 0.135, cx = tx + d[0] * r * 0.8, cy = ty + d[1] * r * 0.8, cz = tz + d[2] * r * 0.8;
      s.push(p(kure(18), R.sac, cx, cy, cz, 0, 0, 0, r, r * 0.97, r));
      let j = 0;
      for (const [nx, ny, nz] of noktalar(26)) {
        if (nx * d[0] + ny * d[1] + nz * d[2] < -0.55) continue;     // tokaya bakan alt yüz
        s.push(p(kure(8), renk3(j++ + (k > 0 ? 1 : 0)), cx + nx * r * 0.93, cy + ny * r * 0.9, cz + nz * r * 0.93, 0, 0, 0, 0.05, 0.047, 0.05));
      }
      // Lastik toka + önünde bir boncuk
      const [rx, ry] = yonle(...d);
      s.push(p(kure(12), R.sacKoyu, tx, ty, tz, 0, 0, 0, 0.06));       // topuz sapı
      B.ag([
        p(simit(0.06, 0.024, PI * 2, 18), tokaRenk[k < 0 ? 0 : 1], tx, ty, tz, rx, ry, 0),
        p(kure(10), tokaRenk[k < 0 ? 1 : 0], tx, ty - 0.01, tz - 0.075, 0, 0, 0, 0.026)
      ], bas, B.M.goz);
    }
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, koni, simit, R, govde, K } = B;
    // Tişört önünde pembe kalp baskı
    B.ag([
      p(kure(14), 0xff6fa5, -0.027, 0.335, -0.181, 0, 0, 0, 0.034, 0.032, 0.012),
      p(kure(14), 0xff6fa5, 0.027, 0.335, -0.181, 0, 0, 0, 0.034, 0.032, 0.012),
      p(koni(16), 0xff6fa5, 0, 0.302, -0.179, 0, 0, PI, 0.056, 0.058, 0.012)
    ], govde);
    // Uzun çorapların üst kenarında lila şerit
    // Şort paçası kenarı
    for (const ub of [K.solKalca, K.sagKalca]) B.ag([p(simit(0.094, 0.016, PI * 2, 18), R.kemer, 0, -0.17, 0, PI / 2, 0, 0)], ub);
    for (const diz of [K.solDiz, K.sagDiz]) B.ag([p(simit(0.068, 0.012, PI * 2, 16), 0xb48cf0, 0, -0.035, 0, PI / 2, 0, 0)], diz);
  }
};
