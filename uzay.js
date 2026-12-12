// Interactive Game — UZAY GEMİSİ (1 kişi) ve UZAY DÜELLOSU (2 kişi)
// Oyuncak uzay gemisiyle göktaşlarını vur. Dik dur: gemi gider. Yumruklar yönü çevirir. Ellerini yukarıda tut: lazer ateşlenir.
// Büyük göktaşları ikiye bölünür. Göktaşına çarparsan can kaybedersin. 2 kişi: ikiniz de aynı göktaşlarını vurursunuz, süre bitince çok puan alan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function uzayKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 46, AD = ["Ponçik", "Zıpır"];

  function gemiYap(renk) {
    const g = new THREE.Group(), l = [], isik = [], cam = [], tahrik = new THREE.Group();
    l.push(p(kure(20), 0xe4e7e3, 0, 0.23, 0.12, 0, 0, 0, 0.69, 0.34, 1.92));
    l.push(p(kure(18), renk, 0, 0.29, 0.89, 0, 0, 0, 0.48, 0.3, 1.28));
    cam.push(p(kure(20), 0x214866, 0, 0.56, 0.51, 0, 0, 0, 0.48, 0.27, 0.76));
    for (const s of [-1, 1]) {
      kutu(l, renk, s * 0.88, 0.13, -0.21, 1.39, 0.11, 1.63, s * 0.52);
      kureL(l, 0xd8dedc, s * 1.27, 0.17, -0.66, 0.28, 0.24, 0.96, 16);
      silL(l, 0x5a646e, s * 1.27, 0.19, -1.52, 0.228, 0.49, PI / 2, 0, 20);
      l.push(p(O.simit(0.225, 0.035, PI * 2, 20), 0x344755, s * 1.27, 0.19, -1.77));
      for (let j = 0; j < 6; j++) kutu(l, 0x324350, s * 1.25, 0.389, -1.11 + j * 0.117, 0.24, 0.055, 0.044);
      kutu(l, 0xe7c974, s * 0.64, 0.52, -0.82, 0.068, 0.72, 0.59, 0, 0, s * 0.19);
      kureL(isik, s > 0 ? 0x83fbdd : 0xff5865, 1.58 * s, 0.25, 0.06, 0.08, 0.07, 0.14, 12);
      const al = new THREE.Mesh(new THREE.ConeGeometry(0.19, 1.26, 18), new THREE.MeshBasicMaterial({ color: 0x7cddff, transparent: true, opacity: 0.76, depthWrite: false }));
      al.position.set(s * 1.27, 0.19, -2.28); al.rotation.x = -PI / 2; tahrik.add(al);
    }
    g.userData.alev = tahrik;
    for (const yan of [-1, 1]) {
      kutu(l, 0x283e6d, yan * 0.72, 0.277, -0.49, 0.29, 0.12, 0.82, yan * 0.2);
      for (let j = 0; j < 6; j++) kutu(l, 0x576e9d, yan * 0.72, 0.346, -0.795 + j * 0.119, 0.19, 0.027, 0.044, yan * 0.2);
      for (let j = 0; j < 4; j++) kureL(isik, 0x28cffa, yan * 0.664, 0.276, -1.05 + 0.116 * j, 0.036, 0.032, 0.041, 8);
    }
    g.add(K.cevre.kaportaAg(l), ag(cam, false, O.mCam), ag(isik, false, O.mParlak), tahrik);
    return g;
  }
  const mermiG = new THREE.SphereGeometry(0.22, 6, 5);

  function oyun(iki) {
    let grup, gemiler = [], kamB = [kamYeni(), kamYeni()], goktas = [], mermi = [], puan = [0, 0], can, sure, bitti, bitisT, bitirildi, bekleT;
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x151a3a, roughness: 1, transparent: true, opacity: 0.55 })); yer.rotation.x = -PI / 2; yer.position.y = -0.4; g.add(yer);
      const gz = K.cevre.gezegen("halkali", 30);
      gz.position.set(-110, 60, -150); g.add(gz);
      const hl = new THREE.Mesh(new THREE.TorusGeometry(46, 2.2, 3, 40), new THREE.MeshBasicMaterial({ color: 0xffd29a, fog: false })); hl.rotation.set(1.2, 0.2, 0); hl.position.copy(gz.position); g.add(hl);
      const o = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.28; kureL(o, i % 2 ? 0x6ad8ff : 0xff6fa5, Math.cos(a) * (SINIR + 3), 0.2, Math.sin(a) * (SINIR + 3), 0.35, 0.35, 0.35, 5); } g.add(ag(o, false, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
      const ist = [], ikaz = [], x = 18, y = 7, z = 52;
      silL(ist, 0xb1b5b2, x, y, z, 1.65, 12, 0, PI / 2, 24);
      for (const dx of [-4.1, -1.9, 1.9, 4.1]) silL(ist, 0x697a80, x + dx, y, z, 1.73, 0.2, 0, PI / 2, 20);
      silL(ist, 0x929c9e, x, y, z + 1.73, 1.04, 2.15, PI / 2, 0, 22);
      silL(ist, 0x32404b, x, y, z + 2.85, 0.83, 0.12, PI / 2, 0, 18);
      for (const yan of [-1, 1]) {
        kutu(ist, 0x899498, x + yan * 8.3, y, z, 4.6, 0.16, 0.19);
        for (let i = 0; i < 6; i++) kutu(ist, i % 2 ? 0x4d638c : 0x536b98, x + yan * (10.5 + i * 0.95), y + 0.08, z, 0.88, 0.12, 4.85, 0, 0.35);
        kureL(ikaz, 0xa3dde1, x + yan * 4.8, y + 1.38, z + 0.88, 0.21, 0.17, 0.12, 8);
      }
      g.add(ag(ist, false, K.cevre.dogal), ag(ikaz, false, O.mParlak));
      const enkaz = [];
      for (let i = 0; i < 42; i++) {
        const aci = i * 2.39996, r = SINIR + 22 + (i % 5) * 8, y = -10 - (i % 8) * 3.1;
        const boy = 1.5 + i % 6 * 0.78;
        enkaz.push(p(K.cevre.tasGeo, [0x827a73, 0x555669, 0x998370][i % 3], Math.cos(aci) * r, y, Math.sin(aci) * r, aci, i, 0.31, boy, boy * 0.81, boy * 1.4));
      }
      g.add(ag(enkaz, false, K.cevre.dogal));
      ufukDekor(g, SINIR + 12, "uzay");
    }
    function goktasKur(a, x, z, vx, vz, boy) { a.canli = true; a.x = x; a.z = z; a.vx = vx; a.vz = vz; a.boy = boy; a.r = boy === 2 ? 2.0 : 0.95; a.m.scale.set(a.r * (0.9 + Math.random() * 0.3), a.r * (0.8 + Math.random() * 0.3), a.r); a.m.visible = true; a.dn = (Math.random() - 0.5) * 1.4; }
    function dis() { const a = Math.random() * 6.28, x = Math.cos(a) * (SINIR + 5), z = Math.sin(a) * (SINIR + 5), hx = (Math.random() - 0.5) * 50, hz = (Math.random() - 0.5) * 50, d = Math.hypot(hx - x, hz - z), v = 3 + Math.random() * 3.2; const a2 = goktas.find(q => !q.canli); if (a2) goktasKur(a2, x, z, (hx - x) / d * v, (hz - z) / d * v, 2); }
    function ates(s, i) { const m = mermi.find(q => q.t <= 0); if (!m) return; m.t = 1.2; m.x = s.x + Math.sin(s.a) * 1.8; m.z = s.z + Math.cos(s.a) * 1.8; m.vx = Math.sin(s.a) * 26 + Math.sin(s.a) * Math.max(0, s.v) * 0.3; m.vz = Math.cos(s.a) * 26 + Math.cos(s.a) * Math.max(0, s.v) * 0.3; m.sahip = i; m.m.visible = true; m.m.material = i ? mBlue : mPink; O.cal("lazerAtes", 0.4, 0.95 + Math.random() * 0.15); }
    let mPink, mBlue;
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " ☄️ " + puan[0]); O.sagYaz(AD[1] + " ☄️ " + puan[1]); hud("⏱ " + sn); } else hud("⏱ " + sn + "   ☄️ " + puan[0] + "   " + "❤️".repeat(Math.max(0, can)));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      gemiler.forEach((s, i) => { s.g.position.set(s.x, 0.5 + Math.sin(zm * 2 + i) * 0.05, s.z); s.g.rotation.set(0, s.a, -s.dir * 0.4); s.g.visible = s.sersem <= 0 || Math.floor(zm * 12) % 2 === 0; const al = s.g.userData.alev; for (const a of al.children) a.scale.y = 0.55 + Math.abs(s.v) * 0.12 + Math.sin(zm * 40 + a.position.x) * 0.12; });
      goktas.forEach(a => { if (!a.canli) { a.m.visible = false; return; } a.m.position.set(a.x, 0.6, a.z); a.m.rotation.y += a.dn * dt; a.m.rotation.x += a.dn * 0.5 * dt; });
      mermi.forEach(m => { m.m.visible = m.t > 0; m.m.position.set(m.x, 0.7, m.z); });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, gemiler[i], i ? gemiler[i].D : O.D, gemiler[i].elH > 0.6 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], gemiler[0], 9, 8, 6, 0.4); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { gemiler.forEach((s, i) => kamAyarla(kamB[i], s, 9, 8, 6, 0.4)); O.hPoz.set(0, 62, 46); O.hBak.set(0, 0, 0); O.ikiTakip({ x: gemiler[0].x, z: gemiler[0].z }, { x: gemiler[1].x, z: gemiler[1].z }, { y: 9, geri: 9, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "uzay2" : "uzay", esi: iki ? "uzay" : undefined, ad: iki ? "Uzay Düellosu" : "Göktaşı Vur", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi yukarıda tutup lazer ateşleyin. Göktaşlarını vurun: süre bitince çok puan alan kazanır" : "Dik dur: gemi gider, yumruklarınla dön. Ellerini yukarıda tut: lazer ateşlenir. Göktaşlarını vur, onlara çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚀💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Gemi sağa sola döner" },
        { tr: "Ellerini yukarıda tut: lazer ateşle", a: PZ.yukari, b: PZ.yukari, efekt: "🔫💥", sonuc: "Büyük göktaşları ikiye bölünür" },
        { tr: "Göktaşlarını vur", a: PZ.onde, b: PZ.onde, efekt: "☄️✨", sonuc: iki ? "Çok göktaşı vuran kazanır" : "Göktaşına çarpma" }
      ],
      kur() {
        mPink = new THREE.MeshBasicMaterial({ color: 0xff6fa5, fog: false }); mBlue = new THREE.MeshBasicMaterial({ color: 0x6ad8ff, fog: false });
        grup = grupYap(); dunya(grup); gemiler = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = gemiYap(i ? R.mavi : R.kirmizi); grup.add(s.g); gemiler.push(s); }
        goktas = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(K.cevre.tasGeo, new THREE.MeshStandardMaterial({ color: [0x8d8a86, 0x77736e, 0x9a8f84][i % 3], roughness: 1, flatShading: true })); m.castShadow = true; m.visible = false; grup.add(m); goktas.push({ m, canli: false, x: 0, z: 0, vx: 0, vz: 0, r: 1, boy: 2, dn: 0 }); }
        mermi = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(mermiG, mPink); m.visible = false; grup.add(m); mermi.push({ m, t: 0, x: 0, z: 0, vx: 0, vz: 0, sahip: 0 }); }
      },
      ac() {
        grup.visible = true; O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla();
        gemiler.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 5 : -5) : 0, z: -8, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sersem: 0, atT: 0, en: { onc: null, e: 0 } }));
        goktas.forEach(a => { a.canli = false; a.m.visible = false; }); mermi.forEach(m => { m.t = 0; }); for (let i = 0; i < (iki ? 9 : 7); i++) dis();
        puan = [0, 0]; can = 3; const z = O.Z(); sure = iki ? 60 : (z.kolay ? 75 : z.zor ? 55 : 65); bitti = false; bitirildi = false; bitisT = 0; bekleT = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("uzayMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("uzayMotor", 0); if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "☄️ " + puan[0] + "  •  ☄️ " + puan[1] }); } else O.bitir(puan[0], { baslik: can <= 0 ? T("Gemi battı!") : T("Süre doldu!"), satir: "☄️ " + puan[0] }); }
          return 0;
        }
        sure -= dt;
        gemiler.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt); s.atT -= dt;
          surus(s, dt, { vmax: 9.0 * (s.sersem > 0 ? 0.5 : 1), don: 2.0 }, iki);
          if (K.sinirKay(s, SINIR, dt)) s.v *= 0.6;      // kenar boyunca kayar, yalnız dik bindirince yavaşlar
          if (s.elH > 0.6 && s.atT <= 0 && s.sersem <= 0) { s.atT = 0.22; ates(s, i); }
        });
        if (iki) { const a = gemiler[0], b = gemiler[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { const it = (2.4 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        mermi.forEach(m => { if (m.t <= 0) return; m.t -= dt; m.x += m.vx * dt; m.z += m.vz * dt;
          for (const a of goktas) { if (!a.canli) continue; if ((m.x - a.x) ** 2 + (m.z - a.z) ** 2 < (a.r + 0.3) ** 2) { m.t = 0; a.canli = false; puan[m.sahip] += a.boy === 2 ? 10 : 5; O.cal("goktasiKir", 0.55, a.boy === 2 ? 0.92 : 1.15); O.parAt(a.x, 0.7, a.z, a.boy === 2 ? 12 : 6, 0xffb36b, 4, 0.12);
            if (a.boy === 2) for (let k = 0; k < 2; k++) { const b = goktas.find(q => !q.canli); if (b) { const an = Math.atan2(a.vz, a.vx) + (k ? 1 : -1) * 0.9, v = 5 + Math.random() * 2; goktasKur(b, a.x, a.z, Math.cos(an) * v, Math.sin(an) * v, 1); } }
            break; } } });
        goktas.forEach(a => {
          if (!a.canli) return; a.x += a.vx * dt; a.z += a.vz * dt; if (Math.hypot(a.x, a.z) > SINIR + 14) a.canli = false;
          gemiler.forEach((s, i) => { if (a.canli && s.sersem <= 0 && (s.x - a.x) ** 2 + (s.z - a.z) ** 2 < (a.r + 1.0) ** 2) { s.sersem = 1.5; s.v = 0; O.cal("uzayHasar", 0.65); O.parAt(s.x, 0.8, s.z, 10, 0xff8a3d, 4, 0.12); a.canli = false; if (iki) puan[i] = Math.max(0, puan[i] - 5); else { can--; if (can <= 0) { bitti = true; bitisT = 0; } } } });
        });
        bekleT -= dt; if (bekleT <= 0) { if (goktas.filter(a => a.canli && a.boy === 2).length < (iki ? 9 : 7)) dis(); bekleT = 0.8; }
        O.sesDongu("uzayMotor", 0.16, 0.85 + Math.abs(gemiler[0].v) * 0.045);
        if (sure <= 0 && !bitti) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(gemiler[i], H, dt || 0.033); }); }
        else girdiOku(gemiler[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const a = gemiler[0]; a.x = -3; a.z = -12; a.a = 0.2; a.v = 5; a.elH = 1;
        goktas.forEach((q, i) => { if (q.canli && i < 7) { const an = i * 0.9; q.x = -3 + Math.sin(0.2 + (i - 3) * 0.28) * (12 + i * 2.5); q.z = -12 + Math.cos(0.2 + (i - 3) * 0.28) * (12 + i * 2.5); } });
        mermi.slice(0, 3).forEach((m, i) => { m.t = 1; m.x = -3 + Math.sin(0.2) * (4 + i * 3); m.z = -12 + Math.cos(0.2) * (4 + i * 3); m.sahip = 0; });
        if (iki) { const b = gemiler[1]; b.x = 6; b.z = -14; b.a = -0.2; }
        puan = [40, iki ? 25 : 0]; sahne_(0.05); yaz();
        if (iki) { O.hPoz.set(-0.9, 8.4, -32); O.hBak.set(1.4, 0.5, -8.8); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
