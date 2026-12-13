// Interactive Game — MASA HOKEYİ (1 kişi, robota karşı) ve HOKEY DÜELLOSU (2 kişi)   (v5.153)
// Salondaki oyuncak masa hokeyi (beyaz masa, kırmızı çizgiler, tahta kenar). Her oyuncunun bir tokmağı var:
//  • Gövdeni sağa sola YATIR: tokmak o yana kayar (yalnız yatarak).
//  • Kollarını YUKARI kaldır: tokmak ileri atılır; kollar havada kalırsa ileride bekler, indirince geri gelir.
//    İleride beklerken de yatarak sağa sola gider. Orta çizgiyi geçemez.
//  • Kolları ne kadar hızlı kaldırırsan tokmak o kadar hızlı atılır: o kadar sert vurur.
//  • Disk tokmağın neresine değerse o yöne seker (sağ kenarından vurursan sağa doğru gider).
// 5 golü ilk atan ya da süre bitince önde olan kazanır. 2 kişide ekran ikiye bölünür, herkes kendi ucundan bakar.
import ortakKur from "./yeniOrtak.js";
export default function hokeyKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, oyuncuYeni, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], GX = 3.0, GZ = 5.2, KALE = 1.05, SR = 0.42, PR = 0.3, HEDEF = 5, ILERI = 2.6, YER = -2.3;
  // GX / GZ: oyun alanının yarı eni / yarı boyu • SR tokmak, PR disk yarıçapı • ILERI: tokmağın atılınca gittiği yol • YER: salon zemini

  function tokmakYap(renk) {
    const g = new THREE.Group(), l = [];
    silL(l, renk, 0, 0.06, 0, SR, 0.12, 0, 0, 24); silL(l, new THREE.Color(renk).multiplyScalar(0.8).getHex(), 0, 0.13, 0, SR * 0.8, 0.04, 0, 0, 22);
    silL(l, renk, 0, 0.26, 0, 0.15, 0.26, 0, 0, 14); kureL(l, renk, 0, 0.42, 0, 0.19, 0.13, 0.19, 12);
    g.add(ag(l, true, O.mBoya)); return g;
  }
  function diskYap() { const l = []; silL(l, R.kirmizi, 0, 0.04, 0, PR, 0.08, 0, 0, 22); silL(l, 0xff6b6b, 0, 0.085, 0, PR * 0.6, 0.01, 0, 0, 18); return ag(l, true, O.mBoya); }
  function masaDoku() {      // fotoğraftaki gibi: beyaz, kırmızı orta çizgi ve daireler, hava delikleri
    return O.dokuYap(512, 896, (c, w, h) => {
      c.fillStyle = "#f7f7f4"; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(120,120,130,.35)"; for (let y = 14; y < h; y += 22) for (let x = 14; x < w; x += 22) { c.beginPath(); c.arc(x, y, 1.6, 0, 6.28); c.fill(); }
      c.strokeStyle = "#d8283a"; c.lineWidth = 6;
      c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
      c.beginPath(); c.arc(w / 2, h / 2, 58, 0, 6.28); c.stroke(); c.fillStyle = "#d8283a"; c.beginPath(); c.arc(w / 2, h / 2, 20, 0, 6.28); c.fill();
      for (const y of [h * 0.3, h * 0.7]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      for (const [x, y] of [[w * 0.28, h * 0.17], [w * 0.72, h * 0.17], [w * 0.28, h * 0.83], [w * 0.72, h * 0.83]]) { c.beginPath(); c.arc(x, y, 42, 0, 6.28); c.stroke(); }
      for (const y of [0, h]) { c.beginPath(); c.arc(w / 2, y, 110, 0, 6.28); c.stroke(); }
    });
  }
  function oyuncakSahne(g) {
    const masa = new THREE.Mesh(new THREE.PlaneGeometry(GX * 2, GZ * 2), new THREE.MeshStandardMaterial({ map: masaDoku(), roughness: 0.35 })); masa.rotation.x = -PI / 2; masa.receiveShadow = true; g.add(masa);
    const o = [], kara = [];
    // tahta kenarlar (kalenin önü açık), siyah köşe parçaları, skor sayacı
    for (const yan of [-1, 1]) kutu(o, 0xc99a5b, yan * (GX + 0.18), 0.14, 0, 0.36, 0.5, GZ * 2 + 0.72);
    for (const sz of [-1, 1]) for (const yan of [-1, 1]) kutu(o, 0xc99a5b, yan * (GX + KALE) / 2, 0.14, sz * (GZ + 0.18), GX - KALE, 0.5, 0.36);
    kutu(o, 0xb48549, 0, -0.38, 0, GX * 2 + 0.7, 0.55, GZ * 2 + 0.7);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(kara, 0x1d1f24, sx * (GX + 0.2), 0.2, sz * (GZ + 0.2), 0.62, 0.62, 0.62);
    for (const sz of [-1, 1]) { kutu(kara, 0x1d1f24, 0, -0.1, sz * (GZ + 0.62), KALE * 2 + 0.4, 0.5, 0.5); kutu(kara, 0x1d1f24, GX * 0.55, 0.32, sz * (GZ + 0.25), 1.5, 0.3, 0.3); kutu(o, R.kirmizi, GX * 0.55, 0.5, sz * (GZ + 0.25), 0.22, 0.08, 0.22); }
    // sehpa ve salon
    kutu(o, 0xc8a06a, 0, -0.75, 0, GX * 2 + 3.4, 0.22, GZ * 2 + 2.6); for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(o, 0xa8824f, sx * (GX + 1.3), (YER - 0.75) / 2 - 0.1, sz * (GZ + 0.9), 0.3, -YER - 0.85, 0.3);
    g.add(ag(o, true, O.mBoya)); g.add(ag(kara, true, O.mBoya));
    const zem = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0xc9a77c, roughness: 0.8 })); zem.rotation.x = -PI / 2; zem.position.y = YER; zem.receiveShadow = true; g.add(zem);
    const d = [];
    for (const sz of [-1, 1]) { kutu(d, 0xeae4da, 0, YER + 4, sz * 17, 40, 8, 0.3); for (let i = 0; i < 4; i++) kutu(d, [0xf2c94c, 0x9cc5a1, 0xe99b8a, 0x8fb3de][i], -12 + i * 8, YER + 4.2, sz * 16.8, 3, 2.2, 0.1); }
    for (const sx of [-1, 1]) kutu(d, 0xeae4da, sx * 17, YER + 4, 0, 0.3, 8, 34);
    kutu(d, 0xd9cbb2, -10, YER + 0.8, 9, 6, 1.6, 2.4); kutu(d, 0xe6d9c3, -10, YER + 1.9, 10, 6, 1.6, 0.6);      // kanepe
    kutu(d, 0xb88e5a, 11, YER + 2.6, -12, 2.6, 5.2, 0.8); for (let i = 0; i < 4; i++) kutu(d, [0x5a8f4e, 0x3e6fb0, 0xd46a4c, 0xe2b13c][i], 11 + (i - 1.5) * 0.5, YER + 1 + i * 1.2, -11.7, 0.35, 0.9, 0.4);      // raf
    silL(d, 0xf1ece4, 13, YER + 0.5, 8, 0.6, 1.0, 0, 0, 14); kureL(d, 0x3f8f4a, 13, YER + 1.7, 8, 0.9, 1.1, 0.9, 10);      // saksı
    g.add(ag(d, true, K.cevre.dogal));
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], disk, pv, sure, bitti, bitisT, bitirildi, gol, dur, mesaj, mesajT, bot;
    // oyuncu i: 0 yakın uç (z < 0, +z'ye bakar), 1 uzak uç (z > 0, -z'ye bakar)
    const yon = i => i ? -1 : 1, taban = i => yon(i) * -(GZ - 0.75), sinirZ = i => yon(i) * -(PR + SR + 0.05);
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🏒 " + gol[0]); O.sagYaz(AD[1] + " 🏒 " + gol[1]); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); } else hud("⏱ " + sn + "   🏒 " + gol[0] + " - " + gol[1] + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function oyuncuDurus(q, s, D) {      // masanın ucunda ayakta: kolu tokmakta, atılınca uzanır
      O.durusSifir(D); const u = s.ileri || 0;
      D.rKolX = D.lKolX = 0.9 + u * 0.6; D.rDirX = D.lDirX = 0.5 - u * 0.4; D.lKolZ = -0.12; D.rKolZ = 0.12; D.govdeX = 0.18 + u * 0.15; D.govdeY = 0; D.basX = 0.1;
      O.durusUygula(q, D);
    }
    function sahne_(dt) {
      ks.forEach((s, i) => { s.g.position.set(s.x, 0, s.z); s.kok.position.set(s.x * 0.85, YER, yon(i) * -(GZ + 1.7)); s.kok.rotation.y = i ? 0 : PI; });
      if (bot) bot.g.position.set(bot.x, 0, bot.z);
      disk.position.y = 0.01;
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => oyuncuDurus(q, ks[i], i ? ks[i].D : O.D));
      ks.forEach((s, i) => { const y = yon(i); kamB[i].poz.set(s.x * 0.35, 6.2, -y * (GZ + 5.2)); kamB[i].bak.set(s.x * 0.2, -0.4, y * 1.2); });
      if (!iki) { O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { O.hPoz.set(12, 12, 0); O.hBak.set(0, 0, 0); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 6.2, geri: 5, ileri: 4, hep: true, bol: true, kameralar: kamB }); }
    }
    function merkez(kim) {
      // v5.154: her tur başında disk ortadan bir oyuncuya doğru atılır (gol yiyene; ilk turda rastgele)
      const hedef = kim === 0 || kim === 1 ? kim : (Math.random() < 0.5 ? 0 : 1);
      disk.position.set(0, 0.01, 0); pv.x = (Math.random() - 0.5) * 2.4; pv.z = yon(hedef) * -4.2;
      ks.forEach((s, i) => { s.x = 0; s.z = taban(i); s.vx = s.vz = 0; s.ileri = 0; });
      if (bot) { bot.x = 0; bot.z = taban(1); bot.vx = bot.vz = 0; }
    }
    // tokmak - disk çarpışması: değme noktasının yönünde seker (kenarından vurulan disk o yana gider), tokmağın hızı kadar sert
    function vur(t) {
      const dx = disk.position.x - t.x, dz = disk.position.z - t.z, d = Math.hypot(dx, dz) || 0.001;
      if (d >= SR + PR) return;
      const nx = dx / d, nz = dz / d; disk.position.x = t.x + nx * (SR + PR); disk.position.z = t.z + nz * (SR + PR);
      const rel = (pv.x - t.vx) * nx + (pv.z - t.vz) * nz;
      if (rel < 0) {
        pv.x -= 1.95 * rel * nx; pv.z -= 1.95 * rel * nz; const sp = Math.hypot(pv.x, pv.z);
        if (sp < 2.5) { pv.x = nx * 2.5; pv.z = nz * 2.5; }
        if (!t.sesT || O.zaman() - t.sesT > 0.12) { t.sesT = O.zaman(); O.cal("hokeyVur", 0.4 + Math.min(0.4, sp / 40), 0.9 + Math.min(sp / 40, 0.4)); O.parAt(disk.position.x, 0.2, disk.position.z, 3, 0xffffff, 2, 0.06); }
      }
    }
    // oyuncunun tokmağı: x yalnız gövde yatışıyla; kollar yukarı = ileri (kaldırış hızı = atılış hızı), indirince geri
    function tokmak(s, i, dt) {
      const kam = O.kameraKontrol() && s.kamT > 0, y = yon(i), ox = s.x, oz = s.z;
      const yat = kam ? s.yatH : s.tusX || 0, hx = sinirla(-y * yat * 1.25, -1, 1) * (GX - SR - 0.05);      // ekranda sağa yatınca tokmak ekranın sağına
      s.x += (hx - s.x) * us(dt, 9);
      const yukari = kam ? (s.elH > 0.62 ? 1 : s.elH < 0.42 ? 0 : s.yukari || 0) : (s.tusYukari ? 1 : 0);
      if (yukari && !s.yukari) { s.atHiz = kam ? sinirla(4 + (s.kalkHiz || 0) * 4.5, 5, 22) : 14; O.cal("tokmakKay", 0.45, 0.95 + Math.min(0.25, s.atHiz / 60)); }      // kollar ne kadar hızlı kalktıysa o kadar hızlı atılır
      s.yukari = yukari;
      const hz = yukari ? taban(i) + y * ILERI : taban(i), sp = yukari ? s.atHiz : 5;
      const fark = hz - s.z; s.z += Math.sign(fark) * Math.min(Math.abs(fark), sp * dt);
      s.z = y > 0 ? Math.min(s.z, sinirZ(i)) : Math.max(s.z, sinirZ(i));      // orta çizgiyi geçemez
      s.ileri = Math.abs(s.z - taban(i)) / ILERI;
      s.vx = (s.x - ox) / Math.max(dt, 1e-3); s.vz = (s.z - oz) / Math.max(dt, 1e-3);
    }
    return {
      id: iki ? "hokey2" : "hokey", esi: iki ? "hokey" : undefined, ad: iki ? "Hokey Düellosu" : "Masa Hokeyi", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Gövdenizi sağa sola yatırarak tokmağı götürün. Kollarınızı yukarı kaldırınca tokmak ileri atılır: ne kadar hızlı kaldırırsanız o kadar sert vurur. Diski rakibin kalesine sokun, 5 golü ilk atan kazanır" : "Gövdeni sağa sola yatırarak tokmağı götür. Kollarını yukarı kaldır: tokmak ileri atılır, ne kadar hızlı kaldırırsan o kadar sert vurur. Diski robotun kalesine sok",
      ogretici: [
        { tr: "Gövdeni sağa sola yatır: tokmak o yana gider", a: { lu: -0.2, ll: -0.15, ru: 0.2, rl: 0.15 }, b: { lu: -0.2, ll: -0.15, ru: 0.2, rl: 0.15 }, efekt: "🏒↔️", sonuc: "" },
        { tr: "Kollarını yukarı kaldır: tokmak ileri atılır", a: PZ.duz, b: PZ.yukari, efekt: "⬆️🏒", sonuc: "Hızlı kaldırırsan sert vurur" },
        { tr: "Kollar havada: tokmak ileride bekler", a: PZ.yukari, b: PZ.yukari, efekt: "🙌🏒", sonuc: "İndirince geri gelir" },
        { tr: "Diski rakibin kalesine sok", a: PZ.duz, b: PZ.duz, efekt: "🔴🥅", sonuc: "Kenarından vurursan o yana gider. 5 gol atan kazanır" }
      ],
      kur() {
        grup = grupYap(); oyuncakSahne(grup); disk = diskYap(); grup.add(disk); pv = { x: 0, z: 0 }; ks = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = tokmakYap(i ? 0x2f7de1 : 0xe8283c); grup.add(s.g); s.kok = new THREE.Group(); grup.add(s.kok); ks.push(s); }
        if (!iki) { bot = { g: tokmakYap(0x2f7de1), x: 0, z: GZ - 0.75, vx: 0, vz: 0 }; grup.add(bot.g); } else bot = null;
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: taban(i), a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, vx: 0, vz: 0, ileri: 0, yukari: 0, atHiz: 10, kalkHiz: 0, oncElH: 0, tusX: 0, tusYukari: false, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].kok, 0, 0, 0, 0.8, 0)); ch.forEach(q => { q.kok.visible = false; });      // v5.154: bu oyunda çocuk görünmez, yalnız araç
        const z = O.Z(); sure = z.kolay ? 120 : z.zor ? 90 : 100; gol = [0, 0]; dur = 0; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; merkez(-1); O.fov(58); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const kazan = () => gol[0] === gol[1] ? -1 : gol[0] > gol[1] ? 0 : 1;
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true; const k = kazan();
            if (iki) O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏒 " + gol[0] + " - " + gol[1] });
            else O.bitir(Math.max(0, gol[0] * 60 - gol[1] * 20 + (k === 0 ? 100 : 0)), { baslik: k === 0 ? "🏆 " + T("Kazandın!") : k < 0 ? T("Berabere") : T("Kaybettin"), satir: "🏒 " + gol[0] + " - " + gol[1] });
          }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); const h = Math.min(dt, 0.04);
        ks.forEach((s, i) => { s.kamT -= dt; tokmak(s, i, h); });
        if (dur > 0) { dur -= dt; if (dur <= 0) merkez(dur < -9 ? -1 : gol.sonYiyen); sahne_(dt); yaz(); return 0; }
        if (bot) {      // robot: diski kendi yarısında bekler, yaklaşınca atılır
          const z = O.Z(), sp = z.kolay ? 2.6 : z.zor ? 4.6 : 3.5, ox = bot.x, oz = bot.z, dz0 = disk.position.z;
          const tx = sinirla(dz0 > 0 ? disk.position.x : disk.position.x * 0.5, -GX + SR, GX - SR);
          const tz = dz0 > 0.4 && pv.z > -3 ? Math.max(sinirZ(1), Math.min(GZ - 0.75, dz0 + 0.35)) : GZ - 0.75;
          const dx = tx - bot.x, dz = tz - bot.z, dl = Math.hypot(dx, dz) || 1, st = Math.min(dl, (dz < 0 ? sp * 1.8 : sp) * h);
          bot.x += dx / dl * st; bot.z += dz / dl * st; bot.vx = (bot.x - ox) / h; bot.vz = (bot.z - oz) / h;
        }
        // disk: alt adımlarla hareket (hızlı vuruşta tokmağın içinden geçmesin)
        const N = 4;
        for (let k = 0; k < N; k++) {
          const hh = h / N; (bot ? [...ks, bot] : ks).forEach(vur);
          disk.position.x += pv.x * hh; disk.position.z += pv.z * hh;
          if (Math.abs(disk.position.x) > GX - PR) { disk.position.x = Math.sign(disk.position.x) * (GX - PR); pv.x *= -0.94; O.cal("hokeyBant", 0.4, 1.1); }
          const dz = disk.position.z;
          if (Math.abs(dz) > GZ - PR) {
            if (Math.abs(disk.position.x) < KALE - PR * 0.3) {
              if (Math.abs(dz) > GZ + PR) {
                const sk = dz > 0 ? 0 : 1; gol[sk]++; gol.sonYiyen = 1 - sk; O.cal(!iki && sk === 1 ? "masaGolYeme" : "masaGol", 0.85); O.parAt(disk.position.x, 0.6, dz, 24, sk ? R.mavi : R.kirmizi, 5, 0.14);
                mesaj = "🥅 " + (iki ? AD[sk] : (sk ? T("Robot") : T("Sen"))) + "!"; mesajT = 2; dur = 1.6; pv.x = pv.z = 0; if (gol[sk] >= HEDEF) { bitti = true; bitisT = 0; } break;
              }
            } else { disk.position.z = Math.sign(dz) * (GZ - PR); pv.z *= -0.94; O.cal("hokeyBant", 0.4, 1.1); }
          }
        }
        const f = Math.exp(-0.18 * h); pv.x *= f; pv.z *= f; const sp = Math.hypot(pv.x, pv.z); if (sp > 26) { pv.x *= 26 / sp; pv.z *= 26 / sp; }
        if (sure <= 0 && !bitti) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); mesaj = "⏰"; mesajT = 2; }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k, bas) {
        const t = String(k), b = bas !== false;
        const s0 = ks[0], s1 = ks[1];
        if (t === "ArrowLeft" || t === "a") { const s = iki && t === "ArrowLeft" ? s1 : s0; if (s) s.tusX = b ? -1 : 0; }
        if (t === "ArrowRight" || t === "d") { const s = iki && t === "ArrowRight" ? s1 : s0; if (s) s.tusX = b ? 1 : 0; }
        if (t === "ArrowUp" || t === "w" || t === " ") { const s = iki && t === "ArrowUp" ? s1 : s0; if (s) { s.tusYukari = true; clearTimeout(s.tusZ); s.tusZ = setTimeout(() => { s.tusYukari = false; }, 450); } }
      },
      dokun() { if (ks[0]) { ks[0].tusYukari = true; clearTimeout(ks[0].tusZ); ks[0].tusZ = setTimeout(() => { ks[0].tusYukari = false; }, 450); } },
      poz(P, dt) {
        const oku = (s, H) => {
          girdiOku(s, H, dt || 0.033);
          const v = ((s.elH || 0) - (s.oncElH || 0)) / Math.max(dt || 0.033, 0.016); s.oncElH = s.elH || 0;      // kolların kalkış hızı (saniyede el yüksekliği)
          s.kalkHiz = Math.max(v, (s.kalkHiz || 0) * Math.exp(-(dt || 0.033) * 5));
        };
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) oku(ks[i], H); }); }
        else oku(ks[0], P);
      },
      onizle() { this.ac(); ks[0].x = -0.8; ks[0].z = -2.6; disk.position.set(0.4, 0.01, -1.4); if (bot) { bot.x = 0.8; bot.z = 3.4; } if (iki) { ks[1].x = 0.8; ks[1].z = 3.4; } sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
