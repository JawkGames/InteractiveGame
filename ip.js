// Interactive Game — İP CAMBAZI (1 kişi) ve İP YARIŞI (2 kişi)
// Yerinde yürü: cambaz ipte ilerler. Rüzgâr onu yana yatırır: cambaz hangi yana düşüyorsa sen gövdeni TERS yana yatır.
// v5.150: salınım yarı hızda (ağır çekim; kamera gecikmesine pay); ters yana yatınca cambaz hızla toparlanır, aynı yana yatmak yavaşça kötüleştirir.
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
    let grup, ks = [], kuslar = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, sonuc, mesaj, mesajT, t0;
    function dunya(g) {
      const o = [], kayalar = [], dokular = [0x746857, 0x88806f, 0x959184, 0x768164];
      // İki kuleyi ayıran geçidin tabanı ve derinliği görünen kaya sırtları.
      const taban = new THREE.Mesh(new THREE.PlaneGeometry(270, 260), K.cevre.yuzey("tas", 270, 260, 0xa49983));
      taban.rotation.x = -PI / 2; taban.position.set(0, -39, LEN / 2); g.add(taban);
      for (const yan of [-1, 1]) for (let i = 0; i < 23; i++) {
        const z = -19 + i * 5.0, x = yan * (20 + Math.sin(i * 0.58) * 5 + i % 4);
        const yuk = 20 + 8 * (1 + Math.sin(i * 0.63)) + (i % 3) * 4.7;
        kayalar.push(p(K.cevre.tasGeo, dokular[i % 4], x, -39 + yuk * 0.39, z,
          i * 0.13, i * 0.29, yan * 0.16, 10 + i % 3 * 2, yuk * 0.73, 7.8 + i % 5));
        if (i % 2 === 0) {
          const kx = x + yan * 6, y = -9 + i % 4 * 2;
          kayalar.push(p(K.cevre.tasGeo, 0x718064, kx, y, z, 0.24, i, 0.12, 7, 7, 8));
          const agaclar = [];
          K.cevre.camAgacParca(agaclar, kx - yan, z + 1.8, 0.92);
          K.cevre.camAgacParca(agaclar, kx + yan * 4.2, z + 0.7, 1.14);
          const yosun = ag(agaclar, false, K.cevre.dogal);
          yosun.position.y = y + 4.15; g.add(yosun);
        }
      }
      for (const z of [-4.8, LEN + 3]) {
        for (let i = 0; i < 9; i++) {
          const y = (z < 0 ? -10.5 : -2.3) - i * 3.5;
          kayalar.push(p(K.cevre.tasGeo, dokular[i % 4], 0, y, z, i * 0.13, i * 0.12, 0.08, 9 + i * 0.53, 4.55, 4.5 + i * 0.55));
        }
      }
      const kayaMalzeme = K.cevre.dogal.clone();
      K.cevre.kaplama.uygula(kayaMalzeme, "tas", "xy");
      g.add(ag(kayalar, false, kayaMalzeme));
      const dere = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 210), K.cevre.suMalzeme(K.cevre.suDoku(1, 14)));
      dere.rotation.x = -PI / 2; dere.rotation.z = 0.12; dere.position.set(0, -38.94, 34); g.add(dere);
      for (let i = 0; i < 12; i++) bulutL(o, (i % 2 ? 1 : -1) * (22 + i % 5 * 4.7), -15 - i % 3 * 3, i * 7.7, 1.5);
      const zemin = []; kutu(zemin, 0x88806f, 0, -2.5, -2.5, iki ? 16 : 10, 5, 6); kutu(zemin, 0x88806f, 0, -2.5, LEN + 3, iki ? 16 : 10, 5, 6); g.add(ag(zemin, false, kayaMalzeme));      // kule tepeleri dağlarla aynı taş kutu(o, R.kirmizi, 0, 0.9, LEN + 3.2, iki ? 16.4 : 10.4, 0.6, 5.6);
      kutu(o, R.sari, iki ? -4.5 : -2, 2.2, LEN + 1.2, 0.3, 4.4, 0.3); kutu(o, R.sari, iki ? 4.5 : 2, 2.2, LEN + 1.2, 0.3, 4.4, 0.3); kutu(o, R.sari, 0, 4.3, LEN + 1.2, iki ? 9.3 : 4.3, 0.5, 0.3);
      g.add(ag(o));
      kuslar = [0, 1, 2].map(i => {
        const kus = K.cevre.kusYap(0x8b7968, 0xddd1b4);
        kus.scale.setScalar(0.78 + i * 0.11); g.add(kus); return kus;
      });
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
      const zm = O.zaman();
      for (let i = 0; i < kuslar.length; i++) {
        const kus = kuslar[i], a = zm * 0.42 + i * 2.1;
        kus.position.set(Math.cos(a) * 11, -13 - i * 2.3 + Math.sin(a * 1.1) * 3, 34 + Math.sin(a) * 28);
        kus.rotation.y = Math.atan2(-11 * Math.sin(a), 28 * Math.cos(a));
        K.cevre.kusCirp(kus, zm * 7 + i);
      }
      ks.forEach((s, i) => {
        if (s.dus) { s.g.position.set(s.cx + s.dus.vx * s.dus.t, -s.dus.t * s.dus.t * 9, s.z); s.g.rotation.set(0, 0, s.dus.yon * s.dus.t * 3); }
        else { s.g.position.set(s.cx, 0.05, s.z); s.g.rotation.set(0, 0, s.th * 0.6); }
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, Math.abs(ks[i].th) > 0.6 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], { x: ks[0].cx, z: ks[0].z, a: 0 }, 6.5, 5.8, 6, 0.65); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], { x: s.cx, z: s.z, a: 0 }, 6.5, 3.4, 9, 1.0)); const zz = Math.min(ks[0].z, ks[1].z); O.hPoz.set(0, 8, zz - 9); O.hBak.set(0, -4.5, zz + 11); O.ikiTakip({ x: ks[0].cx, z: ks[0].z }, { x: ks[1].cx, z: ks[1].z }, { y: 5.8, geri: 6.5, ileri: 6, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "ip2" : "ipcambazi", esi: iki ? "ipcambazi" : undefined, ad: iki ? "Cambaz Yarışı" : "İp Cambazı", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyün, kollarınızı sallayın: ne kadar çok uzvunuzu oynatırsanız o kadar hızlı gidersiniz. Rüzgâr sizi yana yatırır; ters tarafa yatarak dengenizi koruyun. Düşerseniz son kontrol noktasından devam edersiniz. Karşıya önce ulaşan kazanır" : "Yerinde yürü, kollarını salla: ne kadar çok uzvunu oynatırsan o kadar hızlı gidersin. Rüzgâr seni yana yatırır; ters tarafa yatarak dengeni koru. Düşersen son kontrol noktasından devam edersin. Karşı kuleye ulaş",
      ogretici: [
        { tr: "Yerinde yürü, kollarını salla: cambaz ipte ilerler", a: PZ.onde, b: PZ.onde, efekt: "🎪🚶", sonuc: "" },
        { tr: "Rüzgâr seni yana yatırır", a: PZ.duz, b: PZ.duz, efekt: "💨↔️", sonuc: "" },
        { tr: "Gövdeni rüzgârın ters tarafına yatır", a: { lu: -1.5, ll: -1.5, ru: 1.5, rl: 1.5 }, b: { lu: -1.2, ll: -1.2, ru: 1.8, rl: 1.8 }, efekt: "🎡⚖️", sonuc: "Dengeni korursun" },
        { tr: "Karşı kuleye ulaş", a: PZ.onde, b: PZ.onde, efekt: "🏁🏆", sonuc: iki ? "Önce ulaşan kazanır" : "Düşersen kontrol noktasından devam edersin" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(ipKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z();
        ks.forEach((s, i) => Object.assign(s, { x: s.cx, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, th: 0.05, om: 0, dus: null, kp: 0, bitirdi: false, kor: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.1, 0, 0.4, PI));
        sure = iki ? 70 : (z.kolay ? 85 : z.zor ? 60 : 72); bitti = false; bitirildi = false; bitisT = 0; sonuc = null; mesaj = ""; mesajT = 0; t0 = 0; O.fov(iki ? 64 : 42); sahne_(0.016); yaz();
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
        sure -= dt; mesajT = Math.max(0, mesajT - dt); t0 += dt; const dtc = Math.min(dt, 0.04), dts = dtc * 0.5;      // dts: düşme salınımı yarı hızda
        ks.forEach((s, i) => {
          surus(s, dt, { vmax: 3.6, don: 0, yurume: true }, iki); const kamD = O.kameraKontrol() && s.kamT > 0; s.dir = kamD ? s.yatH : -s.dir; s.a = 0; s.x = s.cx;      // dört uzuv da hız katar (kollar sallanabilir, denge gövde yatışıyla) • düştüğü yönün tersine yatmak (ya da ters ok tuşu) dengeler
          if (s.dus) { s.dus.t += dt; if (s.dus.t > 1.3) { s.z = s.kp * KP; s.th = 0.05 * (i ? -1 : 1); s.om = 0; s.dus = null; s.v = 0; s.kor = 1.2; } return; }
          if (s.bitirdi) { s.v = 0; return; }
          s.kor = Math.max(0, s.kor - dt); s.z = Math.min(LEN, s.z + Math.max(0, s.v) * dt);
          if (s.v > 0.7) { s.adT = (s.adT || 0) - dt; if (s.adT <= 0) { s.adT = 0.36; O.cal("ipAdim", 0.38, 0.95 + Math.random() * 0.15); } }
          const w = ruzgar(s.z, (t0 + i * 0.0) * 0.5) * (0.6 + Math.max(0, s.v) * 0.12);
          // u > 0 cambazı ekranın soluna, u < 0 sağına iter. Kamera: oyuncu cambazın düştüğü yanın TERSİNE yatar (cambaz sağa düşüyorsa sola yat)
          const u = kamD ? s.dir : -s.dir, duzelt = u * s.th < 0;      // düşüşe karşı mı?
          s.om += (2.6 * s.th + w + 8.5 * u * (duzelt ? 3 : 1) - 2.2 * (duzelt ? 2 : 1) * s.om) * dts; s.th += s.om * dts;      // geç yakalansa da ters yatış hızla toplar s.kp = Math.floor(s.z / KP);
          if (Math.abs(s.th) > 1.0 && s.kor <= 0) { s.dus = { t: 0, yon: Math.sign(s.th), vx: Math.sign(s.th) * -1.5 }; O.cal("asagiDus", 0.6); O.parAt(s.cx, 0.2, s.z, 10, 0xffffff, 4, 0.1); mesaj = (iki ? AD[i] + ": " : "") + T("Düştün!"); mesajT = 1.4; }
          else if (Math.abs(s.th) > 1.0) s.th = Math.sign(s.th) * 1.0;
          if (s.z >= LEN && !s.bitirdi) { s.bitirdi = true; O.cal("kazan", 0.8); O.parAt(s.cx, 1.5, LEN, 20, 0xffd23f, 5, 0.15); if (!bitti) { bitti = true; bitisT = 0; sonuc = i; } }
        });
        if (sure <= 0 && !bitti) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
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
