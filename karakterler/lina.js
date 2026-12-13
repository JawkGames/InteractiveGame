// Minnoş — kız çocuk. Düz parlak siyah saç: kaşların üstünde düz kakül, başın üstünde iki yuvarlak topuz
// (diplerinde turuncu lastik), arkada omuza inen düz saç. Nane yeşili fermuarlı mont (fermuar + iki cep),
// kot mavisi etek, beyaz çorap, sarı ayakkabı. Açık ten, koyu kahve gözler.
const PI = Math.PI;

// Gövde yüzeyinde bir nokta: verilen elipsoidlerden en önde olanın yüzeyi ve o noktadaki yön (rx, ry)
function yuzey(govdeler, x, y, d = 0) {
  let en = null;
  for (const [cx, cy, cz, a, b, c] of govdeler) {
    const t = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2;
    if (t <= 0.01) continue;
    const z = cz - c * Math.sqrt(t);
    if (!en || z < en.z) en = { z, nx: (x - cx) / (a * a), ny: (y - cy) / (b * b), nz: (z - cz) / (c * c) };
  }
  const L = Math.hypot(en.nx, en.ny, en.nz), nx = en.nx / L, ny = en.ny / L, nz = en.nz / L;
  return { x: x + nx * d, y: y + ny * d, z: en.z + nz * d, ry: -Math.atan2(nx, -nz), rx: Math.atan2(ny, Math.hypot(nx, nz)) };
}
// Gövdenin göğüs + omuz + bel elipsoidleri (cocuk.js ile aynı ölçüler)
const GOVDE = [[0, 0.31, 0, 0.255, 0.255, 0.185], [0, 0.455, 0, 0.275, 0.115, 0.175], [0, 0.1, 0, 0.245, 0.14, 0.18]];
// Saç kabuğu (kafanın üstü) yüzeyi
const KABUK = [[0, 0.075, 0.06, 0.318, 0.298, 0.31]];
// Kafanın (yüzün) yüzeyi
const KAFA = [[0, 0, 0, 0.3, 0.305, 0.285]];

