// Interactive Game — BOWLING (1 kişi) ve BOWLING DÜELLOSU (2 kişi)
// Yumruklarını sağa sola çevirerek nişan al. Güç çubuğu gidip gelir: ellerini kaldırınca topu fırlatırsın. Ortada bırakmak en iyisi.
// 5 tur, her turda 2 atış. Strike ve spare bonus verir. 2 kişi: sırayla oynanır, toplamı yüksek olan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function bowlingKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], KARE = 5, Z0 = -4.2, ZP = 18, GENIS = 2.1, TR = 0.45;

  function pinYap() {
    const l = [];
    silL(l, R.beyaz, 0, 0.24, 0, 0.19, 0.48, 0, 0, 12); kureL(l, R.beyaz, 0, 0.48, 0, 0.27, 0.34, 0.27, 12);
    silL(l, R.beyaz, 0, 0.76, 0, 0.12, 0.28, 0, 0, 10); kureL(l, R.kirmizi, 0, 0.67, 0, 0.155, 0.04, 0.155, 12); kureL(l, R.kirmizi, 0, 0.76, 0, 0.135, 0.035, 0.135, 12);
    kureL(l, R.beyaz, 0, 0.98, 0, 0.17, 0.21, 0.17, 12);
    return ag(l, true, O.mBoya);
  }
  function topYap(renk) {
    const l = [];
    kureL(l, renk, 0, TR, 0, TR, TR, TR, 18);
    kureL(l, R.beyaz, 0, TR, 0, TR * 1.005, 0.04, TR * 1.005, 16);
    kureL(l, R.siyah, 0.12, TR + 0.35, 0.14, 0.075, 0.075, 0.075, 6); kureL(l, R.siyah, -0.1, TR + 0.35, 0.17, 0.075, 0.075, 0.075, 6); kureL(l, R.siyah, 0.0, TR + 0.4, 0.04, 0.075, 0.075, 0.075, 6);
    return ag(l, true, O.mBoya);
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], pinler = [], top, ok, faz, fazT, aktif, kare, atis, puan, mesaj, mesajT, bitti, bitisT, bitirildi, topS, yer, kalanOnce;
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), K.cevre.yuzey("salon", 200, 200, 0x7b838e)); zem.rotation.x = -PI / 2; zem.position.y = -0.05; g.add(zem);
      const doku = O.dokuYap(256, 1024, (c, w, h) => { c.fillStyle = "#e0b277"; c.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? "rgba(150,100,50,.18)" : "rgba(255,230,180,.18)"; c.fillRect(i * w / 18, 0, w / 18, h); } c.fillStyle = "#7a4b20"; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(w / 2 + (i - 3) * 22, h * 0.62); c.lineTo(w / 2 + (i - 3) * 22 - 5, h * 0.62 + 24); c.lineTo(w / 2 + (i - 3) * 22 + 5, h * 0.62 + 24); c.fill(); } c.fillRect(0, h * 0.8, w, 5); });
      const pist = new THREE.Mesh(new THREE.PlaneGeometry(GENIS * 2, 30), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.22, metalness: 0.12 })); pist.rotation.x = -PI / 2; pist.position.set(0, 0.01, 10); K.cevre.kaplama.uygula(pist.material, "tahta"); g.add(pist);
      const o = [], par = [];
      kutu(o, 0x1e1928, -GENIS - 0.5, 0.0, 10, 0.9, 0.2, 30); kutu(o, 0x1e1928, GENIS + 0.5, 0.0, 10, 0.9, 0.2, 30);
      kutu(o, 0x3b2d52, -GENIS - 1.15, 0.35, 10, 0.45, 0.7, 30); kutu(o, 0x3b2d52, GENIS + 1.15, 0.35, 10, 0.45, 0.7, 30);
      kutu(par, 0x57b7ff, -GENIS - 1.15, 0.74, 10, 0.14, 0.08, 30); kutu(par, 0xff6fa5, GENIS + 1.15, 0.74, 10, 0.14, 0.08, 30);
      kutu(o, 0x261d36, 0, 1.8, 26, 10.5, 3.6, 0.8); kutu(o, 0x3c2e54, 0, 3.85, 25.5, 9.6, 0.9, 0.5);
      kutu(par, 0xffd23f, 0, 3.85, 25.2, 8.6, 0.32, 0.12);
      kutu(o, R.kirmizi, -3.6, 0.45, ZP + 1.5, 0.35, 0.9, 5.4); kutu(o, R.kirmizi, 3.6, 0.45, ZP + 1.5, 0.35, 0.9, 5.4);
      for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; kureL(par, i % 2 ? 0xffd23f : 0x57b7ff, x, 5.5, 18, 0.5, 0.5, 0.5, 10); kutu(o, R.gri, x, 6.6, 18, 0.07, 2, 0.07); }
      // Parke yanındaki top rafları ve pin makinesinin havalandırma panelleri.
      for (const yan of [-1, 1]) {
        const x = yan * (GENIS + 4.3);
        for (const y of [0.33, 0.83]) {
          kutu(o, 0x586076, x, y, 6.6, 1.18, 0.12, 3.7);
          for (let i = 0; i < 5; i++) kureL(o, [0x556f91, 0xad665d, 0x9d8151, 0x647b71, 0x887395][i],
            x, y + 0.33, 5.15 + i * 0.69, 0.28, 0.28, 0.28, 12);
        }
        for (const z of [4.77, 8.42]) kutu(o, 0x3c4254, x, 0.64, z, 1.2, 1.28, 0.11);
        for (let j = 0; j < 7; j++) kutu(o, 0x586279, yan * 3.36, 1.36 + j * 0.23, 25.54, 2.06, 0.07, 0.09);
      }
      g.add(ag(o, true, O.mBoya)); g.add(ag(par, false, O.mParlak));
      ok = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 22), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.55 })); ok.rotation.x = -PI / 2; ok.position.set(0, 0.04, 6.8); g.add(ok);
    }
    function pinDiz() { const k = []; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) k.push([(c - r / 2) * 0.78, ZP + r * 0.9]); return k; }
    function pinSifirla(hepsi) {
      pinDiz().forEach((q, i) => { const pn = pinler[i]; if (hepsi || pn.ayakta) { pn.ayakta = true; pn.g.visible = true; pn.g.position.set(q[0], 0, q[1]); pn.g.rotation.set(0, 0, 0); pn.x = q[0]; pn.z = q[1]; pn.dusT = 0; } else pn.g.visible = false; });
    }
    function yaz() {
      const pc = (iki ? ks.map((_, i) => puan[i]) : [puan[0]]), pm = Math.round(Math.abs(Math.sin(topS)) * 10);
      const cubuk = "▓".repeat(pm) + "░".repeat(10 - pm), ikon = faz === "hazir" ? "  🎳 " + cubuk : "";
      if (iki) { O.solYaz(AD[0] + " 🎳 " + pc[0] + (aktif === 0 ? " ◀" : "")); O.sagYaz(AD[1] + " 🎳 " + pc[1] + (aktif === 1 ? " ◀" : "")); hud(T("Tur") + " " + (kare + 1) + "/" + KARE + ikon + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Tur") + " " + (kare + 1) + "/" + KARE + "   🎳 " + pc[0] + ikon + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => { const on = i === aktif && !bitti; s.g.position.set(on ? s.aim : (i ? 4.6 : -4.6), 0, on ? Z0 - 1.3 : Z0 - 1.5); s.g.rotation.y = 0; });
      top.visible = true; if (faz === "hazir") top.position.set(ks[aktif].aim, 0, Z0); ok.visible = faz === "hazir"; ok.position.x = ks[aktif].aim;
      pinler.forEach(pn => { if (pn.dusT > 0) { pn.dusT -= dt; const t = 1 - Math.max(0, pn.dusT) / 0.6; pn.g.rotation.set(pn.dz * PI / 2 * t, 0, -pn.dx * PI / 2 * t); pn.g.position.x += pn.dx * dt * 1.4; pn.g.position.z += pn.dz * dt * 1.4; pn.g.position.y = Math.sin(t * PI) * 0.35; } });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, i === aktif && faz === "hazir" ? 0 : 1));
      const a = ks[aktif].aim * 0.6; kamB[0].poz.set(a, 3.2, Z0 - 8); kamB[0].bak.set(0, 0.6, 12); kamB[1].poz.copy(kamB[0].poz); kamB[1].bak.copy(kamB[0].bak);
      if (!iki) { O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); } else { O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); O.ikiTakip({ x: ks[0].aim, z: Z0 }, { x: ks[1].aim, z: Z0 }, { y: 3.2, geri: 8, ileri: 16, hep: true, kameralar: kamB }); }
    }
    function at() {
      const s = ks[aktif]; if (faz !== "hazir" || fazT > 0 || bitti) return;
      const pm = Math.abs(Math.sin(topS)); yer = { x: s.aim, z: Z0, hook: (pm - 0.7) * 2.2, v: 13 + pm * 6, ilk: s.aim, t: 0 }; faz = "yuru"; fazT = 0; O.cal("bowlingAt", 0.65, 0.9 + pm * 0.2);
    }
    function dusur(pn, dx, dz) { if (!pn.ayakta) return; pn.ayakta = false; const l = Math.hypot(dx, dz) || 1; pn.dx = dx / l; pn.dz = dz / l; pn.dusT = 0.6; }
    function topAdim(dt) {
      yer.t += dt; yer.z += yer.v * dt; const u = Math.max(0, (yer.z - Z0) / (ZP - Z0)); yer.x = yer.ilk + yer.hook * u * u; top.position.set(yer.x, 0, yer.z); top.children.forEach(c => { c.rotation.x += dt * 8; });
      if (Math.abs(yer.x) > GENIS - 0.1 && yer.z < ZP - 1) { yer.x = Math.sign(yer.x) * (GENIS + 0.3); top.position.x = yer.x; yer.hook = 0; yer.ilk = yer.x; if (!yer.oluk) { yer.oluk = true; O.cal("duvarCarp", 0.4, 0.7); } }
      if (!yer.oluk) pinler.forEach(pn => {
        if (!pn.ayakta) return; const dx = pn.x - yer.x, dz = pn.z - yer.z;
        if (dx * dx + dz * dz < (TR + 0.26) ** 2) { dusur(pn, dx || 0.1, 0.5 + Math.abs(dz)); O.cal("lobutDevril", 0.75, 0.92 + Math.random() * 0.18); pinler.forEach(q => { if (q.ayakta && Math.hypot(q.x - pn.x, q.z - pn.z) < 1.0 && Math.random() < 0.72) dusur(q, q.x - pn.x + (Math.random() - 0.5) * 0.4, q.z - pn.z + 0.3); }); }
      });
      if (yer.z > ZP + 4) { faz = "bekle"; fazT = 1.3; top.visible = false; if (!yer.oluk) pinler.forEach(pn => { if (pn.ayakta) pn.g.visible = true; }); }
    }
    return {
      id: iki ? "bowling2" : "bowling", esi: iki ? "bowling" : undefined, ad: iki ? "Bowling Düellosu" : "Bowling", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Sağa sola adım atıp nişan alın; güç çubuğu ortadayken kolunuzu aşağıdan öne savurup topu fırlatın. Sırayla oynanır, 5 turun toplamı yüksek olan kazanır" : "Sağa sola adım atıp nişan al; güç çubuğu ortadayken kolunu aşağıdan öne savurup topu fırlat. 5 turda mümkün olduğunca çok lobut devir; strike ve spare bonus verir",
      ogretici: [
        { tr: "Sağa sola adım at: nişan al", a: PZ.duz, b: PZ.duz, efekt: "🎯↔️", sonuc: "" },
        { tr: "Güç çubuğu ortadayken kolunu aşağıdan öne savur", a: PZ.duz, b: { lu: -0.15, ll: -0.1, ru: 1.7, rl: 1.6 }, efekt: "⬆️🎳", sonuc: "Top fırlar" },
        { tr: "Lobutları devir", a: PZ.duz, b: PZ.duz, efekt: "🎳💥", sonuc: "Hepsini devirirsen strike" },
        { tr: "5 turun toplamı kazanır", a: PZ.duz, b: PZ.duz, efekt: "🏆🎳", sonuc: iki ? "Sırayla oynanır" : "Strike ve spare bonus verir" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); pinler = []; pinDiz().forEach(q => { const g = pinYap(); grup.add(g); pinler.push({ g, x: q[0], z: q[1], ayakta: true, dusT: 0, dx: 0, dz: 0 }); });
        top = topYap(R.mavi); grup.add(top); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = new THREE.Group(); grup.add(s.g); ks.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, aim: 0, arm: true, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0, 0, 0.5, 0));
        aktif = 0; kare = 0; atis = 0; puan = [0, 0]; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; faz = "hazir"; fazT = 1.0; topS = 0; yer = { x: 0, z: Z0, hook: 0, v: 0, ilk: 0, t: 0 }; kalanOnce = 10;
        pinSifirla(true); top.visible = true; O.fov(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🎳 " + puan[0] + "  •  🎳 " + puan[1] }); } else O.bitir(puan[0], { baslik: T("Oyun bitti!"), satir: "🎳 " + puan[0] }); }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); fazT = Math.max(0, fazT - dt); topS += dt * 2.4;
        const s = ks[aktif], sal = s.salla || 0; ks.forEach(q => surus(q, dt, { vmax: 0, don: 0 }, iki)); ks.forEach(q => { q.x = 0; q.z = 0; q.salla = 0; });
        if (faz === "hazir") {
          if (O.kameraKontrol()) { if (s.kamT > 0) s.aim += (sinirla(-s.kayH, -1, 1) * (GENIS - 0.6) - s.aim) * us(dt, 5); if (sal > 0) at(); }      // yana adım: nişan • kolu aşağıdan savur: atış
          else { s.aim = sinirla(s.aim - s.dir * 2.4 * dt, -GENIS + 0.6, GENIS - 0.6); if (s.elH < 0.5) s.arm = true; if (s.arm && s.elH > 0.78 && s.el > 0.55) { s.arm = false; at(); } }
        } else if (faz === "yuru") topAdim(dt);
        else if (faz === "bekle" && fazT <= 0) {
          const ayakta = pinler.filter(pn => pn.ayakta).length, dusen = kalanOnce - ayakta; kalanOnce = ayakta;
          let pt = dusen; if (atis === 0 && ayakta === 0) { pt += 5; mesaj = "💥 " + T("Strike!"); mesajT = 1.8; O.cal("kazan", 0.8); } else if (atis === 1 && ayakta === 0) { pt += 3; mesaj = "✨ " + T("Spare!"); mesajT = 1.8; O.cal("kazan", 0.6); } else if (dusen === 0) { mesaj = T("Oluk!"); mesajT = 1.4; O.cal("yanlis", 0.4); } else { mesaj = "🎳 +" + dusen; mesajT = 1.2; }
          puan[aktif] += pt; pinler.forEach(pn => { if (!pn.ayakta) pn.g.visible = false; });
          if (atis === 0 && ayakta > 0) { atis = 1; faz = "hazir"; fazT = 0.7; top.visible = true; }
          else {
            atis = 0; kalanOnce = 10; pinSifirla(true); const son = !iki || aktif === 1;
            if (iki) { aktif = 1 - aktif; if (aktif === 0) kare++; } else kare++;
            if (kare >= KARE) { bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); } else { faz = "hazir"; fazT = 0.7; top.visible = true; }
          }
        }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) { const t = String(k); const ok1 = iki ? (aktif === 0 ? (t === "w" || t === " ") : (t === "ArrowUp" || t === "Enter")) : (t === " " || t === "ArrowUp" || t === "w" || t === "Enter"); if (ok1) at(); },
      dokun() { if (!iki) at(); },
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks[0].aim = 0.5; pinler.forEach((pn, i) => { if (i === 0 || i === 2 || i === 5) dusur(pn, i % 2 ? 1 : -1, 1); }); faz = "hazir"; sahne_(0.3); pinler.forEach(pn => { pn.dusT = 0.2; }); sahne_(0.1); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
