// Interactive Game — İTFAİYE (1 kişi)
// Oyuncak şehirde evler tutuşuyor! Dik dur: itfaiye aracı gider. Yumruklar direksiyondur. Kollarını yukarı kaldır: hortum su fışkırtır (aracın baktığı yöne).
// Aracı alevlere doğrult, söndür. Su bitince mavi su deposunun yanına git, doldur. Yanıp kül olan her ev bir can götürür.
import ortakKur from "./yeniOrtak.js";
export default function itfaiyeKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, konL, citYap, ufukDekor, zeminYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 36, SU_X = 27, SU_Z = -27;
  const PAL = [[0xff9a8a, 0xb5483a], [0x8ac4ff, 0x4a6fb0], [0xffd86e, 0xc2603a], [0x9be39b, 0x4f7f5a], [0xd7a8ff, 0x7a55b0], [0xfff0d2, 0x8a4a3a]];
  const EV = PAL.map((_, i) => i);

  function evGeo(renk, cati, yanik) {
    const l = [], cam = [];
    if (yanik) { renk = 0x3a342f; cati = 0x23201e; }
    K.cevre.evL(l, 0, 0, 7.4, 4.4, 6.4, renk, cati, 0, { cam, yanik, kapi: yanik ? 0x272420 : 0x805744 });
    return [ag(l).geometry, ag(cam, false, O.mCam).geometry];
  }
  function itfaiyeYap() {
    const g = new THREE.Group(), l = [], cam = [], par = [];
    kutu(l, 0xe51930, 0, 0.9, -0.5, 2.1, 0.9, 4.3); kutu(l, 0xe51930, 0, 1.1, 2.1, 2.1, 1.3, 1.5); kutu(l, R.beyaz, 0, 1.0, 2.88, 1.7, 0.4, 0.08); kutu(l, R.gri, 0, 0.42, 0.0, 1.9, 0.2, 5.3);
    kutu(l, 0xffc526, 1.06, 1.0, -0.5, 0.05, 0.22, 4.3); kutu(l, 0xffc526, -1.06, 1.0, -0.5, 0.05, 0.22, 4.3); kutu(l, R.sari, 0, 1.62, 2.1, 2.1, 0.14, 1.5); kutu(l, R.beyaz, 0, 1.46, -2.65, 2.1, 0.5, 0.06);
    for (const sx of [-1, 1]) { kutu(l, R.gri, sx * 1.07, 0.85, -0.5, 0.06, 0.55, 3.8); for (let i = 0; i < 3; i++) kutu(l, R.gri, sx * 1.1, 0.85, -1.9 + i * 1.4, 0.04, 0.5, 0.9); kutu(l, R.siyah, sx * 0.9, 1.65, 2.3, 0.07, 0.8, 0.07); }
    for (const sx of [-1, 1]) for (const z of [2.1, -1.3, -2.2]) K.cevre.tekerTak(g, sx * 1.1, 0.62, z, 0.62, 0.42, 0xfac038);
    for (const sx of [-1, 1]) kureL(l, 0xfff6c0, sx * 0.7, 1.05, 2.9, 0.17, 0.17, 0.07, 8);
    kutu(l, R.gri, 0.6, 2.2, -0.5, 0.1, 0.1, 3.6); kutu(l, R.gri, -0.6, 2.2, -0.5, 0.1, 0.1, 3.6); for (let i = 0; i < 6; i++) kutu(l, R.gri, 0, 2.2, -2.1 + i * 0.64, 1.2, 0.07, 0.07);      // üstte merdiven
    silL(l, R.beyaz, 0, 1.95, 0.4, 0.34, 0.5, 0, 0, 12); silL(l, 0xe51930, 0, 2.28, 0.4, 0.28, 0.2, 0, 0, 12); silL(l, R.gri, 0, 2.5, 0.75, 0.13, 0.9, PI / 2 - 0.25, 0, 10);      // su topu
    kutu(l, R.siyah, 0, 0.45, 0.8, 0.3, 0.4, 0.2);
    kutu(cam, 0xbfe8ff, 0, 1.45, 2.88, 1.6, 0.5, 0.05);
    kutu(par, 0x4fa8ff, -0.4, 1.78, 2.1, 0.5, 0.18, 0.3); kutu(par, 0xff3040, 0.4, 1.78, 2.1, 0.5, 0.18, 0.3);
    silL(l, R.siyah, 0.5, 1.4, -2.55, 0.34, 0.18, PI / 2, 0, 14); silL(l, R.sari, 0.5, 1.4, -2.56, 0.22, 0.2, PI / 2, 0, 14);      // hortum makarası
    for (const yan of [-1, 1]) {
      kutu(l, 0xcd1230, yan * 1.14, 1.04, -0.67, 0.072, 0.91, 3.33);
      kutu(cam, 0x297bb2, yan * 1.056, 1.45, 2.29, 0.048, 0.46, 0.68);
      kutu(l, 0xffc837, yan * 1.185, 0.62, 1.93, 0.22, 0.11, 0.93);
      kutu(l, 0xffc837, yan * 0.67, 0.92, -2.7, 0.13, 0.82, 0.045, 0, 0, yan * -0.55);
      kutu(par, 0xff2b42, yan * 0.87, 1.16, -2.7, 0.17, 0.24, 0.06);
      for (let i = 0; i < 3; i++) {
        const z = -1.82 + i * 1.14;
        kutu(l, 0x42586c, yan * 1.18, 1.035, z, 0.07, 0.66, 0.88);
        for (let j = 0; j < 6; j++) kutu(l, 0xa9bfcb, yan * 1.22, 0.77 + j * 0.098, z, 0.04, 0.047, 0.81);
      }
    }
    for (let i = 0; i < 17; i++) silL(l, 0x222737, 0.5, 1.4, -2.66 - i * 0.006, 0.326 - i * 0.007, 0.014, PI / 2, 0, 24);
    for (const yan of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const y = 0.63 + j * 0.29;
        kutu(l, 0xbdd1dd, yan * 0.94, y, -2.76, 0.24, 0.048, 0.10);
      }
      K.cevre.boruL(l, 0x507591, yan * 0.94, 0.59, -2.76, yan * 0.94, 1.62, -2.76, 0.034);
      K.cevre.boruL(l, 0xfdb727, yan * 0.65, 1.73, -0.45, yan * 0.65, 1.73, -2.35, 0.064);
      for (let i = 0; i < 8; i++) kureL(l, 0xadc1cc, yan * 1.139, 0.649, -2.11 + i * 0.375, 0.020, 0.025, 0.025, 8);
    }
    for (let i = 0; i < 5; i++) {
      silL(l, i % 2 ? 0xe8ad37 : 0xaabac5, -0.46 + 0.105 * i, 1.37, -2.714, 0.069, 0.075, PI / 2, 0, 12);
    }
    K.cevre.arkaDonanim(l, 0.0, 0.86, -2.68, 2.03, 0xffba21);
    g.add(K.cevre.kaportaAg(l), ag(cam, false, O.mCam), ag(par, false, O.mParlak));
    return g;
  }
  function istasyonYap() {
    const l = [], cam = [];
    kutu(l, R.kirmizi, 0, 3.0, 0, 14, 6, 8); kutu(l, R.beyaz, 0, 6.15, 0, 14.6, 0.3, 8.6); kutu(l, R.gri, 0, 6.6, 0, 11, 0.8, 6);
    for (const dx of [-3.6, 0, 3.6]) { kutu(l, R.beyaz, dx, 2.2, 4.05, 3.0, 4.2, 0.1); for (let i = 0; i < 5; i++) kutu(l, R.gri, dx, 0.7 + i * 0.8, 4.12, 2.9, 0.1, 0.05); }
    kutu(l, R.sari, 0, 5.4, 4.1, 8, 0.6, 0.1); kutu(l, R.beyaz, 5.6, 8.5, -2.5, 2.2, 5.6, 2.2); koniL(l, R.kirmizi, 5.6, 12, -2.5, 2.0, 2.3, 4); kutu(cam, 0xbfe8ff, 5.6, 9.2, -1.38, 1.0, 1.4, 0.06); kureL(l, R.sari, 5.6, 7.1, -1.35, 0.5, 0.5, 0.1, 10);
    return [ag(l), ag(cam, false, O.mCam)];
  }
  function suKulesiYap() {
    const l = [], cam = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(l, R.gri, sx * 1.8, 3.2, sz * 1.8, 0.28, 6.4, 0.28, 0, 0.08 * sx, 0.08 * sz);
    silL(l, R.mavi, 0, 8.0, 0, 3.2, 3.6, 0, 0, 20); koniL(l, R.gri, 0, 10.3, 0, 3.4, 1.4, 20); silL(l, R.beyaz, 0, 8.1, 0, 3.24, 0.5, 0, 0, 20);
    kureL(l, R.beyaz, 0, 8.0, 3.2, 1.0, 1.3, 0.1, 12);      // damla
    silL(l, 0x57b7ff, 0, 0.05, 0, 5.0, 0.1, 0, 0, 28); silL(l, R.beyaz, 0, 0.09, 0, 4.7, 0.04, 0, 0, 28); silL(l, 0x57b7ff, 0, 0.12, 0, 4.4, 0.04, 0, 0, 28);
    return ag(l);
  }
  function oyun() {
    let grup, s, trk, evler = [], damlalar = [], zemin, alev = [], ek, bitti, bitisT, bitirildi, kalp, skor, su, soondu, sure, spawnT, gh = 0, ozelKam, sprayT;
    const kam = kamYeni(), engelC = [];
    function dunya(g) {
      g.add(zeminYap(YARI * 4, (c, w, h) => {
        c.fillStyle = "#6fbf5e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(60,140,60,.35)" : "rgba(160,220,110,.3)"; c.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
        const m = w / (YARI * 4), cx = w / 2, cy = h / 2, R_ = YARI * m * 0.98; c.fillStyle = "#565b64"; c.fillRect(cx - R_, cy - R_, R_ * 2, R_ * 2);
        for (let i = 0; i < 20000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.1)"; c.fillRect(cx - R_ + Math.random() * R_ * 2, cy - R_ + Math.random() * R_ * 2, 2, 2); }
        c.strokeStyle = "#f4d03f"; c.lineWidth = 6; c.setLineDash([36, 28]); for (const r of [0.55]) { c.beginPath(); c.arc(cx, cy, R_ * r, 0, 7); c.stroke(); } c.setLineDash([]);
        c.strokeStyle = "#e8e8e8"; c.lineWidth = 8; c.strokeRect(cx - R_, cy - R_, R_ * 2, R_ * 2);
      }, 1, 1024));
      g.add(citYap(YARI + 0.5, R.beyaz, R.kirmizi));
      const yesil = []; for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2, r = YARI + 8 + (i % 3) * 5; agacL(yesil, Math.cos(a) * r, Math.sin(a) * r, 1.3 + (i % 4) * 0.25); if (i % 3 === 0) caliL(yesil, Math.cos(a + 0.1) * (YARI + 4.5), Math.sin(a + 0.1) * (YARI + 4.5), 1.1); } g.add(ag(yesil, false));
      ufukDekor(g, YARI + 12, "sehir");
      const d = []; for (const [x, z] of [[-30, -30], [30, 30], [-30, 30], [8, -32], [-8, 32]]) konL(d, x, z); g.add(ag(d));
      const [st, stc] = istasyonYap(); st.position.set(0, 0, -28); stc.position.set(0, 0, -28); g.add(st, stc);
      const sk = suKulesiYap(); sk.position.set(SU_X, 0, SU_Z); g.add(sk);
      EV.length = 0; const geoms = PAL.map(([r, c], i) => evGeo(r, c, false)), yan = PAL.map(([r, c]) => evGeo(r, c, true));
      const konum = []; for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + PI / 8, r = 21; konum.push([Math.sin(a) * r, Math.cos(a) * r, a]); }
      const alevDoku = O.dokuYap(128, 192, (c, w, h) => {
        const boya = c.createLinearGradient(0, h, 0, 9);
        boya.addColorStop(0, "rgba(255,243,186,0)");
        boya.addColorStop(0.18, "#fff3bc");
        boya.addColorStop(0.46, "#f9b250");
        boya.addColorStop(0.73, "#ef652e");
        boya.addColorStop(1, "rgba(170,64,38,.04)");
        c.fillStyle = boya; c.shadowColor = "rgba(245,105,42,.65)"; c.shadowBlur = 11;
        c.beginPath();
        c.moveTo(22, 176);
        c.bezierCurveTo(4, 136, 53, 105, 38, 63);
        c.bezierCurveTo(62, 69, 66, 98, 83, 83);
        c.bezierCurveTo(95, 67, 81, 39, 101, 14);
        c.bezierCurveTo(94, 60, 121, 80, 112, 118);
        c.bezierCurveTo(103, 150, 122, 157, 104, 177);
        c.bezierCurveTo(83, 192, 48, 197, 22, 176);
        c.fill();
      });
      const alevMat = new THREE.SpriteMaterial({ map: alevDoku, transparent: true, depthWrite: false, toneMapped: false });
      konum.forEach(([x, z, a], k) => {
        const v = k % PAL.length, e = { x, z, v, geo: geoms[v], yan: yan[v], int: 0, yanik: false, yanan: false, g: new THREE.Group() };
        e.m = new THREE.Mesh(e.geo[0], K.cevre.dogal); e.m.castShadow = e.m.receiveShadow = true; e.cam = new THREE.Mesh(e.geo[1], O.mCam); e.g.add(e.m, e.cam);
        e.g.position.set(x, 0, z); e.g.rotation.y = a + PI;      // cephesi (z+) merkeze baksın
        e.alev = []; for (const [fx, fy, fz, fs] of [[0, 5.4, 0.5, 1.25], [-1.8, 4.8, -0.6, 0.9], [1.8, 4.6, 0.8, 1.0], [-2.1, 2.6, 3.4, 0.85], [2.1, 2.6, 3.4, 0.85], [0, 7.0, -0.2, 0.7]]) {
          const f = new THREE.Group();
          const dis = new THREE.Sprite(alevMat), ic = new THREE.Sprite(alevMat);
          dis.position.set(-0.14, 1.12, 0); dis.scale.set(1.82, 2.71, 1);
          ic.position.set(0.47, 0.85, 0.11); ic.scale.set(1.29, 1.9, 1);
          f.add(dis, ic);
          f.position.set(fx, fy, fz); f.userData.s = fs; f.visible = false; e.g.add(f); e.alev.push(f);
        }
        g.add(e.g); evler.push(e);
      });
    }
    function sahne_(dt) {
      const zm = O.zaman();
      trk.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 20) * 0.012 : 0, s.z); trk.rotation.y = s.a; K.cevre.tekerDondur(trk, s.v * dt);
      surucuDurus(O.karakter(), s, O.D);
      for (const e of evler) {
        const vis = e.int > 0.02 && !e.yanik;
        e.alev.forEach((f, i) => { f.visible = vis && e.int > (i < 3 ? 0.02 : i < 5 ? 0.35 : 0.6); const k = f.userData.s * (0.35 + e.int * 0.95) * (1 + Math.sin(zm * 13 + i * 2 + e.x) * 0.18); f.scale.set(k, k * (1 + Math.sin(zm * 9 + i) * 0.12), k); f.rotation.y = zm * 2 + i; });
        if (e.yanik && !e.yanan) { e.m.geometry = e.yan[0]; e.cam.geometry = e.yan[1]; e.yanan = true; }
      }
      kamAyarla(kam, s, 10.5, 6.6, 8, 1.6); O.hPoz.copy(kam.poz); O.hBak.copy(kam.bak);
    }
    function damlaAt(dt) {
      let n = Math.round(dt * 90), sol = 0; const fx = Math.sin(s.a), fz = Math.cos(s.a);
      for (const d of damlalar) { if (d.t >= 0) continue; if (n-- <= 0) break; const yay = (Math.random() - 0.5) * 0.18, hiz = 17 + Math.random() * 2.5; const ax = s.a + yay; d.t = 0; d.x = s.x + fx * 2.7 + Math.sin(s.a) * 0.0; d.y = 2.6; d.z = s.z + fz * 2.7; d.vx = Math.sin(ax) * hiz; d.vz = Math.cos(ax) * hiz; d.vy = 5.5 + Math.random() * 1.5; d.m.visible = true; }
    }
    function damlaGuncelle(dt) {
      for (const d of damlalar) {
        if (d.t < 0) continue; d.t += dt; d.vy -= 11 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.m.position.set(d.x, d.y, d.z); const k = 1 + d.t * 1.6; d.m.scale.setScalar(0.14 * k);
        if (d.y < 0.05) { d.t = -1; d.m.visible = false; if (Math.random() < 0.15) O.parAt(d.x, 0.1, d.z, 1, 0xbfe3ff, 1.5, 0.07); }
      }
    }
    function yaz() { hud("🔥 " + evler.filter(e => e.int > 0.02 && !e.yanik).length + "   💧 " + Math.round(su * 100) + "%   " + "❤️".repeat(Math.max(0, kalp)) + "   ⭐ " + skor); }
    return {
      id: "itfaiye", ad: "Yangın Söndür", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Dik dur: itfaiye aracı gider, yumruklarınla dön. Kollarını kaldır: su fışkırır. Evleri alevden kurtar, suyu mavi depoda doldur",
      ogretici: [
        { tr: "Dik dur: araç gider, yumruklarınla direksiyonu çevir", a: PZ.onde, b: PZ.dire, efekt: "🚒↪️", sonuc: "" },
        { tr: "Aracı alevlere doğrult", a: PZ.onde, b: PZ.onde, efekt: "🚒➡️🔥", sonuc: "" },
        { tr: "Kollarını kaldır: hortum su fışkırtır", a: PZ.onde, b: PZ.yukari, efekt: "🙌💦🔥", sonuc: "Su azalır, depoda dolar" },
        { tr: "Yanan evler can götürür: hızlı ol", a: PZ.onde, b: PZ.onde, efekt: "🏠🔥❤️", sonuc: "" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); trk = itfaiyeYap(); grup.add(trk); s = oyuncuYeni(0);
        const gm = new THREE.SphereGeometry(1, 6, 5), mm = new THREE.MeshBasicMaterial({ color: 0x7fcaff, transparent: true, opacity: 0.8 });
        damlalar = []; for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(gm, mm); m.visible = false; grup.add(m); damlalar.push({ m, t: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }); }
      },
      ac() {
        grup.visible = true; O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla();
        Object.assign(s, { x: 0, z: -14, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } });
        for (const e of evler) { e.int = 0; e.yanik = false; if (e.yanan) { e.m.geometry = e.geo[0]; e.cam.geometry = e.geo[1]; e.yanan = false; } }
        for (const d of damlalar) { d.t = -1; d.m.visible = false; }
        ek = { zorluk: 0 }; kalp = 3; skor = 0; su = 1; soondu = 0; sure = 0; spawnT = 2.5; bitti = false; bitirildi = false; bitisT = 0; sprayT = 0;
        O.fov(62); sahne_(0.016);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); O.sesDongu("suSikma", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; sahne_(dt); damlaGuncelle(dt); if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); O.sesDongu("suSikma", 0); O.bitir(skor, { baslik: T("Şehir yandı!"), satir: "🔥 " + soondu + " " + T("yangın söndürüldü") }); } return 0; }
        const zr = O.Z(); sure += dt; ek.zorluk = Math.min(1, sure * zr.rampa / 240);
        surus(s, dt, { vmax: 10.5, don: 1.5 });
        for (const e of evler) { const dx = s.x - e.x, dz = s.z - e.z, d = Math.hypot(dx, dz), mn = 6.4; if (d < mn) { s.x = e.x + dx / d * mn; s.z = e.z + dz / d * mn; s.v *= 0.8; } }
        { const dx = s.x, dz = s.z + 28, mnx = 9.5, mnz = 6.2; if (Math.abs(dx) < mnx && Math.abs(dz) < mnz) { if (mnz - Math.abs(dz) < mnx - Math.abs(dx)) s.z = -28 + Math.sign(dz || 1) * mnz; else s.x = Math.sign(dx || 1) * mnx; s.v *= 0.8; } }
        { const dx = s.x - SU_X, dz = s.z - SU_Z, d = Math.hypot(dx, dz); if (d < 3.6) { s.x = SU_X + dx / d * 3.6; s.z = SU_Z + dz / d * 3.6; } }
        const m = YARI - 2.4; s.x = sinirla(s.x, -m, m); s.z = sinirla(s.z, -m, m);
        O.sesDongu("arabaMotor", 0.28, 0.55 + Math.abs(s.v) * 0.05);
        // su: kollar yukarı ve su varken fışkırtır; depo yakınında dolar
        const sikiyor = s.el > 0.6 && su > 0.005;
        if (sikiyor) { su = Math.max(0, su - dt * 0.14); damlaAt(dt); } O.sesDongu("suSikma", sikiyor ? 0.34 : 0, 1.05);
        if (Math.hypot(s.x - SU_X, s.z - SU_Z) < 8.5 && !sikiyor) { if (su < 1) { su = Math.min(1, su + dt * 0.4); ek.dolT = (ek.dolT || 0) - dt; if (ek.dolT <= 0) { ek.dolT = 0.38; O.cal("suDoldur", 0.4, 0.9 + su * 0.25); } if (Math.random() < 0.3) O.parAt(s.x, 1.2, s.z, 1, 0x7fcaff, 2, 0.1); } }
        // ateş: yangınlar çıkar, büyür; araç baktığı yöne su tutuyorsa söner
        spawnT -= dt; const yananSay = evler.filter(e => e.int > 0.02 && !e.yanik).length;
        if (spawnT <= 0 && yananSay < 2 + Math.floor(ek.zorluk * 2.4)) {
          const aday = evler.filter(e => e.int <= 0 && !e.yanik); if (aday.length) { const e = aday[Math.floor(Math.random() * aday.length)]; e.int = 0.12; O.cal("yanginAlarm", 0.55); } spawnT = (7.5 - 4 * ek.zorluk) / zr.yogun;
        }
        const fx = Math.sin(s.a), fz = Math.cos(s.a);
        for (const e of evler) {
          if (e.int <= 0.02 || e.yanik) continue;
          e.int += dt / (24 - ek.zorluk * 8) * zr.hiz;
          if (Math.random() < 0.06 + e.int * 0.1) O.parAt(e.x, 6.5, e.z, 1, 0x4a4a4a, 1.5, 0.3);
          if (sikiyor) {
            const dx = e.x - s.x, dz = e.z - s.z, ileri = dx * fx + dz * fz, yan = dx * fz - dz * fx;      // aracın ileri ve yan mesafesi
            if (ileri > 3 && ileri < 17.5 && Math.abs(yan) < 3.4 + ileri * 0.06) {
              e.int -= dt * 0.33; if (Math.random() < 0.4) O.parAt(e.x, 4.5, e.z, 2, 0xe6f4ff, 3, 0.18);
              if (e.int <= 0.02) { e.int = 0; soondu++; skor += 100 + Math.round(Math.max(0, 1 - 0) * 0); O.cal("atesSondu", 0.8); O.parAt(e.x, 5, e.z, 26, 0xe6f4ff, 6, 0.2); O.parAt(e.x, 4, e.z, 10, 0xffe066, 5, 0.12); }
            }
          }
          if (e.int >= 1) { e.yanik = true; e.int = 0; kalp--; O.cal("binaYandi", 0.8); O.sarsinti(0.3); O.parAt(e.x, 4, e.z, 30, 0x333333, 6, 0.3); if (kalp <= 0) { bitti = true; bitisT = 0; O.cal("kaybet", 0.8); } }
        }
        if (evler.every(e => e.yanik)) { bitti = true; bitisT = 0; }
        damlaGuncelle(dt); yaz(); sahne_(dt);
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) { girdiOku(s, P, dt || 0.033); },
      onizle() {
        this.ac(); const e = evler[2]; e.int = 0.8; evler[5].int = 0.45; evler[0].yanik = true; s.x = e.x * 0.35; s.z = e.z * 0.35 - 2; s.a = Math.atan2(e.x - s.x, e.z - s.z); s.el = s.elH = 1; su = 0.7; evler.forEach(q => { if (q.yanik) { q.m.geometry = q.yan[0]; q.cam.geometry = q.yan[1]; q.yanan = true; } });
        for (let i = 0; i < 24; i++) { damlaAt(0.05); damlaGuncelle(0.05); } sahne_(0.05);
      }
    };
  }
  return [oyun()];
}
