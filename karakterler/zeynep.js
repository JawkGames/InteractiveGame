// Lokum — buğday tenli, badem koyu gözlü kız: yandan ayrık parlak siyah saç, altın yıldız toka, beline inen tek kalın örgü;
// beyaz yıldız baskılı mor uzun kollu, pembe etek, lacivert tayt, pembe spor ayakkabı.
import { yildizYol, yolCiz, doldur, levha } from "./ortak.js";
export default {
  id: "zeynep", ad: "Lokum", cinsiyet: "kiz",
  ust: "uzunKol", alt: "etek", pli: 12,
  baski: (x, R) => { doldur(x, R.ust); yolCiz(x, yildizYol(0.086), 0xf8f6f2, 0, 0.325); },
  renk: {
    ten: 0xcfa380, tenGolge: 0xa87a56, yanak: 0xc66c5a, dudak: 0xae544a, goz: 0x3d2414, kirpik: 0x120c0a, kas: 0x1c130f,
    sac: 0x1a1519, sacAcik: 0x3a3038, sacKoyu: 0x0d0a0c,
    ust: 0x7b45c4, ust2: 0x9a6be0, yaka: 0x9a6be0, alt: 0xf074a8, kemer: 0xd9558c, etekSus: 0xf8f5ef, tayt: 0x262f58, corap: 0xf8f5ef, ayakkabi: 0xee5a98, bagcik: 0xffffff
  },
  sac(B) {
    const { R, dok, tel, kar } = B, h = B.yeniAg(), ay = 0.42, ren = r => r() < 0.25 ? R.sacAcik : R.sac, en = [Math.PI, -0.52];
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.014 });
    // ayrımdan enseye taranan saç, iki yan
    for (const s of [-1, 1]) for (const [e, n, k] of [[0, 13, 0.030], [0.30, 11, 0.034], [0.62, 9, 0.036]]) dok(h, { n, az: s < 0 ? [ay - 0.03, -1.65] : [ay + 0.03, 1.65], el: a => Math.min(1.35, B.sacCizgi(a) + 0.05 + e), tohum: 3 + s + e * 10, ayar: (u, az, r) => ({ varis: [s * 2.95, en[1] + (r() - 0.5) * 0.2], kat: k, kabar: 0.8, sarkma: 0.22 * (1 - u) + 0.05, en: 0.066, kal: 0.017, uc: 0.45, adim: 17, renk: ren(r) }) });
    for (const e0 of [1.2, 0.8, 0.4, 0.0, -0.4]) dok(h, { n: 13, az: [1.75, 4.53], el: [e0, e0 + 0.2], tohum: 23 + e0 * 10, ayar: (u, az, r) => ({ varis: [Math.PI + (az - Math.PI) * 0.08, en[1]], kat: 0.030, kabar: 0.6, en: 0.070, kal: 0.017, uc: 0.45, renk: ren(r) }) });
    dok(h, { n: 11, az: [1.95, 4.33], el: [-0.86, -0.72], tohum: 29, ayar: (u, az, r) => ({ varis: [Math.PI + (az - Math.PI) * 0.1, en[1] - 0.12], kat: 0.018, en: 0.052, uc: 0.5, renk: R.sac }) });
    // yandan inen perçem ve yüz kenarı tutamları
    dok(h, { n: 13, az: [ay, -0.72], el: a => B.sacCizgi(a) + 0.13, tohum: 7, sac: 0.3, ayar: (u, az, r) => ({ yon: [-1.35, -0.62, 0.05], boy: kar(0.36, 0.22, u), kat: 0.030, kalk: 0.6, yer: 1.05, en: 0.054, kal: 0.015, uc: 0.1, adim: 13, renk: ren(r) }) });
    dok(h, { n: 6, az: [ay + 0.03, 0.95], el: a => B.sacCizgi(a) + 0.12, tohum: 8, ayar: (u, az, r) => ({ yon: [1.2, -0.7, 0.3], boy: 0.21, kat: 0.028, kalk: 0.5, yer: 1.1, en: 0.050, kal: 0.014, uc: 0.12, renk: ren(r) }) });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) tel(h, { kok: [s * (1.12 + i * 0.1), 0.24], yon: [s * 0.3, -1, -0.1], boy: 0.29 - i * 0.05, en: 0.024, kal: 0.009, kat: 0.020, dalga: [0.008, 1, i], adim: 12, renk: R.sac, uk: i });
    B.sacAg(h);
    const g = B.orguEkle(B.grup(B.bas, 0, -0.105, 0.305)), o = B.yeniAg();
    B.orgu(o, { yol: [[0, 0.03, -0.02], [0, -0.08, 0.022], [0, -0.30, 0.020], [0, -0.56, 0.005]], r: 0.062, tur: 3.7, ince: 0.62, renk: R.sac, renk2: R.sacAcik, puskul: 0.13, on: [0, 0, 1] }); B.sacAg(o, g);
    B.ag([B.p(B.simit(0.040, 0.014), 0xf2bd2c, 0, -0.012, 0.006, Math.PI / 2, 0, 0), B.p(B.simit(0.032, 0.013), 0xf2bd2c, 0, -0.565, 0.005, Math.PI / 2, 0, 0)], g);
    const t = B.hamAg(levha(B, yildizYol(0.068, 0.5), 0.014, 0xf2b824, "parlak"), B.bas), q = B.ustNokta(-0.86, 0.62, 0.052); t.position.copy(q); t.rotation.set(-0.42, 0.80, 0.15, "YXZ");
  }
};