export default {
  id: "lina", ad: "Minnoş", cinsiyet: "kiz",
  ust: "uzunKol", alt: "etek",
  renk: {
    ten: 0xf9dcc4, tenGolge: 0xebb99a, yanak: 0xffa3a3, dudak: 0xc9534c,
    goz: 0x3a2214, kirpik: 0x1c1416, kas: 0x1e1a1e,
    sac: 0x1c1a22, sacAcik: 0x3b3a4a, sacKoyu: 0x0e0d12,
    ust: 0x8fdcbf, ust2: 0x63c09e, yaka: 0x63c09e,
    alt: 0x4f7fbf, kemer: 0x3b649e, etekSus: 0x3d6aa6,
    corap: 0xffffff, ayakkabi: 0xffcf33, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, kapsul, simit, R, bas } = B;
    // saç kabuğu: biraz geride, alın kakülün altında temiz kalsın
    const s = [p(kure(24), R.sac, 0, 0.075, 0.06, 0, 0, 0, 0.318, 0.298, 0.31)];
    // Düz kakül: alt uçları y≈0.13'te hizalı, alnın eğimine uyan, üst üste binen yassı tutamlar
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.042, q = yuzey(KAFA, x, 0.205 + Math.abs(i) * 0.002, 0.028);
      s.push(p(kure(12), i % 3 ? R.sac : R.sacKoyu, q.x, q.y, q.z, q.rx * 0.8, q.ry, 0, 0.052, 0.072, 0.024));
    }
    // Kakülün yan uçları (şakaklara inen kısa tutam)
    for (const k of [-1, 1]) {
      const q = yuzey(KAFA, k * 0.228, 0.155, 0.026);
      s.push(p(kure(12), R.sac, q.x, q.y, q.z, q.rx * 0.6, q.ry, -k * 0.12, 0.045, 0.085, 0.03));
    }
    // Parlaklık (düz parlak saç): tepede açık renkli yumuşak ışık lekeleri
    for (const k of [-1, 0, 1]) {
      const q = yuzey(KABUK, k * 0.1, 0.3 - Math.abs(k) * 0.02, 0.006);
      s.push(p(kure(10), R.sacAcik, q.x, q.y, q.z, q.rx, q.ry, k * 0.3, 0.05, 0.014, 0.02));
    }
    // Arkada omuza inen düz saç: dolgu + yan yana dikey tutamlar (kulakları örter, yüzü açık bırakır)
    s.push(p(kure(20), R.sac, 0, -0.1, 0.11, 0, 0, 0, 0.29, 0.31, 0.2));
    for (let i = 0; i <= 12; i++) {
      const a = -1.78 + i * (3.56 / 12);
      const x = Math.sin(a) * 0.282, z = Math.cos(a) * 0.255 + 0.035;
      const boy = 0.3 + Math.cos(a) * 0.03;
      s.push(p(kapsul(0.05, boy), i % 2 ? R.sac : R.sacKoyu, x, -0.06 - boy / 2 + 0.06, z, 0.06 * Math.cos(a), 0, -Math.sin(a) * 0.07));
    }
    // Arkadaki saçta parlaklık (yumuşak ışık lekeleri) ve uçlarda hafif içe dönüş
    for (const [x, y, rz] of [[-0.14, 0.17, 0.5], [0, 0.2, 0], [0.14, 0.17, -0.5], [-0.07, 0.12, 0.2], [0.07, 0.12, -0.2]]) {
      const z = 0.06 + 0.31 * Math.sqrt(Math.max(0.02, 1 - (x / 0.318) ** 2 - ((y - 0.075) / 0.298) ** 2)) + 0.004;
      s.push(p(kure(10), R.sacAcik, x, y, z, 0.3, 0, rz, 0.055, 0.012, 0.02));
    }
    for (const k of [-1, 0, 1]) s.push(p(kure(12), R.sacKoyu, k * 0.16, -0.36, 0.2 - Math.abs(k) * 0.07, 0.3, k * 0.5, 0, 0.12, 0.035, 0.06));
    // Kulak üstünden geriye geçen kalın tutam (yan kabarıklık)
    for (const k of [-1, 1]) s.push(p(kure(14), R.sac, k * 0.275, 0.05, 0.03, 0, 0, 0, 0.06, 0.12, 0.14));
    // İki topuz: başın üstünde iki yanda, diplerinde turuncu lastik
    const lastik = [];
    for (const k of [-1, 1]) {
      const f = k * 0.46, dx = Math.sin(f), dy = Math.cos(f);
      const tx = dx * 0.215, ty = 0.07 + dy * 0.24;          // kabuk yüzeyi
      s.push(p(kure(12), R.sac, tx + dx * 0.03, ty + dy * 0.03, 0.035, 0, 0, -f, 0.055, 0.04, 0.055));   // topuzun boynu
      const bx = tx + dx * 0.125, by = ty + dy * 0.125, bz = 0.035;
      s.push(p(kure(18), R.sac, bx, by, bz, 0, 0, -f, 0.088, 0.084, 0.088));
      // topuzda sarılmış saçın ışığı
      s.push(p(kure(10), R.sacAcik, bx - k * 0.025, by + 0.02, bz - 0.075, 0.3, 0, f + 0.7, 0.045, 0.013, 0.014));
      // lastik: kabarık halka (küçük kürelerden)
      const lx = tx + dx * 0.045, ly = ty + dy * 0.045;
      for (let j = 0; j < 9; j++) {
        const a = j / 9 * PI * 2, ca = Math.cos(a) * 0.06, sa = Math.sin(a) * 0.06;
        lastik.push(p(kure(8), j % 2 ? 0xff8a1f : 0xffa040, lx + ca * dy, ly - ca * dx, bz + sa, 0, 0, 0, 0.034, 0.03, 0.034));
      }
    }
    B.ag(s, bas);
    B.ag(lastik, bas);
  },
  ekle(B) {
    const { p, kure, kapsul, simit, yKutu, lathe, R, govde } = B;
    const m = [];
    // Dik mont yakası (önde biraz alçak)
    m.push(p(lathe([[0.098, -0.035], [0.112, -0.028], [0.116, 0.02], [0.108, 0.034], [0.1, 0.03]], 22), R.ust, 0, 0.555, 0.008, -0.22, 0, 0));
    // Mont etek ucu bandı (beli saran ribana)
    m.push(p(simit(0.216, 0.026, PI * 2, 26), R.ust2, 0, 0.17, 0, PI / 2, 0, 0, 1, 0.74, 1));
    // Fermuar: önde dikey çizgi (koyu nane bant + gümüşi dişler)
    const fer = [];
    for (let y = 0.19; y <= 0.535; y += 0.03) {
      const q = yuzey(GOVDE, 0, y, 0.004);
      m.push(p(yKutu(0.026, 0.034, 0.012, 0.004), R.ust2, q.x, q.y, q.z, q.rx, 0, 0));
      fer.push(p(yKutu(0.009, 0.016, 0.008, 0.002), 0xd9dde3, q.x, q.y, q.z - 0.005, q.rx, 0, 0));
    }
    // Fermuar çekeceği
    const qc = yuzey(GOVDE, 0.0, 0.49, 0.012);
    fer.push(p(yKutu(0.024, 0.05, 0.012, 0.006), 0xff8a1f, qc.x + 0.004, qc.y - 0.03, qc.z, qc.rx, 0, 0.05));
    fer.push(p(simit(0.012, 0.004), 0xc8ccd4, qc.x, qc.y - 0.002, qc.z, qc.rx, 0, 0));
    // İki cep: hafif koyu cep + üst kapak çizgisi
    for (const k of [-1, 1]) {
      const q = yuzey(GOVDE, k * 0.125, 0.225, 0.004);
      m.push(p(yKutu(0.1, 0.088, 0.014, 0.012), R.ust2, q.x, q.y, q.z, q.rx, q.ry, 0));
      const q2 = yuzey(GOVDE, k * 0.125, 0.225, 0.01);
      m.push(p(yKutu(0.086, 0.074, 0.01, 0.01), R.ust, q2.x, q2.y - 0.004, q2.z, q2.rx, q2.ry, 0));
      const q3 = yuzey(GOVDE, k * 0.125, 0.268, 0.014);
      m.push(p(kapsul(0.008, 0.08), R.ust2, q3.x, q3.y, q3.z, q3.rx, q3.ry, PI / 2));
    }
    B.ag(m, govde);
    B.ag(fer, govde, B.M.goz);
    // Etek önünde iki küçük kot düğmesi
    const d = [];
    for (const k of [-1, 1]) d.push(p(kure(8), 0xc9a23a, k * 0.06, 0.125, -0.178, 0, 0, 0, 0.013, 0.013, 0.006));
    B.ag(d, govde, B.M.metal);
  }
};
