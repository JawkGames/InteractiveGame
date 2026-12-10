// Interactive Game — KIRMIZI IŞIK YEŞİL IŞIK (1 kişi) ve IŞIK YARIŞI (2 kişi)
// Yerinde yürü: oyuncak koşucun ilerler. Oyuncak bebek arkasını dönünce yeşil: koş. Bebek dönüp bakınca kırmızı: DON, kıpırdama!
// Kırmızıda kıpırdarsan başa dönersin. Önce bitiş çizgisine ulaşan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function isikKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, agacL, caliL, ufukDekor, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], FIN = 55, YARI = 3.2;

  function tabanYap(renk) { const l = []; silL(l, renk, 0, 0.1, 0, 0.58, 0.2, 0, 0, 16); silL(l, R.beyaz, 0, 0.22, 0, 0.46, 0.05, 0, 0, 16); silL(l, 0xffd23f, 0, 0.04, 0, 0.62, 0.05, 0, 0, 16); return ag(l, true, O.mBoya); }
  function bebekYap() {
    const g = new THREE.Group(), l = [], baş = new THREE.Group(), hl = [];
    kutu(l, 0x7c8794, 0, 0.3, 0, 3.4, 0.6, 3.4); kutu(l, 0xb8c2cc, 0, 0.64, 0, 3.0, 0.12, 3.0);
    koniL(l, 0xff7b29, 0, 2.6, 0, 1.55, 4.4, 16); silL(l, 0xffd23f, 0, 0.9, 0, 1.6, 0.32, 0, 0, 16); silL(l, R.beyaz, 0, 4.15, 0, 0.72, 0.24, 0, 0, 14);
    silL(l, 0xff9a4a, -1.15, 3.6, 0, 0.3, 1.5, 0, 0, 10); silL(l, 0xff9a4a, 1.15, 3.6, 0, 0.3, 1.5, 0, 0, 10);
    kureL(l, 0xf6d3b0, -1.15, 2.8, 0, 0.26, 0.26, 0.26, 8); kureL(l, 0xf6d3b0, 1.15, 2.8, 0, 0.26, 0.26, 0.26, 8);
    kureL(hl, 0xf6d3b0, 0, 0, 0, 1.0, 1.0, 1.0, 16); kureL(hl, 0x3a2418, 0, 0.18, -0.32, 1.08, 1.02, 0.84, 14);
    kureL(hl, R.beyaz, -0.35, 0.1, 0.86, 0.17, 0.17, 0.08, 8); kureL(hl, R.beyaz, 0.35, 0.1, 0.86, 0.17, 0.17, 0.08, 8);
    kureL(hl, R.siyah, -0.35, 0.1, 0.92, 0.1, 0.1, 0.05, 8); kureL(hl, R.siyah, 0.35, 0.1, 0.92, 0.1, 0.1, 0.05, 8);
    kureL(hl, 0xff8a9a, -0.58, -0.14, 0.78, 0.14, 0.09, 0.06, 6); kureL(hl, 0xff8a9a, 0.58, -0.14, 0.78, 0.14, 0.09, 0.06, 6);
    kureL(hl, R.kirmizi, 0, -0.3, 0.92, 0.2, 0.08, 0.06, 8);
    kureL(hl, 0x3a2418, -0.96, -0.2, -0.18, 0.34, 0.76, 0.34, 10); kureL(hl, 0x3a2418, 0.96, -0.2, -0.18, 0.34, 0.76, 0.34, 10);
    kureL(hl, R.kirmizi, -0.96, 0.22, -0.18, 0.18, 0.14, 0.18, 8); kureL(hl, R.kirmizi, 0.96, 0.22, -0.18, 0.18, 0.14, 0.18, 8);
    silL(l, 0x333a44, 0, 6.75, 0, 0.22, 0.45, 0, 0, 10);
    g.add(ag(l, true, O.mBoya)); baş.add(ag(hl, true, O.mBoya)); baş.position.y = 5.6; g.add(baş);
    const lamba = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshBasicMaterial({ color: 0x33dd55 })); lamba.position.y = 7.25; g.add(lamba);
    g.userData.bas = baş; g.userData.lamba = lamba; return g;
  }
  function bitisYap(w) {
    const doku = O.dokuYap(256, 64, (c, ww, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#fff" : "#222"; c.fillRect(i * 16, j * 16, 16, 16); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.6), new THREE.MeshBasicMaterial({ map: doku })); m.rotation.x = -PI / 2; m.position.y = 0.03; return m;
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], bebek, sure, bitti, bitisT, bitirildi, sonuc;
    let faz, fazT, basHedef, mesaj, mesajT, ilk;
    function fazAyar(yeni) {
      const z = O.Z(); faz = yeni;
      if (yeni === "yesil") { fazT = z.kolay ? 3 + Math.random() * 2 : z.zor ? 1.5 + Math.random() * 1.7 : 2 + Math.random() * 2; basHedef = 0; bebek.userData.lamba.material.color.setHex(0x33dd55); }
      else if (yeni === "uyari") { fazT = 0.7; bebek.userData.lamba.material.color.setHex(0xffd23f); O.cal("tikla", 0.4, 1.3); }
      else { fazT = z.kolay ? 1.2 + Math.random() * 0.8 : z.zor ? 1.8 + Math.random() * 1.3 : 1.5 + Math.random() * 1.0; basHedef = PI; bebek.userData.lamba.material.color.setHex(0xff2d2d); O.cal("geriSayim", 0.35, 0.9); }
      if (yeni === "uyari") basHedef = PI;
    }
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x7fcf6a, roughness: 1 })); yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
      const pist = new THREE.Mesh(new THREE.PlaneGeometry(iki ? 13 : 8, FIN + 40), new THREE.MeshStandardMaterial({ color: 0xd7a56c, roughness: 0.95 })); pist.rotation.x = -PI / 2; pist.position.set(0, 0.02, (FIN + 40) / 2 - 20); g.add(pist);
      const o = [];
      for (let i = 0; i < 12; i++) { kutu(o, i % 2 ? R.beyaz : R.kirmizi, (iki ? -6.8 : -4.4), 0.4, i * 6 - 6, 0.22, 0.85, 0.22); kutu(o, i % 2 ? R.beyaz : R.kirmizi, (iki ? 6.8 : 4.4), 0.4, i * 6 - 6, 0.22, 0.85, 0.22); }
      for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1; agacL(o, side * (10 + (i % 4) * 3), 4 + i * 4.2, 1.1 + (i % 3) * 0.2); if (i % 2 === 0) caliL(o, side * (8.4 + (i % 3) * 1.4), 2 + i * 4.2, 0.9); }
      for (let i = 0; i < (iki ? 2 : 1); i++) { const x = iki ? (i ? 3.2 : -3.2) : 0; kutu(o, R.beyaz, x, 0.05, 0.4, iki ? 6 : 8, 0.02, 0.35); }
      g.add(ag(o));
      ufukDekor(g, FIN + 10, "park");
      const bt = bitisYap(iki ? 12 : 8); bt.position.z = FIN; g.add(bt);
      const dir = []; kutu(dir, R.kirmizi, iki ? -6.5 : -4.2, 2.2, FIN, 0.44, 4.4, 0.44); kutu(dir, R.kirmizi, iki ? 6.5 : 4.2, 2.2, FIN, 0.44, 4.4, 0.44); kutu(dir, R.sari, 0, 4.5, FIN, iki ? 13.4 : 8.8, 0.72, 0.52); g.add(ag(dir, true, O.mBoya));
    }
    function oyuncuKur(i) { const s = oyuncuYeni(i); s.cx = iki ? (i ? 3.2 : -3.2) : 0; s.g = tabanYap(i ? R.mavi : R.kirmizi); grup.add(s.g); return s; }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure)), ic = faz === "yesil" ? "🟢" : faz === "uyari" ? "🟡" : "🔴";
      if (iki) { O.solYaz(AD[0] + " 🏃 " + Math.round(ks[0].mesafe) + " m"); O.sagYaz(AD[1] + " 🏃 " + Math.round(ks[1].mesafe) + " m"); hud(ic + " ⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(ic + " ⏱ " + sn + "   🏃 " + Math.round(ks[0].mesafe) + " m" + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman(), b = bebek.userData.bas; b.rotation.y += (basHedef - b.rotation.y) * Math.min(1, dt * 8);
      bebek.userData.lamba.scale.setScalar(1 + (faz === "kirmizi" ? Math.abs(Math.sin(zm * 8)) * 0.25 : 0));
      ks.forEach((s, i) => {
        s.g.position.set(s.x, s.sersem > 0 ? Math.abs(Math.sin(zm * 25)) * 0.12 : Math.abs(s.v) > 0.8 ? Math.abs(Math.sin(zm * 12 + i)) * 0.05 : 0, s.z); s.g.rotation.set(0, s.dir * -0.25, s.dir * 0.06);
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], ks[0], 6.5, 3.6, 10, 1.2); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], s, 6.5, 3.6, 10, 1.2)); const zz = Math.min(ks[0].z, ks[1].z); O.hPoz.set(0, 9, zz - 10); O.hBak.set(0, 1, zz + 14); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 4, geri: 6.5, ileri: 10, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "isik2" : "isik", esi: iki ? "isik" : undefined, ad: iki ? "Işık Yarışı" : "Kırmızı Işık Yeşil Işık", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyerek koşun, yumruklarla şerit içinde yön verin. Işık yeşilken koşun, kırmızıda DONUN: kıpırdayan başa döner. Bitişe ilk varan kazanır" : "Yerinde yürü: koşucun ilerler. Bebek arkasını dönünce yeşil: koş. Bebek bakınca kırmızı: dur, kıpırdama! Kıpırdarsan başa dönersin",
      ogretici: [
        { tr: "Yerinde yürü: koşucun ilerler", a: PZ.onde, b: PZ.onde, efekt: "🏃💨", sonuc: "" },
        { tr: "Işık kırmızı olunca DON!", a: PZ.duz, b: PZ.duz, efekt: "🔴🛑", sonuc: "Hiç kıpırdama" },
        { tr: "Kırmızıda kıpırdarsan başa dönersin", a: PZ.onde, b: PZ.onde, efekt: "🔴➡️⏮️", sonuc: "" },
        { tr: "Önce bitiş çizgisine ulaş", a: PZ.onde, b: PZ.onde, efekt: "🏁🏆", sonuc: "Yeşilde koş, kırmızıda don" }
      ],
      kur() { grup = grupYap(); dunya(grup); bebek = bebekYap(); bebek.position.set(0, 0, FIN + 5); bebek.rotation.y = PI; grup.add(bebek); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(oyuncuKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: s.cx, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sersem: 0, mesafe: 0, kirmiziT: 0, bitirdi: false, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.24, 0, 0.4, PI));
        const z = O.Z(); sure = iki ? 60 : (z.kolay ? 75 : z.zor ? 50 : 60); bitti = false; bitirildi = false; bitisT = 0; sonuc = null; mesaj = ""; mesajT = 0; ilk = 2.5;
        bebek.userData.bas.rotation.y = 0; fazAyar("yesil"); fazT = 3; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const pu = k => Math.round(k.mesafe) + (k.bitirdi ? 100 : 0);
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true;
            if (iki) { const a = ks[0], b = ks[1], k = a.bitirdi !== b.bitirdi ? (a.bitirdi ? 0 : 1) : a.bitirdi && b.bitirdi ? (sonuc !== null ? sonuc : -1) : Math.abs(a.mesafe - b.mesafe) < 0.5 ? -1 : a.mesafe > b.mesafe ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏃 " + Math.round(a.mesafe) + " m  •  🏃 " + Math.round(b.mesafe) + " m" }); }
            else { const k = ks[0], pt = pu(k) + (k.bitirdi ? Math.round(sure * 3) : 0); O.bitir(pt, { baslik: k.bitirdi ? T("Bitirdin!") : T("Süre doldu!"), satir: "🏃 " + Math.round(k.mesafe) + " m" }); }
          }
          return 0;
        }
        sure -= dt; ilk = Math.max(0, ilk - dt); mesajT = Math.max(0, mesajT - dt); fazT -= dt;
        if (fazT <= 0) fazAyar(faz === "yesil" ? "uyari" : faz === "uyari" ? "kirmizi" : "yesil");
        ks.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          const ox = s.x, oz = s.z; surus(s, dt, { vmax: 6.6, don: 0, yurume: true }, iki); if (!O.kameraKontrol() && s.elH > 0.5) s.v = 0;
          s.a = 0; s.x = sinirla(ox - s.dir * 4 * dt * (s.sersem > 0 ? 0 : 1), s.cx - YARI + 0.8, s.cx + YARI - 0.8); s.z = oz + (s.sersem > 0 || s.bitirdi ? 0 : Math.max(0, s.v)) * dt; s.mesafe = Math.max(0, s.z);
          if (faz === "kirmizi") s.kirmiziT += dt; else s.kirmiziT = 0;
          if (faz === "kirmizi" && s.kirmiziT > 0.5 && s.sersem <= 0 && !s.bitirdi && s.v > 1.1) {
            s.sersem = 1.3; s.z = 0; s.v = 0; s.mesafe = 0; O.cal("yanlis", 0.6); O.parAt(s.x, 0.6, 0, 12, 0xff4040, 4, 0.14); mesaj = (iki ? AD[i] + ": " : "") + T("Yakalandın!"); mesajT = 1.4;
          }
          if (s.z >= FIN && !s.bitirdi) { s.bitirdi = true; s.z = FIN; O.cal("kazan", 0.8); O.parAt(s.x, 1, FIN, 16, 0xffd23f, 5, 0.12); if (!bitti) { bitti = true; bitisT = 0; sonuc = i; mesaj = "🏁"; mesajT = 2; } }
        });
        sahne_(dt); if (!bitti) { if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("geriSayim", 0.8); mesaj = "⏰"; mesajT = 2; } yaz(); } else yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); const a = ks[0]; a.z = 18; a.x = 0.6; a.dir = 0.3; if (iki) { ks[1].z = 24; ks[1].x = ks[1].cx - 0.5; } fazAyar("kirmizi"); bebek.userData.bas.rotation.y = PI; sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
