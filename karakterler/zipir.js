// Zıpır — başrol oğlan: gök mavisi gözler, geniş gülüş; kırmızı beyzbol şapkası (beyaz daire içinde sarı yıldız), altından taşan kahverengi saç;
// sarı tişört, altın düğmeli, göğüs cepli mavi kot tulum, kıvrık paça, turuncu-beyaz spor ayakkabı.
import { sapka, levha, yildizYol } from "./ortak.js";
const BEYAZ = 0xf8f6f0, TULUM = 0x3268b4, DIKIS = 0xe2a13c;

export default {
  id: "zipir", ad: "Zıpır", cinsiyet: "erkek",
  ust: "tisort", alt: "pantolon", kumas: { alt: "kot" }, kemersiz: true, altBol: 0.018, ustBoy: 0.20,
  renk: {
    ten: 0xf3c19c, tenGolge: 0xdc946c, yanak: 0xe87a6a, dudak: 0xc06a5c, goz: 0x3a78c0, kirpik: 0x2c1a10, kas: 0x4c2d17,
    sac: 0x5a3218, sacAcik: 0x7a4824, sacKoyu: 0x3c200e,
    ust: 0xf5bf34, yaka: 0xdba31f, alt: TULUM, kemer: TULUM, paca: 0x86a9d8, corap: BEYAZ, ayakkabi: 0xe8681c, bagcik: BEYAZ
  },
  sac(B) {
    const { R, dok, tel, kar } = B, h = B.yeniAg(), ren = r => r() < 0.35 ? R.sacAcik : R.sac;
    B.sacTaban(h, { renk: R.sacKoyu });
    // şapkanın altından öne dökülen perçem, şakak ve ense tutamları
    dok(h, { n: 17, az: [-0.95, 0.95], el: a => B.sacCizgi(a) + 0.01, tohum: 2, ayar: (u, az, r) => ({ yon: [kar(-0.1, 1.0, u) - 0.15, -1, -0.3], boy: 0.125 + r() * 0.04, kat: 0.022, kalk: 0.5, yer: 0.7, en: 0.052, kal: 0.014, uc: 0.06, renk: ren(r), renkUc: R.sacAcik }) });
    for (const s of [-1, 1]) {
      dok(h, { n: 7, az: [s * 0.98, s * 1.42], el: [0.22, 0.42], tohum: 5 + s, ayar: (u, az, r) => ({ yon: [s * 0.1, -1, 0.15], boy: kar(0.17, 0.22, r()), kat: 0.022, en: 0.046, kal: 0.013, uc: 0.08, renk: ren(r) }) });
      dok(h, { n: 9, az: [s * 1.62, s * 2.2], el: [0.10, 0.30], tohum: 9 + s, ayar: (u, az, r) => ({ yon: [0, -1, 0.35], boy: 0.20 + r() * 0.05, kat: 0.026, en: 0.055, kal: 0.015, uc: 0.1, renk: ren(r) }) });
    }
    for (const [e0, b] of [[-0.05, 0.22], [-0.40, 0.14]]) dok(h, { n: 21, az: [2.05, 4.23], el: [e0, e0 + 0.2], tohum: 14 + e0 * 10, ayar: (u, az, r) => ({ yon: [(r() - 0.5) * 0.5, -1, 0], boy: b + r() * 0.05, kat: 0.030, en: 0.060, kal: 0.016, uc: 0.08, renk: ren(r) }) });
    B.sacAg(h);
    const g = sapka(B, { renk: 0xc9242e, koyu: 0x8f1720, egim: 0.20 }), q = g.userData.yuzey(0, 0.105), a = B.grup(g, q.p.x, q.p.y, q.p.z - 0.002); a.rotation.x = Math.atan2(q.n.y, -q.n.z);
    B.kepEkle(B.ag([B.p(B.sil(32), BEYAZ, 0, 0, 0, Math.PI / 2, 0, 0, 0.072, 0.010, 0.072)], a)); const y = B.hamAg(levha(B, yildizYol(0.056), 0.008, 0xf2b91e), a); y.position.z = -0.004; B.kepEkle(y);
  },
  ekle(B) {
    const h = B.yeniAg(), { PI, V3 } = B, ek = B.bol + 0.008, kot = { tur: "kot", renk: TULUM, ek };
    // tulum: belden göğsün altına çıkan kumaş + göğüslük + cep + omuz askıları (önden arkaya)
    const t = B.katman({ y0: 0.235, y1: -0.075, agiz: 0, ...kot, kir: 0.0016 }); for (let i = 1; i < t.P.length; i += 3) t.P[i] -= B.KY; t.S.length = t.W.length = 0; B.agEkle(h, t);
    B.agEkle(h, B.yama({ x0: -0.128, x1: 0.128, y0: 0.20, y1: 0.405, d: 0.002, kal: 0.008, r: 0.018, dikis: DIKIS, ...kot, bic: (u, v) => 1.10 - 0.16 * v }));
    B.agEkle(h, B.yama({ x0: -0.120, x1: 0.120, y0: 0.20, y1: 0.36, d: 0.002, kal: 0.008, r: 0.02, dikis: DIKIS, arka: true, ...kot, bic: (u, v) => 1.15 - 0.5 * v }));
    B.agEkle(h, B.yama({ x0: -0.068, x1: 0.068, y0: 0.255, y1: 0.348, d: 0.011, kal: 0.006, r: 0.014, dikis: DIKIS, ...kot }));
    for (const s of [-1, 1]) {
      const yol = []; for (let i = 0; i <= 12; i++) { const f = i / 12; let q; if (f < 0.42) { const g = B.govYuzey(s * B.kar(0.100, 0.150, f / 0.42), B.kar(0.375, 0.500, f / 0.42), 0.013); q = { x: g.x, y: g.y, z: g.z, n: g.n }; } else if (f > 0.60) { const e = (f - 0.60) / 0.40, g = B.govYuzey(s * B.kar(0.150, 0.045, e), B.kar(0.505, 0.340, e), 0.012, true); q = { x: g.x, y: g.y, z: g.z, n: g.n }; } else { const e = (f - 0.42) / 0.18 * PI; q = { x: s * 0.152, y: 0.512 + 0.012 * Math.sin(e), z: -0.055 * Math.cos(e) + 0.006, n: new V3(s * 0.35, 1, -0.4 * Math.cos(e)).normalize() }; } yol.push(q); }
      B.agEkle(h, B.serit(yol, 0.044, 0.008, TULUM, "kot"));
      B.agEkle(h, B.yama({ x0: s * 0.125 - 0.045, x1: s * 0.125 + 0.045, y0: 0.045, y1: 0.052, d: 0.002, kal: 0.003, r: 0.003, renk: DIKIS, ek }));
    }
    B.hamAg(h, B.govde);
    B.ag([-1, 1].flatMap(s => { const g = B.govYuzey(s * 0.101, 0.382, 0.020); return [B.p(B.sil(20), 0, g.x, g.y, g.z, PI / 2 - g.rx, 0, 0, 0.019, 0.008, 0.019), B.p(B.simit(0.014, 0.0025), 0, g.x, g.y, g.z - 0.004, -g.rx, 0, 0)]; }), B.govde, B.M.metal);
  }
};
