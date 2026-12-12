// Interactive Game — TAKSİ (1 kişi)
// Oyuncak şehirde taksi şoförüsün. Dik dur: taksi gider. Yumruklar direksiyondur. Mavi ışığın yanındaki yolcuyu al, yeşil ışığa götür.
// Ne kadar hızlı götürürsen o kadar bahşiş alırsın. Ellerini kaldır: korna çal, önündeki trafik çekilir. Binalara ve arabalara çarpma!
import ortakKur from "./yeniOrtak.js";
export default function taksiKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const PITCH = 32, BLOK = 22, YOLLAR = [-80, -48, -16, 16, 48, 80], KENAR = 86;
  const binalar = [];
  const BLOKLAR = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) BLOKLAR.push([i * PITCH, j * PITCH]);
  const RENK = [0xc74c32, 0x357bbe, 0xde9a2d, 0x438f57, 0x8655a9, 0xcf782f, 0x328e89, 0xd49b58];

  function arabaYap(renk, taksi) { const g = K.cevre.arabaYap(renk, taksi ? "taksi" : "ralli"); g.rotation.y = PI; const kok = new THREE.Group(); kok.add(g); return kok; }
  function okYap() { const l = []; kutu(l, 0xffd23f, 0, 0, 0, 0.35, 0.18, 1.0); l.push(p(koni(3), 0xffd23f, 0, 0, 0.9, PI / 2, 0, 0, 0.55, 0.7, 0.55)); const m = ag(l, false); return m; }
  function insanYap(renk) { const l = []; silL(l, renk, 0, 0.55, 0, 0.26, 0.7, 0, 0, 8); kureL(l, 0xf2c9a0, 0, 1.15, 0, 0.24, 0.24, 0.24, 8); kureL(l, R.siyah, 0, 1.28, 0, 0.26, 0.14, 0.26, 8); return ag(l); }
  function isaretYap(renk) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.y = 7; return m; }

  let grup, s, taksi, ok, kamB = kamYeni(), trafik = [], yolcu, hedef, isaretM, isaretY, insan, bayrak, sure, kazanc, teslim, bitti, bitisT, bitirildi, durum, yolcuT, mesajT, sonYaz, kornaT, sersem;

  function dunya(g) {
    const yer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), K.cevre.yuzey("asfalt", 600, 600, 0x777a80)); yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
    const o = [];
    // şeritler
    for (const c of YOLLAR) for (let t = -KENAR; t <= KENAR; t += 5) { kutu(o, 0xffe27a, c, 0.04, t, 0.22, 0.02, 2.2); kutu(o, 0xffe27a, t, 0.04, c, 2.2, 0.02, 0.22); }
    // blok + bina
    BLOKLAR.forEach(([bx, bz], k) => {
      kutu(o, 0xc9c6bd, bx, 0.1, bz, BLOK + 1.5, 0.2, BLOK + 1.5);
      for (const yan of [-1, 1]) for (let j = 0; j < 9; j++) {
        const q = -10.4 + j * 2.6, renk = (j + k) % 3 ? 0xb5a698 : 0xab998b;
        kutu(o, renk, bx + q, 0.205, bz + yan * 10.2, 2.56, 0.026, 2.85);
        if (j > 0 && j < 8) kutu(o, renk, bx + yan * 10.2, 0.205, bz + q, 2.85, 0.026, 2.56);
      }
      const n = k % 3 === 0 ? 1 : 2;
      for (let q = 0; q < n; q++) {
        const w = n === 1 ? 17 : 9, d = 17, ox = n === 1 ? 0 : (q ? 4.8 : -4.8), h = 8 + ((k * 7 + q * 5) % 9) * 2.2, renk = RENK[(k + q * 3) % RENK.length];
        binalar.push({ x: bx + ox, z: bz, w, d });
        K.cevre.binaL(o, bx + ox, bz, w, h, d, renk, 0, 0.2, true);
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
    taksi.position.set(s.x, s.kaldirim || 0, s.z); taksi.rotation.set(0, s.a, s.sal * 0.05); K.cevre.tekerDondur(taksi.children[0], -s.v * dt);
    trafik.forEach(t => { t.g.position.set(t.x, 0, t.z); t.g.rotation.y = t.ry; });
    const h = durum === "tasi" ? hedef : yolcu; if (h) { ok.visible = true; ok.position.set(s.x, 3.2 + Math.sin(zm * 4) * 0.1, s.z); ok.rotation.y = Math.atan2(h.x - s.x, h.z - s.z); } else ok.visible = false;
    if (insan.visible) insan.position.y = 0.2 + Math.abs(Math.sin(zm * 3)) * 0.2;
    if (bayrak.visible) bayrak.rotation.y = zm * 2;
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
    id: "taksi", ad: "Taksi Şoförü", ikiKisi: false, elSerbest: true, elGerek: true, ayakGerek: true,
    ipucu: "Dik dur: taksi gider, yumruklarınla dön. Mavi ışıktaki yolcuyu al, yeşil ışığa hızla götür. Ellerini kaldır: korna, trafik çekilir. Binalara ve arabalara çarpma",
    ogretici: [
      { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚕💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
      { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
      { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Köşelerde sağa sola dön" },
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
      s.x = 16; s.z = -8; s.kaldirim = 0; trafikKur();
      O.karakter().kok.visible = false;
      const z = O.Z(); sure = z.kolay ? 110 : z.zor ? 80 : 95; kazanc = 0; teslim = 0; bitti = false; bitirildi = false; bitisT = 0; mesajT = 0; kornaT = 0; sersem = 0; yolcuKur(); O.fov(64); sahne_(0.016); yaz();
    },
    kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) {
      if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); O.bitir(kazanc, { baslik: T("Süre doldu!"), satir: "🚕 " + teslim + " " + T("yolcu") + "  •  💰 " + kazanc }); } return 0; }
      sure -= dt; mesajT -= dt; sersem = Math.max(0, sersem - dt); kornaT -= dt;
      surus(s, dt, { vmax: 9.6 * (sersem > 0 ? 0.4 : 1), don: 1.8 });
      // binalar
      for (const b of binalar) {
        const hx = b.w / 2 + 0.83, hz = b.d / 2 + 0.83, dx = s.x - b.x, dz = s.z - b.z;
        if (Math.abs(dx) >= hx || Math.abs(dz) >= hz) continue;
        const px = hx - Math.abs(dx), pz = hz - Math.abs(dz);
        if (px < pz) s.x += Math.sign(dx || 1) * px; else s.z += Math.sign(dz || 1) * pz;
        if (Math.abs(s.v) > 2.5) { O.cal("duvarCarp", 0.5); sersem = 0.5; }
        s.v *= 0.35;
      }
      const kaldirim = BLOKLAR.some(([x, z]) => Math.abs(s.x - x) < 11.75 && Math.abs(s.z - z) < 11.75);
      s.kaldirim = (s.kaldirim || 0) + ((kaldirim ? 0.2 : 0) - (s.kaldirim || 0)) * us(dt, 14);
      s.x = sinirla(s.x, -KENAR, KENAR); s.z = sinirla(s.z, -KENAR, KENAR);
      // korna
      if (s.elH > 0.78 && s.el > 0.55 && kornaT <= 0) { kornaT = 1.3; O.cal("taksiKorna", 0.75); const fx = Math.sin(s.a), fz = Math.cos(s.a); trafik.forEach(t => { const dx = t.x - s.x, dz = t.z - s.z, ileri = dx * fx + dz * fz, yan = dx * fz - dz * fx; if (ileri > 0 && ileri < 20 && Math.abs(yan) < 6) t.dur = 1.8; }); mesaj("📯"); }
      // trafik
      trafik.forEach(t => {
        if (t.dur > 0) t.dur -= dt; else { K.cevre.tekerDondur(t.g.children[0], -t.hiz * dt); if (t.eks) { t.x += t.yon * t.hiz * dt; if (Math.abs(t.x) > KENAR + 6) t.x = -Math.sign(t.x) * (KENAR + 6); } else { t.z += t.yon * t.hiz * dt; if (Math.abs(t.z) > KENAR + 6) t.z = -Math.sign(t.z) * (KENAR + 6); } }
        if (K.engelKay(s, t.x, t.z, 1.5, dt, 1.0)) { if (s.v > 3) { O.cal("kaza", 0.5); sersem = 0.7; sure -= 1.5; mesaj("💥 -1.5 " + T("sn")); } s.v *= 0.4; t.dur = 0.8; }
      });
      // yolcu / hedef
      if (durum === "bekle") { if (Math.hypot(s.x - yolcu.x, s.z - yolcu.z) < 3.8) { O.cal("yolcuBin", 0.75); mesaj("🧍 +"); hedefKur(); } }
      else { yolcuT -= dt; if (Math.hypot(s.x - hedef.x, s.z - hedef.z) < 4.2) { const ucret = 30 + Math.max(0, Math.round(yolcuT * 3)); kazanc += ucret; teslim++; sure += 8; O.cal("kasaPara", 0.75); O.parAt(hedef.x, 1.5, hedef.z, 12, 0xffd23f, 4, 0.12); mesaj("💰 +" + ucret + "  ⏱ +8"); yolcuKur(); } else if (yolcuT <= 0) { mesaj("😠"); O.cal("yanlis", 0.5); yolcuKur(); } }
      if (Math.abs(s.v) > 1 && Math.random() < dt * 8) O.parAt(s.x - Math.sin(s.a) * 1.9, 0.1, s.z - Math.cos(s.a) * 1.9, 1, 0xc4c6ce, 1, 0.1);
      O.sesDongu("arabaMotor", 0.2, 0.55 + Math.abs(s.v) * 0.05);
      if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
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
