// Interactive Game — PARK USTASI (1 kişi) ve PARK KAPIŞMASI (2 kişi)
// Yerinde yürü: oyuncak araba gider, durunca yavaşlar. Yumruklarınla direksiyonu çevir. Yeşil park yerine düzgün hizalayıp dur.
// Konilere çarpma! 1 kişi: süre bitmeden olabildiğince çok park et. 2 kişi: aynı park yeri için yarışın, önce park eden puanı alır.
import ortakKur from "./yeniOrtak.js";
export default function parkKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, caliL, lambaL, konL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], SINIR = 15, SW = 1.7, SL = 3.0, KONI = 9;

  function arabaYap(renk) {
    const g = new THREE.Group(), b = [], l = [], camL = [], par = [];
    kutu(b, renk, 0, 0.56, 0, 1.46, 0.54, 2.66); kutu(b, renk, 0, 1.32, -0.1, 1.24, 0.1, 1.38);
    kutu(b, R.beyaz, 0, 0.84, 0.72, 0.24, 0.03, 1.12);
    kutu(camL, 0x8be2ff, 0, 1.04, -0.1, 1.22, 0.44, 1.32);
    kutu(l, 0x9aa3b2, 0, 0.36, 1.36, 1.48, 0.16, 0.14); kutu(l, 0x9aa3b2, 0, 0.36, -1.36, 1.48, 0.16, 0.14);
    for (const sx of [-1, 1]) for (const z of [-0.85, 0.9]) teker(l, sx * 0.74, 0.32, z, 0.32, 0.24);
    kureL(par, 0xfff6c0, -0.44, 0.62, 1.34, 0.15, 0.14, 0.06, 8); kureL(par, 0xfff6c0, 0.44, 0.62, 1.34, 0.15, 0.14, 0.06, 8);
    kureL(par, 0xff3b4d, -0.46, 0.62, -1.34, 0.13, 0.12, 0.06, 8); kureL(par, 0xff3b4d, 0.46, 0.62, -1.34, 0.13, 0.12, 0.06, 8);
    g.add(ag(b, true, O.mBoya), ag(l), ag(camL, false, O.mCam), ag(par, false, O.mParlak)); return g;
  }
  function koniYap() { const l = []; konL(l, 0, 0); return ag(l); }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], konilar = [], yer, sure, bitti, bitisT, bitirildi, mesaj, mesajT, rng, bayrak, parkSay;
    const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    function dunya(g) {
      const doku = O.dokuYap(512, 512, (c, w, h) => { c.fillStyle = "#4b5360"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } c.strokeStyle = "rgba(255,255,255,.35)"; c.setLineDash([22, 18]); c.lineWidth = 4; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); });
      doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(4, 4);
      const asf = new THREE.Mesh(new THREE.PlaneGeometry(SINIR * 2 + 3, SINIR * 2 + 3), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.9 })); asf.rotation.x = -PI / 2; asf.receiveShadow = true; K.cevre.kaplama.uygula(asf.material, "asfalt"); g.add(asf);
      const cim = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), K.cevre.yuzey("cim", 240, 240, 0xb2be9b)); cim.rotation.x = -PI / 2; cim.position.y = -0.03; g.add(cim);
      const o = []; for (let i = 0; i < 26; i++) { const t = i / 26 * 4; const q = t | 0, f = t - q, e = SINIR + 1.2; const pts = [[-e + f * 2 * e, -e], [e, -e + f * 2 * e], [e - f * 2 * e, e], [-e, e - f * 2 * e]][q]; kutu(o, i % 2 ? R.beyaz : R.kirmizi, pts[0], 0.45, pts[1], 1.5, 0.9, 0.5); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; agacL(o, Math.cos(a) * (SINIR + 7), Math.sin(a) * (SINIR + 7), 1.3); if (i % 2 === 0) caliL(o, Math.cos(a + 0.15) * (SINIR + 4.5), Math.sin(a + 0.15) * (SINIR + 4.5), 1.1); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) lambaL(o, sx * (SINIR + 2.2), sz * (SINIR + 2.2), 4.6);
      // Park alanı sınırında kaldırım ve giriş kulübesi.
      for (const yan of [-1, 1]) for (let i = -4; i <= 4; i++) {
        kutu(o, 0xaaa69a, i * 3.55, 0.08, yan * 17.5, 3.52, 0.16, 1.55);
        kutu(o, 0xc3ba9d, yan * 17.5, 0.08, i * 3.55, 1.55, 0.16, 3.52);
      }
      K.cevre.evL(o, 5, -20.8, 4.9, 2.6, 3.3, 0xd6c4a7, 0x7c8071);
      for (const x of [-9, 1, 10]) K.cevre.bankL(o, x, -18.15, 0, 0.88);
      for (let i = 0; i < 16; i++) K.cevre.cayirL(o, (i % 2 ? -1 : 1) * (18.8 + i % 3 * 0.3), -13 + i * 1.8, 0.73);
      g.add(ag(o)); ufukDekor(g, SINIR + 8, "park");
      bayrak = new THREE.Group(); const b = []; kutu(b, R.beyaz, 0, 0.03, 0, SW * 2, 0.04, SL * 2); const bm = ag(b, false, O.mParlak); bayrak.add(bm); const cc = []; kutu(cc, 0xffd23f, 0, 3.0, 0, 0.1, 6, 0.1); kureL(cc, 0x2bdc6a, 0, 6.2, 0, 0.5, 0.5, 0.5, 8); bayrak.add(ag(cc)); bayrak.add(new THREE.Mesh(new THREE.PlaneGeometry(SW * 2, SL * 2), new THREE.MeshBasicMaterial({ color: 0x2bdc6a, transparent: true, opacity: 0.42 }))); bayrak.children[2].rotation.x = -PI / 2; bayrak.children[2].position.y = 0.05; g.add(bayrak);
    }
    function yeniYer(ilk) {
      let tr = 0; do { yer = { x: (rng() - 0.5) * 2 * (SINIR - 5), z: (rng() - 0.5) * 2 * (SINIR - 5), th: Math.floor(rng() * 4) * PI / 2 + (rng() - 0.5) * 0.5 }; tr++; } while (tr < 20 && ks.some(s => Math.hypot(s.x - yer.x, s.z - yer.z) < 7));
      bayrak.position.set(yer.x, 0, yer.z); bayrak.rotation.y = yer.th;
      konilar.forEach((k, i) => {
        let t2 = 0, kx, kz; do { kx = (rng() - 0.5) * 2 * (SINIR - 1.5); kz = (rng() - 0.5) * 2 * (SINIR - 1.5); t2++; } while (t2 < 20 && (Math.hypot(kx - yer.x, kz - yer.z) < 3.6 || ks.some(s => Math.hypot(s.x - kx, s.z - kz) < 3.5)));
        k.x = kx; k.z = kz; k.g.position.set(kx, 0, kz); k.g.rotation.set(0, 0, 0); k.vur = 0;
      });
      // yaklaşma koridoru için park yerinin iki yanına bariyer
      for (let q = 0; q < 2; q++) { const k = konilar[q], sg = q ? 1 : -1, c = Math.cos(yer.th), sn = Math.sin(yer.th); k.x = yer.x + c * (SW + 0.9) * sg; k.z = yer.z - sn * (SW + 0.9) * sg; k.g.position.set(k.x, 0, k.z); }
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🅿 " + ks[0].puan); O.sagYaz(AD[1] + " 🅿 " + ks[1].puan); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); } else hud("⏱ " + sn + "   🅿 " + ks[0].puan + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => { s.g.position.set(s.x, 0, s.z); s.g.rotation.y = s.a; });
      bayrak.children[1].position.y = Math.sin(zm * 3) * 0.2;
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].carp > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], ks[0], 8, 7.5, 6, 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], s, 8, 7.5, 6, 0.6)); O.hPoz.set(0, 32, -20); O.hBak.set(0, 0, 0); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 7.5, geri: 8, ileri: 6, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "park2" : "park", esi: iki ? "park" : undefined, ad: iki ? "Park Kapışması" : "Park Ustası", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyün, yumruklarla dönün. Yeşil park yerine düzgün hizalayıp durun; ilk park eden 10 puan alır. Konilere çarpmayın" : "Yerinde yürü: araba gider, durunca yavaşlar. Yumruklarınla direksiyonu çevir. Yeşil park yerine düzgün hizalayıp dur. Konilere çarpma",
      ogretici: [
        { tr: "Dik dur: araç gider", a: PZ.onde, b: PZ.onde, efekt: "🚗💨", sonuc: "Öne eğil: yavaşlar, çok eğil: geri gider" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡↪️", sonuc: "Yeşil alana yönel" },
        { tr: "Park yerine düz hizala ve dur", a: PZ.duz, b: PZ.duz, efekt: "🅿️✅", sonuc: "Yürümeyi bırakınca yavaşlar" },
        { tr: "Konilere çarpma", a: PZ.onde, b: PZ.onde, efekt: "🔶💥", sonuc: iki ? "İlk park eden puanı alır" : "Süre bitmeden çok park et" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = arabaYap(i ? R.mavi : R.kirmizi); grup.add(s.g); ks.push(s); }
        konilar = []; for (let k = 0; k < KONI; k++) { const g = koniYap(); grup.add(g); konilar.push({ g, x: 0, z: 0, vur: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z(); rng = tohum(1357);
        ks.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 4 : -4) : 0, z: -SINIR + 4, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, puan: 0, dur: 0, carp: 0, carpSoguk: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 1.15, -0.1, 0.36, PI));
        yeniYer(true); sure = iki ? 70 : (z.kolay ? 75 : z.zor ? 50 : 60); bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; parkSay = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); if (iki) { const a = ks[0].puan, b = ks[1].puan, k = a === b ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🅿 " + a + "  •  🅿 " + b }); } else O.bitir(ks[0].puan, { baslik: T("Süre doldu!"), satir: "🅿 " + ks[0].puan }); }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        ks.forEach((s, i) => {
          s.carp = Math.max(0, s.carp - dt); s.carpSoguk -= dt; surus(s, dt, { vmax: 5.6, don: 2.1 }, iki);
          s.x = sinirla(s.x, -SINIR, SINIR); s.z = sinirla(s.z, -SINIR, SINIR);
          konilar.forEach(k => {
            const dx = s.x - k.x, dz = s.z - k.z, d = Math.hypot(dx, dz);
            if (d < 1.25) { const it = (1.25 - d) / (d || 1); s.x += dx * it; s.z += dz * it; s.v *= 0.5; if (s.carpSoguk <= 0) { s.carpSoguk = 0.6; s.carp = 0.4; s.puan = Math.max(0, s.puan - 1); O.cal("duvarCarp", 0.4, 1.2); O.parAt(k.x, 0.6, k.z, 5, 0xff7a1a, 3, 0.1); mesaj = "🔶 -1"; mesajT = 0.7; } }
          });
          const dx = s.x - yer.x, dz = s.z - yer.z, c = Math.cos(yer.th), sn = Math.sin(yer.th), yx = dx * c - dz * sn, yz = dx * sn + dz * c;
          let d = ((s.a - yer.th) % PI + PI * 1.5) % PI - PI / 2; const hiza = Math.abs(d) < 0.38, ic = Math.abs(yx) < SW * 0.55 && Math.abs(yz) < SL * 0.5;
          if (ic && hiza && Math.abs(s.v) < 1.0) s.dur += dt; else s.dur = 0;
          if (s.dur > 0.55) {
            s.puan += 10; s.dur = 0; parkSay++; O.cal("kazan", 0.7); O.parAt(yer.x, 1, yer.z, 22, 0x2bdc6a, 5, 0.15); mesaj = (iki ? AD[i] + ": " : "") + "🅿 +10"; mesajT = 1.4; ks.forEach(q => { q.dur = 0; }); yeniYer(false);
          }
        });
        if (iki) { const a = ks[0], b = ks[1], dx = b.x - a.x, dz = b.z - a.z, dd = Math.hypot(dx, dz) || 1; if (dd < 2.2) { const it = (2.2 - dd) / 2; a.x -= dx / dd * it; a.z -= dz / dd * it; b.x += dx / dd * it; b.z += dz / dd * it; } }
        O.sesDongu("arabaMotor", 0.12, 0.45 + Math.abs(ks[0].v) * 0.08);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("geriSayim", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks[0].x = yer.x - Math.sin(yer.th) * 6; ks[0].z = yer.z - Math.cos(yer.th) * 6; ks[0].a = yer.th; if (iki) { ks[1].x = ks[0].x + 4; ks[1].z = ks[0].z - 2; ks[1].a = yer.th - 0.4; } sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
