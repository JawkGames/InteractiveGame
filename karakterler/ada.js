// Şeker — açık tenli, mavi gözlü sarışın kız: çene hizasında içe kıvrılan küt saç, ayrık kakül, kırmızı fiyonk;
// beyaz bebe yakalı, karpuz kollu, puantiyeli gök mavisi elbise, fırfırlı beyaz çorap, kırmızı rugan ayakkabı.
import { fiyonk, doldur } from "./ortak.js";
const puan = (x, R, yU, boy) => { doldur(x, R.ust); x.fillStyle = "#fcfbf7"; const n = Math.ceil(boy / 0.045); for (let j = 0; j <= n; j++) for (let i = -14; i <= 14; i++) { x.beginPath(); x.arc(i * 0.076 + (j % 2) * 0.038, yU - 0.02 - j * 0.045, 0.0118, 0, 7); x.fill(); } };
export default {
  id: "ada", ad: "Şeker", cinsiyet: "kiz",
  ust: "elbise", pufKol: true, yaka: "yok", rugan: true, corapY: -0.665,
  baski: (x, R) => puan(x, R, 0.58, 0.62), etekBaski: (x, R) => puan(x, R, 0.165, 0.4),
  renk: {
    ten: 0xf8ccb6, tenGolge: 0xe2a08a, yanak: 0xec7f80, dudak: 0xcc6468, goz: 0x3f86c6, kirpik: 0x3a2417, kas: 0xa07a3c,
    sac: 0xd2a044, sacAcik: 0xecc672, sacKoyu: 0xa67628,
    ust: 0x7db8e6, yaka: 0xfcfbf7, kemer: 0xfcfbf7, etekSus: 0xfcfbf7, corap: 0xfcfbf7, ayakkabi: 0xbf1c30, kayis: 0xa81528, taban: 0x4a2a22, fiyonk: 0xcf2236
  },
  sac(B) {
    const { R, dok, kar } = B, h = B.yeniAg(), ren = r => [R.sac, R.sacAcik, R.sac, R.sacKoyu][Math.floor(r() * 3.5)];
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.016 });
    // küt kesim: tepeden aşağı akıp çene altında içe döner
    const ayar = (b, kat) => (u, az, r) => ({ yon: [Math.sin(az) * 0.5, -1, -Math.cos(az) * 0.5], ic: 9, boy: b + (r() - 0.5) * 0.02, kat, kalk: 0.3, yer: 1.3, en: 0.078, kal: 0.022, uc: 0.42, incel: 3.2, adim: 22, renk: ren(r), renkUc: r() < 0.5 ? R.sacAcik : R.sac, burk: 0 });
    for (const [e, n, b, k] of [[0.62, 17, 0.46, 0.050], [0.95, 17, 0.56, 0.054], [1.25, 13, 0.65, 0.056]]) for (const s of [-1, 1]) dok(h, { n, az: [s * (e > 1.2 ? 0.75 : 0.92), s * 3.10], el: a => Math.max(e, B.sacCizgi(a) + 0.1) - 0.05, tohum: 3 + s + e * 10, ayar: ayar(b, k) });
    for (const [e, n, b] of [[0.25, 23, 0.33], [-0.15, 21, 0.24], [-0.5, 17, 0.17]]) dok(h, { n, az: [1.6, 4.68], el: [e, e + 0.15], tohum: 13 + e * 10, ayar: ayar(b, 0.036) });
    // kakül: hafif aralıklı, iki kat
    for (const [d, n, b] of [[0.20, 19, 0.245], [0.10, 15, 0.195]]) dok(h, { n, az: [-0.92, 0.92], el: a => B.sacCizgi(a) + d, tohum: 21 + d * 10, sac: 0.5, ayar: (u, az, r) => ({ yon: [(u - 0.5) * 0.7 + (r() - 0.5) * 0.3, -1, -0.2], boy: b + 0.05 * Math.abs(u - 0.5) + r() * 0.02, kat: 0.032, kalk: 0.6, yer: 0.9, en: 0.054, kal: 0.014, uc: 0.10, renk: ren(r), renkUc: R.sacAcik }) });
    B.sacAg(h);
    B.hamAg(fiyonk(B, { en: 0.165, renk: R.fiyonk, x: -0.215, y: 0.262, z: -0.160, rx: -0.30, ry: 0.80, rz: 0.30, kuyruk: 0.5 }), B.bas);
  },
  ekle(B) {
    const h = B.yeniAg(), { PI } = B, R = B.R;
    for (const s of [-1, 1]) B.agEkle(h, B.yakaKanat(s, { a0: 0.05, a1: 3.05, renk: R.yaka, en: a => 0.076 + 0.010 * Math.cos(a), kose: 5 }));
    B.hamAg(h, B.govde);
    const g = B.govYuzey(0, 0.475, 0.012); B.hamAg(fiyonk(B, { en: 0.082, renk: R.fiyonk, x: 0, y: g.y, z: g.z - 0.006, rx: g.rx * 0.6, kuyruk: 0.6 }), B.govde);
    // çorap fırfırı
    for (const diz of [B.K.solDiz, B.K.sagDiz]) B.hamAg(B.boru({ kesit: [[-0.262, 0, 0, 0.050, 0.050, 0.055], [-0.276, 0, 0, 0.058, 0.058, 0.063], [-0.292, 0, 0, 0.064, 0.064, 0.069]], seg: B.adet(48, 36, 24), hal: 6, renk: R.corap, tur: "triko", agiz: 0.003, kivrim: (a, t) => 0.006 * t * Math.cos(14 * a) }), diz);
  }
};
