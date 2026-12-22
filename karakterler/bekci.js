// Kırmızı Işık bekçisi (oyuncu değildir): okul geçidi trafik görevlisi kız; lacivert üniforma, reflektörlü fosforlu yelek,
// kırmızı bantlı lacivert kep, beyaz eldiven, boynunda düdük, arkada tek dalgalı atkuyruğu.
import { sapka, levha, yildizYol } from "./ortak.js";
const LACI = 0x24376b, FOSFOR = 0xc8e62a, GUMUS = 0xe4e8ec, KIRMIZI = 0xd22a2e;
export default {
  id: "bekci", ad: "Bekçi", cinsiyet: "kiz", ust: "uzunKol", alt: "pantolon", kumas: { ust: "triko", alt: "triko" }, bol: 0.014, ustBoy: 0.03, kemersiz: true,
  yuz: { gozEn: 0.061, gozUst: 0.043, gozAlt: 0.024, gozEgim: 0.05, burun: 0.96, burunBoy: 0.96, yanak: 0.6, al: 0.6, agizEn: 0.060, agizAc: 0.016, gulus: 0.017, kasKal: 0.0122 },
  renk: {
    ten: 0xeebd98, tenGolge: 0xcf8f6c, yanak: 0xe27864, dudak: 0xbf6058, goz: 0x5c3a1e, kirpik: 0x1e120c, kas: 0x46291a, sac: 0x5a321c, sacAcik: 0x7f4c2c, sacKoyu: 0x371c0f,
    ust: LACI, ust2: 0x1b2a54, yaka: 0xf4f2ec, alt: 0x1f2f5c, paca: 0x1a274d, corap: 0xf4f2ec, ayakkabi: 0x22242c, bagcik: 0xf4f2ec, taban: 0xe9e6de, eldiven: 0xf3f1ec
  },
  sac(B) {
    const { R, dok, tel, PI, kar } = B, h = B.yeniAg(), ren = r => r() < 0.3 ? R.sacAcik : R.sac, vr = [PI, -0.20];
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.012 });
    for (const s of [-1, 1]) {
      for (const [e, n] of [[0.02, 9], [0.22, 9]]) dok(h, { n, az: [s * 0.95, s * 1.9], el: a => B.sacCizgi(a) + 0.04 + e, tohum: 4 + s + e * 10, ayar: (u, az, r) => ({ varis: [s * 2.98, vr[1] + (r() - 0.5) * 0.15], kat: 0.020, kabar: 0.5, sarkma: 0.06, en: 0.056, kal: 0.013, uc: 0.45, adim: 13, renk: ren(r) }) });
      for (let i = 0; i < 2; i++) tel(h, { kok: [s * (1.06 + i * 0.09), 0.20 - i * 0.04], yon: [s * 0.35, -1, -0.1], boy: 0.27 - i * 0.05, en: 0.026, kal: 0.009, kat: 0.020, dalga: [0.012, 1.3, i], adim: 12, renk: R.sacAcik, uk: i });
    }
    for (const e of [0.35, 0.05, -0.30, -0.65]) dok(h, { n: 15, az: [1.85, 4.43], el: [e, e + 0.2], tohum: 20 + e * 10, ayar: (u, az, r) => ({ varis: [PI + (az - PI) * 0.06, vr[1]], kat: 0.022, en: 0.060, kal: 0.014, uc: 0.45, renk: ren(r) }) });
    dok(h, { n: 13, az: [-0.80, 0.85], el: a => B.sacCizgi(a) + 0.01, tohum: 6, ayar: (u, az, r) => ({ yon: [0.9, -1, -0.1], boy: 0.115 + 0.05 * u + r() * 0.03, kat: 0.022, kalk: 0.4, yer: 0.7, en: 0.046, kal: 0.012, uc: 0.07, renk: ren(r), renkUc: R.sacAcik }) });
    B.sacAg(h);
    const g = B.orguEkle(B.grup(B.bas, 0, 0.0, 0.330)), k = B.yeniAg(), r = B.I.rast(9);
    for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; tel(k, { kok: new B.V3(Math.cos(a) * 0.018, Math.sin(a) * 0.018, 0), serbest: true, yon: [Math.cos(a) * 0.5, 0.25 + Math.sin(a) * 0.35, 1], boy: 0.44 + r() * 0.07, en: 0.052, kal: 0.018, uc: 0.10, incel: 2, yer: 1.7, adim: 18, dalga: [0.016, 2.2, a + r()], renk: ren(r), renkUc: R.sacAcik, uk: r() }); }
    B.sacAg(k, g); B.ag([B.p(B.simit(0.030, 0.013), KIRMIZI, 0, 0, 0.008)], g);
    const c = sapka(B, { renk: LACI, koyu: 0x16224a, siper: 0x1b2a54, egim: 0.19 }), q = c.userData.yuzey(0, 0.110), a = B.grup(c, q.p.x, q.p.y, q.p.z - 0.002); a.rotation.x = Math.atan2(q.n.y, -q.n.z);
    B.kepEkle(B.hamAg(B.boru({ kesit: [[0.052, 0, 0, 0.303, 0.327], [0.048, 0, 0, 0.308, 0.332], [0.014, 0, 0, 0.311, 0.335], [0.008, 0, 0, 0.305, 0.329]], seg: B.adet(60, 44, 28), hal: 8, renk: KIRMIZI, tur: "triko" }), c));
    B.kepEkle(B.hamAg(levha(B, yildizYol(0.044, 0.62, 8), 0.010, 0xe8b830, "parlak"), a)); const o = B.ag([B.p(B.sil(24), 0xf4f2ec, 0, 0, -0.010, PI / 2, 0, 0, 0.018, 0.006, 0.018)], a); B.kepEkle(o);
  },
  ekle(B) {
    const h = B.yeniAg(), { PI, V3, yum } = B, ek = B.bol + 0.012, sekil = y => 0.012 * yum(0.24, -0.02, y);
    for (const s of [-1, 1]) B.agEkle(h, B.yakaKanat(s, { a0: 0.10, a1: 3.05, renk: 0xf4f2ec, en: (a, u) => 0.050 + 0.030 * B.can(u - 0.12, 0.14), kose: 20, d: 0.012 }));
    // reflektörlü yelek: gövde, iki yatay gümüş bant, omuzdan inen dikey bantlar, fermuar
    B.agEkle(h, B.katGov({ y0: 0.470, y1: -0.030, ek, sekil, renk: FOSFOR, tur: "triko", kir: 0.003, agiz: 0.006 }));
    for (const y of [0.225, 0.075]) for (const [d, e, c] of [[0.027, 0.0025, 0xf08a1c], [0.018, 0.0045, GUMUS]]) B.agEkle(h, B.katGov({ y0: y + d, y1: y - d, ek: ek + e + 0.0025, sekil, renk: c, tur: c === GUMUS ? "parlak" : "triko", hal: 7, kir: 0.003, agiz: 0.002 }));
    for (const s of [-1, 1]) for (const [en, d, c] of [[0.054, 0.014, 0xf08a1c], [0.036, 0.018, GUMUS]]) {
      const yol = []; for (let i = 0; i <= 14; i++) { const f = i / 14; let g; if (f < 0.44) g = B.govYuzey(s * B.kar(0.120, 0.150, f / 0.44), B.kar(0.245, 0.500, f / 0.44), d); else if (f > 0.58) g = B.govYuzey(s * B.kar(0.150, 0.110, (f - 0.58) / 0.42), B.kar(0.505, 0.245, (f - 0.58) / 0.42), d, true); else { const e = (f - 0.44) / 0.14 * PI; g = { x: s * 0.152, y: 0.510 + d * 0.7 + 0.008 * Math.sin(e), z: -0.055 * Math.cos(e) + 0.006, n: new V3(s * 0.35, 1, -0.4 * Math.cos(e)).normalize() }; } yol.push(g); }
      B.agEkle(h, B.serit(yol, en, 0.005, c, c === GUMUS ? "parlak" : "triko"));
    }
    B.agEkle(h, B.yama({ x0: -0.011, x1: 0.011, y0: -0.022, y1: 0.470, d: 0.004, kal: 0.004, r: 0.003, renk: 0x3a3f48, ek: ek + 0.006, ny: 26 }));
    // düdük ve boyun ipi
    for (const s of [-1, 1]) B.agEkle(h, B.serit([[0.078, 0.555], [0.070, 0.49], [0.048, 0.42], [0.022, 0.36], [0.004, 0.325]].map(([x, y]) => { const g = B.govYuzey(s * x, y, y > 0.48 ? 0.020 : 0.028); return { x: g.x, y: g.y, z: g.z, n: g.n }; }), 0.009, 0.007, KIRMIZI, "orgu", true));
    B.hamAg(h, B.govde);
    const g = B.govYuzey(0, 0.300, 0.040); B.ag([B.p(B.sil(24), 0, 0.006, g.y, g.z, 0, 0, PI / 2, 0.021, 0.026, 0.021), B.p(B.yKutu(0.022, 0.014, 0.050, 0.004), 0, 0.006, g.y + 0.012, g.z - 0.030), B.p(B.simit(0.008, 0.002), 0, 0, g.y + 0.026, g.z + 0.006)], B.govde, B.M.metal);
  }
};
