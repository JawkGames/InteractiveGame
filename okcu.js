// Interactive Game — OKÇU
// Oyuncak kale kulesinin tepesinde, bize dönük durur; kolları bizim kollarımızın aynasıdır. İki yandan kötü oyuncakların
// balonları, zeplinleri ve planörleri kaleye doğru gelir. Bir kolunu yaya uzat (nişan: kolun açısı), öbür elinle kirişi
// göğsüne doğru çek (ne kadar çekersen o kadar güçlü), bırak: ok yay çizerek uçar. Kuleye değen düşman can götürür.
// Düşmanlar, oklar ve efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
export default function okcuKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, rast, sinirla, yaklas } = O;
  const { kolAci, kolYumusat, kolYaz, Pz, cimDoku, agac, cam, us, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  const FX = efektYap(O);
  const G = 9.8, TH = 3.4, S = 1.35, KULE_R = 1.55;      // yerçekimi, kule yüksekliği, oyuncak ölçeği, kulenin vuruş yarıçapı

  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  can: kaç okta düşer, hiz: birim/sn, r: vuruş yarıçapı, y: uçuş yüksekliği aralığı, oran: gelme olasılığı
  const TUR = {
    balon: { can: 1, hiz: 1.35, r: 0.78, cy: 0.45, y: [4.2, 8.2], puan: 20, oran: 0.46 },
    zeplin: { can: 2, hiz: 0.95, r: 1.05, cy: 0, y: [7.2, 9.2], puan: 45, oran: 0.2 },
    planor: { can: 1, hiz: 2.5, r: 0.62, cy: 0.05, y: [3.2, 7.5], puan: 30, oran: 0.24 },
    altin: { can: 1, hiz: 1.6, r: 0.62, cy: 0.4, y: [0, 0], puan: 60, oran: 0.1, dost: true }
  };
  const ILK_SIRA = ["balon", "balon", "planor", "zeplin"];

  // ---------------------------------- MODELLER (tamamı kodla, oyuncak tarzı) ----------------------------------
  const goblin = (l, x, y, z, s) => l.push(      // yeşil kötü oyuncak: sivri kulak, kızgın kaş, sırıtan ağız
    p(kure(14), 0x7bc950, x, y, z, 0, 0, 0, 0.2 * s, 0.19 * s, 0.18 * s), p(koni(8), 0x7bc950, x - 0.21 * s, y + 0.04 * s, z, 0, 0, 1.1, 0.06 * s, 0.16 * s, 0.04 * s), p(koni(8), 0x7bc950, x + 0.21 * s, y + 0.04 * s, z, 0, 0, -1.1, 0.06 * s, 0.16 * s, 0.04 * s),
    p(kure(8), R.beyaz, x - 0.07 * s, y + 0.03 * s, z + 0.15 * s, 0, 0, 0, 0.05 * s), p(kure(8), R.beyaz, x + 0.07 * s, y + 0.03 * s, z + 0.15 * s, 0, 0, 0, 0.05 * s),
    p(kure(6), 0x111111, x - 0.065 * s, y + 0.025 * s, z + 0.19 * s, 0, 0, 0, 0.025 * s), p(kure(6), 0x111111, x + 0.075 * s, y + 0.025 * s, z + 0.19 * s, 0, 0, 0, 0.025 * s),
    p(yKutu(0.1 * s, 0.025 * s, 0.02 * s, 0.005), 0x2e5a1a, x - 0.07 * s, y + 0.1 * s, z + 0.16 * s, 0, 0, -0.4), p(yKutu(0.1 * s, 0.025 * s, 0.02 * s, 0.005), 0x2e5a1a, x + 0.07 * s, y + 0.1 * s, z + 0.16 * s, 0, 0, 0.4),
    p(simit(0.07 * s, 0.014 * s, PI, 10), 0x5a1a1a, x, y - 0.06 * s, z + 0.16 * s, 0, 0, PI), p(kure(10), 0x6b3fa0, x, y + 0.17 * s, z, 0, 0, 0, 0.16 * s, 0.06 * s, 0.16 * s));
  function balonYap(altin) {
    const l = [], A = altin ? 0xffcf3a : R.kirmizi, B = altin ? 0xfff2a8 : R.sari;
    l.push(p(kure(24), A, 0, 0.55, 0, 0, 0, 0, 0.72, 0.8, 0.72), p(koni(16), A, 0, -0.18, 0, PI, 0, 0, 0.3, 0.4, 0.3));
    for (let i = 0; i < 4; i++) l.push(p(simit(0.725, 0.035, PI * 2, 30), B, 0, 0.55, 0, 0, i * PI / 4, 0, 1, 1.1, 1));
    if (altin) l.push(p(koni(5), R.beyaz, 0, 0.6, 0.72, PI / 2, 0, 0, 0.22, 0.06, 0.22), p(simit(0.2, 0.03, PI * 2, 5), 0xffffff, 0, 0.6, 0.73));
    else {
      for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) l.push(p(sil(4), 0x6e4426, x, -0.62, z, 0, 0, 0, 0.012, 0.6, 0.012));
      l.push(p(yKutu(0.5, 0.34, 0.5, 0.06), 0xa8743c, 0, -1.02, 0), p(yKutu(0.53, 0.06, 0.53, 0.02), 0x7a4c22, 0, -0.86, 0));
      goblin(l, 0, -0.68, 0.05, 1);
    }
    return O.birlestir(l);
  }
  function zeplinYap() {
    const l = [p(kure(24), 0x5b4a8a, 0, 0, 0, 0, 0, 0, 1.35, 0.62, 0.62), p(simit(0.63, 0.05, PI * 2, 24), R.sari, 0.35, 0, 0, 0, PI / 2, 0, 1, 1, 1), p(simit(0.6, 0.05, PI * 2, 24), R.sari, -0.45, 0, 0, 0, PI / 2, 0, 1, 1, 1)];
    for (const [ry, rz] of [[0, 0], [0, PI / 2], [0, PI], [0, -PI / 2]]) l.push(p(yKutu(0.42, 0.05, 0.36, 0.02), 0x3e3260, -1.3, 0, 0, rz, ry, 0, 1, 1, 1));
    l.push(p(yKutu(0.7, 0.24, 0.3, 0.08), 0x8a5a2a, 0, -0.7, 0), p(sil(4), 0x3a3a44, -0.2, -0.5, 0, 0, 0, 0, 0.02, 0.3, 0.02), p(sil(4), 0x3a3a44, 0.2, -0.5, 0, 0, 0, 0, 0.02, 0.3, 0.02));
    goblin(l, 0.05, -0.47, 0.05, 0.85);
    l.push(p(kure(10), R.beyaz, 1.05, 0.15, 0.4, 0, 0, 0, 0.12), p(kure(8), 0x111111, 1.1, 0.15, 0.5, 0, 0, 0, 0.06));      // zeplinin kızgın gözü
    return O.birlestir(l);
  }
  function planorYap() {
    const l = [p(koni(3), R.kirmizi, 0, 0, 0, 0, 0, -PI / 2, 0.95, 1.3, 0.06), p(koni(3), 0x2b2833, 0, 0.02, 0, 0, 0, -PI / 2, 0.75, 1.0, 0.065), p(sil(6), 0x6e4426, -0.1, -0.2, 0, 0, 0, PI / 2, 0.025, 1.1, 0.025)];
    l.push(p(sil(6), 0x6e4426, 0, -0.12, 0, 0, 0, 0, 0.02, 0.3, 0.02));
    goblin(l, 0, -0.42, 0.08, 0.9);
    l.push(p(kapsul(0.09, 0.22), 0x6b3fa0, 0, -0.66, 0.05));
    return O.birlestir(l);
  }
  function okGeo() {      // ok: gövde +y yönünde, sivri uç +y ucunda, tüyler alt uçta
    return O.birlestir([
      p(sil(6), 0xc58a4f, 0, 0, 0, 0, 0, 0, 0.022, 1.1, 0.022), p(koni(8), 0x9aa3b2, 0, 0.6, 0, 0, 0, 0, 0.05, 0.14, 0.05),
      p(yKutu(0.005, 0.2, 0.1, 0.002), R.kirmizi, 0, -0.45, 0.05), p(yKutu(0.005, 0.2, 0.1, 0.002), R.kirmizi, 0, -0.45, -0.05), p(yKutu(0.1, 0.2, 0.005, 0.002), R.beyaz, 0.05, -0.45, 0)
    ]);
  }
  // Yay: dirsek grubunun içinde; tutamak elde (y = -0.3), kollar elin iki yanına (yerel x) uzanır, ileriye (-y) doğru kavis
  const YAY_R = 0.75, YAY_A = 1.745, YAY_M = new THREE.Vector3(0, -0.3 + YAY_R, 0);
  const yayUc = [new THREE.Vector3(YAY_R * Math.cos(PI + 0.698), -0.3 + YAY_R + YAY_R * Math.sin(PI + 0.698), 0), new THREE.Vector3(-YAY_R * Math.cos(PI + 0.698), -0.3 + YAY_R + YAY_R * Math.sin(PI + 0.698), 0)];
  function yayGeo() {
    return O.birlestir([
      p(simit(YAY_R, 0.035, YAY_A, 24), 0x8a4b1f, YAY_M.x, YAY_M.y, 0, 0, 0, PI + 0.698),
      p(sil(10), 0x3a2a20, 0, -0.3, 0, 0, 0, PI / 2, 0.05, 0.16, 0.05),
      p(kure(8), R.sari, yayUc[0].x, yayUc[0].y, 0, 0, 0, 0, 0.05), p(kure(8), R.sari, yayUc[1].x, yayUc[1].y, 0, 0, 0, 0, 0.05)
    ]);
  }

  // ---------------------------------- OYUN ----------------------------------
  function okcu() {
    let patSira = 0, grup, dusmanlar = [], oklar = [], can, skor, yok, sure, sayac, ilk, bitti, yay, kiris, kirisP, takili, iz, bayrak;
    const geo = {}, tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), orta = new THREE.Vector3(), m4 = new THREE.Matrix4();
    const kL = { a: -0.6, ab: -0.6 }, kR = { a: 0.6, ab: 0.6 }, hL = { a: -0.6, ab: -0.6 }, hR = { a: 0.6, ab: 0.6 };
    // Nişan / çekiş durumu. yayKol: 0 ekranın solundaki kol, 1 sağdaki. guc: 0..1 kiriş çekişi
    const A = { var: false, yayKol: 1, yonX: 1, yonY: 0.3, guc: 0, gucMax: 0, gecmis: [], tamT: 0, bekle: 0, kolBoy: [0.1, 0.1], fare: false, fareT: 0 };

    // ---------------- düşmanlar ----------------
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) { const m = new THREE.Mesh(geo[tur], tur === "altin" ? mBoya : mPlastik); m.castShadow = true; grup.add(m); e = { tur, m, aktif: false, donen: null }; dusmanlar.push(e); }
      return e;
    }
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 220), aktifSay = dusmanlar.filter(d => d.aktif && d.durum === "gel").length;
      if (aktifSay >= 3 + Math.round(zor * 3)) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "balon"; }
      const TR_ = TUR[tur], e = dusmanAl(tur), yon = Math.random() < 0.5 ? -1 : 1;
      const x = tur === "altin" ? yon * (4 + Math.random() * 9) : yon * (17 + Math.random() * 2), y = tur === "altin" ? -1 : TR_.y[0] + Math.random() * (TR_.y[1] - TR_.y[0]);
      Object.assign(e, { aktif: true, durum: "gel", can: TR_.can, yon: -yon, x, y, y0: y, z: (Math.random() - 0.5) * 0.6, vx: 0, vy: 0, t: Math.random() * 6, rz: 0, hasar: 0, dumanT: 0,
        hiz: TR_.hiz * Z().hiz * (1 + 0.5 * zor) * (0.85 + Math.random() * 0.3) });
      e.m.visible = true; e.m.scale.set(tur === "zeplin" || tur === "planor" ? -e.yon : 1, 1, 1);      // zeplin / planör burnu gidiş yönüne bakar
    }
    const kapatD = e => { e.aktif = false; e.m.visible = false; if (e.ses) { e.ses.kis(0.3); e.ses = null; } };
    function vuruldu(e, ok) {
      const TR_ = TUR[e.tur]; e.can--;
      if (e.can > 0) {      // zeplin: ilk okta sallanır, duman çıkarır
        e.hasar++; e.rz = 0.35 * e.yon; O.cal("okZeplin", 0.9); O.parAt(ok.x, ok.y, 0.3, 8, 0xffe066, 4, 0.1); O.durumYaz("🎯 " + T("Bir ok daha!")); return;
      }
      skor += TR_.puan; yok++; skorYaz();
      if (e.tur === "zeplin") { FX.patla(e.x, e.y, e.z, 1.1, [0x5b4a8a, R.sari, 0x8a5a2a], false); }
      else if (e.tur === "balon" && Math.random() < 0.3) { sonmeBasla(e); O.durumYaz("🎈 " + T("Vurdun!") + " +" + TR_.puan); return; }
      else {
        O.cal(e.tur === "planor" ? "okTahta" : (patSira++ % 2 ? "balonPatla3" : "balonPatlaTek"), 0.9, 0.95 + Math.random() * 0.1);      // balon patlama sesleri sırayla      // yamaç paraşütlüye ok tahtaya saplanır
        FX.parcaAt(e.x, e.y + TR_.cy, e.z, 14, 4.5, e.tur === "altin" ? [0xffcf3a, 0xfff2a8, R.beyaz] : e.tur === "balon" ? [R.kirmizi, R.sari, 0xffffff] : [R.kirmizi, 0x2b2833], 0.1, true);
        O.parAt(e.x, e.y + TR_.cy, e.z, 12, e.tur === "altin" ? 0xffd23f : 0xffffff, 5, 0.1);
      }
      O.durumYaz((e.tur === "altin" ? "⭐ " + T("Altın balon!") : "🏹 " + T("Vurdun!")) + " +" + TR_.puan);
      if (e.tur === "altin") O.cal("bonus", 0.8);
      e.durum = "dus"; e.t = 0; e.vx = e.yon * 0.5; e.vy = 1.5;
    }
    // Bazen küçük balon patlamaz: havası kaçar, küçülerek zikzak çizip ekrandan uçar gider (vurulamaz), ses ekrandan çıkınca kısılır
    function sonmeBasla(e) {
      e.durum = "son"; e.t = 0; e.vx = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 2); e.vy = 1.5; e.ses = O.sesOynat("balonSonme", 0.9);
    }
    function kuleyeCarpti(e) {
      kapatD(e); FX.duman(e.x, e.y, 0.5, 0.9, 1.1, 0, 0.4); FX.parcaAt(e.x, e.y, 0.5, 10, 4, [0x9aa0ab, 0x7b7f8e, R.kirmizi], 0.12);
      O.cal("duvarCarp", 0.8); can--; O.flas(); O.sarsinti(0.35); O.durumYaz("💥 " + T("Kuleye çarptı!")); skorYaz();
      if (can <= 0 && !bitti) {
        bitti = true; O.cal("kaybet");
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Kale düştü!", satir: T("Vurulan") + ": " + yok }); }, 1200);
      }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur]; e.t += dt;
      if (e.durum === "gel") {
        if (e.tur === "altin") { e.y += e.hiz * dt; e.x += Math.sin(e.t * 1.5) * 0.4 * dt; if (e.y > 13) kapatD(e); }
        else {
          e.x += e.yon * e.hiz * dt;
          if (e.tur === "balon") e.y = e.y0 + Math.sin(e.t * 1.2) * 0.35;
          else if (e.tur === "planor") { e.y = e.y0 + Math.sin(e.t * 2.1) * 0.9; e.rz = Math.cos(e.t * 2.1) * 0.3 * -e.yon; }
          else { e.y = e.y0 + Math.sin(e.t * 0.8) * 0.2; e.rz *= Math.exp(-dt * 2); if (e.hasar) { e.dumanT -= dt; if (e.dumanT <= 0) { e.dumanT = 0.08; FX.duman(e.x - e.yon * 0.9, e.y + 0.2, e.z, 0.4, 1.0, 0, 0.12); } } }
          // kuleye (ve oyuncağa) çarpma: yatayda kule yarıçapı, dikeyde kule + oyuncak boyu
          if (Math.abs(e.x) < KULE_R + TR_.r * 0.6 && e.y < TH + 2.6 * S) kuleyeCarpti(e);
        }
      } else if (e.durum === "son") {      // havası kaçan balon: zikzak, dönerek küçülür
        e.x += e.vx * dt; e.vy += (Math.random() - 0.5) * 30 * dt; e.vy = sinirla(e.vy, -3, 4); e.y = Math.max(1, e.y + e.vy * dt); e.rz += dt * 9 * Math.sign(e.vx);
        if (Math.random() < dt * 2) e.vx = -e.vx * 0.9;
        e.m.scale.setScalar(Math.max(0.3, 1 - e.t * 0.25));
        const ekran = tmp.set(e.x, e.y, e.z).project(O.kamera);
        if (Math.abs(ekran.x) > 1.15 || ekran.y > 1.15 || e.t > 8) { if (e.ses) e.ses.kis(0.6); e.ses = null; kapatD(e); }
      } else if (e.durum === "dus") {      // vurulan: sepet / pilot aşağı düşer, yere çarpınca toz
        e.vy -= G * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rz += dt * 3 * e.yon;
        if (e.tur !== "zeplin" && e.t < 0.05) e.m.scale.y = 0.6;
        if (e.y < 0.3) { FX.duman(e.x, 0.3, e.z, 0.6, 1, 0, 0.5, 0x9b8a5a); O.cal("tekme", 0.4, 1.3); kapatD(e); }
      }
      e.m.position.set(e.x, e.y, e.z); e.m.rotation.set(0, 0, e.rz);
    }
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };

    // ---------------- oklar ----------------
    function okAt(x, y, vx, vy) {
      let o = oklar.find(q => !q.aktif);
      if (!o) { o = oklar.reduce((a, b) => (a.t > b.t ? a : b)); }
      Object.assign(o, { aktif: true, durum: "uc", x, y, vx, vy, t: 0 }); o.m.visible = true; o.m.material = o.mat; o.mat.opacity = 1;
      O.cal("okAt", 0.9, 0.95 + Math.random() * 0.1);
    }
    function okGuncelle(o, dt) {
      o.t += dt;
      if (o.durum === "uc") {
        const adim = Math.max(1, Math.ceil(Math.hypot(o.vx, o.vy) * dt / 0.35));      // hızlı okta tünel geçmesin diye alt adımlar
        for (let i = 0; i < adim; i++) {
          const d = dt / adim; o.vy -= G * d; o.x += o.vx * d; o.y += o.vy * d;
          for (const e of dusmanlar) {
            if (!e.aktif || e.durum !== "gel") continue;
            const TR_ = TUR[e.tur], dx = (o.x - e.x) / (e.tur === "zeplin" ? 1.5 : 1), dy = o.y - (e.y + TR_.cy);
            if (dx * dx + dy * dy < TR_.r * TR_.r) { vuruldu(e, o); o.durum = "sapli"; o.t = 0; o.vx *= 0.1; o.vy = -1; break; }
          }
          if (o.durum !== "uc") break;
        }
        const ekran = tmp.set(o.x, Math.max(0, o.y), 0.25).project(O.kamera);      // kameranın gördüğü alan
        if (Math.abs(ekran.x) > 1.05 && Math.abs(o.x) > 8) { o.aktif = o.m.visible = false; return; }      // ekrandan yana çıkan ok yok olur, ses yok
        if (o.y < 0.05) { o.y = 0.05; o.durum = "yerde"; o.t = 0; FX.duman(o.x, 0.1, 0.2, 0.25, 0.7, 0, 0.5, 0x9bbf6a); O.cal("okYere", 0.8, 0.95 + Math.random() * 0.1); }
        if (o.y > 30) o.aktif = o.m.visible = false;
        o.m.rotation.z = Math.atan2(o.vy, o.vx) - PI / 2;
      } else if (o.durum === "sapli") { o.vy -= G * dt; o.y += o.vy * dt; if (o.y < 0.05 || o.t > 1.2) o.aktif = o.m.visible = false; }
      else if (o.durum === "yerde") { if (o.t > 2.2) { o.mat.opacity = Math.max(0, 1 - (o.t - 2.2) * 2); if (o.t > 2.7) o.aktif = o.m.visible = false; } }
      o.m.position.set(o.x, o.y, 0.25);
    }

    // ---------------- giriş (kamera) ----------------
    // Yay kolu: daha çok uzanmış kol. Nişan: o kolun omuzdan bileğe açısı. Çekiş: diğer bileğin, yay elinden nişanın tersine uzaklığı.
    function nisanOku(P, dt) {
      kolAci(P.sol, P.oran, hL); kolAci(P.sag, P.oran, hR);
      const L = P.sol, Rr = P.sag; A.var = L.g > 0.3 && Rr.g > 0.3; if (!A.var) return;
      const a = P.oran || 1, kol = [L, Rr];
      const uzan = kol.map((h, i) => { const d = Math.hypot((h.x - h.sx) * a, h.y - h.sy); A.kolBoy[i] = Math.max(A.kolBoy[i] * 0.999, d, 0.6 * P.tgen * a); return d / A.kolBoy[i]; });
      const diger = 1 - A.yayKol; if (uzan[diger] > uzan[A.yayKol] + 0.22 && uzan[diger] > 0.75) A.yayKol = diger;
      const y = kol[A.yayKol], c = kol[1 - A.yayKol];
      let dx = (y.x - y.sx) * a, dy = -(y.y - y.sy); const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
      if (uzan[A.yayKol] > 0.55) { A.yonX = dx; A.yonY = dy; }
      // çekiş: kiriş eli, yay elinden nişanın tersi yönde ne kadar uzakta (omuz genişliği cinsinden)
      const cx = (c.x - y.x) * a, cy = -(c.y - y.y), geri = -(cx * A.yonX + cy * A.yonY) / (P.tgen * a), yan = Math.abs(cx * A.yonY - cy * A.yonX) / (P.tgen * a);
      const guc = uzan[A.yayKol] > 0.6 && yan < 1.1 + geri * 0.4 && c.y < P.oy + 0.55 * P.tgovde ? sinirla((geri - 0.7) / (1.5 / O.has()), 0, 1) : 0;
      cekisIsle(guc, dt);
    }
    // Ortak çekiş / bırakma mantığı (kamera ve fare). Bırakma: güç hızla düşerse ya da tam çekilip 1,6 sn tutulursa
    function cekisIsle(guc, dt) {
      const simdi = performance.now() / 1000;
      A.guc = yaklas(A.guc, guc, us(dt, 20));
      A.gecmis.push({ t: simdi, g: A.guc, x: A.yonX, y: A.yonY }); while (A.gecmis.length && simdi - A.gecmis[0].t > 0.35) A.gecmis.shift();
      const maks = A.gecmis.reduce((m, g) => (g.g > m.g ? g : m), { g: 0 });
      A.tamT = A.guc > 0.85 ? A.tamT + dt : 0;
      if (simdi > A.bekle && maks.g > 0.28 && (A.guc < maks.g - 0.3 || A.tamT > 1.6)) {
        const gec = A.gecmis.find(g => simdi - g.t < 0.14) || maks, g = A.tamT > 1.6 ? A.guc : maks.g;
        birak(gec.x, gec.y, g); A.bekle = simdi + 0.35; A.gecmis.length = 0; A.tamT = 0; A.guc = 0;
      }
      if (A.guc > 0.12 && !A.gerdi) { A.gerdi = true; O.cal("yayGer", 0.55); } else if (A.guc < 0.05) A.gerdi = false;
    }
    function birak(x, y, g) {
      if (bitti) return;
      const v = 8.5 + g * 13 * (Z().kolay ? 1.05 : 1), yy = Math.max(-0.5, y);
      yayEli(tmp); okAt(tmp.x, tmp.y, x * v, yy * v);
    }
    const yayEli = v => O.karakter()[A.yayKol === 0 ? "sagDirsek" : "solDirsek"].localToWorld(v.set(0, -0.3, 0));      // bize dönük: ekranın solundaki kol oyuncağın sağ kolu
    const cekEli = v => O.karakter()[A.yayKol === 0 ? "solDirsek" : "sagDirsek"].localToWorld(v.set(0, -0.3, 0));

    // ---------------- sahne ----------------
    function oyuncuDurus(dt) {
      const k = O.karakter(), s = us(dt, 16);
      if (A.fare || !A.var) {      // fare / görünmüyor: yay kolu nişana, çeken kol yay eline doğru gerilir
        const yk = A.yayKol ? hR : hL, ck = A.yayKol ? hL : hR, aci = Math.atan2(A.yonX, -A.yonY);
        yk.a = yk.ab = aci;
        // çeken el kirişin ortasından başlar, çektikçe nişanın tersine geri gelir (iki eklemli IK, ekran düzleminde)
        const om = k[A.yayKol === 0 ? "solOmuz" : "sagOmuz"], dr = k[A.yayKol === 0 ? "solDirsek" : "sagDirsek"];
        om.getWorldPosition(tmp); dr.getWorldPosition(tmp2); const L1 = tmp.distanceTo(tmp2) || 0.4 * S; dr.localToWorld(orta.set(0, -0.3, 0)); const L2 = tmp2.distanceTo(orta) || 0.4 * S;
        yayEli(orta); const geri = (0.25 + A.guc * 0.95) * S, hx = orta.x - A.yonX * geri - tmp.x, hy = orta.y - A.yonY * geri - tmp.y;
        const d = sinirla(Math.hypot(hx, hy), 0.05, L1 + L2 - 1e-3), taban = Math.atan2(hx, -hy), b = Math.acos(sinirla((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), yon = A.yayKol ? -1 : 1;      // dirsek aşağıda kalsın
        ck.a = taban + yon * b; ck.ab = ck.a - yon * (PI - Math.acos(sinirla((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)));
      }
      kolYumusat(kL, hL, s); kolYumusat(kR, hR, s);
      O.durusSifir(O.D); kolYaz(O.D, kL, kR, true); O.D.govdeX = 0.05; O.D.lUst = 0.06; O.D.rUst = 0.06;
      // kirişi çeken kol gövdenin önünde kalsın: omuzdan öne (kameraya) aç, dirseği de öne kıvır
      const cekSol = A.yayKol === 0, on = 0.3;      // bize dönük: ekranın solundaki kol oyuncağın sağ kolu
      O.durusUygula(k, O.D);
      // çeken kol gövdenin önünden geçsin: omuzu kameraya doğru (oyuncağın önü: yerel -z) öne alır
      for (const [ad, on_] of [["solOmuz", cekSol], ["sagOmuz", !cekSol]]) { const om = k[ad]; if (om.userData.z0 === undefined) om.userData.z0 = om.position.z; om.position.z = yaklas(om.position.z, om.userData.z0 - (on_ ? on : 0), us(dt, 10)); }
      const yk = k[A.yayKol === 0 ? "sagDirsek" : "solDirsek"]; if (yay.parent !== yk) yk.add(yay);
      k.kok.updateMatrixWorld(true);
      // kiriş: yay uçlarından çeken ele (çekmiyorsa düz)
      yay.localToWorld(tmp.copy(yayUc[0])); yay.localToWorld(tmp2.copy(yayUc[1]));
      const pz = kirisP.array; pz[0] = tmp.x; pz[1] = tmp.y; pz[2] = tmp.z; pz[6] = tmp2.x; pz[7] = tmp2.y; pz[8] = tmp2.z;
      orta.addVectors(tmp, tmp2).multiplyScalar(0.5);
      cekEli(tmp); if (A.fare || A.guc > 0.05 || tmp.distanceTo(orta) < 0.45 * S) orta.copy(tmp);      // el kirişteyse kiriş eli izler
      pz[3] = orta.x; pz[4] = orta.y; pz[5] = orta.z; kirisP.needsUpdate = true;
      // takılı ok + yörünge noktaları (gerilirken)
      takili.visible = A.guc > 0.08;
      if (takili.visible) {
        yayEli(tmp); takili.position.set(orta.x * 0.5 + tmp.x * 0.5, orta.y * 0.5 + tmp.y * 0.5, orta.z * 0.5 + tmp.z * 0.5 + 0.05); takili.rotation.set(0, 0, Math.atan2(A.yonY, A.yonX) - PI / 2);
        const v = 8.5 + A.guc * 13; let x = tmp.x, y = tmp.y, vx = A.yonX * v, vy = Math.max(-0.5, A.yonY) * v, n = 0;
        for (let i = 0; i < 14; i++) { for (let k2 = 0; k2 < 3; k2++) { const d = 0.022; vy -= G * d; x += vx * d; y += vy * d; } if (y < 0) break; iz.setMatrixAt(n++, m4.makeTranslation(x, y, 0.25).scale(tmp2.setScalar(1 - i / 18))); }
        iz.count = n; iz.instanceMatrix.needsUpdate = true;
      } else iz.count = 0;
    }
    function sahne_(dt) {
      oyuncuDurus(dt); FX.guncelle(dt);
      bayrak.rotation.y = Math.sin(O.zaman() * 3) * 0.25;
      O.hPoz.set(0, 5.3, 13.5); O.hBak.set(0, 4.9, 0);
    }
    function sahneKur() {
      grup = grupYap(); FX.kur(grup, { duman: 40, parca: 90, ates: 10 });
      geo.balon = balonYap(false); geo.altin = balonYap(true); geo.zeplin = zeplinYap(); geo.planor = planorYap();
      const l = [], kaba = [], TAS = 0xb9bfcc, TAS_K = 0x8f96a6;
      // Kule: taş gövde, mazgallar, ahşap kapı, pencereler, bayrak
      l.push(p(sil(28), TAS, 0, TH / 2, 0, 0, 0, 0, 1.35, TH, 1.35), p(sil(28), TAS_K, 0, TH + 0.06, 0, 0, 0, 0, 1.55, 0.14, 1.55));
      for (let i = 0; i < 12; i++) { const a = i * PI / 6; l.push(p(yKutu(0.36, 0.42, 0.28, 0.04), TAS, Math.cos(a) * 1.42, TH + 0.33, Math.sin(a) * 1.42, 0, -a, 0)); }
      for (let r = 0; r < 6; r++) for (let i = 0; i < 10; i++) { const a = i * PI / 5 + (r % 2) * 0.3; if (Math.sin(a) < -0.2) continue; l.push(p(yKutu(0.5, 0.05, 0.04, 0.01), TAS_K, Math.cos(a) * 1.36, 0.45 + r * 0.55, Math.sin(a) * 1.36, 0, -a + PI / 2, 0)); }
      l.push(p(yKutu(0.8, 1.3, 0.12, 0.25), 0x8a5a2a, 0, 0.65, 1.33), p(sil(8), 0x3a3a44, 0.25, 0.65, 1.4, PI / 2, 0, 0, 0.05, 0.05, 0.05), p(yKutu(0.3, 0.45, 0.1, 0.1), 0x2a2733, 0, 2.3, 1.33));
      l.push(p(sil(6), 0x6e4426, -0.9, TH + 1.1, -0.9, 0, 0, 0, 0.04, 2.2, 0.04));
      // Surlar iki yanda (mazgallı), köy evleri, ağaçlar, tepeler
      for (const s of [-1, 1]) {
        l.push(p(yKutu(4, 1.7, 0.8, 0.06), TAS, s * 3.6, 0.85, -0.6));
        for (let i = 0; i < 6; i++) l.push(p(yKutu(0.38, 0.36, 0.82, 0.04), TAS, s * (1.9 + i * 0.68), 1.88, -0.6));
        l.push(p(sil(18), TAS, s * 5.7, 1.4, -0.6, 0, 0, 0, 0.75, 2.8, 0.75), p(koni(18), R.kirmizi, s * 5.7, 3.3, -0.6, 0, 0, 0, 0.95, 1.1, 0.95));
        for (const [x, z, renk] of [[2.6, -3.2, R.turuncu], [4.4, -3.8, R.mavi], [7.5, -3.0, R.mor]]) l.push(p(yKutu(1.4, 1.1, 1.2, 0.05), R.krem, s * x, 0.55, z), p(koni(4), renk, s * x, 1.45, z, 0, PI / 4, 0, 1.15, 0.8, 1.0));
      }
      for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (8.5 + Math.random() * 10), z = -4 - Math.random() * 14, m = new THREE.Mesh(Math.random() < 0.5 ? agacGeo : camGeo, mPlastik); m.position.set(x, 0, z); m.scale.setScalar(0.9 + Math.random() * 0.6); m.castShadow = true; grup.add(m); }
      for (let i = 0; i < 8; i++) kaba.push(p(kure(16), [0x6cbd62, 0x5fae58, 0x7ac86c][i % 3], -42 + i * 12 + Math.random() * 4, -3, -36 - Math.random() * 10, 0, 0, 0, 11 + Math.random() * 5, 8 + Math.random() * 4, 7));
      for (let i = 0; i < 6; i++) { const x = -26 + i * 10 + Math.random() * 5, y = 12 + Math.random() * 3, z = -18 - Math.random() * 8; for (let k = 0; k < 4; k++) kaba.push(p(kure(12), 0xffffff, x + k * 1.2 - 1.8, y + Math.sin(k * 2) * 0.4, z, 0, 0, 0, 1.2 + Math.random(), 0.85 + Math.random() * 0.4, 1)); }
      grup.add(ag(l), ag(kaba, false));
      bayrak = new THREE.Mesh(O.birlestir([p(yKutu(0.9, 0.55, 0.03, 0.01), R.mavi, 0.45, 0, 0), p(kure(8), R.sari, 0.45, 0, 0.02, 0, 0, 0, 0.16, 0.16, 0.02)]), mPlastik);
      bayrak.position.set(-0.9, TH + 1.95, -0.9); grup.add(bayrak);
      // ok havuzu, yay, kiriş, takılı ok, yörünge noktaları
      const og = okGeo();
      for (let i = 0; i < 10; i++) { const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, transparent: true }); const m = new THREE.Mesh(og, mat); m.visible = false; m.castShadow = true; grup.add(m); oklar.push({ m, mat, aktif: false, t: 0 }); }
      yay = new THREE.Mesh(yayGeo(), mBoya); yay.castShadow = true;
      kirisP = new THREE.Float32BufferAttribute(new Float32Array(9), 3);
      const kg = new THREE.BufferGeometry(); kg.setAttribute("position", kirisP);
      kiris = new THREE.Line(kg, new THREE.LineBasicMaterial({ color: 0xf5f0e0 })); kiris.frustumCulled = false; grup.add(kiris);
      takili = new THREE.Mesh(og, mPlastik); takili.visible = false; grup.add(takili);
      iz = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, toneMapped: false }), 14);
      iz.count = 0; iz.frustumCulled = false; grup.add(iz);
    }
    let agacGeo, camGeo;
    return {
      id: "okcu", ad: "Okçu", elSerbest: true, elGerek: true,
      ipucu: "Bir kolunu yaya uzat, öbür elinle kirişi çek ve bırak! Kaleye gelen balonları vur",
      ogretici: [
        { tr: "Bir kolunu yana uzat: yayın", a: Pz("duz"), b: Pz("duz", { ru: 1.4, rl: 1.4 }), efekt: "🏹", sonuc: "Kolun hangi açıdaysa ok oraya gider" },
        { tr: "Öbür elinle kirişi göğsüne doğru çek", a: Pz("duz", { ru: 1.4, rl: 1.4 }), b: Pz("duz", { ru: 1.4, rl: 1.4, lu: 1.2, ll: 2.4 }), efekt: "💪", sonuc: "Ne kadar çekersen ok o kadar uzağa gider" },
        { tr: "Elini bırak (öne aç)", a: Pz("duz", { ru: 1.4, rl: 1.4, lu: 1.2, ll: 2.4 }), b: Pz("duz", { ru: 1.4, rl: 1.4, lu: -0.4, ll: -0.4 }), efekt: "➶", sonuc: "Ok fırlar" },
        { tr: "Altın balonu vur: bonus! Kuleye değen düşman can götürür", a: Pz("yana"), b: Pz("yana"), efekt: "⭐❤️", sonuc: "" }
      ],
      kur() { agacGeo = agac(); camGeo = cam(); sahneKur(); },
      ac() {
        grup.visible = true; O.zeminHarita(cimDoku(), 0.95); FX.sifirla();
        const k = O.karakter(); O.karakterTak(k, grup, 0, TH + 0.12, 0, S, PI);
        dusmanlar.forEach(kapatD); oklar.forEach(o => { o.aktif = false; o.m.visible = false; });
        Object.assign(A, { var: false, yayKol: 1, yonX: 0.85, yonY: 0.4, guc: 0, gecmis: [], tamT: 0, bekle: 0, fare: !O.kameraKontrol(), gerdi: false });
        can = Z().kolay ? 7 : 5; skor = 0; yok = 0; sure = 0; sayac = 1.5; ilk = 0; bitti = false;
        skorYaz(); O.fov(52); sahne_(0.001);
      },
      kapat() { dusmanlar.forEach(kapatD); grup.visible = false; O.zeminHarita(null); yay.removeFromParent(); takili.visible = false; const k = O.karakter(); for (const ad of ["solOmuz", "sagOmuz"]) if (k[ad].userData.z0 !== undefined) k[ad].position.z = k[ad].userData.z0; },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt;
        if (!O.kameraKontrol()) {      // fare / dokunma: bas-tut çek, bırak at; yön işaretçiye doğru
          A.fare = true; const yariY = 13.5 * Math.tan(26 * PI / 180), px = (O.isaretci.x - 0.5) * 2 * yariY * O.kamera.aspect, py = 4.9 + (0.5 - O.isaretci.y) * 2 * yariY;
          yayEli(tmp); const dx = px - tmp.x, dy = py - tmp.y, n = Math.hypot(dx, dy) || 1; A.yonX = dx / n; A.yonY = dy / n; A.yayKol = dx < 0 ? 0 : 1;
          A.fareT = O.isaretci.basili || O.tus[" "] ? Math.min(1, A.fareT + dt * 1.1) : 0;
          cekisIsle(A.fareT, dt);
        }
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 220); sayac = (3.0 - 1.4 * zor) / Z().yogun; } }
        for (const e of dusmanlar) if (e.aktif) dusmanGuncelle(e, dt);
        for (const o of oklar) if (o.aktif) okGuncelle(o, dt);
        sahne_(dt);
        return 0;
      },
      poz(P, dt) { A.fare = false; nisanOku(P, dt || 0.033); },
      onizle() {
        this.ac(); A.fare = true; A.yayKol = 1; A.yonX = 0.86; A.yonY = 0.5; A.guc = 0.9;
        for (const [tur, x, y] of [["balon", 6.5, 6.5], ["zeplin", -8, 8.4], ["planor", 9.5, 4.2], ["balon", -4.5, 5.2], ["altin", 3.2, 8.8]]) {
          const e = dusmanAl(tur), yon = x > 0 ? -1 : 1; Object.assign(e, { aktif: true, durum: "gel", can: 1, yon, x, y, y0: y, z: 0, t: 0, rz: 0, hasar: 0, hiz: 0 });
          e.m.visible = true; e.m.scale.set(tur === "zeplin" || tur === "planor" ? -yon : 1, 1, 1); e.m.position.set(x, y, 0);
        }
        const o = oklar[0]; Object.assign(o, { aktif: true, durum: "uc", x: 3.5, y: 6.2, vx: 8, vy: 1, t: 0 }); o.m.visible = true; o.m.position.set(3.5, 6.2, 0.25); o.m.rotation.z = Math.atan2(1, 8) - PI / 2;
        for (let i = 0; i < 40; i++) sahne_(0.05); A.fare = false;      // kollar duruşa otursun
      }
    };
  }
  return [okcu()];
}
