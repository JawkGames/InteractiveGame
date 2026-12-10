// Interactive Game — İP CAMBAZI (1 kişi) ve İP YARIŞI (2 kişi)
// Yerinde yürü: cambaz ipte ilerler. Rüzgâr onu yana yatırır: yumruklarını yatış tarafına doğru çevirip dengeni koru.
// Çok yatarsan düşersin, son kontrol noktasından devam edersin. Karşı kuleye ulaş. 2 kişi: iki ip yan yana, önce ulaşan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function ipKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, bulutL, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], LEN = 70, KP = 18;

  function direkYap(renk) { const l = []; kutu(l, renk, 0, 0.0, 0, 7.0, 0.1, 0.1); kureL(l, R.kirmizi, -3.5, 0, 0, 0.18, 0.18, 0.18, 6); kureL(l, R.kirmizi, 3.5, 0, 0, 0.18, 0.18, 0.18, 6); return ag(l); }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, sonuc, mesaj, mesajT, t0;
    function dunya(g) {
      const o = [];
      for (let i = 0; i < 26; i++) {
        const sx = i % 2 ? 1 : -1, h = 24 + (i * 17 % 20), bx = sx * (9 + (i % 4) * 4), bz = -4 + i * 3.4;
        kutu(o, [0xaeb9be, 0xb8a794, 0x9da99e][i % 3], bx, -h / 2 - 1.5, bz, 5, h, 4);
        kutu(o, 0x717b7c, bx, -1.35, bz, 5.3, 0.35, 4.3);
        for (let y = -3.5; y > -h; y -= 2.7) for (const dz of [-1.2, 0, 1.2]) {
          kutu(o, 0x607e88, bx - sx * 2.52, y, bz + dz, 0.08, 1.63, 0.79);
          kutu(o, 0x989c93, bx - sx * 2.56, y - 0.87, bz + dz, 0.2, 0.09, 0.95);
        }
      }
      for (let i = 0; i < 16; i++) bulutL(o, (i % 2 ? 1 : -1) * (8 + (i * 7 % 10)), -9 - (i % 3) * 2, i * 6, 1.35);
      kutu(o, 0xcfc3b0, 0, -2.5, -2.5, iki ? 16 : 10, 5, 6); kutu(o, 0xcfc3b0, 0, -2.5, LEN + 3, iki ? 16 : 10, 5, 6); kutu(o, R.kirmizi, 0, 0.9, LEN + 3.2, iki ? 16.4 : 10.4, 0.6, 5.6);
      kutu(o, R.sari, iki ? -4.5 : -2, 2.2, LEN + 1.2, 0.3, 4.4, 0.3); kutu(o, R.sari, iki ? 4.5 : 2, 2.2, LEN + 1.2, 0.3, 4.4, 0.3); kutu(o, R.sari, 0, 4.3, LEN + 1.2, iki ? 9.3 : 4.3, 0.5, 0.3);
      g.add(ag(o));
    }
    function ipKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 3.4 : -3.4) : 0; const l = []; kutu(l, 0x6b4a2b, s.cx, -0.05, LEN / 2, 0.09, 0.09, LEN + 6); for (let k = 0; k <= LEN; k += KP) { kutu(l, R.gri, s.cx, -0.9, k, 0.18, 1.8, 0.18); kutu(l, R.sari, s.cx, -0.05, k, 0.5, 0.06, 0.5); } grup.add(ag(l));
      s.g = new THREE.Group(); s.g.add(direkYap(i ? R.mavi : R.kirmizi)); grup.add(s.g); s.dus = null; return s;
    }
    function ruzgar(z, ts) { const A = (1.0 + 0.85 * (z / LEN)) * (O.Z().kolay ? 0.78 : O.Z().zor ? 1.25 : 1); return A * (Math.sin(ts * 0.8 + 0.4) + 0.6 * Math.sin(ts * 1.9 + 1.7)); }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure)), bar = s => { const k = Math.round((sinirla(s.th, -1, 1) + 1) / 2 * 8); return "◀" + "─".repeat(k) + "●" + "─".repeat(8 - k) + "▶"; };
      if (iki) { O.solYaz(AD[0] + " 🎪 " + Math.round(ks[0].z) + " m"); O.sagYaz(AD[1] + " 🎪 " + Math.round(ks[1].z) + " m"); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud("⏱ " + sn + "   🎪 " + Math.round(ks[0].z) + "/" + LEN + " m   " + bar(ks[0]) + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      ks.forEach((s, i) => {
        if (s.dus) { s.g.position.set(s.cx + s.dus.vx * s.dus.t, -s.dus.t * s.dus.t * 9, s.z); s.g.rotation.set(0, 0, s.dus.yon * s.dus.t * 3); }
        else { s.g.position.set(s.cx, 0.05, s.z); s.g.rotation.set(0, 0, s.th * 0.6); }
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, Math.abs(ks[i].th) > 0.6 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], { x: ks[0].cx, z: ks[0].z, a: 0 }, 6.5, 3.4, 9, 1.0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], { x: s.cx, z: s.z, a: 0 }, 6.5, 3.4, 9, 1.0)); const zz = Math.min(ks[0].z, ks[1].z); O.hPoz.set(0, 6, zz - 9); O.hBak.set(0, 0.8, zz + 12); O.ikiTakip({ x: ks[0].cx, z: ks[0].z }, { x: ks[1].cx, z: ks[1].z }, { y: 3.4, geri: 6.5, ileri: 9, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "ip2" : "ip", esi: iki ? "ip" : undefined, ad: iki ? "İp Yarışı" : "İp Cambazı", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyerek ilerleyin; rüzgâr sizi yana yatırır, yumruklarınızı yatış tarafına çevirip dengenizi koruyun. Düşerseniz son kontrol noktasından devam edersiniz. Karşıya önce ulaşan kazanır" : "Yerinde yürüyerek ilerle; rüzgâr seni yana yatırır, yumruklarını yatış tarafına çevirip dengeni koru. Düşersen son kontrol noktasından devam edersin. Karşı kuleye ulaş",
      ogretici: [
        { tr: "Yerinde yürü: cambaz ipte ilerler", a: PZ.onde, b: PZ.onde, efekt: "🎪🚶", sonuc: "" },
        { tr: "Rüzgâr seni yana yatırır", a: PZ.duz, b: PZ.duz, efekt: "💨↔️", sonuc: "" },
        { tr: "Yumruklarını yatış tarafına çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡⚖️", sonuc: "Dengeni korursun" },
        { tr: "Karşı kuleye ulaş", a: PZ.onde, b: PZ.onde, efekt: "🏁🏆", sonuc: iki ? "Önce ulaşan kazanır" : "Düşersen kontrol noktasından devam edersin" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(ipKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z();
        ks.forEach((s, i) => Object.assign(s, { x: s.cx, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, th: 0.05, om: 0, dus: null, kp: 0, bitirdi: false, kor: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.1, 0, 0.4, PI));
        sure = iki ? 70 : (z.kolay ? 85 : z.zor ? 60 : 72); bitti = false; bitirildi = false; bitisT = 0; sonuc = null; mesaj = ""; mesajT = 0; t0 = 0; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const pu = k => Math.round(k.z) + (k.bitirdi ? 100 : 0);
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const a = ks[0], b = ks[1], k = sonuc !== null ? sonuc : Math.abs(a.z - b.z) < 0.5 ? -1 : a.z > b.z ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🎪 " + Math.round(a.z) + " m  •  🎪 " + Math.round(b.z) + " m" }); } else { const k = ks[0]; O.bitir(pu(k) + (k.bitirdi ? Math.round(sure * 3) : 0), { baslik: k.bitirdi ? T("Karşıya ulaştın!") : T("Süre doldu!"), satir: "🎪 " + Math.round(k.z) + " m" }); } }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); t0 += dt; const dtc = Math.min(dt, 0.04);
        ks.forEach((s, i) => {
          surus(s, dt, { vmax: 3.6, don: 0, yurume: true }, iki); s.a = 0; s.x = s.cx;
          if (s.dus) { s.dus.t += dt; if (s.dus.t > 1.3) { s.z = s.kp * KP; s.th = 0.05 * (i ? -1 : 1); s.om = 0; s.dus = null; s.v = 0; s.kor = 1.2; } return; }
          if (s.bitirdi) { s.v = 0; return; }
          s.kor = Math.max(0, s.kor - dt); s.z = Math.min(LEN, s.z + Math.max(0, s.v) * dt);
          const w = ruzgar(s.z, t0 + i * 0.0) * (0.6 + Math.max(0, s.v) * 0.12);
          s.om += (2.6 * s.th + w - 8.5 * s.dir - 2.2 * s.om) * dtc; s.th += s.om * dtc; s.kp = Math.floor(s.z / KP);
          if (Math.abs(s.th) > 1.0 && s.kor <= 0) { s.dus = { t: 0, yon: Math.sign(s.th), vx: Math.sign(s.th) * -1.5 }; O.cal("kaza", 0.55); O.parAt(s.cx, 0.2, s.z, 10, 0xffffff, 4, 0.1); mesaj = (iki ? AD[i] + ": " : "") + T("Düştün!"); mesajT = 1.4; }
          else if (Math.abs(s.th) > 1.0) s.th = Math.sign(s.th) * 1.0;
          if (s.z >= LEN && !s.bitirdi) { s.bitirdi = true; O.cal("kazan", 0.8); O.parAt(s.cx, 1.5, LEN, 20, 0xffd23f, 5, 0.15); if (!bitti) { bitti = true; bitisT = 0; sonuc = i; } }
        });
        if (sure <= 0 && !bitti) { sure = 0; bitti = true; bitisT = 0; O.cal("geriSayim", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks.forEach((s, i) => { s.z = 14 + i * 4; s.th = 0.4 * (i ? -1 : 1); }); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
