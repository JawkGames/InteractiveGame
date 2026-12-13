// Interactive Game — PENÇE MAKİNESİ (1 kişi) ve PENÇE DÜELLOSU (2 kişi)
// Pençe makinesinin üstünde oyuncağın oturuyor. Yumruklarını çevirerek pençeyi sağa sola götür (ileri geri kendiliğinden gider).
// Tam oyuncağın üstündeyken ellerini kaldır: pençe iner, tutar, kovaya bırakır. Ayı 3, ördek 2, top 1 puan. 2 kişi: iki makine, aynı oyuncaklar.
import ortakKur from "./yeniOrtak.js";
export default function penceKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], BX = 4.0, BZ = 3.0, YUK = 5.2, YDIP = 1.0, CX = 3.3, CZ = 1.9, ADET = 13;
  const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function oyuncakGeo(tip) {
    const l = [];
    if (tip === 0) {
      kureL(l, 0xb87b4a, 0, 0.36, 0, 0.34, 0.37, 0.31, 12); kureL(l, 0xe9c9a0, 0, 0.34, 0.24, 0.18, 0.22, 0.12, 8);
      kureL(l, 0xb87b4a, 0, 0.82, 0, 0.27, 0.27, 0.26, 12); kureL(l, 0xb87b4a, -0.21, 1.03, 0, 0.1, 0.1, 0.08, 8); kureL(l, 0xb87b4a, 0.21, 1.03, 0, 0.1, 0.1, 0.08, 8);
      kureL(l, 0xe9c9a0, 0, 0.78, 0.21, 0.12, 0.09, 0.07, 8); kureL(l, R.siyah, 0, 0.81, 0.27, 0.04, 0.03, 0.03, 6);
      kureL(l, R.siyah, -0.09, 0.9, 0.22, 0.04, 0.04, 0.03, 6); kureL(l, R.siyah, 0.09, 0.9, 0.22, 0.04, 0.04, 0.03, 6);
      kutu(l, R.kirmizi, 0, 0.6, 0.25, 0.22, 0.08, 0.06);
    } else if (tip === 1) {
      kureL(l, R.sari, 0, 0.3, 0, 0.33, 0.27, 0.39, 12); kureL(l, 0xf2c12e, -0.28, 0.34, 0, 0.09, 0.16, 0.22, 8); kureL(l, 0xf2c12e, 0.28, 0.34, 0, 0.09, 0.16, 0.22, 8);
      kureL(l, R.sari, 0, 0.72, 0.15, 0.21, 0.21, 0.2, 12); koniL(l, 0xff7b29, 0, 0.7, 0.4, 0.09, 0.22, 6);
      kureL(l, R.siyah, -0.07, 0.78, 0.32, 0.035, 0.035, 0.03, 6); kureL(l, R.siyah, 0.07, 0.78, 0.32, 0.035, 0.035, 0.03, 6);
    } else {
      kureL(l, 0x57b7ff, 0, 0.31, 0, 0.31, 0.31, 0.31, 14); kureL(l, R.beyaz, 0, 0.31, 0, 0.32, 0.07, 0.32, 14); kureL(l, R.sari, 0, 0.31, 0, 0.07, 0.32, 0.32, 12);
    }
    return O.birlestir(l);
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], sure, tur = 1, hedef = 3, turArasi = 0, bitti, bitisT, bitirildi, mesaj, mesajT;
    const oyuncaklar = [0, 1, 2].map(oyuncakGeo);
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), K.cevre.yuzey("salon", 200, 200, 0x394c78)); zem.rotation.x = -PI / 2; zem.position.y = -0.05; g.add(zem);
      const o = [], par = [];
      for (let i = 0; i < 12; i++) {
        const renk = [0xf84c9b, 0x198eec, 0xffbf12, 0x16ba5d][i % 4], hh = 6 + (i % 3) * 2;
        const x = -22 + i * 4;
        kutu(o, [0x413288, 0x213f85, 0x643882][i % 3], x, hh / 2, -14, 3.05, hh, 1.15);
        kutu(o, 0x405ba2, x, 0.16, -13.9, 3.18, 0.32, 1.31);
        for (let j = 1; j * 1.43 < hh - 0.5; j++) {
          const y = j * 1.43;
          kutu(o, 0x4578c0, x, y - 0.43, -13.42, 2.74, 0.12, 0.17);
          for (let k = -2; k <= 2; k++) kutu(o, [0xef593a, 0xf8b827, 0x069d9f, 0x9052d4][(j + k + i + 2) % 4], x + k * 0.5, y,
            -13.48, 0.42, 0.68, 0.14);
        }
        kutu(par, renk, x, hh + 0.15, -13.4, 2.6, 0.17, 0.11);

      }
      g.add(ag(o, true, O.mBoya)); g.add(ag(par, false, O.mParlak));
    }
    function makineKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 7.2 : -7.2) : 0;
      const l = [], par = [], cam = [];
      kutu(l, i ? 0x076bdc : 0xe52265, s.cx, 0.35, 0, BX * 2 + 1.6, 0.72, BZ * 2 + 1.6); kutu(l, i ? 0x1558ad : 0xa92379, s.cx, 0.72, 0, BX * 2, 0.06, BZ * 2);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { kutu(l, i ? 0x13add2 : 0xe64b92, s.cx + sx * (BX + 0.7), YUK / 2 + 0.7, sz * (BZ + 0.7), 0.28, YUK + 1.4, 0.28); kutu(par, 0xffd23f, s.cx + sx * (BX + 0.7), YUK + 1.5, sz * (BZ + 0.7), 0.34, 0.34, 0.34); }
      kutu(l, i ? 0x076bdc : 0xe52265, s.cx, YUK + 1.5, 0, BX * 2 + 1.6, 0.4, BZ * 2 + 1.6);
      kutu(par, i ? 0x6ce5ff : 0xffd23f, s.cx, YUK + 1.5, BZ + 0.84, BX * 2 + 0.8, 0.18, 0.08);
      kutu(cam, 0xdff6ff, s.cx, YUK / 2 + 0.7, -BZ - 0.7, BX * 2 + 1.1, YUK + 0.9, 0.06);
      for (let col = 0; col < 12; col++) for (let row = 0; row < 9; row++) {
        const a = i ? [0x1558ad, 0x2779cf] : [0xa92379, 0xd23c8d];
        kutu(l, a[(row + col) % 2], s.cx + ((col + 0.5) / 12 - 0.5) * BX * 2, 0.752,
          ((row + 0.5) / 9 - 0.5) * BZ * 2, BX / 6 - 0.009, 0.019, BZ * 2 / 9 - 0.009);
      }
      kutu(l, R.siyah, s.cx + CX, 0.8, CZ, 1.9, 0.3, 1.9); kutu(l, 0xffd23f, s.cx + CX, 0.82, CZ, 1.5, 0.32, 1.5);
      grup.add(ag(l, true, O.mBoya)); grup.add(ag(par, false, O.mParlak)); grup.add(ag(cam, false, O.mCam));
      s.cam = new THREE.Group(); grup.add(s.cam); const tl = []; kutu(tl, 0x9aa5b1, 0, YUK + 1.0, 0, 0.95, 0.36, 0.95); s.kar = ag(tl, true, O.mBoya); s.kar.position.set(0, 0, 0); s.cam.add(s.kar);
      const kl = []; silL(kl, 0x193777, 0, 0, 0, 0.29, 0.40, 0, 0, 16);
      s.kl = ag(kl, true, O.mBoya); s.cam.add(s.kl);
      s.tel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), new THREE.MeshBasicMaterial({ color: 0x152649 }));
      s.cam.add(s.tel);
      const parmak = [];
      kutu(parmak, 0xffb72b, 0.03, -0.19, 0, 0.14, 0.43, 0.14, 0, 0, -0.14);
      kutu(parmak, 0x84a9e5, 0.012, -0.44, 0, 0.12, 0.33, 0.14, 0, 0, 0.28);
      kureL(parmak, 0xef496e, -0.041, -0.59, 0, 0.074, 0.068, 0.072);
      const geo = O.birlestir(parmak); s.parmaklar = [];
      for (let j = 0; j < 3; j++) {
        const a = j * PI * 2 / 3, g = new THREE.Group(), m = new THREE.Mesh(geo, O.mBoya);
        g.position.set(Math.cos(a) * 0.23, -0.09, Math.sin(a) * 0.23); g.rotation.y = -a;
        g.add(m); s.kl.add(g); m.castShadow = true; s.parmaklar.push(m);
      }
      s.ot = [];
      for (let k = 0; k < ADET; k++) {
        const tip = k % 3, m = new THREE.Mesh(oyuncaklar[tip], O.mBoya);
        m.visible = false; m.castShadow = true; grup.add(m);
        s.ot.push({ m, tip, x: 0, z: 0, a: false });
      }
      return s;
    }
    // oyuncaklar sağa sola yayılır (ortada yığılmaz), pençenin geçtiği şeritte (ön arka az)
    function yerles(s, t) {
      for (let d = 0; d < 12; d++) {
        const yan = s.rng() < 0.5 ? -1 : 1; t.x = yan * (0.9 + s.rng() * (BX - 1.5)); t.z = (s.rng() - 0.5) * 1.6;
        if (Math.hypot(t.x - CX, t.z - CZ) > 1.6 && !s.ot.some(q => q !== t && q.a && Math.hypot(q.x - t.x, q.z - t.z) < 0.75)) break;
      } t.tip = s.rng() < 0.28 ? 0 : s.rng() < 0.55 ? 1 : 2; t.a = true; t.m.geometry = oyuncaklar[t.tip]; t.m.visible = true; t.m.position.set(s.cx + t.x, 0.75, t.z); t.m.rotation.y = s.rng() * 6.28; }
    // tur: 1 kişide hedef her tur +1, süre -5 sn (en az 35); 2 kişide her tur 3 oyuncak, süre yok
    function turKur() {
      const z = O.Z(); hedef = iki ? 3 : Math.min(9, 3 + tur - 1); sure = iki ? 0 : Math.max(35, (z.kolay ? 75 : z.zor ? 55 : 65) - (tur - 1) * 5);
      ks.forEach(s => { s.sayi = 0; });
      if (tur > 1) { mesaj = T("Tur") + " " + tur + ": 🧸 × " + hedef; mesajT = 2.2; }
    }
    function ptDeger(tip) { return tip === 0 ? 3 : tip === 1 ? 2 : 1; }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🧸 " + ks[0].sayi + "/" + hedef + "  🏆 " + ks[0].tur); O.sagYaz(AD[1] + " 🧸 " + ks[1].sayi + "/" + hedef + "  🏆 " + ks[1].tur); hud(T("Tur") + " " + tur + "/3" + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Tur") + " " + tur + "   ⏱ " + sn + "   🧸 " + ks[0].sayi + "/" + hedef + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      ks.forEach((s, i) => {
        s.cam.position.set(s.cx + s.px, 0, s.pz); s.kl.position.y = s.py + 0.2; s.tel.scale.y = Math.max(0.01, YUK + 1.0 - s.py - 0.1); s.tel.position.y = (YUK + 1.0 + s.py + 0.1) / 2; s.kl.rotation.y += dt * (s.faz === "gez" ? 0 : 3); const acik = s.faz === "gez" || s.faz === "in" || s.faz === "don" || (s.faz === "birak" && s.ft > 0.22);
        s.acik += ((acik ? 1 : 0) - s.acik) * us(dt, 12);
        for (const m of s.parmaklar) m.rotation.z = -0.30 + s.acik * 0.95;
        if (s.tutulan) { s.tutulan.m.position.set(s.cx + s.px, s.py - 0.35, s.pz); s.tutulan.m.rotation.y += dt * 2; }
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, 0));
      ks.forEach((s, i) => { kamB[i].poz.set(s.cx + s.px * 0.2, 8.4, 12.5); kamB[i].bak.set(s.cx, 2.0, 0.2); });
      if (!iki) { O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); } else { O.hPoz.set(0, 12, 22); O.hBak.set(0, 2, 0); O.ikiTakip({ x: ks[0].cx, z: 0 }, { x: ks[1].cx, z: 0 }, { y: 8.4, geri: 12.5, ileri: 0, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "pence2" : "pence", esi: iki ? "pence" : undefined, ad: iki ? "Pençe Düellosu" : "Pençe Makinesi", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Sağa sola adım atarak pençeyi götürün (ileri geri kendiliğinden gider). Oyuncağın tam üstündeyken kollarınızı yana açın: pençe iner ve tutar. Turda 3 oyuncağı ilk toplayan turu alır, 3 tur" : "Sağa sola adım atarak pençeyi götür (ileri geri kendiliğinden gider). Oyuncağın tam üstündeyken kollarını yana aç: pençe iner ve tutar. Her turda istenen sayıda oyuncağı süre bitmeden topla",
      ogretici: [
        { tr: "Sağa sola adım at: pençe o yana gider", a: PZ.duz, b: PZ.duz, efekt: "🎡↔️", sonuc: "" },
        { tr: "Oyuncağın üstündeyken kollarını yana aç", a: PZ.yana, b: PZ.duz, efekt: "⬆️🪝", sonuc: "Pençe iner ve tutar" },
        { tr: "Oyuncağı kovaya bırak", a: PZ.duz, b: PZ.duz, efekt: "🧸📦", sonuc: "Ayı 3, ördek 2, top 1 puan" },
        { tr: iki ? "Turda 3 oyuncağı ilk toplayan turu alır" : "Turdaki oyuncakları süre bitmeden topla", a: PZ.duz, b: PZ.duz, efekt: "⏱️🏆", sonuc: iki ? "2 tur alan kazanır" : "Her turda oyuncak artar, süre azalır" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(makineKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z();
        ks.forEach((s, i) => { Object.assign(s, { sayi: 0, x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, px: 0, pz: 0, py: YUK, faz: "gez", ft: 0, puan: 0, tutulan: null, arm: true, acik: 1, rng: tohum(2468), sw: 0, en: { onc: null, e: 0 } }); s.ot.forEach(t => { t.a = false; t.m.visible = false; }); s.ot.forEach(t => yerles(s, t)); });
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].kar, 0, YUK + 1.25, 0, 0.3, PI)); ch.forEach(q => { q.kok.visible = false; });      // v5.154: bu oyunda çocuk görünmez, yalnız araç
        tur = 1; turArasi = 0; ks.forEach(s => { s.tur = 0; }); turKur(); bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; O.fov(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const a = ks[0].tur, b = ks[1].tur, k = a === b ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏆 " + a + "  •  🏆 " + b }); } else O.bitir(ks[0].puan, { baslik: T("Süre doldu!"), satir: T("Tur") + " " + tur + "  •  🧸 " + ks[0].puan }); }
          return 0;
        }
        if (!iki) sure -= dt; mesajT = Math.max(0, mesajT - dt);
        if (turArasi > 0) { turArasi -= dt; if (turArasi <= 0) { turArasi = 0; turKur(); } }
        ks.forEach((s, i) => {
          surus(s, dt, { vmax: 0, don: 0 }, iki); s.x = 0; s.z = 0; s.ft += dt;
          if (s.faz === "gez") {
            s.sw += dt; s.px = O.kameraKontrol() ? (s.kamT > 0 ? s.px + (s.kayH * (BX - 0.5) - s.px) * us(dt, 4) : s.px) : sinirla(s.px + s.dir * 5.2 * dt, -BX + 0.5, BX - 0.5);      // kamerada pençe gövdeni izler (yana adım)
            s.pz += (0 - s.pz) * us(dt, 3); s.py = YUK;
            // kolları yana saat 4 - 8 hizasına açmak yeter; indirince yeniden hazır
            const kam = O.kameraKontrol() && s.kamT > 0, acik = kam ? (s.kolA || 0) > 48 : s.elH > 0.78 && s.el > 0.55;
            if (kam ? (s.kolA || 0) < 28 : s.elH < 0.5) s.arm = true;
            if (s.arm && acik && !turArasi) { s.arm = false; s.faz = "in"; s.ft = 0; O.cal("penceIn", 0.55); }
          } else if (s.faz === "in") { s.py = YUK - (YUK - YDIP) * Math.min(1, s.ft / 0.8); if (s.ft >= 0.8) { s.faz = "kapa"; s.ft = 0; } }
          else if (s.faz === "kapa") {
            if (s.ft >= 0.35 && s.ft - dt < 0.35) {
              let en = null, ed = 9; s.ot.forEach(t => { if (!t.a) return; const d = Math.hypot(t.x - s.px, t.z - s.pz); if (d < ed) { ed = d; en = t; } });
              if (en && ed < 0.63 && Math.random() < 1.2 - ed * 0.7) { s.tutulan = en; en.a = false; O.cal(en.tip === 2 ? "penceTut" : "pelusTut", 0.65, en.tip === 1 ? 1.15 : 0.98); } else { mesaj = (iki ? AD[i] + ": " : "") + T("Boş!"); mesajT = 1.0; O.cal("yanlis", 0.35); }
            }
            if (s.ft >= 0.7) { s.faz = "cik"; s.ft = 0; O.cal("penceIn", 0.4, 1.18); }
          } else if (s.faz === "cik") { s.py = YDIP + (YUK - YDIP) * Math.min(1, s.ft / 0.8); if (s.ft >= 0.8) { s.faz = s.tutulan ? "tasi" : "don"; s.ft = 0; } }
          else if (s.faz === "tasi") {
            const dx = CX - s.px, dz = CZ - s.pz, d = Math.hypot(dx, dz), st = 6 * dt; if (d <= st) { s.px = CX; s.pz = CZ; s.faz = "birak"; s.ft = 0; } else { s.px += dx / d * st; s.pz += dz / d * st; }
          } else if (s.faz === "birak") {
            if (s.ft >= 0.3 && s.tutulan) { const t = s.tutulan, pt = ptDeger(t.tip); s.puan += pt; s.sayi++; s.tutulan = null; t.m.visible = false; yerles(s, t); O.cal("odulBirak", 0.7, 0.92 + pt * 0.1); O.parAt(s.cx + CX, 1.2, CZ, 10, 0xffd23f, 4, 0.12); mesaj = (iki ? AD[i] + ": " : "") + "+" + pt; mesajT = 1.0; }
            if (s.ft >= 0.6) { s.faz = "don"; s.ft = 0; }
          } else if (s.faz === "don") { s.px *= Math.exp(-dt * 4); s.pz *= Math.exp(-dt * 4); if (s.ft > 0.7) { s.faz = "gez"; s.ft = 0; s.arm = false; } }
        });
        if (!turArasi) {
          if (iki) {      // 2 kişi: turu hedefe ilk varan alır; 3 tur (2 alan kazanır)
            const k = ks.findIndex(s => s.sayi >= hedef);
            if (k >= 0) { ks[k].tur++; O.cal("penceTur", 0.8); mesaj = "🏆 " + AD[k] + " " + T("turu aldı!"); mesajT = 2.2;
              if (ks[k].tur >= 2 || tur >= 3) { bitti = true; bitisT = 0; } else { tur++; turArasi = 2.4; } }
          } else if (ks[0].sayi >= hedef) {      // 1 kişi: hedef tamam, sonraki tur (hedef artar, süre azalır)
            tur++; O.cal("penceTur", 0.8); mesaj = "✅ " + T("Tur") + " " + (tur - 1) + " " + T("tamam!"); mesajT = 2.2; turArasi = 2.4;
          } else if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks.forEach(s => { s.px = -1.2; s.pz = 0.4; s.py = 2.6; s.faz = "in"; s.ft = 0.3; }); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
