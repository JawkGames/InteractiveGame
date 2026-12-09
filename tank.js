// Interactive Game — OYUNCAK TANK SAVAŞI
// Ortada çitle çevrili bir arena. Oyuncak yeşil tankın kapağından belinden yukarısı çıkar. Her yandan yeşil plastik oyuncak askerler ve kurmalı teneke
// robotlar gelir: onları tankla ez; ezilmeyen dev oyuncak robota tank topu at. Kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi).
//   Dönmek: iki yumruğu direksiyon gibi tutup çevirmek (araba oyunuyla aynı okuma).
//   Gitmek: yerinde yürümek (dizlerin ve ayakların hareketi; ne kadar hızlı yürürsen tank o kadar hızlı).
//   Ateş: başını hızlıca öne eğip kaldırmak (kafa sallama).
// Düşmanlar, mermiler ve efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
export default function tankKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, rast, sinirla, yaklas } = O;
  const { Pz, us, sar, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  const FX = efektYap(O);
  const ARENA = 30, OL = 2.6;      // arena yarıçapı, tank ölçeği
  const TANK_EN = 0.62 * OL, TANK_BOY = 0.78 * OL;      // ezme kutusu (yarı genişlik / yarı uzunluk)

  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  ezilir: tank üstünden geçince ölür mü; can: kaç top mermisi; hasar: tanka değince kaç can götürür
  const TUR = {
    asker: { ezilir: true, can: 1, hiz: 1.6, ol: 1.0, r: 0.5, hasar: 1, puan: 10, oran: 0.58, zipla: true },      // plastik asker: tabanıyla zıplayarak ilerler
    robot: { ezilir: true, can: 1, hiz: 2.8, ol: 0.9, r: 0.5, hasar: 1, puan: 15, oran: 0.28 },      // kurmalı teneke robot: hızlı, tıkır tıkır yürür
    dev: { ezilir: false, can: 3, hiz: 0.95, ol: 2.1, r: 1.25, hasar: 2, puan: 60, oran: 0.14 }      // dev oyuncak robot: ezilmez, 3 top ister
  };
  const ILK_SIRA = ["asker", "asker", "robot", "asker", "dev"];

  // ---------------------------------- MODELLER (tamamı kodla, oyuncak tarzı) ----------------------------------
  // Oyuncu tankı: dusman.js'deki tankın büyütülmüş, süslenmiş yeşil hâli; kulenin üstünde oyuncağın çıktığı açık kapak
  function tankYap() {
    const g = new THREE.Group(), YS = 0x4f9a3a, KY = 0x2f6a26, AC = 0x8fd06a, PAL = 0x2b2833, TEK = 0x9aa0ab;
    const l = [
      p(yKutu(0.8, 0.24, 1.2, 0.07), YS, 0, 0.36, 0), p(yKutu(0.74, 0.13, 0.34, 0.05), YS, 0, 0.3, 0.66, -0.5, 0, 0), p(yKutu(0.7, 0.13, 0.26, 0.05), YS, 0, 0.31, -0.64, 0.4, 0, 0),
      p(yKutu(0.66, 0.04, 0.86, 0.02), KY, 0, 0.49, -0.05),
      p(kure(8), 0xfff2b0, -0.27, 0.41, 0.66, 0, 0, 0, 0.055), p(kure(8), 0xfff2b0, 0.27, 0.41, 0.66, 0, 0, 0, 0.055),
      p(sil(10), 0x3a3a44, 0.28, 0.52, -0.52, 0, 0, 0, 0.045, 0.12, 0.045), p(sil(10), 0x3a3a44, -0.28, 0.52, -0.52, 0, 0, 0, 0.045, 0.12, 0.045),
      p(yKutu(0.2, 0.08, 0.16, 0.02), 0x8a5a2a, -0.2, 0.53, -0.38), p(yKutu(0.2, 0.08, 0.16, 0.02), 0x8a5a2a, 0.2, 0.53, -0.38),
      p(yKutu(0.5, 0.02, 0.1, 0.01), R.sari, 0, 0.495, 0.42), p(kure(8), R.beyaz, 0, 0.5, 0.25, 0, 0, 0, 0.09, 0.012, 0.09), p(koni(5), R.kirmizi, 0, 0.51, 0.25, 0, 0, 0, 0.06, 0.012, 0.06)      // şerit + yıldız
    ];
    for (const [x, z, r] of [[-0.2, 0.3, 0.13], [0.22, -0.22, 0.16], [0.05, -0.5, 0.09], [-0.26, -0.3, 0.08]]) l.push(p(kure(10), AC, x, 0.49, z, 0, 0, 0, r, 0.022, r * 1.25));
    for (const s of [-1, 1]) {
      l.push(p(yKutu(0.24, 0.26, 1.4, 0.11), PAL, s * 0.48, 0.17, 0), p(yKutu(0.29, 0.04, 1.44, 0.015), YS, s * 0.48, 0.32, 0));
      for (let i = 0; i < 6; i++) l.push(p(sil(14), TEK, s * 0.56, 0.14, -0.55 + i * 0.22, 0, 0, PI / 2, 0.085, 0.05, 0.085), p(sil(8), 0x5b5f68, s * 0.585, 0.14, -0.55 + i * 0.22, 0, 0, PI / 2, 0.035, 0.03, 0.035));
      for (const z of [-0.68, 0.68]) l.push(p(sil(14), 0x5b5f68, s * 0.56, 0.2, z, 0, 0, PI / 2, 0.075, 0.055, 0.075));
    }
    const govde = ag(l); g.add(govde);
    const paletler = [-1, 1].map(s => {      // palet dişleri ayrı: tank gidince akar
      const pl = new THREE.Group(); pl.position.x = s * 0.48;
      for (let i = 0; i < 13; i++) { const m = new THREE.Mesh(O.birlestir([p(yKutu(0.245, 0.02, 0.05, 0.005), 0x1c1a22, 0, 0, 0)]), mPlastik); m.position.set(0, 0.305, -0.62 + i * 0.105); pl.add(m); }
      g.add(pl); return pl;
    });
    const kule = new THREE.Group(); kule.position.set(0, 0.5, -0.06); g.add(kule);
    kule.add(ag([
      p(kure(18), YS, 0, 0.06, 0, 0, 0, 0, 0.36, 0.17, 0.42), p(sil(18), KY, 0, 0, 0, 0, 0, 0, 0.35, 0.05, 0.35),
      p(simit(0.13, 0.025, PI * 2, 18), KY, 0, 0.2, -0.04, PI / 2, 0, 0), p(yKutu(0.26, 0.025, 0.22, 0.01), KY, 0, 0.27, 0.2, 1.1, 0, 0),      // açık kapak (önde: oyuncağı arkadan kapatmasın)
      p(sil(12), YS, 0, 0.08, 0.38, PI / 2, 0, 0, 0.08, 0.16, 0.08), p(sil(12), 0x3d6a2a, 0, 0.08, 0.72, PI / 2, 0, 0, 0.046, 0.62, 0.046),
      p(sil(12), 0x2f5220, 0, 0.08, 1.04, PI / 2, 0, 0, 0.064, 0.11, 0.064), p(sil(10), 0x23202a, 0, 0.08, 1.1, PI / 2, 0, 0, 0.034, 0.02, 0.034),
      p(sil(6), 0x2d2a33, -0.24, 0.36, -0.22, 0, 0, 0, 0.012, 0.44, 0.012), p(yKutu(0.14, 0.09, 0.005, 0.002), R.kirmizi, -0.17, 0.53, -0.22),      // anten + bayrak
      p(sil(14), R.sari, 0.355, 0.07, 0, 0, 0, PI / 2, 0.075, 0.012, 0.075), p(sil(14), R.sari, -0.355, 0.07, 0, 0, 0, PI / 2, 0.075, 0.012, 0.075)
    ]));
    g.scale.setScalar(OL);
    return { g, kule, paletler };
  }
  // Düşman modelleri: gövde tek parça, kollar / bacaklar ayrı gruplar (yürürken sallanır). tur: asker | robot | dev
  function dusmanYap(tur) {
    const g = new THREE.Group(), l = [];
    const uzuv = (x, y, parcalar) => { const e = new THREE.Group(); e.position.set(x, y, 0); const m = new THREE.Mesh(O.birlestir(parcalar), mPlastik); m.castShadow = true; e.add(m); g.add(e); return e; };
    let kollar, bacaklar;
    if (tur === "asker") {      // klasik yeşil plastik oyuncak asker: taban plakası, miğfer, sırt çantası, tüfek
      const YS = 0x6f8f3a, KY = 0x56732c;
      l.push(p(yKutu(0.62, 0.06, 0.5, 0.02), YS, 0, 0.03, 0), p(yKutu(0.36, 0.44, 0.24, 0.08), YS, 0, 0.82, 0), p(yKutu(0.26, 0.3, 0.12, 0.05), KY, 0, 0.85, -0.17),
        p(yKutu(0.38, 0.06, 0.26, 0.02), KY, 0, 0.62, 0), p(kure(16), YS, 0, 1.17, 0, 0, 0, 0, 0.17, 0.18, 0.16), p(kure(16), KY, 0, 1.25, 0, 0, 0, 0, 0.2, 0.12, 0.2), p(sil(16), KY, 0, 1.22, 0, 0, 0, 0, 0.23, 0.02, 0.23),
        p(kure(6), 0x3a4a20, -0.06, 1.18, 0.15, 0, 0, 0, 0.025), p(kure(6), 0x3a4a20, 0.06, 1.18, 0.15, 0, 0, 0, 0.025));
      kollar = [uzuv(-0.21, 0.98, [p(kapsul(0.06, 0.24), YS, 0, -0.17, 0)]), uzuv(0.21, 0.98, [p(kapsul(0.06, 0.24), YS, 0, -0.17, 0), p(yKutu(0.05, 0.08, 0.62, 0.02), KY, -0.06, -0.3, 0.2)])];
      bacaklar = [uzuv(-0.09, 0.6, [p(kapsul(0.07, 0.4), YS, 0, -0.27, 0)]), uzuv(0.09, 0.6, [p(kapsul(0.07, 0.4), YS, 0, -0.27, 0)])];
      kollar.forEach(k => { k.rotation.x = -1.2; });
    } else {      // teneke robot (kurmalı, sırtında anahtar) / dev oyuncak robot (kırmızı vizör, iri yumruklar)
      const dev = tur === "dev", GV = dev ? 0x5b6fa8 : 0xaeb6c4, KY = dev ? 0x3a4a78 : 0x7d8696, VZ = dev ? R.kirmizi : 0x7fd8ff;
      l.push(p(yKutu(0.5, 0.48, 0.36, 0.06), GV, 0, 0.82, 0), p(yKutu(0.3, 0.16, 0.02, 0.02), KY, 0, 0.86, 0.19), p(kure(8), R.kirmizi, -0.08, 0.86, 0.2, 0, 0, 0, 0.035), p(kure(8), R.sari, 0.02, 0.86, 0.2, 0, 0, 0, 0.035), p(kure(8), R.yesil, 0.11, 0.86, 0.2, 0, 0, 0, 0.035),
        p(yKutu(0.4, 0.32, 0.34, 0.06), GV, 0, 1.28, 0), p(yKutu(0.32, 0.09, 0.02, 0.03), VZ, 0, 1.31, 0.18), p(sil(8), KY, 0, 1.08, 0, 0, 0, 0, 0.08, 0.1, 0.08),
        p(sil(6), KY, 0, 1.52, 0, 0, 0, 0, 0.015, 0.16, 0.015), p(kure(8), R.kirmizi, 0, 1.62, 0, 0, 0, 0, 0.045),
        p(sil(10), KY, -0.22, 1.28, 0, 0, 0, PI / 2, 0.06, 0.04, 0.06), p(sil(10), KY, 0.22, 1.28, 0, 0, 0, PI / 2, 0.06, 0.04, 0.06), p(yKutu(0.52, 0.07, 0.38, 0.02), KY, 0, 0.6, 0));
      if (dev) l.push(p(yKutu(0.18, 0.12, 0.42, 0.04), KY, -0.33, 1.08, 0), p(yKutu(0.18, 0.12, 0.42, 0.04), KY, 0.33, 1.08, 0), p(koni(8), R.sari, 0, 1.5, 0, 0, 0, 0, 0.12, 0.12, 0.12));
      else l.push(p(sil(6), 0xd9a13a, 0, 0.85, -0.25, PI / 2, 0, 0, 0.02, 0.12, 0.02), p(yKutu(0.2, 0.06, 0.02, 0.01), 0xd9a13a, 0, 0.85, -0.32));      // kurma anahtarı
      kollar = [-1, 1].map(s_ => uzuv(s_ * 0.31, 0.98, [p(sil(10), KY, 0, -0.14, 0, 0, 0, 0, 0.055, 0.26, 0.055), p(yKutu(dev ? 0.2 : 0.12, dev ? 0.18 : 0.1, dev ? 0.2 : 0.12, 0.04), GV, 0, -0.32, 0)]));
      bacaklar = [-1, 1].map(s_ => uzuv(s_ * 0.13, 0.58, [p(sil(10), KY, 0, -0.2, 0, 0, 0, 0, 0.07, 0.36, 0.07), p(yKutu(0.16, 0.08, 0.24, 0.03), GV, 0, -0.4, 0.04)]));
      kollar.forEach(k => { k.rotation.x = -0.9; });
    }
    const govde = new THREE.Mesh(O.birlestir(l), mPlastik); govde.castShadow = true; g.add(govde);
    let bar = null;      // can çubuğu (sadece dev)
    if (tur === "dev") { bar = new THREE.Group(); bar.position.y = 2.0; const a = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.1), new THREE.MeshBasicMaterial({ color: 0x222222, depthWrite: false })); const b = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.07), new THREE.MeshBasicMaterial({ color: 0xff4756, depthWrite: false })); b.position.z = 0.001; bar.add(a, b); bar.dolu = b; g.add(bar); }
    return { g, govde, kollar, bacaklar, bar };
  }
  function mermiGeo() {
    return O.birlestir([p(sil(10), 0xd9a13a, 0, 0, 0, PI / 2, 0, 0, 0.09, 0.32, 0.09), p(koni(10), 0x9aa3b2, 0, 0, 0.22, PI / 2, 0, 0, 0.09, 0.16, 0.09), p(sil(10), 0x6e4426, 0, 0, -0.18, PI / 2, 0, 0, 0.07, 0.05, 0.07)]);
  }

  // ---------------------------------- OYUN ----------------------------------
  function tank() {
    let grup, tk, dusmanlar = [], mermiler = [], can, skor, ezilen, sure, sayac, ilk, bitti, yukleT, hasarT, carpT;
    const S = { x: 0, z: 0, yon: 0, hiz: 0, donus: 0, adim: 0, iler: 0 };      // tank: konum, yön (rad, +z ileri), hız
    const G = { dir: 0, adim: 0, onc: null, basY: 0, basV: 0, basOnc: null, basHazir: true, gor: false };      // kamera girdisi
    const tmp = new THREE.Vector3();
    const ileri = (a = S.yon) => [Math.sin(a), Math.cos(a)];

    // ---------------- düşmanlar ----------------
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) { const m = dusmanYap(tur); grup.add(m.g); e = { tur, ...m, aktif: false }; dusmanlar.push(e); }
      return e;
    }
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 300), aktifSay = dusmanlar.filter(d => d.aktif && d.durum === "gel").length;
      if (aktifSay >= 4 + Math.round(zor * 8)) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "asker"; }
      // çoğunlukla tankın sağından ve solundan, bazen önünden; arena kenarından girer
      const yan = Math.random(), aci = S.yon + (yan < 0.4 ? PI / 2 : yan < 0.8 ? -PI / 2 : 0) + (Math.random() - 0.5) * 0.9;
      const e = dusmanAl(tur), TR_ = TUR[tur];
      Object.assign(e, { aktif: true, durum: "gel", can: TR_.can, x: Math.sin(aci) * (ARENA - 1), z: Math.cos(aci) * (ARENA - 1), t: Math.random() * 6, faz: Math.random() * 6, vurT: 0, ezT: 0, itX: 0, itZ: 0,
        hiz: TR_.hiz * Z().hiz * (0.85 + 0.35 * zor) * (0.85 + Math.random() * 0.3) });
      e.g.visible = true; e.g.scale.setScalar(TR_.ol); e.g.rotation.set(0, 0, 0); if (e.bar) e.bar.dolu.scale.x = 1;
    }
    const kapatD = e => { e.aktif = false; e.g.visible = false; };
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };
    // tankın yerel çerçevesinde nokta: (yan, ileri)
    function tankYerel(x, z) { const dx = x - S.x, dz = z - S.z, [fx, fz] = ileri(); return [dx * fz - dz * fx, dx * fx + dz * fz]; }
    const PARCA = { asker: [0x6f8f3a, 0x56732c, 0x8aa84f], robot: [0xaeb6c4, 0x7d8696, 0xd9a13a, R.kirmizi], dev: [0x5b6fa8, 0x3a4a78, R.kirmizi, R.sari] };
    function ezildi(e) {      // oyuncak ezilmesi: yassılaşır, plastik / teneke parçalar ve yıldızlar saçılır
      e.durum = "ez"; e.ezT = 0; ezilen++; skor += TUR[e.tur].puan; skorYaz();
      O.cal("tekme", 0.8, 0.8 + Math.random() * 0.3); O.sarsinti(0.06);
      FX.parcaAt(e.x, 0.6, e.z, 10, 4, PARCA[e.tur], 0.1); if (e.tur === "robot") O.cal("teneke", 0.7, 0.9 + Math.random() * 0.2); O.parAt(e.x, 1, e.z, 10, 0xffe066, 4, 0.1);
    }
    function oldu(e, buyuk) {
      e.durum = "uc"; e.ezT = 0; skor += TUR[e.tur].puan; ezilen++; skorYaz();
      const [fx, fz] = [e.x - S.x, e.z - S.z], n = Math.hypot(fx, fz) || 1; e.itX = fx / n * 9; e.itZ = fz / n * 9; e.vy = 8;
      FX.parcaAt(e.x, 1, e.z, buyuk ? 18 : 10, 5, PARCA[e.tur], buyuk ? 0.16 : 0.1);
      if (buyuk) O.durumYaz("💥 " + T("Dev yıkıldı!") + " +" + TUR.dev.puan);
    }
    function hasarAl(n, e) {
      if (hasarT > 0 || bitti) return;
      can -= n; hasarT = 1.1; O.flas(); O.sarsinti(0.35); O.cal("kaza", 0.8); skorYaz();
      if (e) { const [fx, fz] = [S.x - e.x, S.z - e.z], d = Math.hypot(fx, fz) || 1; S.x += fx / d * (e.tur === "dev" ? 1.6 : 0.4); S.z += fz / d * (e.tur === "dev" ? 1.6 : 0.4); }
      if (can <= 0) { bitti = true; O.cal("kaybet"); FX.patla(S.x, 1.5, S.z, 2.2, [0x4f9a3a, 0x2b2833, R.sari], true);
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Oyuncaklar tankı sardı!", satir: "🪖 " + ezilen }); }, 1300); }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur]; e.t += dt;
      if (e.durum === "gel") {
        const dx = S.x - e.x, dz = S.z - e.z, d = Math.hypot(dx, dz) || 1, [yan, onu] = tankYerel(e.x, e.z);
        const temas = Math.abs(yan) < TANK_EN + TR_.r && Math.abs(onu) < TANK_BOY + TR_.r;
        if (temas) {
          if (TR_.ezilir && Math.abs(S.hiz) > 0.6) { ezildi(e); return; }      // tank üstünden geçti
          e.vurT -= dt; if (e.vurT <= 0) { e.vurT = 1.2; hasarAl(TR_.hasar, e); }      // tanka yapışıp vuruyor
        } else {
          e.x += dx / d * e.hiz * dt; e.z += dz / d * e.hiz * dt;
          for (const o of dusmanlar) if (o !== e && o.aktif && o.durum === "gel") {      // birbirinin içine girmesinler
            const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), r = (TR_.r + TUR[o.tur].r) * 0.9;
            if (od < r && od > 1e-3) { e.x += ox / od * (r - od) * 0.5; e.z += oz / od * (r - od) * 0.5; }
          }
        }
        // yürüyüş: plastik asker tabanıyla zıplar; robotlar tıkır tıkır, kolları sallanarak yürür
        const s = Math.sin(e.t * (4 + e.hiz * 2) + e.faz);
        if (TR_.zipla) { e.g.position.set(e.x, Math.abs(Math.sin(e.t * 5 + e.faz)) * 0.35, e.z); e.g.rotation.set(0, Math.atan2(dx, dz), 0); }
        else {
          e.bacaklar[0].rotation.x = s * 0.5; e.bacaklar[1].rotation.x = -s * 0.5; e.kollar[0].rotation.x = -0.9 - s * 0.35; e.kollar[1].rotation.x = -0.9 + s * 0.35;
          e.g.position.set(e.x, Math.abs(s) * 0.05 * TR_.ol, e.z); e.g.rotation.set(0, Math.atan2(dx, dz), Math.sin(e.t * 14) * 0.05);
        }
      } else if (e.durum === "ez") {
        e.ezT += dt; e.g.scale.set(TR_.ol * (1 + e.ezT * 1.5), TR_.ol * Math.max(0.06, 1 - e.ezT * 6), TR_.ol * (1 + e.ezT * 1.5));
        if (e.ezT > 0.6) { FX.duman(e.x, 0.2, e.z, 0.5, 0.7, 0, 0.5, 0xb59a6a); kapatD(e); }
      } else if (e.durum === "uc") {      // top mermisiyle havaya uçar, dönerek düşer
        e.ezT += dt; e.vy -= 18 * dt; e.x += e.itX * dt; e.z += e.itZ * dt; const y = Math.max(0, e.g.position.y + e.vy * dt);
        e.g.position.set(e.x, y, e.z); e.g.rotation.x += dt * 9; e.g.rotation.z += dt * 6;
        if (e.ezT > 1.4 || (y <= 0 && e.ezT > 0.3)) { FX.duman(e.x, 0.3, e.z, 0.7, 0.8, 0, 0.5, 0xb59a6a); kapatD(e); }
      }
      if (e.bar) e.bar.lookAt(O.kamera.position);
    }

    // ---------------- tank topu ----------------
    function ates() {
      if (yukleT > 0 || bitti) return; yukleT = 1.0;
      const [fx, fz] = ileri(); tk.kule.updateMatrixWorld(true); tk.kule.localToWorld(tmp.set(0, 0.08, 1.15));
      let m = mermiler.find(q => !q.aktif); if (!m) m = mermiler[0];
      Object.assign(m, { aktif: true, x: tmp.x, y: tmp.y, z: tmp.z, vx: fx * 30, vz: fz * 30, vy: 0.6, t: 0 }); m.m.visible = true; m.m.rotation.set(0, S.yon, 0);
      FX.ates(tmp.x, tmp.y, tmp.z, 0.7, 0.18); FX.duman(tmp.x, tmp.y, tmp.z, 0.6, 0.9, 0, 0.5); O.cal("patlama", 0.55, 1.35); O.sarsinti(0.18); S.geri = 0.25;
    }
    function mermiGuncelle(m, dt) {
      m.t += dt; m.vy -= 4 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.m.position.set(m.x, m.y, m.z);
      if (Math.random() < 0.6) FX.duman(m.x, m.y, m.z, 0.18, 0.45, 0, 0.75);
      let vurdu = null;
      for (const e of dusmanlar) if (e.aktif && e.durum === "gel" && Math.hypot(e.x - m.x, e.z - m.z) < TUR[e.tur].r + 0.35 && m.y < 2.2 * TUR[e.tur].ol) { vurdu = e; break; }
      if (vurdu || m.y < 0.15 || m.t > 1.6 || Math.hypot(m.x, m.z) > ARENA + 4) {
        m.aktif = false; m.m.visible = false;
        FX.patla(m.x, Math.max(0.4, m.y), m.z, 1.2, [0x8a8f9a, 0xb59a6a, R.turuncu], true, true); O.cal("patlama", 0.85, 0.9 + Math.random() * 0.2); O.sarsinti(0.15);
        for (const e of dusmanlar) {      // patlama alanı: küçükleri uçurur, deve yalnız tam isabet sayar
          if (!e.aktif || e.durum !== "gel") continue;
          const d = Math.hypot(e.x - m.x, e.z - m.z);
          if (e.tur === "dev") { if (e === vurdu) { e.can--; e.bar.dolu.scale.x = Math.max(0.001, e.can / TUR.dev.can); e.bar.dolu.position.x = -0.43 * (1 - e.can / TUR.dev.can); if (e.can <= 0) oldu(e, true); else { O.cal("nakavt", 0.6, 0.8); const [fx, fz] = ileri(); e.x += fx * 1.2; e.z += fz * 1.2; } } }
          else if (d < 3.2) oldu(e, false);
        }
      }
    }

    // ---------------- giriş (kamera) ----------------
    // Direksiyon: iki bileğin eğimi (araba oyunu gibi). Yürüme: diz ve ayak bileklerinin (kalçaya göre) hareket hızı.
    // Ateş: burnun omuzlara göre hızlıca aşağı inmesi (kafa sallama).
    function girdiOku(H, dt) {
      const elVar = H.sol.g > 0.4 && H.sag.g > 0.4, direk = elVar ? Math.atan2(H.sag.y - H.sol.y, (H.sag.x - H.sol.x) * H.oran) : 0;
      const olu = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
      const d_ = sinirla(olu(direk / 0.6 * O.has(), 0.1), -1, 1); G.dir = Math.sign(d_) * Math.pow(Math.abs(d_), 1.25);
      // yürüme enerjisi: diz / ayak noktalarının kalçaya göre hızı (gövde kayması çıkarılır)
      const w = Math.max(H.tgovde || 0.25, 0.05), nok = [H.dizSol, H.dizSag, H.ayakSol, H.ayakSag], v = nok.map(h => h.g > 0.4 ? (h.y - H.kalcaY) / w : null);
      if (G.onc && dt > 0) {
        let top = 0, say = 0;
        for (let i = 0; i < 4; i++) if (v[i] !== null && G.onc[i] !== null) { top += Math.abs(v[i] - G.onc[i]) / Math.max(dt, 0.02); say++; }
        const e = say ? top / say : 0; G.adim += (e - G.adim) * (e > G.adim ? 0.35 : 0.12);
      }
      G.onc = v;
      // kafa sallama: burun - omuz yüksekliği (gövde boyu cinsinden), hızlı iniş ateşler
      const by = (H.by - H.oy) / w;
      if (G.basOnc !== null && dt > 0) { const hz = (by - G.basOnc) / Math.max(dt, 0.02); G.basV += (hz - G.basV) * 0.6; }
      G.basOnc = by;
      if (G.basHazir && G.basV > 2.2 / O.has()) { G.basHazir = false; ates(); }
      if (!G.basHazir && G.basV < 0.3) G.basHazir = true;
    }

    // ---------------- sahne ----------------
    function sahne_(dt) {
      const k = O.karakter(), zm = O.zaman();
      tk.g.position.set(S.x, 0, S.z); tk.g.rotation.y = S.yon;
      S.geri = Math.max(0, (S.geri || 0) - dt); tk.kule.position.z = -0.06 - S.geri * 0.3;      // atışta kule geri teper
      tk.paletler.forEach((pl, i) => pl.children.forEach((m, j) => { m.position.z = -0.62 + (((j * 0.105 + S.iler * (i ? 1 : 1)) % 1.365) + 1.365) % 1.365; }));
      // oyuncak kapaktan çıkmış: kollar direksiyonu tutar gibi dönüşe göre, baş ileri bakar
      const Dd = O.D; O.durusSifir(Dd);
      Dd.lKolX = 1.1 - G.dir * 0.5; Dd.rKolX = 1.1 + G.dir * 0.5; Dd.lDirX = Dd.rDirX = 0.6; Dd.lKolZ = -0.15; Dd.rKolZ = 0.15; Dd.basY = -G.dir * 0.3; Dd.govdeY = -G.dir * 0.15;
      if (hasarT > 0) Dd.basX = Math.sin(zm * 30) * 0.2;
      O.durusUygula(k, Dd);
      FX.guncelle(dt);
      // kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi)
      const [fx, fz] = ileri();
      O.hPoz.set(S.x - fx * 7.5, 5.2, S.z - fz * 7.5); O.hBak.set(S.x + fx * 9, 1.6, S.z + fz * 9);
    }
    function sahneKur() {
      grup = grupYap(); FX.kur(grup, { duman: 70, parca: 120, ates: 20 });
      tk = tankYap(); tk.g.traverse(m => { if (m.isMesh) m.castShadow = true; }); grup.add(tk.g);
      const mg = mermiGeo();
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(mg, mBoya); m.visible = false; grup.add(m); mermiler.push({ m, aktif: false }); }
      // Arena: renkli oyuncak blok çit, köşe kuleleri, sandıklar, varil yığınları, ışık direkleri, uzakta oyuncak şehir ve tepeler
      const l = [], kaba = [], RENK = [R.kirmizi, R.sari, R.mavi, R.yesil, R.turuncu, R.mor];
      for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2; l.push(p(yKutu(2.5, 1.0, 0.6, 0.12), RENK[i % 6], Math.sin(a) * (ARENA + 1), 0.5, Math.cos(a) * (ARENA + 1), 0, a, 0), p(sil(12), RENK[(i + 2) % 6], Math.sin(a) * (ARENA + 1), 1.06, Math.cos(a) * (ARENA + 1), 0, 0, 0, 0.18, 0.12, 0.18)); }
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * PI * 2 + 0.26, x = Math.sin(a) * (ARENA + 3.5), z = Math.cos(a) * (ARENA + 3.5);
        l.push(p(sil(16), 0xb9bfcc, x, 2.4, z, 0, 0, 0, 1.3, 4.8, 1.3), p(koni(16), RENK[i], x, 5.4, z, 0, 0, 0, 1.6, 1.4, 1.6), p(sil(10), 0x3a3a44, x, 6.5, z, 0, 0, 0, 0.05, 1.2, 0.05), p(yKutu(0.6, 0.35, 0.02, 0.01), RENK[(i + 3) % 6], x + 0.3, 6.9, z));
        kaba.push(p(sil(8), 0x9aa0ab, Math.sin(a + 0.5) * (ARENA + 2), 4, Math.cos(a + 0.5) * (ARENA + 2), 0, 0, 0, 0.12, 8, 0.12), p(yKutu(1.2, 0.5, 0.6, 0.08), 0xfff2b0, Math.sin(a + 0.5) * (ARENA + 2), 8.1, Math.cos(a + 0.5) * (ARENA + 2), 0, a + 0.5, 0));
      }
      const sandik = (x, z, s) => l.push(p(yKutu(1.2 * s, 1.2 * s, 1.2 * s, 0.06), 0xc58a4f, x, 0.6 * s, z, 0, Math.random(), 0), p(yKutu(1.24 * s, 0.12 * s, 1.24 * s, 0.03), 0x6e4426, x, 0.6 * s, z, 0, Math.random(), 0));
      const varil = (x, z) => l.push(p(sil(14), [R.kirmizi, R.mavi, R.sari][rast(3)], x, 0.55, z, 0, 0, 0, 0.45, 1.1, 0.45), p(simit(0.45, 0.04, PI * 2, 14), 0x3a3a44, x, 0.3, z, PI / 2, 0, 0), p(simit(0.45, 0.04, PI * 2, 14), 0x3a3a44, x, 0.85, z, PI / 2, 0, 0));
      for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + 0.3, r = ARENA - 2.2; sandik(Math.sin(a) * r, Math.cos(a) * r, 0.8 + Math.random() * 0.4); varil(Math.sin(a + 0.12) * r, Math.cos(a + 0.12) * r); }
      for (let i = 0; i < 26; i++) { const a = Math.random() * PI * 2, r = ARENA + 10 + Math.random() * 30, h = 3 + Math.random() * 7; kaba.push(p(yKutu(3 + Math.random() * 3, h, 3 + Math.random() * 3, 0.2), RENK[rast(6)], Math.sin(a) * r, h / 2, Math.cos(a) * r), p(koni(4), 0xf3e6cf, Math.sin(a) * r, h + 1, Math.cos(a) * r, 0, PI / 4, 0, 2.4, 2, 2.4)); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; kaba.push(p(kure(14), [0x7fae6a, 0x6a9a5a, 0x8cc070][i % 3], Math.sin(a) * 110, -4, Math.cos(a) * 110, 0, 0, 0, 26, 16, 18)); }
      grup.add(ag(l), ag(kaba, false));
    }
    return {
      id: "tank", ad: "Oyuncak Tank", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Direksiyonu çevir: tank döner. Yerinde yürü: tank gider. Başını hızlıca öne eğ: top atar! Askerleri ve robotları ez, dev robota ateş et",
      ogretici: [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: Pz("onde", { lu: 1.2, ru: -1.2 }), b: Pz("onde", { lu: 0.8, ru: -1.6 }), efekt: "🎡↪️", sonuc: "Tank sağa sola döner" },
        { tr: "Yerinde yürü", a: Pz("duz"), b: Pz("duz"), efekt: "🚶➡️🚜", sonuc: "Ne kadar hızlı yürürsen tank o kadar hızlı gider" },
        { tr: "Başını hızlıca öne eğ", a: Pz("duz"), b: Pz("duz"), efekt: "🙇💥", sonuc: "Tank topu atar" },
        { tr: "Askerleri ve robotları ez, dev robota top at", a: Pz("onde"), b: Pz("onde"), efekt: "🪖🤖🚜💣", sonuc: "Tanka yapışan düşman can götürür" }
      ],
      kur() { sahneKur(); },
      ac() {
        grup.visible = true; FX.sifirla();
        O.zeminHarita(O.dokuYap(512, 512, (c, w, h) => {      // toprak arena: kum, tekerlek izleri, çim tutamları
          c.fillStyle = "#c9a46a"; c.fillRect(0, 0, w, h);
          for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "235,205,150" : "140,100,60"},${0.1 + Math.random() * 0.2})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
          for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(110,160,80,.45)"; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 10, 4 + Math.random() * 6, 0, 0, 7); c.fill(); }
        }, 6, 6), 0.95);
        const k = O.karakter(); O.karakterTak(k, tk.kule, 0, -0.22, -0.04, 0.42, PI);      // kapaktan belinden yukarısı çıkar
        dusmanlar.forEach(kapatD); mermiler.forEach(m => { m.aktif = false; m.m.visible = false; });
        Object.assign(S, { x: 0, z: -6, yon: 0, hiz: 0, donus: 0, iler: 0, geri: 0 }); Object.assign(G, { dir: 0, adim: 0, onc: null, basV: 0, basOnc: null, basHazir: true });
        can = Z().kolay ? 8 : 6; skor = 0; ezilen = 0; sure = 0; sayac = 2; ilk = 0; bitti = false; yukleT = 0; hasarT = 0;
        skorYaz(); O.fov(62); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminHarita(null); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt; yukleT -= dt; hasarT -= dt;
        let dir = G.dir, gaz = Math.min(1, G.adim / 2.2);
        if (!O.kameraKontrol()) { dir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); gaz = O.tus.ArrowUp || O.isaretci.basili ? 1 : O.tus.ArrowDown ? -0.5 : 0; if (O.isaretci.basili) dir = sinirla((O.isaretci.x - 0.5) * 3, -1, 1); }
        if (bitti) { dir = 0; gaz = 0; }
        S.donus += (dir * 1.5 - S.donus) * us(dt, 6); S.yon -= S.donus * dt;      // direksiyon sağa → tank sağa döner
        S.hiz += (gaz * 7.5 - S.hiz) * us(dt, 3);
        const [fx, fz] = ileri(); S.x += fx * S.hiz * dt; S.z += fz * S.hiz * dt; S.iler += S.hiz * dt / OL;
        const r = Math.hypot(S.x, S.z), sinir = ARENA - TANK_BOY - 1.5; if (r > sinir) { S.x *= sinir / r; S.z *= sinir / r; S.hiz *= 0.5; }
        O.sesDongu("arabaMotor", 0.3, 0.55 + Math.abs(S.hiz) * 0.06);
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 300); sayac = (2.6 - 1.5 * zor) / Z().yogun; } }
        for (const e of dusmanlar) if (e.aktif) dusmanGuncelle(e, dt);
        for (const m of mermiler) if (m.aktif) mermiGuncelle(m, dt);
        sahne_(dt);
        return 0;
      },
      tus(k) { if (k === " ") ates(); },
      dokun() { if (!O.kameraKontrol()) ates(); },
      poz(P, dt) { girdiOku(P, dt || 0.033); },
      onizle() {
        this.ac(); S.yon = 0.3; G.dir = 0.4;
        for (const [tur, x, z] of [["asker", -4, 4], ["robot", 5, 6], ["dev", 1, 12], ["asker", -7, 9], ["asker", 7, 1], ["robot", -2, 8]]) {
          const e = dusmanAl(tur); Object.assign(e, { aktif: true, durum: "gel", can: TUR[tur].can, x, z: z - 6, t: Math.random() * 3, faz: 0, vurT: 1, hiz: 0 }); e.g.visible = true; e.g.scale.setScalar(TUR[tur].ol);
          dusmanGuncelle(e, 0.016);
        }
        yukleT = 0; ates(); for (const m of mermiler) if (m.aktif) { m.x += m.vx * 0.15; m.z += m.vz * 0.15; m.m.position.set(m.x, m.y, m.z); }
        for (let i = 0; i < 20; i++) sahne_(0.05);
      }
    };
  }
  return [tank()];
}
