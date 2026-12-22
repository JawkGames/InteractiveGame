// Fişek — atletik esmer oğlan: kırmızı ter bandının üstünde yükselen gür kıvırcık saç, geniş gülüş;
// basketbol amblemli sarı kolsuz forma, beyaz şeritli mavi şort, beyaz-kırmızı spor ayakkabı.
import { doldur, css, kolBiye, yanSerit, kabarikSac } from "./ortak.js";
export default {
  id: "kerem", ad: "Fişek", cinsiyet: "erkek",
  ust: "tisort", kolsuz: true, alt: "sort", bol: 0.016, ustBoy: -0.01, corapY: -0.60, sortY: -0.245,
  baski: (x, R) => {
    doldur(x, R.ust); x.fillStyle = css(R.ust2); for (const s of [-1, 1]) x.fillRect(s * 0.325 - 0.030, -1, 0.060, 2); x.fillStyle = "#f8f6f0"; for (const s of [-1, 1]) for (const k of [-1, 1]) x.fillRect(s * 0.325 + k * 0.040 - 0.005, -1, 0.010, 2);
    x.save(); x.translate(0, 0.325); x.fillStyle = css(R.top); x.beginPath(); x.arc(0, 0, 0.066, 0, 7); x.fill(); x.clip(); x.strokeStyle = css(R.topCizgi); x.lineWidth = 0.0055; for (const f of [() => x.arc(0, 0, 0.064, 0, 7), () => { x.moveTo(-1, 0); x.lineTo(1, 0); }, () => { x.moveTo(0, -1); x.lineTo(0, 1); }, () => x.arc(-0.088, 0, 0.060, 0, 7), () => x.arc(0.088, 0, 0.060, 0, 7)]) { x.beginPath(); f(); x.stroke(); } x.restore();
  },
  renk: {
    ten: 0x8f5d40, tenGolge: 0x603c28, yanak: 0x9c5446, dudak: 0x8c443a, agizIc: 0x48161c, goz: 0x44260f, kirpik: 0x100a07, kas: 0x19110c,
    sac: 0x1c1511, sacAcik: 0x3a2b21, sacKoyu: 0x0e0a08,
    ust: 0xf2b823, ust2: 0x1f55b0, yaka: 0x1f55b0, alt: 0x2358bb, kemer: 0x19428f, paca: 0xf6f4ee, corap: 0xf6f4ee, corapUst: 0xc92626, ayakkabi: 0xf2f0ea, bagcik: 0xc92626, serit: 0xc92626, taban: 0xe9e6dd, top: 0xe5701c, topCizgi: 0x2c1810, bant: 0xcc2424
  },
  sac(B) { kabarikSac(B, { yon: -1, kabar: 1.35, dik: 1.15, boy: 0.92, bukle: 0.021, tohum: 9 }); },
  ekle(B) {
    const h = B.yeniAg(), R = B.R;
    kolBiye(B, h, R.ust2); B.hamAg(h, B.govde); yanSerit(B, 0xf6f4ee, -0.238);
  }
};
