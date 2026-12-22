// Leblebi — sarışın, mavi gözlü, yuvarlak lacivert gözlüklü oğlan: yana taranmış dolgun saç;
// beyaz gömlek yakalı zümrüt yeşili örgü kazak, bej pantolon, kahverengi spor ayakkabı.
import { kabarikSac } from "./ortak.js";
export default {
  id: "mert", ad: "Leblebi", cinsiyet: "erkek",
  ust: "kazak", alt: "pantolon", yaka: "yok",
  renk: {
    ten: 0xf4c9ac, tenGolge: 0xdc9a78, yanak: 0xe8806e, dudak: 0xc4695c, goz: 0x3f7fbe, kirpik: 0x5a3f24, kas: 0x9a7030,
    sac: 0xc4923a, sacAcik: 0xe3bb66, sacKoyu: 0x936822,
    ust: 0x2c7d47, ust2: 0x215f36, yaka: 0xf6f3ea, alt: 0xbfa676, kemer: 0x6b4527, corap: 0xe6dfd0, ayakkabi: 0x74482a, bagcik: 0xe9dabd
  },
  sac(B) { kabarikSac(B, { yon: 1, kabar: 1.05, dik: 1, tohum: 3 }); },
  ekle(B) {
    const { p, simit, kapsul, V3, PI } = B, C = 0x1c2a5e, z = -0.318, y = -0.026, l = [], h = B.yeniAg();
    // gözlük: ince çerçeve, köprü, burunluk, kulağa giden saplar, camlar
    for (const s of [-1, 1]) {
      l.push(p(simit(0.083, 0.0066, PI * 2, 40), C, s * 0.108, y, z, 0, -s * 0.20, 0, 1, 0.94, 1));
      const n = new V3(s, 0.1, 0); B.agEkle(h, B.serit([[0.190, 0.012, z + 0.022], [0.232, 0.012, -0.20], [0.262, 0.006, -0.08], [0.272, -0.006, 0.02]].map(([a, b, c]) => ({ x: s * a, y: b, z: c, n })), 0.013, 0.007, C, "mat"));
    }
    B.agEkle(h, B.serit([-1, -0.5, 0, 0.5, 1].map(u => ({ x: u * 0.027, y: y + 0.024 - u * u * 0.010, z: z - 0.006 * (1 - u * u), n: new V3(0, 0, -1) })), 0.009, 0.008, C, "parlak"));
    B.ag(l, B.bas, B.M.goz); B.hamAg(h, B.bas);
    const cam = B.ag([-1, 1].map(s => p(B.kure(20), 0xdfeeff, s * 0.108, y, z + 0.002, 0, -s * 0.20, 0, 0.081, 0.076, 0.006)), B.bas, B.camMal()); cam.castShadow = false;
    // gömlek yakası + kazak V yakası ribanası
    const g = B.yeniAg(); for (const s of [-1, 1]) B.agEkle(g, B.yakaKanat(s, { a0: 0.10, a1: 3.05, renk: 0xf8f6f0, en: (a, u) => 0.050 + 0.040 * B.can(u - 0.14, 0.14), kose: 26, d: 0.010, dik: 0.75, yUst: 0.592 }));
    B.agEkle(g, B.serit(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * PI * 2, on = Math.max(0, Math.cos(a)), yy = 0.560 - 0.030 * on, q = B.govYuzey(Math.sin(a) * 0.112, yy, 0.004, Math.cos(a) < 0); return { x: q.x, y: q.y, z: q.z, n: q.n }; }), 0.030, 0.013, B.R.ust2, "triko")); B.hamAg(g, B.govde);
  }
};
