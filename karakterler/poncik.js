// Ponçik — başrol kız: zümrüt yeşili gözler, çilli al yanaklar; yandan ayrık kaküllü kızıl saç, iki yanda örgü, sarı fiyonklar;
// beyaz bebe yakalı, karpuz kollu turkuaz elbise, sarı kuşak, pembe-beyaz çizgili tayt, mor spor ayakkabı.
import { fiyonk } from "./ortak.js";
const SARI = 0xf7c531, BEYAZ = 0xfbfaf6, PEMBE = 0xf0689c;

export default {
  id: "poncik", ad: "Ponçik", cinsiyet: "kiz",
  ust: "elbise", pufKol: true, yaka: "yok", kemersiz: true, taytCizgi: [BEYAZ, 0.062], corapY: -0.665, cil: true,
  renk: {
    ten: 0xf6c6a8, tenGolge: 0xe0977a, yanak: 0xea7670, dudak: 0xc9655f, cil: 0xb96f48,
    goz: 0x2f8f55, kirpik: 0x3a1d12, kas: 0x9c4a20,
    sac: 0xc2521c, sacAcik: 0xdd7430, sacKoyu: 0x8f3812,
    ust: 0x18a898, ust2: BEYAZ, yaka: BEYAZ, etekSus: BEYAZ, tayt: PEMBE, corap: BEYAZ, ayakkabi: 0x7444c4, bagcik: BEYAZ
  },

  sac(B) {
    const { R, PI, dok, tel, orgu, kar } = B, h = B.yeniAg(), ayrim = 0.34;
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.014 });
    for (const s of [-1, 1]) {
      const vr = [s * 1.72, -0.10];
      // ayrımdan örgü dibine taranan saç: ön, tepe, arka
      dok(h, { n: 13, az: [s > 0 ? ayrim : ayrim - 0.02, s * 1.35], el: a => B.sacCizgi(a) + 0.03, tohum: 3 + s, ayar: (u, az, r) => ({ varis: vr, kat: 0.026, kabar: 0.9, sarkma: -0.10 + 0.12 * u, en: 0.066, kal: 0.016, uc: 0.5, adim: 10, renk: r() < 0.3 ? R.sacAcik : R.sac }) });
      for (let k = 0; k < 3; k++) dok(h, { n: 8, az: [ayrim * (1 - k * 0.42), ayrim * (0.75 - k * 0.42)], el: [0.95 + k * 0.25, 1.22 + k * 0.2], tohum: 11 + k + s, ayar: (u, az, r) => ({ varis: [vr[0] + (r() - 0.5) * 0.2, vr[1] + (r() - 0.3) * 0.25], kat: 0.034 - k * 0.003, kabar: 0.7, sarkma: -0.05, en: 0.082, kal: 0.018, uc: 0.45, adim: 12, renk: r() < 0.35 ? R.sacAcik : R.sac }) });
      for (const [e0, e1, a0] of [[0.75, 1.05, 3.12], [0.35, 0.65, 3.14], [-0.05, 0.25, 3.14], [-0.45, -0.15, 3.14]]) dok(h, { n: 9, az: [s * a0, s * 1.85], el: [e0, e1], tohum: 21 + s + e0 * 10, ayar: (u, az, r) => ({ varis: vr, kat: 0.024, kabar: 0.8, en: 0.075, kal: 0.016, uc: 0.5, renk: r() < 0.3 ? R.sacAcik : R.sac }) });
      dok(h, { n: 9, az: [s * 3.1, s * 1.95], el: [-0.85, -0.62], tohum: 31 + s, ayar: (u, az, r) => ({ varis: vr, kat: 0.018, en: 0.06, uc: 0.5, renk: R.sac }) });
      // yüzü çerçeveleyen ince bukleler
      for (let i = 0; i < 3; i++) tel(h, { kok: [s * (1.10 + i * 0.08), 0.26 - i * 0.05], yon: [s * 0.5, -1, -0.1], boy: 0.25 - i * 0.035, en: 0.024, kal: 0.009, kat: 0.022, dalga: [0.012, 1.3, i], adim: 12, renk: R.sacAcik, uk: i * 0.3 });
    }
    // kâkül: ayrımdan iki yana yatan, uçları incelen tutamlar
    dok(h, { n: 17, az: [ayrim - 0.02, -0.98], el: a => B.sacCizgi(a) + 0.16, tohum: 5, sac: 0.4, ayar: (u, az, r) => ({ yon: [kar(-0.35, -0.75, u), -1, -0.2], boy: kar(0.215, 0.235, u) + r() * 0.03, kat: 0.030, kalk: 0.5, yer: 0.8, en: 0.054, kal: 0.013, uc: 0.08, adim: 9, renk: r() < 0.35 ? R.sacAcik : R.sac, renkUc: R.sacAcik }) });
    dok(h, { n: 9, az: [ayrim + 0.02, 1.0], el: a => B.sacCizgi(a) + 0.14, tohum: 6, sac: 0.4, ayar: (u, az, r) => ({ yon: [kar(0.45, 0.8, u), -1, -0.1], boy: 0.205 + r() * 0.03, kat: 0.030, kalk: 0.5, yer: 0.8, en: 0.052, kal: 0.013, uc: 0.08, renk: r() < 0.35 ? R.sacAcik : R.sac, renkUc: R.sacAcik }) });
    B.sacAg(h);
    // örgüler: sallanır
    for (const s of [-1, 1]) {
      const g = B.orguEkle(B.grup(B.bas, s * 0.300, -0.005, 0.055)), o = B.yeniAg();
      orgu(o, { yol: [[0, 0.02, 0], [s * 0.035, -0.09, 0.0], [s * 0.050, -0.22, -0.01], [s * 0.052, -0.37, -0.02]], r: 0.052, tur: 2.9, ince: 0.72, renk: R.sac, renk2: R.sacAcik, puskul: 0.115 });
      B.sacAg(o, g);
      B.hamAg(fiyonk(B, { en: 0.085, renk: SARI, x: s * 0.052, y: -0.375, z: -0.055, ry: s * 0.15 }), g);
    }
    B.hamAg(fiyonk(B, { en: 0.150, renk: SARI, x: -0.135, y: 0.325, z: -0.135, rx: -0.55, ry: 0.35, rz: 0.28 }), B.bas);
  },

  ekle(B) {
    const h = B.yeniAg(), { PI } = B;
    for (const s of [-1, 1]) B.agEkle(h, B.yakaKanat(s, { a0: 0.05, a1: 3.05, renk: BEYAZ, en: a => 0.074 + 0.012 * Math.cos(a), kose: 5 }));
    // kuşak ve arkada fiyonk
    B.agEkle(h, B.katman({ y0: 0.183, y1: 0.128, ek: B.bol + 0.006, renk: SARI, tur: "triko", hal: 8, kir: 0.0012 })); for (let i = 1; i < h.P.length; i += 3) if (h.P[i] > 0.75) h.P[i] -= B.KY; h.S.length = h.W.length = 0;
    B.agEkle(h, fiyonk(B, { en: 0.17, renk: SARI, x: 0, y: 0.155, z: 0.185, ry: PI }));
    B.hamAg(h, B.govde);
    const g = B.govYuzey(0, 0.40, 0.006), g2 = B.govYuzey(0, 0.33, 0.006); B.ag([g, g2].map(q => B.p(B.sil(18), 0xf4efe4, q.x, q.y, q.z, PI / 2 - q.rx, 0, 0, 0.014, 0.006, 0.014)), B.govde, B.M.goz);
  }
};
