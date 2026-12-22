// Boks rakibi (oyuncu değildir): iri, asık suratlı yetişkin boksör; kırmızı mohikan, siyah göz maskesi, tıraş gölgesi, altın küpe;
// kuru kafa baskılı mor atlet, siyah boks şortu, altın plakalı şampiyon kemeri, bilek bandajı, uzun konçlu boks botu. Kovboy'da haydut olur.
import { doldur, css, kolBiye, yanSerit, yildizYol, levha } from "./ortak.js";
const KIRMIZI = 0xc92230;
export default {
  id: "boksor", ad: "Boksör", cinsiyet: "erkek",
  beden: { omuz: 0.335, kalca: 0.155, govde: 1.42, kol: 1.50, bacak: 1.22, bas: 0.96 },
  ust: "tisort", kolsuz: true, alt: "sort", bol: 0.014, ustBoy: 0.05, sortY: -0.255, corapY: -0.70, bot: -0.150, kemersiz: true,
  yuz: { iri: 0, gozEn: 0.053, gozUst: 0.029, gozAlt: 0.017, gozEgim: 0.20, kivrim: 1.3, burun: 1.45, burunBoy: 1.25, yanak: 0.2, al: 0.35, cene: 2.0, uzun: 1, sakal: 0.60, agizEn: 0.060, agizAc: 0.006, gulus: -0.017, dudakUst: 0.0085, dudakAlt: 0.0125, kasKal: 0.021, kasEn: 0.066, kasEgim: 0.40, kasKavis: 0.004, kasY: 0.070 },
  baski: (x, R) => {      // kuru kafa + çapraz kemik
    doldur(x, R.ust); x.fillStyle = "#f3efe6"; x.save(); x.translate(0, 0.345); x.lineCap = "round"; x.strokeStyle = "#f3efe6"; x.lineWidth = 0.017;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(-0.088 * s, -0.082); x.lineTo(0.088 * s, 0.030); x.stroke(); for (const e of [-1, 1]) for (const k of [-1, 1]) { x.beginPath(); x.arc(e * 0.092 * s + k * 0.006, (e < 0 ? -0.084 : 0.032) + k * 0.010 * -s * e, 0.0125, 0, 7); x.fill(); } }
    x.beginPath(); x.ellipse(0, 0.010, 0.066, 0.058, 0, 0, 7); x.fill(); x.fillRect(-0.036, -0.074, 0.072, 0.050); x.fillStyle = css(R.ust);
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 0.027, 0.004, 0.0175, 0.0165, s * 0.3, 0, 7); x.fill(); } x.beginPath(); x.moveTo(0, -0.014); x.lineTo(-0.008, -0.031); x.lineTo(0.008, -0.031); x.fill(); for (const k of [-1, 0, 1]) x.fillRect(k * 0.018 - 0.002, -0.076, 0.004, 0.026); x.restore();
  },
  renk: {
    ten: 0xd89f78, tenGolge: 0xb47350, yanak: 0xc4604c, dudak: 0xa65a4e, sakal: 0x4a3f42, burun: 0x26262e, goz: 0x6a3c1c, kirpik: 0x1a120e, kas: 0x4a1a14,
    sac: 0xb01826, sacAcik: 0xe0303a, sacKoyu: 0x6d0e18, ust: 0x4c2a6e, yaka: KIRMIZI, alt: 0x1c1d26, paca: KIRMIZI, corap: 0xf1eee6, ayakkabi: 0x1b1b22, taban: 0xf1eee6, bagcik: 0xf6f3ec, konc: KIRMIZI, serit: KIRMIZI
  },
  sac(B) {
    const { R, tel, V3, PI, kar } = B, h = B.yeniAg(), r = B.I.rast(12);
    B.sacTaban(h, { renk: 0x6e4a3e, duz: true, kat: 0.003 });      // yanlar kazınmış
    // mohikan: alından enseye dik duran, hafif geriye yatık gür tutamlar
    const n = B.adet(40, 30, 18); for (let i = 0; i < n; i++) for (let k = -2; k <= 2; k++) {
      const f = (i + r() * 0.7) / n, a = kar(0.72, PI + 0.42, f), P = B.ustNokta(0, 0, 0), el = a; P.set(k * 0.014 + (r() - 0.5) * 0.008, 0.050 + 0.258 * Math.sin(el), 0.026 - 0.290 * Math.cos(el));
      const d = P.clone().sub(new V3(0, 0.05, 0.026)).normalize(), boy = kar(0.15, 0.255, Math.sin(Math.min(1, f * 1.7) * PI * 0.5)) * (f > 0.62 ? kar(1, 0.42, (f - 0.62) / 0.38) : 1) * (0.9 + r() * 0.2);
      tel(h, { kok: P, serbest: true, yon: [k * 0.10 + (r() - 0.5) * 0.16, d.y, d.z + 0.34], boy, en: 0.044, kal: 0.016, uc: 0.05, incel: 1.2, yer: 0.12, adim: 8, dilim: 3, renk: r() < 0.3 ? R.sacAcik : R.sac, renkUc: R.sacAcik, uk: r() });
    }
    B.sacAg(h);
  },
  ekle(B) {
    const { R, PI, V3, V3: V, onZ, serit, kar, yum } = B, h = B.yeniAg(), GX = B.I.GX, GY = B.I.GY, g = B.yeniAg();
    // göz maskesi: göz çevresini saran deri; iç kenarı göz kapağının dışında biter, arkadan bağlı
    const cev = [[-0.107, 0.034], [-0.062, 0.064], [0.010, 0.083], [0.080, 0.092], [0.150, 0.082], [0.142, 0.020], [0.112, -0.034], [0.050, -0.062], [-0.020, -0.058], [-0.070, -0.040], [-0.107, -0.022]], kd = B.I.yuzKod("deri"), cm = new B.C3(0x1d1722);
    const dis = a => { const c = Math.cos(a), s = Math.sin(a); let m = 0.3; for (let i = 0; i < cev.length; i++) { const [x1, y1] = cev[i], [x2, y2] = cev[(i + 1) % cev.length], ex = x2 - x1, ey = y2 - y1, D = c * ey - s * ex; if (Math.abs(D) < 1e-6) continue; const t = (x1 * ey - y1 * ex) / D, u = (x1 * s - y1 * c) / D; if (t > 0 && u >= -0.001 && u <= 1.001) m = Math.min(m, t); } return m; };
    for (const s of [-1, 1]) {
      const q = B.yeniAg(), nu = B.adet(64, 48, 32), nv = 8;
      for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = i / nu * PI * 2, v = Math.min(1, Math.max(0, (j - 1) / (nv - 2))), r0 = 1 / Math.hypot(Math.cos(a) / 0.074, Math.sin(a) / (Math.sin(a) > 0 ? 0.041 : 0.034)), r1 = dis(a), rr = kar(r0, r1, v), x = GX + Math.cos(a) * rr, y = GY + Math.sin(a) * rr, kenar = j === 0 || j === nv;
        q.P.push(s * Math.max(0, x), y, onZ(Math.max(0, Math.min(0.252, x)), y) - (kenar ? -0.004 : 0.0075 + 0.003 * Math.sin(v * PI))); const k = kenar ? 0.5 : 1; q.C.push(cm.r * k, cm.g * k, cm.b * k); q.Y.push(...kd); q.U.push(0, 0); }
      let N = B.I.izgaraNormal(q.P, nu, nv + 1, true, false); if (N[(3 * nu) * 3 + 2] > 0) N = N.map(v => -v); q.N = Array.from(N); B.I.izgaraDizin(q.I, nu, nv + 1, true, false); B.I.yonDuzelt(q, 3 * nu * 6); q.n = nu * (nv + 1); for (let i = 0; i < q.P.length; i += 3) B.buk(q.P, i); B.agEkle(g, q);
    }
    const bag = []; for (let i = 0; i <= 14; i++) { const a = kar(1.33, 2 * PI - 1.33, i / 14), n = new V(Math.sin(a), 0, -Math.cos(a)); bag.push({ x: n.x * 0.274, y: 0.040, z: 0.026 + n.z * 0.298, n }); } B.agEkle(g, serit(bag, 0.050, 0.006, 0x1d1722, "deri"));
    B.agEkle(g, B.boru({ kesit: [[0.070, 0, 0.330, 0.010, 0.012], [0.055, 0, 0.330, 0.026, 0.020], [0.025, 0, 0.330, 0.026, 0.020], [0.010, 0, 0.330, 0.010, 0.012]], seg: 14, hal: 8, tur: "deri", renk: 0x1d1722 }));
    for (const s of [-1, 1]) B.agEkle(g, serit([[0.010, 0.02, 0.334], [0.035, -0.05, 0.336], [0.050, -0.13, 0.318], [0.080, -0.20, 0.322]].map(([x, y, z]) => ({ x: s * x, y, z, n: new V(0, 0, 1) })), 0.036, 0.004, 0x1d1722, "deri"));
    B.hamAg(g, B.bas);
    B.ag([B.p(B.simit(0.021, 0.0045, PI * 2, 20), 0, -0.268, -0.132, 0.020, 0, PI / 2, 0)], B.bas, B.M.metal);
    // atlet biyesi, yan şerit, şampiyon kemeri
    kolBiye(B, h, KIRMIZI, { ek: 0.013 }); yanSerit(B, KIRMIZI, -0.248);
    B.agEkle(h, B.katGov({ y0: 0.205, y1: 0.085, ek: B.bol + 0.016, renk: 0x231a1c, tur: "deri", hal: 12, kir: 0.0008 }));
    for (const y of [0.201, 0.090]) B.agEkle(h, B.katGov({ y0: y + 0.006, y1: y - 0.006, ek: B.bol + 0.020, renk: KIRMIZI, tur: "deri", hal: 5, kir: 0.0004 }));
    B.hamAg(h, B.govde);
    const m = [], t = (x, d) => B.govYuzey(x, 0.145, B.bol + d); const q = t(0, 0.012);
    m.push(B.p(B.sil(40), 0, 0, 0.145, q.z, PI / 2, 0, 0, 0.074, 0.012, 0.064), B.p(B.simit(0.064, 0.005, PI * 2, 40), 0, 0, 0.145, q.z - 0.007, 0, 0, 0, 1, 0.86, 1)); for (const s of [-1, 1]) for (const [x, r] of [[0.118, 0.030], [0.182, 0.024]]) { const e = t(s * x, 0.017); m.push(B.p(B.sil(26), 0, e.x, 0.145, e.z, PI / 2, 0, -Math.atan2(e.n.x, -e.n.z), r, 0.010, r)); }
    B.ag(m, B.govde, B.M.metal); const y = B.hamAg(levha(B, yildizYol(0.036), 0.006, KIRMIZI, "parlak"), B.govde); y.position.set(0, 0.145, q.z - 0.006);
    // bilek bandajı: üst üste sarılı şerit
    for (const d of [B.K.solDirsek, B.K.sagDirsek]) B.hamAg(B.boru({ kesit: [[-0.090, 0, 0, 0.0705, 0.0735], [-0.098, 0, 0, 0.0735, 0.0765], [-0.150, 0, 0, 0.0630, 0.0680], [-0.196, 0, 0, 0.0540, 0.0610], [-0.204, 0, 0, 0.0490, 0.0560]], seg: B.adet(28, 22, 14), hal: B.adet(26, 20, 12), tur: "triko", renk: 0xf1eee6, kivrim: (a, t2, yy) => 0.0022 * Math.pow(Math.abs(Math.sin(yy * 130 + a * 0.5)), 0.4) }), d);
  }
};
