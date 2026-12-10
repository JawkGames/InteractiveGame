// Interactive Game — TAKSİ (1 kişi)
// Oyuncak şehirde taksi şoförüsün. Yerinde yürü: taksi gider. Yumruklar direksiyondur. Mavi ışığın yanındaki yolcuyu al, yeşil ışığa götür.
// Ne kadar hızlı götürürsen o kadar bahşiş alırsın. Ellerini kaldır: korna çal, önündeki trafik çekilir. Binalara ve arabalara çarpma!
import ortakKur from "./yeniOrtak.js";
export default function taksiKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const PITCH = 32, BLOK = 22, YOLLAR = [-80, -48, -16, 16, 48, 80], KENAR = 86;
  const BLOKLAR = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) BLOKLAR.push([i * PITCH, j * PITCH]);
  const RENK = [0xe86a5a, 0x6aa8e8, 0xf2c14e, 0x8fd18f, 0xc79be8, 0xf2a35e, 0x7fd6d0, 0xe8d6b0];

  function arabaYap(renk, taksi) {
    const g = new THREE.Group(), l = [], par = [];
    kutu(l, renk, 0, 0.62, 0, 1.7, 0.6, 3.6); kutu(l, renk, 0, 1.12, -0.15, 1.5, 0.5, 1.9); kutu(par, 0xbfe8ff, 0, 1.16, -0.15, 1.52, 0.34, 1.7); kutu(l, renk, 0, 1.4, -0.15, 1.5, 0.06, 1.9);
    kutu(par, 0xfff6c0, -0.55, 0.7, 1.82, 0.3, 0.2, 0.05); kutu(par, 0xfff6c0, 0.55, 0.7, 1.82, 0.3, 0.2, 0.05); kutu(par, 0xff4a4a, -0.55, 0.7, -1.82, 0.3, 0.2, 0.05); kutu(par, 0xff4a4a, 0.55, 0.7, -1.82, 0.3, 0.2, 0.05);
    for (const sx of [-1, 1]) for (const z of [-1.15, 1.15]) teker(l, sx * 0.88, 0.34, z, 0.34, 0.28);
    if (taksi) { kutu(l, R.beyaz, 0, 0.62, 0, 1.72, 0.14, 3.62); kutu(l, R.siyah, 0, 0.62, 0.9, 1.74, 0.05, 0.12, 0); for (let i = 0; i < 6; i++) kutu(l, i % 2 ? R.siyah : R.beyaz, 0, 0.62, -1.45 + i * 0.18, 1.74, 0.06, 0.09); kutu(par, 0xffe14a, 0, 1.58, -0.15, 0.7, 0.2, 0.3); }
    g.add(ag(l, true, O.mBoya), ag(par, false, O.mParlak)); return g;
  }
  function okYap() { const l = []; kutu(l, 0xffd23f, 0, 0, 0, 0.35, 0.18, 1.0); l.push(p(koni(3), 0xffd23f, 0, 0, 0.9, PI / 2, 0, 0, 0.55, 0.7, 0.55)); const m = ag(l, false); return m; }
  function insanYap(renk) { const l = []; silL(l, renk, 0, 0.55, 0, 0.26, 0.7, 0, 0, 8); kureL(l, 0xf2c9a0, 0, 1.15, 0, 0.24, 0.24, 0.24, 8); kureL(l, R.siyah, 0, 1.28, 0, 0.26, 0.14, 0.26, 8); return ag(l); }
  function isaretYap(renk) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.y = 7; return m; }

  let grup, s, taksi, ok, kamB = kamYeni(), trafik = [], yolcu, hedef, isaretM, isaretY, insan, bayrak, sure, kazanc, teslim, bitti, bitisT, bitirildi, durum, yolcuT, mesajT, sonYaz, kornaT, sersem;
  const yolHizada = (x, z) => YOLLAR.some(c => Math.abs(x - c) < 5.5) || YOLLAR.some(c => Math.abs(z - c) < 5.5);

  function dunya(g) {
    const yer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x4a4d57, roughness: 0.95 })); yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
    const o = [];
    // şeritler
    for (const c of YOLLAR) for (let t = -KENAR; t <= KENAR; t += 5) { kutu(o, 0xffe27a, c, 0.04, t, 0.22, 0.02, 2.2); kutu(o, 0xffe27a, t, 0.04, c, 2.2, 0.02, 0.22); }
    // blok + bina
    BLOKLAR.forEach(([bx, bz], k) => {
      kutu(o, 0xc9c6bd, bx, 0.1, bz, BLOK + 1.5, 0.2, BLOK + 1.5);
      const n = k % 3 === 0 ? 1 : 2;
      for (let q = 0; q < n; q++) {
        const w = n === 1 ? 17 : 9, d = n === 1 ? 17 : 17, ox = n === 1 ? 0 : (q ? 4.8 : -4.8), h = 8 + ((k * 7 + q * 5) % 9) * 2.2, renk = RENK[(k + q * 3) % RENK.length];
        kutu(o, renk, bx + ox, h / 2 + 0.2, bz, w, h, d); kutu(o, 0xeeeeee, bx + ox, h + 0.3, bz, w + 0.4, 0.3, d + 0.4);
        for (let f = 0; f < Math.floor(h / 3.2); f++) for (const sz of [-1, 1]) for (let c = 0; c < (n === 1 ? 4 : 2); c++) kutu(o, 0xbfe8ff, bx + ox + (c - (n === 1 ? 1.5 : 0.5)) * (w / (n === 1 ? 4 : 2)), 2.4 + f * 3.2, bz + sz * (d / 2 + 0.02), 1.5, 1.6, 0.06);
        if (q === 0) kutu(o, R.koyuAhsap, bx + ox, 1.2, bz + d / 2 + 0.03, 2.2, 2.4, 0.08);
      }
      if (k % 4 === 1) { agacL(o, bx - 9.5, bz + 9.5, 1.0); agacL(o, bx + 9.5, bz - 9.5, 1.0); }
    });
    // ışıklar
    for (const cx of YOLLAR.slice(1, 5)) for (const cz of YOLLAR.slice(1, 5)) { silL(o, R.gri, cx + 5.4, 2.0, cz + 5.4, 0.1, 4, 0, 0, 5); kureL(o, 0x4aff6a, cx + 5.4, 4.1, cz + 5.4, 0.25, 0.25, 0.25, 6); }
    g.add(ag(o)); ufukDekor(g, KENAR + 12, "sehir");
  }
  function mesaj(y) { sonYaz = y; mesajT = 1.3; }
  function rastgeleNokta(minUz = 0) {
    for (let i = 0; i < 40; i++) {
      const eks = Math.random() < 0.5, c = YOLLAR[1 + Math.floor(Math.random() * 4)], t = (Math.random() - 0.5) * 140, yan = (Math.random() < 0.5 ? -1 : 1) * 5.6;
      const x = eks ? c + yan : t, z = eks ? t : c + yan; if (Math.hypot(x - s.x, z - s.z) >= minUz) return [x, z];
    }
    return [10, 10];
  }
  function yolcuKur() {
    const [x, z] = rastgeleNokta(40); yolcu = { x, z }; durum = "bekle"; hedef = null; yolcuT = 0;
    isaretM = isaretM || null; isaretY.position.set(x, 7, z); isaretY.visible = true; isaretM.visible = false; insan.position.set(x, 0.2, z); insan.visible = true; bayrak.visible = false;
  }
  function hedefKur() {
    const [x, z] = rastgeleNokta(45); hedef = { x, z }; durum = "tasi"; insan.visible = false; isaretY.visible = false; isaretM.position.set(x, 7, z); isaretM.visible = true; bayrak.position.set(x, 0, z); bayrak.visible = true;
    yolcuT = Math.hypot(x - s.x, z - s.z) / 6.2 + 10; yolcuBas = yolcuT;
  }
  let yolcuBas = 20;
  function yaz() {
    const sn = Math.max(0, Math.ceil(sure));
    let y = "⏱ " + sn + "   💰 " + kazanc; if (durum === "tasi") y += "   🧍⏳ " + Math.max(0, Math.ceil(yolcuT));
    hud(mesajT > 0 ? sonYaz : y);
  }
  function sahne_(dt) {
    const zm = O.zaman();
    taksi.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 25) * 0.012 : 0, s.z); taksi.rotation.set(0, s.a, s.sal * 0.05);
    trafik.forEach(t => { t.g.position.set(t.x, 0, t.z); t.g.rotation.y = t.ry; });
    const h = durum === "tasi" ? hedef : yolcu; if (h) { ok.visible = true; ok.position.set(s.x, 3.2 + Math.sin(zm * 4) * 0.1, s.z); ok.rotation.y = Math.atan2(h.x - s.x, h.z - s.z); } else ok.visible = false;
    if (insan.visible) insan.position.y = 0.2 + Math.abs(Math.sin(zm * 3)) * 0.2;
    if (bayrak.visible) bayrak.rotation.y = zm * 2;
    const k = O.karakter(); surucuDurus(k, s, O.D, sersem > 0 ? 1 : 0);
    kamAyarla(kamB, s, 9.5, 7.2, 6, 0.6); O.hPoz.copy(kamB.poz); O.hBak.copy(kamB.bak);
  }
  function trafikKur() {
    trafik.forEach((t, i) => {
      const ekseni = i % 2 === 0, c = YOLLAR[(i * 5 + 1) % 6], sn = ((i >> 1) % 2 ? 1 : -1);
      t.eks = ekseni; t.yon = sn; t.hiz = 5.5 + (i % 3); t.dur = 0;
      const lane = c + (ekseni ? -sn : sn) * 2.6, ilerle = -KENAR + (i * 37 % 172);
      t.x = ekseni ? ilerle : lane; t.z = ekseni ? lane : ilerle; t.ry = ekseni ? (sn > 0 ? PI / 2 : -PI / 2) : (sn > 0 ? 0 : PI);
      // ekseni: x yönünde hareket → lane z ; değilse z yönünde hareket
    });
  }

  return [{
    id: "taksi", ad: "Taksi", ikiKisi: false, elSerbest: true, elGerek: true, ayakGerek: true,
    ipucu: "Yerinde yürü: taksi gider, yumruklarınla dön. Mavi ışıktaki yolcuyu al, yeşil ışığa hızla götür. Ellerini kaldır: korna, trafik çekilir. Binalara ve arabalara çarpma",
    ogretici: [
      { tr: "Dik dur: araç gider", a: PZ.onde, b: PZ.onde, efekt: "🚕💨", sonuc: "Öne eğil: yavaşlar, çok eğil: geri gider" },
      { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡↪️", sonuc: "Köşelerde sağa sola dön" },
      { tr: "Mavi ışığın içindeki yolcuyu al", a: PZ.onde, b: PZ.onde, efekt: "🧍🔵", sonuc: "Yeşil ışığa hızlı götür, bahşiş kazan" },
      { tr: "Ellerini kaldır: korna çal", a: PZ.yukari, b: PZ.duz, efekt: "📯🚗", sonuc: "Önündeki trafik çekilir" }
    ],
    kur() {
      grup = grupYap(); dunya(grup); taksi = arabaYap(0xffc61a, true); grup.add(taksi); s = oyuncuYeni(0);
      ok = okYap(); grup.add(ok); isaretY = isaretYap(0x4aa8ff); isaretM = isaretYap(0x4aff6a); grup.add(isaretY, isaretM);
      insan = insanYap(R.mavi); grup.add(insan); const bl = []; silL(bl, R.gri, 0, 2, 0, 0.06, 4, 0, 0, 5); kutu(bl, 0x4aff6a, 0.6, 3.6, 0, 1.2, 0.8, 0.05); bayrak = ag(bl, false); grup.add(bayrak);
      trafik = []; for (let i = 0; i < 12; i++) { const g = arabaYap(RENK[i % RENK.length], false); grup.add(g); trafik.push({ g, x: 0, z: 0, ry: 0, eks: true, yon: 1, hiz: 6, dur: 0 }); }
    },
    ac() {
      grup.visible = true; O.zeminGoster(false); hudSifirla();
      Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sal: 0, en: { onc: null, e: 0 } });
      s.x = 16; s.z = -8; trafikKur();
      O.karakterTak(O.karakter(), taksi, 0, 0.55, -0.15, 0.42, PI);
      const z = O.Z(); sure = z.kolay ? 110 : z.zor ? 80 : 95; kazanc = 0; teslim = 0; bitti = false; bitirildi = false; bitisT = 0; mesajT = 0; kornaT = 0; sersem = 0; yolcuKur(); O.fov(64); sahne_(0.016); yaz();
    },
    kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) {
      if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); O.bitir(kazanc, { baslik: T("Süre doldu!"), satir: "🚕 " + teslim + " " + T("yolcu") + "  •  💰 " + kazanc }); } return 0; }
      sure -= dt; mesajT -= dt; sersem = Math.max(0, sersem - dt); kornaT -= dt;
      surus(s, dt, { vmax: 9.6 * (sersem > 0 ? 0.4 : 1), don: 1.8 });
      // binalar
      for (const [bx, bz] of BLOKLAR) { const hx = BLOK / 2 + 1.0; const dx = s.x - bx, dz = s.z - bz; if (Math.abs(dx) < hx && Math.abs(dz) < hx) { const px = hx - Math.abs(dx), pz = hx - Math.abs(dz); if (px < pz) s.x += Math.sign(dx || 1) * px; else s.z += Math.sign(dz || 1) * pz; if (s.v > 3) { O.cal("duvarCarp", 0.5); sersem = 0.5; } s.v *= 0.35; } }
      s.x = sinirla(s.x, -KENAR, KENAR); s.z = sinirla(s.z, -KENAR, KENAR);
      // korna
      if (s.elH > 0.78 && s.el > 0.55 && kornaT <= 0) { kornaT = 1.3; O.cal("dudukKisa", 0.6); const fx = Math.sin(s.a), fz = Math.cos(s.a); trafik.forEach(t => { const dx = t.x - s.x, dz = t.z - s.z, ileri = dx * fx + dz * fz, yan = dx * fz - dz * fx; if (ileri > 0 && ileri < 20 && Math.abs(yan) < 6) t.dur = 1.8; }); mesaj("📯"); }
      // trafik
      trafik.forEach(t => {
        if (t.dur > 0) t.dur -= dt; else { if (t.eks) { t.x += t.yon * t.hiz * dt; if (Math.abs(t.x) > KENAR + 6) t.x = -Math.sign(t.x) * (KENAR + 6); } else { t.z += t.yon * t.hiz * dt; if (Math.abs(t.z) > KENAR + 6) t.z = -Math.sign(t.z) * (KENAR + 6); } }
        const dx = s.x - t.x, dz = s.z - t.z, d = Math.hypot(dx, dz); if (d < 2.5) { const it = (2.5 - d); s.x += dx / (d || 1) * it * 0.6; s.z += dz / (d || 1) * it * 0.6; if (s.v > 3) { O.cal("kaza", 0.5); sersem = 0.7; sure -= 1.5; mesaj("💥 -1.5 " + T("sn")); } s.v *= 0.4; t.dur = 0.8; }
      });
      // yolcu / hedef
      if (durum === "bekle") { if (Math.hypot(s.x - yolcu.x, s.z - yolcu.z) < 3.8) { O.cal("tikla", 0.7); mesaj("🧍 +"); hedefKur(); } }
      else { yolcuT -= dt; if (Math.hypot(s.x - hedef.x, s.z - hedef.z) < 4.2) { const ucret = 30 + Math.max(0, Math.round(yolcuT * 3)); kazanc += ucret; teslim++; sure += 8; O.cal("kazan", 0.6); O.parAt(hedef.x, 1.5, hedef.z, 12, 0xffd23f, 4, 0.12); mesaj("💰 +" + ucret + "  ⏱ +8"); yolcuKur(); } else if (yolcuT <= 0) { mesaj("😠"); O.cal("yanlis", 0.5); yolcuKur(); } }
      if (Math.abs(s.v) > 1 && Math.random() < dt * 8) O.parAt(s.x - Math.sin(s.a) * 1.9, 0.1, s.z - Math.cos(s.a) * 1.9, 1, 0xc4c6ce, 1, 0.1);
      O.sesDongu("arabaMotor", 0.2, 0.55 + Math.abs(s.v) * 0.05);
      if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("geriSayim", 0.8); hud("⏰ " + T("Süre doldu!")); }
      sahne_(dt); if (!bitti) yaz();
      return 0;
    },
    tus() {}, dokun() {},
    poz(P, dt) { girdiOku(s, P, dt || 0.033); },
    onizle() {
      this.ac(); s.x = 14; s.z = -30; s.a = 0.12; s.v = 7; yolcu = { x: 22, z: -4 }; isaretY.position.set(22, 7, -4); insan.position.set(22, 0.2, -4); kazanc = 85; sure = 60; sahne_(0.05); yaz();
    }
  }];
}
