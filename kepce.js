// Interactive Game — KEPÇE YÜKLEYİCİ (1 kişi) ve KEPÇE & KAMYON (2 kişi)
// Şantiyede sarı oyuncak kepçe: ayaklarla gider (bacak açma gazı), yumruklar direksiyondur, BAŞIN kepçedir (v5.151):
// baş dik: kepçe havada • başını eğ: kepçe iner (kum yığınının yanında kum alır) • başını kaldır: kepçe kalkar, dolu kepçe hiçbir yere dökülmez.
// Kamyonun yanında başını eğ: kepçe kamyona kilitlenir, kum topak topak (sümük gibi) kasaya akar. 3 kepçe dolunca kamyon gider.
// Boş kepçenin ağzı kollarına bakar (eller yukarı: ağız yukarı); doluyken ağız kapalı tutulur.
// 2 kişi: soldaki oyuncu kepçeyi, sağdaki kamyonu sürer. Kamyon dolunca boşaltma alanına gider, kollarını kaldırarak kasayı yatırır. Süre dolana kadar birlikte en çok yükü taşıyın!
import ortakKur from "./yeniOrtak.js";
export default function kepceKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, konL, citYap, ufukDekor, zeminYap, oyuncuYeni, girdiOku, surus, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 32, KUM = 0xe4c27c, KAPASITE = 3, AD = ["Ponçik", "Zıpır"];
  const YIGIN = [[-20, -14], [18, -16], [4, 22]];

  // ---------------- modeller ----------------
  function kepceYap() {
    const g = new THREE.Group(), b = [], cam = [], par = [];
    kutu(b, R.sari, 0, 0.85, 0.1, 1.75, 0.7, 2.7); kutu(b, R.sari, 0, 1.4, -0.95, 1.5, 0.55, 0.95); kutu(b, R.gri, 0, 1.1, -1.55, 1.75, 0.6, 0.45);
    for (let i = 0; i < 4; i++) kutu(b, i % 2 ? R.siyah : R.sari, -0.65 + i * 0.43, 0.85, -1.79, 0.22, 0.5, 0.04);      // arka karşı ağırlık şeritleri
    for (const sx of [-1, 1]) { kutu(b, R.siyah, sx * 0.97, 1.0, 0.1, 0.06, 0.12, 2.0); silL(b, R.gri, sx * 0.55, 1.78, -1.0, 0.1, 0.5, 0, 0, 8); }      // yan şerit, egzoz
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.cevre.tekerTak(g, sx * 1.0, 0.58, sz * 0.95, 0.58, 0.42, 0xffab05, "arazi"); kutu(b, R.sari, sx * 0.95, 1.18, sz * 0.95, 0.5, 0.1, 1.15); }
    kutu(b, R.beyaz, 0, 1.12, 1.34, 1.2, 0.3, 0.08);      // ön ızgara
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(b, R.siyah, sx * 0.62, 1.7 + 0.5, -0.1 + sz * 0.62, 0.07, 1.0, 0.07);      // kabin direkleri
    kutu(b, R.beyaz, 0, 2.7, -0.1, 1.5, 0.09, 1.45); kutu(b, R.siyah, 0, 1.45, -0.25, 0.6, 0.28, 0.5); kutu(b, R.kirmizi, 0, 1.62, -0.45, 0.6, 0.3, 0.1);      // tavan, koltuk
    silL(par, R.turuncu, 0.4, 2.85, -0.5, 0.11, 0.2, 0, 0, 10); for (const sx of [-1, 1]) kureL(par, 0xfff6c0, sx * 0.55, 1.15, 1.37, 0.14, 0.14, 0.06, 8);
    kutu(cam, 0xbfe8ff, 0, 1.95, 0.6, 1.3, 0.55, 0.05);
    for (const yan of [-1, 1]) {
      b.push(p(O.yKutu(0.18, 0.36, 1.52, 0.07), 0xe69b04, yan * 0.85, 1.33, -0.34));
      kutu(b, 0x243449, yan * 0.95, 1.36, -0.74, 0.051, 0.25, 0.53);
      for (let j = 0; j < 5; j++) kutu(b, 0xffb400, yan * 0.98, 1.27 + j * 0.043, -0.74, 0.044, 0.016, 0.48);
      kutu(b, 0x344966, yan * 0.88, 0.91, 0.1, 0.25, 0.1, 0.71);
      kutu(par, 0xff6036, yan * 0.59, 1.01, -1.8, 0.23, 0.15, 0.06);
    }
    kutu(b, 0xffb500, 0, 2.72, -0.08, 1.52, 0.12, 1.51);
    K.cevre.arkaDonanim(b, 0, 0.91, -1.79, 1.64, 0xffaa14);
    g.add(K.cevre.kaportaAg(b), ag(cam, false, O.mCam), ag(par, false, O.mParlak));
    const kol = new THREE.Group(); kol.position.set(0, 1.05, 0.55); g.add(kol);
    const ka = []; for (const sx of [-1, 1]) { kutu(ka, R.sari, sx * 0.78, 0, 1.15, 0.2, 0.28, 2.4); silL(ka, R.gri, sx * 0.5, 0.2, 0.7, 0.07, 1.4, PI / 2, 0, 8); }
    silL(ka, R.siyah, 0, 0, 2.3, 0.09, 1.8, 0, PI / 2, 8);
    for (const yan of [-1, 1]) {
      K.cevre.boruL(ka, 0x273347, yan * 0.61, 0.083, 0.19, yan * 0.61, 0.075, 1.28, 0.104);
      K.cevre.boruL(ka, 0xa7b3bd, yan * 0.61, 0.075, 1.19, yan * 0.71, -0.017, 2.07, 0.049);
      K.cevre.boruL(ka, 0x3e433d, yan * 0.71, 0.143, 0.22, yan * 0.71, 0.151, 1.89, 0.026);
      for (const z of [0.31, 2.17]) kureL(ka, 0xc48d2b, yan * 0.897, 0.015, z, 0.047, 0.081, 0.081, 12);
    }
    kol.add(ag(ka));
    const kova = new THREE.Group(); kova.position.set(0, 0, 2.3); kol.add(kova);
    const kv = []; kutu(kv, R.turuncu, 0, -0.45, 0.4, 2.0, 0.12, 1.2); kutu(kv, R.turuncu, 0, -0.08, -0.2, 2.0, 0.85, 0.1); for (const sx of [-1, 1]) kutu(kv, R.turuncu, sx * 0.95, -0.12, 0.4, 0.1, 0.7, 1.2);
    for (let i = 0; i < 5; i++) kutu(kv, R.gri, -0.8 + i * 0.4, -0.5, 1.03, 0.14, 0.1, 0.22); kutu(kv, R.siyah, 0, 0.3, -0.2, 2.0, 0.1, 0.14);
    for (const yan of [-1, 1]) {
      kutu(kv, 0xffb109, yan * 0.98, 0.13, 0.42, 0.16, 0.15, 1.32);
      kutu(kv, 0xbd590c, yan * 1.005, -0.16, 0.46, 0.07, 0.36, 0.91);
      silL(kv, 0xffce46, yan * 1.055, -0.1, 0.14, 0.10, 0.055, 0, PI / 2, 16);
    }
    kova.add(ag(kv));
    const kum = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: KUM, roughness: 1 })); kum.scale.set(0.85, 0.5, 0.5); kum.position.set(0, -0.28, 0.4); kum.castShadow = true; kova.add(kum);
    return { g, kol, kova, kum };
  }
  function kamyonYap(renk) {
    const g = new THREE.Group(), b = [], cam = [];
    kutu(b, R.gri, 0, 0.78, 0, 1.9, 0.26, 5.6); kutu(b, R.siyah, 0, 0.55, -0.6, 1.5, 0.2, 3.6);
    kutu(b, renk, 0, 1.0, 2.15, 1.95, 0.6, 1.5); kutu(b, renk, 0, 1.55, 2.6, 1.95, 1.0, 0.6); kutu(b, R.beyaz, 0, 1.12, 2.93, 1.5, 0.3, 0.08);
    for (const sx of [-1, 1]) { kutu(b, renk, sx * 0.93, 1.55, 1.95, 0.1, 0.55, 1.15); kutu(b, R.siyah, sx * 1.0, 1.0, 2.5, 0.05, 0.2, 0.7); kureL(b, 0xfff6c0, sx * 0.7, 1.0, 2.96, 0.16, 0.16, 0.06, 8); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(b, R.siyah, sx * 0.8, 2.1, 1.75 + sz * 0.52, 0.07, 0.8, 0.07);
    kutu(b, renk, 0, 2.52, 2.05, 1.9, 0.09, 1.3); kutu(b, R.kirmizi, 0, 2.62, 2.0, 1.2, 0.1, 0.25);
    for (const z of [2.2, -1.05, -2.05]) for (const sx of [-1, 1]) { K.cevre.tekerTak(g, sx * 1.0, 0.65, z, 0.65, 0.45, 0xf7c55a, "arazi"); kutu(b, renk, sx * 0.95, 1.4, z, 0.5, 0.08, 1.2); }
    kutu(cam, 0xbfe8ff, 0, 1.9, 2.97, 1.5, 0.45, 0.05); kutu(cam, 0xbfe8ff, 0, 2.15, 1.55, 1.5, 0.05, 0.05);
    K.cevre.arkaDonanim(b, 0, 0.61, -2.83, 1.83, 0xffc135);
    g.add(K.cevre.kaportaAg(b), ag(cam, false, O.mCam));
    const kasa = new THREE.Group(); kasa.position.set(0, 0.95, -2.7); g.add(kasa);
    const k = []; kutu(k, 0x8a8f98, 0, 0.05, 1.7, 2.1, 0.16, 3.5); for (const sx of [-1, 1]) { kutu(k, renk, sx * 1.0, 0.55, 1.7, 0.14, 1.0, 3.5); kutu(k, R.sari, sx * 1.0, 0.95, 1.7, 0.16, 0.12, 3.5); }
    kutu(k, renk, 0, 0.55, 3.4, 2.1, 1.0, 0.14); kutu(k, R.gri, 0, 0.5, -0.05, 2.1, 0.9, 0.12);
    for (let i = 0; i < 4; i++) kutu(k, R.sari, -0.75 + i * 0.5, 0.5, -0.12, 0.2, 0.7, 0.04);
    for (const yan of [-1, 1]) {
      for (let i = 0; i < 5; i++) kutu(k, 0xae1733, yan * 1.085, 0.56, 0.31 + i * 0.69, 0.11, 0.79, 0.12, 0, -0.18);
      kutu(k, 0xffba0d, yan * 1.09, 0.2, 1.7, 0.055, 0.11, 3.41);
    }
    kutu(k, 0x832e35, 0, 0.46, -0.137, 1.86, 0.57, 0.051);
    for (let j = 0; j < 9; j++) kutu(k, j % 2 ? 0xfab62a : 0xdd5a1e, (j - 4) * 0.195, 0.46, -0.18, 0.118, 0.48, 0.033, 0, 0, -0.42);
    kasa.add(ag(k));
    const yuk = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: KUM, roughness: 1 })); yuk.scale.set(0.95, 0.7, 1.6); yuk.position.set(0, 0.1, 1.7); yuk.castShadow = true; kasa.add(yuk);
    return { g, kasa, yukM: yuk };
  }

  // Baş eğme: burnun omuz hizasına göre yüksekliği, dik duruştaki değerine göre (yavaşça öğrenilir). 0: dik, 1: iyice eğik.
  function basOku(s, H) {
    const g = Math.max(H.gen || 0.2, 0.03), hb = (H.oy - H.by) / g;
    if (s.basTab === undefined || s.basTab === null) s.basTab = hb;
    if (hb > s.basTab) s.basTab += (hb - s.basTab) * 0.25; else if (hb > s.basTab * 0.85) s.basTab += (hb - s.basTab) * 0.01;      // dik duruş: yukarı hızlı, aşağı çok yavaş
    const e = sinirla((s.basTab - hb) / Math.max(0.2, s.basTab * 0.45), 0, 1);
    s.basE = e; if (!s.basAsagi && e > 0.5) s.basAsagi = true; else if (s.basAsagi && e < 0.25) s.basAsagi = false;
  }
  // Sümük gibi akan kum topakları: kovadan kasaya düşer, düşerken uzar, inince yayılıp kasaya karışır
  const blopMat = new THREE.MeshStandardMaterial({ color: KUM, roughness: 0.35, metalness: 0.05 });
  const blopGeo = new THREE.SphereGeometry(0.42, 14, 10);
  function oyunYap(iki) {
    const bloplar = [];
    let grup, ozel = [], pl, kep = [], kam = [], ky, yiginlar = [], kamyon = [], bitti, bitisT, sure, skor, yukSay, tamamKam, bitirildi, bolge, kamyonSira, kutlaT, skorF;
    const SLOT = [{ x: -12, z: 6, a: 0 }, { x: 14, z: 6, a: PI }, { x: 0, z: -6, a: PI / 2 }];
    function dunya(g) {
      g.add(zeminYap(YARI * 4, (c, w, h) => {
        c.fillStyle = "#a37645"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "225,195,140" : "120,88,52"},${0.06 + Math.random() * 0.1})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 50, 8 + Math.random() * 30, Math.random() * 3, 0, 7); c.fill(); }
        for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "240,215,165" : "100,72,42"},${0.1 + Math.random() * 0.2})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2, 1.5 + Math.random() * 2); }
        c.strokeStyle = "rgba(80,56,32,.22)"; c.lineWidth = 9; for (let i = 0; i < 7; i++) { c.beginPath(); let x = Math.random() * w, y = 0; c.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (Math.random() - 0.5) * 80; y += h / 8; c.lineTo(x, y); } c.stroke(); }
      }, 6));
      g.add(citYap(YARI + 1, R.beyaz, R.turuncu));
      const d = [], yesil = [];
      for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, r = YARI + 9 + (i % 3) * 5; agacL(yesil, Math.cos(a) * r, Math.sin(a) * r, 1.3 + (i % 4) * 0.25); }
      g.add(ag(yesil, false)); ufukDekor(g, YARI + 12, "park");
      for (const [x, z] of [[-26, 24], [26, 24], [-28, -4], [27, -24]]) konL(d, x, z);
      for (const [x, z] of [[-10, 26], [-8.2, 27.2], [24, 14]]) K.cevre.varilL(d, x, z, 0x287a9c);
      // konteyner ofisi + vinç
      kutu(d, R.mavi, 28, 1.1, -6, 3.2, 2.2, 7.5); kutu(d, R.beyaz, 26.35, 1.4, -6, 0.06, 0.7, 1.6); kutu(d, R.beyaz, 26.35, 1.4, -3.3, 0.06, 0.7, 1.2);
      kutu(d, R.sari, -29, 6, -24, 0.7, 12, 0.7); kutu(d, R.sari, -23, 12.2, -24, 14, 0.5, 0.5); kutu(d, R.gri, -29, 12.8, -24, 1.4, 1.2, 1.4); silL(d, R.siyah, -17.5, 10, -24, 0.05, 4.3, 0, 0, 6); kutu(d, R.turuncu, -17.5, 7.7, -24, 1.4, 0.6, 1.2);
      for (let i = 0; i < 17; i++) {
        kutu(d, i % 2 ? 0x4e6972 : 0x64808a, 26.34, 1.1, -9.45 + i * 0.43, 0.12, 2.12, 0.09);
      }
      for (const [x, z, s] of [[23,-11,1.15], [23,-13,1.28], [-29,21,1.3], [-27,21,0.94]]) {
        K.cevre.kasaL(d, x, z, s, z * 0.1);
        K.cevre.cayirL(d, x + 1.8, z, 0.8);
      }
      for (let j = 0; j < 8; j++) {
        kutu(d, 0x796650, -29, 0.8 + j * 1.35, -23.58, 0.63, 0.09, 0.13);
        kutu(d, 0xa88747, -29, j * 1.55 + 1, -24.32, 0.59, 1.5, 0.075, 0, 0, j % 2 ? 0.37 : -0.37);
      }
      g.add(ag(d));
      yiginlar = YIGIN.map(([x, z]) => {
        const l = []; kureL(l, KUM, 0, 0, 0, 4.2, 3.4, 4.2, 14); for (let i = 0; i < 6; i++) kureL(l, i % 2 ? 0xd9b46c : 0xedcf8e, Math.cos(i * 1.1) * 3.1, 0, Math.sin(i * 1.1) * 3.1, 1.5 + (i % 3) * 0.3, 1.0, 1.5 + (i % 2) * 0.3, 10);
        const m = ag(l); m.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); m.position.set(x, 0, z); g.add(m);
        return { x, z, r: 4.2, kum: 1, m };
      });
      if (iki) {      // boşaltma alanı: yeşil daire + oklar
        bolge = new THREE.Group(); const z = [];
        silL(z, 0x57b86a, 0, 0.03, 0, 5.6, 0.06, 0, 0, 28); silL(z, 0x8de39f, 0, 0.07, 0, 4.6, 0.04, 0, 0, 28); silL(z, 0x57b86a, 0, 0.1, 0, 3.4, 0.04, 0, 0, 28);
        for (let i = 0; i < 4; i++) { const a = i * PI / 2; kutu(z, R.beyaz, Math.cos(a) * 5.0, 0.13, Math.sin(a) * 5.0, 0.4, 0.04, 0.9, -a); }
        kutu(z, R.beyaz, 0, 0.14, 0, 0.5, 0.04, 2.4); kutu(z, R.beyaz, 0, 0.14, 0, 2.4, 0.04, 0.5);
        const zm = ag(z, false); zm.receiveShadow = true; bolge.add(zm); bolge.position.set(0, 0, -YARI + 7); g.add(bolge);
        const kum = []; kureL(kum, KUM, 0, 0, 0, 3.4, 1.4, 3.4, 12); const y = ag(kum); y.position.set(0, 0.0, -YARI + 3); y.scale.setScalar(0.01); g.add(y); bolge.yigin = y;
      }
    }
    const yakin = (a, b, d) => Math.hypot(a.x - b.x, a.z - b.z) < d;
    function kamyonBas(i = 0) { const t = kamyon[0], s = SLOT[kamyonSira % 3]; kamyonSira++; Object.assign(t, { durum: "gel", t: 0, yuk: 0, x: s.x - Math.sin(s.a) * 38, z: s.z - Math.cos(s.a) * 38, a: s.a, hx: s.x, hz: s.z, v: 0 }); t.g.visible = true; }
    function yatak(t) { return { x: t.x - Math.sin(t.a), z: t.z - Math.cos(t.a) }; }
    function sahne_(dt) {
      const zm = O.zaman();
      pl.forEach((s, i) => {
        const k = kep[i]; if (!k) return;
        k.g.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 22) * 0.012 : 0, s.z); k.g.rotation.y = s.a; K.cevre.tekerDondur(k.g, s.v * dt);
        const th = 0.45 - 1.2 * (s.kepY ?? 1); k.kol.rotation.x = th; const dump = s.bosalt ? 1 : 0; s.dumpA = (s.dumpA || 0) + (dump - (s.dumpA || 0)) * us(dt || 0.016, 8);
        const agiz = s.dolu > 0.03 ? -0.3 : (s.el - 0.45) * -0.9;      // boşken ağız kollara bakar, doluyken kapalı (dökülmez)
        s.agizA = (s.agizA || 0) + (agiz - (s.agizA || 0)) * us(dt || 0.016, 8);
        k.kova.rotation.x = -th - 0.18 + s.agizA + s.dumpA * 1.15; k.kum.visible = s.dolu > 0.03; k.kum.scale.set(0.85, 0.12 + 0.5 * s.dolu, 0.5); k.kum.position.y = -0.38 + 0.14 * s.dolu;
        surucuDurus(iki ? O.oyuncular()[0] : O.karakter(), s, O.D);
      });
      if (iki) surucuDurus(O.oyuncular()[1], pl[1], pl[1].D);
      for (const t of kamyon) {
        if (!t.g.visible) continue;
        t.g.position.set(t.x, Math.abs(t.v || 0) > 0.5 ? Math.sin(zm * 20) * 0.01 : 0, t.z); t.g.rotation.y = t.a; K.cevre.tekerDondur(t.g, t.v * dt);
        t.kasa.rotation.x = -(t.kaldir || 0) * 0.95; t.yukM.visible = t.yuk_ > 0.03; t.yukM.scale.set(0.95, 0.12 + 0.62 * Math.min(1, t.yuk_ / KAPASITE), 1.6); t.yukM.position.y = -0.1 + 0.3 * Math.min(1, t.yuk_ / KAPASITE);
      }
      ozel.forEach(f => f(dt));
      for (const b of bloplar) {
        if (!b.a) { b.m.visible = false; continue; }
        b.m.visible = true; b.m.position.set(b.x, b.y, b.z);
        if (b.in > 0) { const k = b.in / 0.35; b.m.scale.set(b.s * (1 + 0.7 * k), b.s * (1 - 0.6 * k), b.s * (1 + 0.7 * k)); }      // yere yayılma
        else { const uz = 1 + Math.min(1.4, b.vy * 0.09); b.m.scale.set(b.s / Math.sqrt(uz), b.s * uz, b.s / Math.sqrt(uz)); }      // düşerken uzar
      }
    }
    // kovadan kasaya topaklar: her biri yükün bir parçasını taşır
    function blopAt(x, y, z, hx, hy, hz, yuk, gecik) {
      let b = bloplar.find(q => !q.a); if (!b) { b = { m: new THREE.Mesh(blopGeo, blopMat) }; b.m.castShadow = true; grup.add(b.m); bloplar.push(b); }
      Object.assign(b, { a: true, x, y, z, ox: x, oz: z, hx, hy, hz, vy: 0, t: -gecik, in: 0, yuk, s: 0.55 + yuk * 0.9 }); b.m.visible = false;
    }
    function bloplarGuncelle(dt, t) {
      for (const b of bloplar) {
        if (!b.a) continue;
        b.t += dt; if (b.t < 0) { b.m.visible = false; continue; }
        if (b.in > 0) { b.in -= dt; if (b.in <= 0) { b.a = false; } continue; }
        b.vy += 15 * dt; b.y -= b.vy * dt;
        const k = Math.min(1, b.t / 0.55); b.x = b.ox + (b.hx - b.ox) * k; b.z = b.oz + (b.hz - b.oz) * k;
        if (b.y <= b.hy) { b.y = b.hy; b.in = 0.35; t.yuk = Math.min(KAPASITE, t.yuk + b.yuk); t.yuk_ = t.yuk; O.cal("kumDok", 0.4, 0.75 + Math.random() * 0.2); O.parAt(b.x, b.y + 0.2, b.z, 3, KUM, 1.6, 0.09); }
      }
    }
    function kameralar() {
      if (!iki) { kamAyarla(kam[0], pl[0], 9.5, 6.8, 6, 1.0); O.hPoz.copy(kam[0].poz); O.hBak.copy(kam[0].bak); return; }
      kamAyarla(kam[0], pl[0], 9.5, 6.8, 6, 1.0); kamAyarla(kam[1], pl[1], 11, 7.4, 7, 1.2);
      O.hPoz.set((pl[0].x + pl[1].x) / 2, 14, Math.max(pl[0].z, pl[1].z) + 12); O.hBak.set((pl[0].x + pl[1].x) / 2, 0, (pl[0].z + pl[1].z) / 2);
      O.ikiTakip({ x: pl[0].x, z: pl[0].z }, { x: pl[1].x, z: pl[1].z }, { y: 7, geri: 9, ileri: 7, hep: true, bol: true, kameralar: kam });
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🚜 " + Math.round(pl[0].dolu * 100) + "%"); O.sagYaz(AD[1] + " 🚛 " + Math.min(KAPASITE, Math.floor(kamyon[0].yuk_ * 10) / 10) + "/" + KAPASITE); hud("⏱ " + sn + "   📦 " + Math.floor(yukSay)); }
      else hud("⏱ " + sn + "   🚛 " + kamyon.teslim + "   📦 " + Math.floor(yukSay) + "   ⛏️ " + Math.round(pl[0].dolu * 100) + "%");
    }
    function bitir_() {
      if (bitirildi) return; bitirildi = true; O.sesDongu("arabaMotor", 0);
      if (iki) O.bitir(skor, { baslik: "🏗️ " + T("Süre doldu!"), satir: "📦 " + Math.floor(yukSay) + " " + T("yük taşıdınız") });
      else O.bitir(skor, { baslik: T("Süre doldu!"), satir: "🚛 " + kamyon.teslim + "  📦 " + Math.floor(yukSay) });
    }
    return {
      id: iki ? "kepce2" : "kepce", esi: iki ? "kepce" : undefined, ad: "Kepçe Operatörü", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Soldaki kepçeyi, sağdaki kamyonu sürer. Kepçe: kumun yanında başını eğ, kum al; başını kaldır, kamyonun yanında yine eğ: kum kamyona dökülür. Kamyon yeşil alanda kollarını kaldırıp kasayı yatırır" : "Ayaklarınla sür, yumruklarınla dön. Kumun yanında başını eğ: kepçe kum alır. Başını kaldır: kepçe kalkar. Kamyonun yanında başını eğ: kum kamyona dökülür. 3 kepçede kamyon dolar",
      ogretici: iki ? [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: PZ.direL, b: PZ.direR, efekt: "🚜↪️", sonuc: "" },
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Kepçe: kumun yanında başını eğ, kum al; kamyonun yanında yine eğ, dök", a: PZ.duz, b: PZ.duz, efekt: "🙇⛏️➡️🚛", sonuc: "" },
        { tr: "Kamyon: yeşil alanda kollarını kaldır, kasa yatar", a: PZ.onde, b: PZ.yukari, efekt: "🚛⬆️🟢", sonuc: "Birlikte en çok yükü taşıyın" }
      ] : [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Kepçe sağa sola döner" },
        { tr: "Kumun yanında başını eğ: kepçe iner, kum alır", a: PZ.duz, b: PZ.duz, efekt: "🙇⛏️🏖️", sonuc: "Başını kaldır: kepçe kalkar, kum dökülmez" },
        { tr: "Kamyonun yanında başını eğ: kum kamyona dökülür", a: PZ.duz, b: PZ.duz, efekt: "🙇🚛", sonuc: "3 kepçede kamyon dolup gider" }
      ],
      kur() {
        grup = grupYap(); dunya(grup);
        pl = (iki ? [0, 1] : [0]).map(i => oyuncuYeni(i)); kam = pl.map(() => kamYeni());
        kep = []; const n = iki ? 1 : 1; for (let i = 0; i < n; i++) { const k = kepceYap(); grup.add(k.g); kep.push(k); }
        const t = kamyonYap(0xe92b3f); grup.add(t.g); t.g.visible = false; Object.assign(t, { x: 0, z: 0, a: 0, yuk: 0, v: 0, yuk_: 0, kaldir: 0, durum: "bekle" }); kamyon = [t]; kamyon.teslim = 0;
        if (iki) { const t2 = kamyon[0]; }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        const ks = O.oyuncular(), k0 = iki ? ks[0] : O.karakter();
        pl.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 8 : -9) : 0, z: iki ? 12 : -14, a: iki ? (i ? PI * 0.9 : 0.2) : 0, v: 0, don: 0, el: 0, elH: 0, dolu: 0, yuksek: false, bosalt: false, dumpA: 0, kamT: 0, kepY: 1, basE: 0, basAsagi: false, basTab: null, agizA: 0, en: { onc: null, e: 0 } }));
        for (const b of bloplar) b.a = false;
        yiginlar.forEach(y => { y.kum = 1; });
        O.karakterTak(k0, kep[0].g, 0, 1.0, -0.4, 0.55, PI);
        const t = kamyon[0]; kamyon.teslim = 0; t.yuk_ = 0; t.kaldir = 0; kamyonSira = 0;
        if (iki) { O.karakterTak(ks[1], t.g, 0, 0.95, 2.1, 0.5, PI); Object.assign(t, { durum: "surus", x: 8, z: 12, a: PI * 0.9, v: 0, yuk: 0, yuk_: 0 }); t.g.visible = true; Object.assign(pl[1], { x: 8, z: 12, a: PI * 0.9 }); }
        else kamyonBas();
        const z = O.Z(); sure = iki ? 120 : (z.kolay ? 110 : z.zor ? 75 : 90); skor = 0; skorF = 0; yukSay = 0; bitti = false; bitirildi = false; bitisT = 0; kutlaT = 0;
        O.fov(62); sahne_(0.016); kameralar(); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); kameralar(); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; sahne_(dt); kameralar(); if (bitisT > 1.8) bitir_(); return 0; }
        sure -= dt;
        const L = pl[0], t = kamyon[0], P = iki ? pl[1] : null;
        surus(L, dt, { vmax: iki ? 8.5 : 9.5, don: 1.6 }, iki);
        if (iki) {
          surus(P, dt, { vmax: 11, don: 1.5 }, iki); t.x = P.x; t.z = P.z; t.a = P.a; t.v = P.v;
          t.kaldir += ((P.el > 0.65 && yakin(t, bolge.position, 5.6) ? 1 : 0) - t.kaldir) * us(dt, 3);
        }
        for (const s of pl) K.alanKay(s, YARI - 2.4, YARI - 2.4, dt);
        // araçlar birbirinden geçmesin
        if (iki) { const dx = pl[1].x - pl[0].x, dz = pl[1].z - pl[0].z, d = Math.hypot(dx, dz) || 1, mn = 3.6; if (d < mn) { const it = (mn - d) / 2; pl[0].x -= dx / d * it; pl[0].z -= dz / d * it; pl[1].x += dx / d * it; pl[1].z += dz / d * it; } t.x = P.x; t.z = P.z; }
        else if (t.durum === "bekle" || t.durum === "git" || t.durum === "gel") { const b = yatak(t), dx = L.x - b.x, dz = L.z - b.z, d = Math.hypot(dx, dz) || 1; if (d < 3.1) { L.x = b.x + dx / d * 3.1; L.z = b.z + dz / d * 3.1; L.v *= 0.7; } }
        // kepçe yüksekliği başla: eğik = aşağı (klavyede ↓ / ↑ okları: el yüksekliği)
        const asagi = O.kameraKontrol() ? L.basAsagi : L.el < 0.4;
        L.kepY += ((asagi ? 0 : 1) - L.kepY) * us(dt, 3.2);
        const bx = L.x + Math.sin(L.a) * 3.0, bz = L.z + Math.cos(L.a) * 3.0;
        const yt = iki || t.durum === "bekle" ? yatak(t) : null, kamyonYakin = yt && Math.hypot(bx - yt.x, bz - yt.z) < 4.2;
        for (const y of yiginlar) {
          const sc = 0.4 + 0.6 * y.kum;
          y.m.scale.set(sc, 0.3 + 0.7 * sc, sc);
          y.kum = Math.min(1, y.kum + dt * 0.03);
          if (!asagi || L.kepY > 0.45 || L.bosalt || L.dolu >= 1 || Math.hypot(bx - y.x, bz - y.z) >= y.r * sc + 1.1 || y.kum <= 0.08) continue;
          const miktar = Math.min(1 - L.dolu, dt * 1.65);
          L.dolu += miktar; y.kum -= miktar * 0.25;
          L.kazT = (L.kazT || 0) - dt; if (L.kazT <= 0) { L.kazT = 0.26; O.cal("kumKaz", 0.45, 0.9 + Math.random() * 0.2); }
          if (L.dolu >= 1) O.cal("kepceDolu", 0.7);
          if (Math.random() < dt * 15) O.parAt(bx, 0.5, bz, 2, KUM, 2.6, 0.1);
        }
        // kamyonun yanında baş eğildi: kepçe kasaya kilitlenir ve topak topak döker (başka yerde dolu kepçe dökülmez)
        if (!L.bosalt && L.dolu > 0.05 && asagi && kamyonYakin && t.yuk < KAPASITE - 0.02) {
          L.bosalt = true; L.kilitT = 0.9;
          const kv = kep[0].kova.getWorldPosition(new THREE.Vector3()), parca = Math.min(L.dolu, KAPASITE - t.yuk), n = 4;
          for (let j = 0; j < n; j++) blopAt(kv.x, Math.max(kv.y, 2.4) + 0.3, kv.z, yt.x + (Math.random() - 0.5) * 0.6, 1.55, yt.z + (Math.random() - 0.5) * 1.2, parca / n, j * 0.16);
          L.dolu = 0; O.cal("kumDok", 0.6, 0.8);
        }
        if (L.bosalt) {
          L.kilitT -= dt;
          if (yt) { const hx = yt.x - Math.sin(L.a) * 3.0, hz = yt.z - Math.cos(L.a) * 3.0, k = us(dt, 6); L.x += (hx - L.x) * k; L.z += (hz - L.z) * k; L.v *= 0.5; }      // kilit: kepçe kasanın üstüne oturur
          if (L.kilitT <= 0) L.bosalt = false;
        }
        bloplarGuncelle(dt, t);
        if (!iki && t.durum === "bekle" && t.yuk >= KAPASITE - 0.02 && !bloplar.some(q => q.a)) {
          t.durum = "git"; t.t = 0; kamyon.teslim++; yukSay += KAPASITE; skorF += 50 + KAPASITE * 15; sure += 6;
          O.cal("kazan", 0.8); O.parAt(t.x, 3, t.z, 24, 0xffe066, 6, 0.14);
        }
        if (!iki) {
          t.t += dt;
          if (t.durum === "gel") { const k = Math.min(1, t.t / 3.4), e = 1 - Math.pow(1 - k, 2), s = SLOT[(kamyonSira - 1) % 3]; t.x = s.x - Math.sin(s.a) * 38 * (1 - e); t.z = s.z - Math.cos(s.a) * 38 * (1 - e); t.v = 9 * (1 - k); if (k >= 1) { t.durum = "bekle"; t.v = 0; O.cal("kapiKapa", 0.6); } }
          else if (t.durum === "git") { t.v = Math.min(16, t.v + dt * 7); t.x += Math.sin(t.a) * t.v * dt; t.z += Math.cos(t.a) * t.v * dt; if (t.t > 3.2) { t.g.visible = false; kamyonBas(); } if (Math.random() < 0.3) O.parAt(t.x - Math.sin(t.a) * 3, 0.4, t.z - Math.cos(t.a) * 3, 2, 0xcdbb98, 2, 0.12); }
        } else {
          // kamyon boşaltma alanında kollar yukarıdayken kasa kalkar ve yük boşalır
          if (t.kaldir > 0.7 && t.yuk > 0.01) {
            const am = Math.min(t.yuk, dt * 1.5); t.yuk -= am; t.yuk_ = t.yuk; yukSay += am; skorF += am * 25;
            bolge.yigin.scale.setScalar(Math.min(1, bolge.yigin.scale.x + am * 0.05)); if (Math.random() < 0.8) O.parAt(t.x - Math.sin(t.a) * 4.6, 1.2, t.z - Math.cos(t.a) * 4.6, 2, KUM, 3, 0.12);
            if (!t.bosT || t.bosT < 0) { O.cal("kumDok", 0.5); t.bosT = 0.5; } t.bosT -= dt;
          }
        }
        t.yuk_ = t.yuk;
        O.sesDongu("arabaMotor", 0.3, 0.55 + Math.abs(L.v) * 0.05);
        skor = Math.round(skorF); if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); O.durumYaz("⏰ " + T("Süre doldu!")); }
        sahne_(dt); kameralar(); if (!bitti) yaz();
        if (!iki) kutlaT = 0;
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) { girdiOku(pl[i], H, dt || 0.033); if (i === 0) basOku(pl[0], H); } }); }
        else { girdiOku(pl[0], P, dt || 0.033); basOku(pl[0], P); }
      },
      onizle() {
        this.ac(); const L = pl[0]; L.x = iki ? -4 : -3; L.z = 6; L.a = 0.5; L.el = L.elH = 0.85; L.dolu = 1; L.kepY = 1;
        if (!iki) { const t = kamyon[0]; Object.assign(t, { durum: "bekle", x: -12, z: 12, a: 0 + 0.0, yuk: 2, yuk_: 2 }); kamyon[0].g.visible = true; L.x = -6.4; L.z = 12; L.a = -PI / 2; L.el = L.elH = 0.9; }
        else { const t = kamyon[0], P = pl[1]; P.x = 3; P.z = 14; P.a = PI * 0.8; t.yuk = 3; t.yuk_ = 3; t.x = P.x; t.z = P.z; t.a = P.a; L.x = -2.5; L.z = 12; L.a = PI * 0.3; L.el = L.elH = 0.9; }
        for (let i = 0; i < 6; i++) sahne_(0.05); kameralar();
      }
    };
  }
  return [oyunYap(false), oyunYap(true)];
}
