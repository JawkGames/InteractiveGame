// Interactive Game — BALIKÇI TEKNESİ (1 kişi)
// Oyuncak balıkçı teknesiyle denizde balık sürülerini kovala. Yerinde yürü: tekne gider. Yumruklar direksiyondur.
// Ellerini başının üstüne kaldır: ağ suya iner, ağın içinden geçen balıklar ağa girer. Ellerini indir: ağ çekilir, balıklar puan olur. Kayalara çarpma!
import ortakKur from "./yeniOrtak.js";
export default function tekneKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, palmiyeL, bulutL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 58, KAYA = [[-14, -22, 2.4], [18, -14, 2.0], [-30, 10, 2.8], [26, 18, 2.2], [4, 30, 2.6], [-12, 40, 2.0], [36, -34, 2.6], [-38, -30, 2.2], [0, -44, 2.4], [-24, 28, 1.8]];
  const RENKLER = [0xff8a3d, 0x57b7ff, 0xffd23f, 0xff6fa5, 0x6fe0b0];

  function tekneYap() {
    const g = new THREE.Group(), l = [], par = [], metal = [], cam = [];
    const pos = [], col = [], yuz = [], boya = new THREE.Color();
    const halka = 24, dilim = 14;
    for (let j = 0; j <= halka; j++) {
      const t = j / halka, z = -2 + t * 4.57;
      const en = 0.88 * (t < 0.72 ? 0.91 + Math.sin(t * 4) * 0.11 : Math.max(0.021, (1 - t) / 0.28));
      for (let i = 0; i <= dilim; i++) {
        const a = (i / dilim - 0.5) * PI;
        pos.push(Math.sin(a) * en, 0.74 - Math.cos(a) * (0.92 + t * 0.13) + t ** 7 * 0.44, z);
        boya.set(Math.abs(a) > 1.42 ? 0xf5efe0 : Math.abs(a) > 1.06 ? 0xb22f33 : 0x333c4c).toArray(col,col.length);
        if (i < dilim && j < halka) { const n = j * (dilim + 1) + i; yuz.push(n, n + 1, n + dilim + 1, n + 1, n + dilim + 2, n + dilim + 1); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(yuz); geo.computeVertexNormals();
    const hullMat = O.mBoya.clone(); hullMat.side = THREE.DoubleSide;
    const govde = new THREE.Mesh(geo, hullMat); govde.castShadow = govde.receiveShadow = true; g.add(govde);
    for (let i = -5; i <= 5; i++) kutu(l, i % 2 ? 0xc49468 : 0xb28456, i * 0.133, 0.61, -0.09, 0.125, 0.087, 3.53 - Math.abs(i) * 0.115);
    kutu(l, 0xe9dfc9, 0, 1.19, -0.12, 1.47, 1.13, 1.48);
    kutu(l, 0xb13735, 0, 1.78, -0.12, 1.63, 0.14, 1.59);
    for (const x of [-0.746, 0.746]) for (const z of [-0.55, 0.19]) kutu(cam, 0x31516b, x, 1.38, z, 0.049, 0.45, 0.51);
    for (const x of [-0.43, 0, 0.43]) kutu(cam, 0x274b63, x, 1.37, 0.635, 0.385, 0.46, 0.042);
    for (const x of [-0.81, 0.81]) {
      for (const z of [-1.74, -1.13, 0.74, 1.32]) silL(metal, 0xa8afb0, x, 0.91, z, 0.042, 0.57);
      kutu(metal, 0x9ea7a7, x, 1.19, -0.24, 0.045, 0.052, 3.05);
      l.push(p(O.simit(0.19, 0.059, PI * 2, 20), 0xe26637, x * 1.02, 1.11, -0.37, 0, PI / 2, 0));
      kureL(par, x < 0 ? 0xff694f : 0x9df078, x, 1.19, 0.71, 0.11, 0.095, 0.07, 12);
    }
    K.cevre.kasaL(l, -0.442, -1.35, 0.46, 0, 0.64);
    K.cevre.kasaL(l, 0.432, -1.43, 0.46, 0, 0.64);
    kutu(metal, 0x636f6e, 0, 0.85, -1.8, 1.42, 0.17, 0.24);
    silL(metal, 0x667575, 0, 0.97, -1.79, 0.21, 0.52, 0, PI / 2, 14);
    for (const x of [-0.51, 0.51]) l.push(p(O.simit(0.192, 0.028, PI * 2, 19), 0xb29b72, x, 0.971, -1.78, 0, PI / 2, 0));
    silL(metal, 0x4a5c66, 0, 2.24, -0.19, 0.06, 0.94);
    kutu(l, 0xeae7d7, 0, 2.7, -0.18, 1.07, 0.14, 0.21);
    kureL(par, 0xfff3bb, 0, 2.26, 0.06, 0.17, 0.16, 0.14, 12);
    g.add(ag(l, true, O.mBoya), ag(metal), ag(cam, false, O.mCam), ag(par, false, O.mParlak));
    return g;
  }
  function baligiYap(renk) {
    const go = new THREE.Group(), l = [], kuyruk = new THREE.Group(), k = [], doga = K.cevre.dogal;
    kureL(l, renk, 0, 0, 0.01, 0.193, 0.22, 0.57, 18);
    kureL(l, 0xc6cbc3, 0, -0.11, 0.11, 0.175, 0.13, 0.46, 16);
    l.push(p(koni(4), 0x677a7c, 0, 0.24, -0.12, -0.36, 0, 0, 0.052, 0.33, 0.27));
    for (const dir of [-1, 1]) {
      kureL(l, 0xe6d095, dir * 0.14, 0.062, 0.369, 0.045, 0.064, 0.07, 12);
      kureL(l, 0x222833, dir * 0.174, 0.069, 0.382, 0.027, 0.037, 0.041, 10);
      for (let j = 0; j < 7; j++) {
        const z = 0.24 - j * 0.102, x = Math.sqrt(1 - (z / 0.60) ** 2) * 0.184 * dir;
        kureL(l, j % 2 ? 0xa7a274 : 0xd8c798, x, 0.045, z, 0.014, 0.031, 0.051, 8);
      }
      l.push(p(kure(10), renk, dir * 0.18, -0.079, -0.023, 0.11, dir * 0.71, dir * 0.42, 0.16, 0.032, 0.19));
    }
    k.push(p(kure(10), renk, 0, 0.016, -0.132, 0, 0, 0, 0.065, 0.13, 0.22));
    for (const dir of [-1, 1]) k.push(p(kure(12), 0x7e9893, 0, dir * 0.12, -0.24, dir * 0.75, 0, 0, 0.036, 0.095, 0.25));
    kuyruk.position.z = -0.47; kuyruk.add(ag(k, false, doga)); go.add(ag(l, false, doga), kuyruk);
    go.userData.kuyruk = kuyruk;
    return go;
  }

  let grup, tekne, s, kamB = kamYeni(), sulama, ag_, agKapak, suru = [], sure, puan, agSayi, agT, bitti, bitisT, bitirildi, hamle, sonYaz, mesajT, ky = [];
  const BKR = baligiYap; // kısaltma

  function dunya(g) {
    const doku = K.cevre.suDoku(14, 14);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), K.cevre.suMalzeme(doku)); m.rotation.x = -PI / 2; m.receiveShadow = true; g.add(m); sulama = doku;
    const o = [];
    for (const [x, z, r] of KAYA) {
      for (let i = 0; i < 4; i++) { const a = i * 1.9, rr = r * (0.35 + 0.15 * (i % 2)); o.push(p(K.cevre.tasGeo, i % 2 ? 0x8a8f99 : 0x6e7380, x + Math.cos(a) * rr, 0.4 + (i % 3) * 0.3, z + Math.sin(a) * rr, 0.2, a, 0.2, r * 0.62, r * (0.55 + 0.12 * i), r * 0.62)); }
      silL(o, 0xffffff, x, 0.04, z, r * 1.25, 0.08, 0, 0, 16);
    }
    // fener adası + ortak palmiyeler
    kureL(o, 0xd8cdb7, 40, 0.2, 40, 6, 1.6, 6, 10); palmiyeL(o, 43.2, 38.5, 1.2); palmiyeL(o, 37.2, 42.5, 1.0);
    silL(o, R.beyaz, 40, 5.0, 40, 1.2, 8, 0, 0, 12); silL(o, R.kirmizi, 40, 3.2, 40, 1.22, 1.6, 0, 0, 12); silL(o, R.kirmizi, 40, 6.8, 40, 1.24, 1.6, 0, 0, 12); kureL(o, 0xfff6c0, 40, 9.4, 40, 1.0, 0.8, 1.0, 10); koniL(o, R.kirmizi, 40, 10.6, 40, 1.3, 1.4, 10);
    // dış duvar şamandıraları
    for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; silL(o, i % 2 ? R.kirmizi : R.beyaz, Math.cos(a) * (SINIR + 2), 0.3, Math.sin(a) * (SINIR + 2), 0.45, 0.9, 0, 0, 8); }
    g.add(ag(o)); ufukDekor(g, SINIR + 10, "deniz");
  }
  function suruKur(i, merkez) {
    const r = suru[i] || (suru[i] = { b: [], renk: RENKLER[i % RENKLER.length], cx: 0, cz: 0, a: 0, hz: 0, yaris: 0, bekle: 0 });
    r.cx = merkez ? merkez[0] : (Math.random() - 0.5) * 100; r.cz = merkez ? merkez[1] : (Math.random() - 0.5) * 100;
    for (const [x, z, rr] of KAYA) if (Math.hypot(r.cx - x, r.cz - z) < rr + 3) { r.cx += 8; r.cz += 8; }
    r.a = Math.random() * 6.28; r.hz = (0.5 + Math.random() * 0.3) * (Math.random() < 0.5 ? -1 : 1); r.yaris = 2.2 + Math.random() * 1.2; r.bekle = 0;
    if (!r.b.length) for (let k = 0; k < 6; k++) { const m = BKR(r.renk); grup.add(m); r.b.push({ m, off: k * 1.05, rad: 0.5 + (k % 3) * 0.55, canli: true }); }
    r.b.forEach(f => { f.canli = true; f.m.visible = true; });
  }
  function yaz() {
    const sn = Math.max(0, Math.ceil(sure)), y = "⏱ " + sn + "   🐟 " + puan + (agSayi ? "   🎣 +" + agSayi : "");
    hud(mesajT > 0 ? sonYaz : y);
  }
  function sahne_(dt) {
    const zm = O.zaman();
    tekne.position.set(s.x, Math.sin(zm * 2.2) * 0.05, s.z); tekne.rotation.set(Math.sin(zm * 1.7) * 0.03 - s.don * 0.05, s.a, Math.sin(zm * 1.3) * 0.03 - s.don * 0.08);
    const fx = Math.sin(s.a), fz = Math.cos(s.a);
    ag_.position.set(s.x - fx * 4.6, 0.05, s.z - fz * 4.6); ag_.rotation.y = s.a; ag_.scale.setScalar(0.2 + 0.8 * agT); ag_.visible = agT > 0.08; ag_.position.y = 0.12 - (1 - agT) * 0.1;
    suru.forEach(r => { r.b.forEach(f => { if (!f.canli) return; const a = r.a + f.off, rd = f.rad * (r.yaris / 2.6); const x = r.cx + Math.cos(a) * rd * 1.8, z = r.cz + Math.sin(a) * rd * 1.8; f.m.position.set(x, 0.1 + Math.sin(zm * 4 + f.off) * 0.04 - 0.05, z); f.m.rotation.y = -a + (r.hz > 0 ? 0 : PI) + (r.hz > 0 ? 0 : 0); f.m.rotation.z = Math.sin(zm * 8 + f.off) * 0.12; f.m.userData.kuyruk.rotation.y = Math.sin(zm * 15 + f.off) * 0.57; }); });
    sulama.offset.set(zm * 0.01, zm * 0.006);
    const k = O.karakter(); surucuDurus(k, s, O.D);
    kamAyarla(kamB, s, 9, 7.4, 6, 0.3); O.hPoz.copy(kamB.poz); O.hBak.copy(kamB.bak);
  }

  return [{
    id: "tekne", ad: "Balıkçı Teknesi", ikiKisi: false, elSerbest: true, elGerek: true, ayakGerek: true,
    ipucu: "Yerinde yürü: tekne gider, yumruklarınla dön. Ellerini yukarı kaldır: ağ iner. Balık sürülerinin içinden geç, sonra ellerini indirip ağı çek. Kayalara çarpma",
    ogretici: [
      { tr: "Dik dur: araç gider", a: PZ.onde, b: PZ.onde, efekt: "🚤💨", sonuc: "Öne eğil: yavaşlar, çok eğil: geri gider" },
      { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡↪️", sonuc: "Tekne sağa sola döner" },
      { tr: "Ellerini yukarı kaldır: ağ suya iner", a: PZ.yukari, b: PZ.duz, efekt: "🥅🌊", sonuc: "Balık sürüsünün içinden geç" },
      { tr: "Ellerini indir: ağ çekilir", a: PZ.duz, b: PZ.yukari, efekt: "🐟🐟🐟", sonuc: "Ağdaki her balık puan olur" }
    ],
    kur() {
      grup = grupYap(); dunya(grup); tekne = tekneYap(); grup.add(tekne); s = oyuncuYeni(0);
      const a = new THREE.Group(), l = []; const hl = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8 * PI * 2; hl.push([Math.cos(t) * 2.2, Math.sin(t) * 2.2]); }
      for (let i = 0; i < 8; i++) { const [x1, z1] = hl[i], [x2, z2] = hl[i + 1], mx = (x1 + x2) / 2, mz = (z1 + z2) / 2; kutu(l, 0xf4e6b0, mx, 0, mz, 0.12, 0.12, Math.hypot(x2 - x1, z2 - z1) + 0.1, Math.atan2(x2 - x1, z2 - z1)); silL(l, R.kirmizi, x1, 0.12, z1, 0.14, 0.3, 0, 0, 6); }
      for (let i = 1; i < 4; i++) { kutu(l, 0xf4e6b0, 0, 0, 0, 0.06, 0.06, 4.4, 0); kutu(l, 0xf4e6b0, 0, 0, 0, 4.4, 0.06, 0.06, 0); }
      const dis = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false })); dis.rotation.x = -PI / 2; dis.position.y = 0.03;
      a.add(ag(l, false), dis); ag_ = a; grup.add(a);
      for (let i = 0; i < 9; i++) suruKur(i);
    },
    ac() {
      grup.visible = true; O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla(); suru.forEach((r, i) => suruKur(i));
      Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } });
      const z = O.Z(); sure = z.kolay ? 90 : z.zor ? 65 : 78; puan = 0; agSayi = 0; agT = 0; bitti = false; bitirildi = false; bitisT = 0; mesajT = 0; hamle = false; O.fov(64); sahne_(0.016); yaz();
    },
    kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); O.sesDongu("dalgaDongu", 0); },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) {
      if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); O.sesDongu("dalgaDongu", 0); O.bitir(puan, { baslik: T("Süre doldu!"), satir: "🐟 " + puan }); } return 0; }
      sure -= dt; mesajT -= dt;
      const hedef = s.el > 0.62 ? 1 : 0;
      if (hedef !== (s.agSon || 0)) { s.agSon = hedef; O.cal("agAt", 0.5, hedef ? 0.95 : 1.15); }
      agT += (hedef - agT) * us(dt, 4);
      surus(s, dt, { vmax: 7.4 * (1 - 0.28 * agT), don: 1.55 });
      for (const [x, z, r] of KAYA) { const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz), mn = r + 1.3; if (d < mn) { s.x = x + dx / d * mn; s.z = z + dz / d * mn; if (s.v > 2) O.cal("sandalCarp", 0.6); s.v *= 0.4; } }
      { const dx = s.x - 40, dz = s.z - 40, d = Math.hypot(dx, dz); if (d < 7.5) { s.x = 40 + dx / d * 7.5; s.z = 40 + dz / d * 7.5; s.v *= 0.5; } }
      { const d = Math.hypot(s.x, s.z); if (d > SINIR) { s.x *= SINIR / d; s.z *= SINIR / d; s.v *= 0.6; } }
      const fx = Math.sin(s.a), fz = Math.cos(s.a), nx = s.x - fx * 4.6, nz = s.z - fz * 4.6;
      suru.forEach((r, i) => {
        r.a += r.hz * dt; r.cx += Math.cos(r.a * 0.3 + i) * dt * 0.7; r.cz += Math.sin(r.a * 0.25 + i * 2) * dt * 0.7;
        const dc = Math.hypot(r.cx, r.cz); if (dc > SINIR - 6) { r.cx *= (SINIR - 6) / dc; r.cz *= (SINIR - 6) / dc; }
        const zm = O.zaman(); let kalan = 0;
        r.b.forEach(f => {
          if (!f.canli) return; kalan++;
          const a = r.a + f.off, rd = f.rad * (r.yaris / 2.6), x = r.cx + Math.cos(a) * rd * 1.8, z = r.cz + Math.sin(a) * rd * 1.8;
          // tekne yaklaşırsa balıklar kaçar
          const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz < 9) { r.cx += dx * dt * 0.8; r.cz += dz * dt * 0.8; }
          if (agT > 0.8 && (x - nx) ** 2 + (z - nz) ** 2 < 2.3 * 2.3) { f.canli = false; f.m.visible = false; agSayi++; O.parAt(x, 0.3, z, 4, 0xbfe8ff, 3, 0.09); O.cal("balikTut", 0.55, 0.9 + Math.min(agSayi, 10) * 0.04); kalan--; }
        });
        if (!kalan) { r.bekle += dt; if (r.bekle > 4) suruKur(i, null); }
      });
      if (agT < 0.3 && agSayi > 0 && !hamle) {
        const ek = agSayi >= 6 ? agSayi * 5 : 0, kz = agSayi * 10 + ek; puan += kz; sonYaz = "🎣 +" + kz + (ek ? " 🔥" : ""); mesajT = 1.4; O.cal("kazan", 0.6); O.parAt(s.x, 1.5, s.z, 8, 0xffd23f, 4, 0.12); agSayi = 0;
      }
      if (agT > 0.5) hamle = false;
      if (Math.abs(s.v) > 0.7 && Math.random() < dt * 14) O.parAt(s.x - fx * 1.9, 0.12, s.z - fz * 1.9, 1, 0xffffff, 1.2, 0.1);
      O.sesDongu("arabaMotor", 0.14, 0.5 + Math.abs(s.v) * 0.05); O.sesDongu("dalgaDongu", 0.12, 0.85);
      if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
      sahne_(dt); if (!bitti) yaz();
      return 0;
    },
    tus() {}, dokun() {},
    poz(P, dt) { girdiOku(s, P, dt || 0.033); },
    onizle() {
      this.ac(); s.x = -3; s.z = -2; s.a = 0.5; agT = 1; sure = 60; puan = 120; suru[0].cx = s.x - Math.sin(0.5) * 5; suru[0].cz = s.z - Math.cos(0.5) * 5; suru[1].cx = 9; suru[1].cz = 12; suru[2].cx = -8; suru[2].cz = 11;
      suru.forEach(r => { r.hz = 0; }); sahne_(0.05); yaz();
    }
  }];
}
