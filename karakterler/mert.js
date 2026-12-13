// Leblebi — açık tenli, mavi gözlü erkek çocuk. Açık altın sarısı, yandan ayrımlı ve alında kabarık dalgayla yana taranmış kısa saç;
// lacivert çerçeveli yuvarlak gözlük. Yeşil kazak (yakasından beyaz gömlek yakası görünür), bej pantolon, kahverengi ayakkabı.
const PI = Math.PI;

// Kapsülü (y ekseni) a→b doğrultusuna çevirip ortasına koyar: [x, y, z, rx, ry, rz, boy]
function arasi(a, b) {
  const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...v);
  const vx = v[0] / L, vy = v[1] / L, vz = v[2] / L;
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(vz, vy), 0, Math.asin(-vx), L];
}

export default {
  id: "mert", ad: "Leblebi", cinsiyet: "erkek",
  ust: "kazak", alt: "pantolon",
  renk: {
    ten: 0xf9d9c0, tenGolge: 0xeab595, yanak: 0xffa5a0, dudak: 0xc9534a,
    goz: 0x3f86d6, kirpik: 0x4a3420, kas: 0xb8893f,
    sac: 0xe9c66c, sacAcik: 0xf6dc8e, sacKoyu: 0xc9a04a,
    ust: 0x3e9a58, ust2: 0x2f7d45, yaka: 0xffffff,
    alt: 0xcdb98c, kemer: 0x7a5636,
    corap: 0xe6e0d4, ayakkabi: 0x7b4a2b, taban: 0xf1e6d2, bagcik: 0xe8d6b4
  },
  sac(B) {
    const { p, kure, kapsul, simit, R, bas } = B;
    // Kabuk: kısa saç, alın çizgisi y≈0.13 (kaşlar açık)
    const KY = 0.085, KZ = 0.03, SX = 0.314, SY = 0.272, SZ = 0.291;
    const s = [p(kure(24), R.sac, 0, KY, KZ, 0, 0, 0, SX, SY, SZ)];
    // Yüzey noktası (üstten): x, z → y ; normal açılarıyla tutam dönüşü
    const ust = (x, z, ek = 0.012) => {
      const q = Math.max(0.02, 1 - (x / SX) ** 2 - ((z - KZ) / SZ) ** 2);
      const y = KY + SY * Math.sqrt(q);
      const nx = x / SX ** 2, ny = (y - KY) / SY ** 2, nz = (z - KZ) / SZ ** 2, nl = Math.hypot(nx, ny, nz);
      return { x: x + nx / nl * ek, y: y + ny / nl * ek, z: z + nz / nl * ek, rz: Math.atan2(-nx, ny), rx: Math.atan2(nz, ny) };
    };
    const AYRIM = -0.1;      // ayrım çizgisi (karakterin solunda)
    // Ayrımın sağında yana taranmış ana tutam kütlesi (sağa doğru alçalır) ve üstünde ince tarak izleri
    const T = { x: 0.055, y: 0.215, z: 0.0, a: 0.255, b: 0.15, c: 0.27, rz: -0.22 };
    s.push(p(kure(22), R.sac, T.x, T.y, T.z, 0, 0, T.rz, T.a, T.b, T.c));
    for (const z of [-0.15, -0.06, 0.03, 0.12, 0.21]) {
      const f = Math.sqrt(1 - ((z - T.z) / T.c) ** 2);
      s.push(p(simit(1, 0.028, 1.95, 28), z < 0 ? R.sacKoyu : R.sacAcik, T.x, T.y, z, 0, 0, T.rz, T.a * f * 1.005, T.b * f * 1.005, 0.2));
    }
    // Ayrımın solu: küçük, aşağı taranmış kütle
    s.push(p(kure(18), R.sacAcik, AYRIM - 0.085, 0.2, 0.01, 0, 0, 0.55, 0.13, 0.1, 0.26));
    // Ayrım çizgisi (ince koyu iz)
    for (let z = -0.14; z <= 0.16; z += 0.075) { const u = ust(AYRIM, z, 0.004); s.push(p(kapsul(0.006, 0.05), R.sacKoyu, u.x, u.y, u.z, PI / 2 + u.rx, 0, u.rz)); }
    // Alında kabarık dalga: ayrımın yanından kalkar, sağa doğru taranıp şakağa kıvrılır
    const dalga = [[-0.07, 0.215, -0.215, 0.07, 0.06, 0.35], [0.0, 0.25, -0.215, 0.085, 0.068, 0.12], [0.085, 0.25, -0.2, 0.085, 0.066, -0.12], [0.16, 0.225, -0.175, 0.075, 0.06, -0.45], [0.215, 0.185, -0.135, 0.058, 0.05, -0.85]];
    dalga.forEach(([x, y, z, a, b, rz], k) => s.push(
      p(kure(16), k % 2 ? R.sacAcik : R.sac, x, y, z, -0.25, 0, rz, a * 1.12, b, 0.08)
    ));
    // Favoriler ve ense (kısa, düzgün kesim)
    for (const k of [-1, 1]) s.push(p(kure(10), R.sacKoyu, k * 0.272, 0.06, -0.075, 0, 0, k * 0.15, 0.03, 0.06, 0.04));
    for (let k = -1; k <= 1; k++) s.push(p(kure(10), R.sacKoyu, k * 0.08, -0.155 + Math.abs(k) * 0.015, 0.175 - Math.abs(k) * 0.02, 0.6, 0, 0, 0.055, 0.04, 0.03));
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, kapsul, simit, koni, R, bas, govde } = B;
    // Yuvarlak gözlük (lacivert çerçeve, camda hafif parıltı)
    const C = 0x22306e, z = -0.318;
    const g = [];
    for (const k of [-1, 1]) {
      const x = k * 0.104;
      g.push(p(simit(0.077, 0.0115, PI * 2, 24), C, x, -0.004, z));
      g.push(p(kapsul(0.0055, 0.028), 0xffffff, x + k * 0.038, 0.04, z - 0.004, 0, 0, -k * 0.7));      // cam parıltısı
      const [mx, my, mz, rx, ry, rz, L] = arasi([k * 0.183, 0.012, z + 0.012], [k * 0.302, 0.03, -0.03]);
      g.push(p(kure(8), C, k * 0.186, 0.01, z + 0.006, 0, 0, 0, 0.014));                               // menteşe köşesi
      g.push(p(kapsul(0.0085, L), C, mx, my, mz, rx, ry, rz));                                           // sap
      g.push(p(kure(8), C, k * 0.304, 0.015, -0.01, 0, 0, 0, 0.012, 0.028, 0.025));                        // kulak arkası kıvrımı
    }
    g.push(p(simit(0.028, 0.01, PI, 14), C, 0, 0.004, z + 0.002));                                    // köprü
    B.ag(g, bas, B.M.goz);
    // Kazak yakası (örgü) + içinden görünen beyaz gömlek yakası
    const y = [p(simit(0.112, 0.026, PI * 2, 22), R.ust2, 0, 0.518, 0.005, PI / 2, 0, 0, 1, 0.95, 1)];
    for (const k of [-1, 1]) y.push(p(koni(12), 0xffffff, k * 0.052, 0.515, -0.16, PI / 4, 0, PI - k * 0.6, 0.052, 0.09, 0.014));
    B.ag(y, govde);
  }
};
