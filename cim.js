// Interactive Game — ÇİM BİÇME (1 kişi) ve ÇİM SAVAŞI (2 kişi)
// Bahçedeki uzun çimleri oyuncak çim biçme traktörüyle biç. Yerinde yürü: traktör gider. Yumruklar direksiyondur.
// 1 kişi: süre dolmadan bahçenin mümkün olduğunca çoğunu biç. 2 kişi: kendi renginle biçtiğin yer senin olur, rakibin biçtiği yeri yeniden biçip geri alabilirsin; süre bitince çok yer biçen kazanır.
import ortakKur from "./yeniOrtak.js";
export default function cimKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, caliL, konL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 18, N = 96, HUCRE = YARI * 2 / N, PX = 4, AD = ["Ponçik", "Zıpır"];
  const BICILI = [["#a6e85c", "#94da4a"], ["#5ee3c6", "#4cd2b4"]];
  const ENGEL = [[-12, -11, 1.5, "agac"], [12, -11, 1.5, "agac"], [-12, 10, 1.5, "agac"], [12, 10, 1.5, "agac"], [0, 0, 2.0, "havuz"], [-6, -14, 1.5, "cicek"], [6, -14, 1.5, "cicek"], [-6, 14, 1.5, "cicek"], [6, 14, 1.5, "cicek"],
    [-5, 4.5, 0.7, "cuce"], [5, 4.5, 0.7, "cuce"], [-5, -4.5, 0.7, "cuce"], [5, -4.5, 0.7, "cuce"], [-15.5, 0, 1.0, "bank"], [15.5, 0, 1.0, "bank"]];

  function traktorYap(renk) {
    const g = new THREE.Group(), l = [], par = [];
    kutu(l, renk, 0, 0.62, -0.3, 1.4, 0.5, 1.9); kutu(l, renk, 0, 0.82, 0.85, 1.1, 0.5, 1.0); kutu(l, R.beyaz, 0, 0.7, 1.4, 0.8, 0.28, 0.06); kutu(l, R.siyah, 0, 1.12, -0.55, 0.9, 0.12, 0.8);
    kutu(l, R.siyah, 0, 1.35, -0.85, 0.9, 0.5, 0.14); silL(l, R.siyah, 0, 1.15, 0.45, 0.04, 0.9, PI / 2 - 0.7, 0, 8); silL(l, R.siyah, 0, 1.45, 0.2, 0.3, 0.05, PI / 2 - 0.7, 0, 14);
    silL(l, R.gri, 0.45, 1.3, 1.0, 0.07, 0.6, 0, 0, 8);
    for (const sx of [-1, 1]) { teker(l, sx * 0.85, 0.5, -0.9, 0.55, 0.4); teker(l, sx * 0.7, 0.32, 0.95, 0.32, 0.26); kureL(par, 0xfff6c0, sx * 0.4, 0.88, 1.38, 0.13, 0.13, 0.06, 8); }
    kutu(l, R.gri, 0, 0.32, 1.7, 2.3, 0.2, 1.1); kutu(l, R.sari, 0, 0.45, 1.7, 2.3, 0.1, 1.1); silL(l, R.sari, 0, 0.31, 1.7, 0.0, 0.0);
    for (const sx of [-1, 1]) silL(l, R.gri, sx * 0.9, 0.58, 1.0, 0.04, 0.6, PI / 2, 0, 6);
    g.add(ag(l, true, O.mBoya), ag(par, false, O.mParlak));
    const b = []; kutu(b, R.siyah, 0, 0, 0, 1.9, 0.04, 0.16); kutu(b, R.siyah, 0, 0, 0, 0.16, 0.04, 1.9); const bl = ag(b, false); bl.position.set(0, 0.27, 1.7); g.add(bl); g.userData.bl = bl;
    return g;
  }
  function oyun(iki) {
    let grup, araclar = [], kam = [], ctx, doku, sahip, sayac = [0, 0], toplam, sure, bitti, bitisT, bitirildi, kirli, ts = [0, 0], kalan;
    const kamB = [kamYeni(), kamYeni()];
    function dunya(g) {
      doku = O.dokuYap(PX * N, PX * N, (c, w, h) => {
        ctx = c; c.fillStyle = "#2f7d3b"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 14000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(20,90,35,.55)" : "rgba(70,150,60,.5)"; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 3 + Math.random() * 4); }
        for (let i = 0; i < 260; i++) { c.fillStyle = ["#fff4a0", "#ffffff", "#ffb3d1", "#b3d9ff"][i % 4]; const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(YARI * 2, YARI * 2), new THREE.MeshStandardMaterial({ map: doku, roughness: 1 })); m.rotation.x = -PI / 2; m.position.y = 0.02; m.receiveShadow = true; g.add(m);
      // dış zemin + taş yol çerçevesi + çalı çiti
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x5fae52, roughness: 1 })); yer.rotation.x = -PI / 2; g.add(yer);
      const c = []; for (const [ax, az, w, d] of [[0, -1, YARI * 2 + 3, 1.4], [0, 1, YARI * 2 + 3, 1.4], [-1, 0, 1.4, YARI * 2 + 3], [1, 0, 1.4, YARI * 2 + 3]]) kutu(c, 0xd8cdb7, ax * (YARI + 0.75), 0.06, az * (YARI + 0.75), w, 0.12, d);
      for (const [ax, az, w, d] of [[0, -1, YARI * 2 + 6, 1.2], [0, 1, YARI * 2 + 6, 1.2], [-1, 0, 1.2, YARI * 2 + 6], [1, 0, 1.2, YARI * 2 + 6]]) { kutu(c, 0x2f8f43, ax * (YARI + 2), 0.7, az * (YARI + 2), w, 1.4, d); for (let i = 0; i < 18; i++) { const t = -YARI - 2 + i * 2.4; kureL(c, i % 2 ? 0x3da251 : 0x2b8a40, ax ? ax * (YARI + 2) : t, 1.45, az ? az * (YARI + 2) : t, 0.85, 0.5, 0.85, 8); } }
      g.add(ag(c, false));
      const t = []; for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2, r = YARI + 9 + (i % 3) * 5; agacL(t, Math.cos(a) * r, Math.sin(a) * r, 1.3 + (i % 4) * 0.25); if (i % 3 === 0) caliL(t, Math.cos(a + 0.1) * (YARI + 5), Math.sin(a + 0.1) * (YARI + 5), 1.1); } g.add(ag(t, false));
      ufukDekor(g, YARI + 12, "park");
      // bahçe ev: arkada
      const e = []; kutu(e, 0xffe0c0, 0, 3.5, -YARI - 14, 18, 7, 9); e.push(p(koni(4), 0xb5483a, 0, 9.0, -YARI - 14, 0, PI / 4, 0, 14.5, 4.2, 7.2)); kutu(e, R.kirmizi, 0, 1.4, -YARI - 9.4, 1.8, 2.8, 0.2); for (const dx of [-5, 5]) kutu(e, 0xbfe8ff, dx, 3.6, -YARI - 9.45, 2.4, 2.0, 0.12); g.add(ag(e));
      // engeller
      const o = [], gg = [];
      for (const [x, z, r, tip] of ENGEL) {
        if (tip === "agac") { agacL(o, x, z, 1.1); }
        else if (tip === "havuz") { silL(o, 0xd8cdb7, x, 0.3, z, 2.1, 0.6, 0, 0, 22); silL(o, 0x57b7ff, x, 0.61, z, 1.8, 0.05, 0, 0, 22); silL(o, R.gri, x, 0.9, z, 0.3, 1.3, 0, 0, 10); silL(o, 0x9fdcff, x, 1.6, z, 0.9, 0.12, 0, 0, 12); }
        else if (tip === "cicek") { silL(o, R.koyuAhsap, x, 0.2, z, 1.7, 0.4, 0, 0, 16); silL(o, 0x6b4a2e, x, 0.41, z, 1.5, 0.04, 0, 0, 16); for (let i = 0; i < 11; i++) { const a = i * 2.4, rr = (i % 4) * 0.34; const cx = x + Math.cos(a) * rr, cz = z + Math.sin(a) * rr; silL(o, 0x2f8f43, cx, 0.7, cz, 0.03, 0.6, 0, 0, 4); kureL(o, [R.kirmizi, R.sari, R.pembe, R.mor][i % 4], cx, 1.05, cz, 0.2, 0.2, 0.2, 8); } }
        else if (tip === "cuce") { kureL(o, R.beyaz, x, 0.5, z, 0.3, 0.38, 0.3, 8); kureL(o, R.krem, x, 0.95, z, 0.2, 0.2, 0.2, 8); koniL(o, R.kirmizi, x, 1.4, z, 0.26, 0.7, 8); silL(o, R.mavi, x, 0.2, z, 0.28, 0.4, 0, 0, 8); kureL(o, R.beyaz, x, 1.05, z + 0.12, 0.1, 0.1, 0.1, 6); }
        else if (tip === "bank") { kutu(o, R.ahsap, x, 0.55, z, 0.6, 0.12, 2.4); kutu(o, R.ahsap, x + (x > 0 ? 0.28 : -0.28), 0.95, z, 0.1, 0.7, 2.4); for (const dz of [-1, 1]) kutu(o, R.siyah, x, 0.28, z + dz * 1.0, 0.5, 0.56, 0.1); }
      }
      g.add(ag(o));
    }
    function hucreYaz(col, row, k) {
      const par = ((Math.floor(row * HUCRE / 2.2)) & 1), r = Math.random() * 0.04; ctx.fillStyle = BICILI[k][par]; ctx.fillRect(col * PX, row * PX, PX, PX);
      if (r > 0.032) { ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(col * PX + 1, row * PX + 1, 2, 2); }
    }
    function bic(s, k) {
      const mx = s.x + Math.sin(s.a) * 1.7, mz = s.z + Math.cos(s.a) * 1.7, r = 1.35, rc = Math.ceil(r / HUCRE), c0 = Math.floor((mx + YARI) / HUCRE), r0 = Math.floor((mz + YARI) / HUCRE); let degisti = 0;
      for (let dr = -rc; dr <= rc; dr++) for (let dc = -rc; dc <= rc; dc++) {
        const col = c0 + dc, row = r0 + dr; if (col < 0 || row < 0 || col >= N || row >= N) continue;
        const cx = -YARI + (col + 0.5) * HUCRE, cz = -YARI + (row + 0.5) * HUCRE; if ((cx - mx) * (cx - mx) + (cz - mz) * (cz - mz) > r * r) continue;
        const i = row * N + col, eski = sahip[i]; if (eski === k) continue;
        if (eski >= 0) sayac[eski]--; sahip[i] = k; sayac[k]++; hucreYaz(col, row, k); degisti++;
      }
      if (degisti) { doku.needsUpdate = true; if (Math.random() < 0.5) O.parAt(mx, 0.6, mz, 2, k ? 0x7fe8d0 : 0xa6e85c, 3, 0.09); }
    }
    function yaz() {
      const y = i => Math.round(sayac[i] / toplam * 100), sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🟩 " + y(0) + "%"); O.sagYaz(AD[1] + " 🟦 " + y(1) + "%"); hud("⏱ " + sn); }
      else hud("⏱ " + sn + "   🌱 " + y(0) + "%");
    }
    function sahne_(dt) {
      const zm = O.zaman();
      araclar.forEach((s, i) => { s.g.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 25 + i) * 0.012 : 0, s.z); s.g.rotation.y = s.a; s.g.userData.bl.rotation.y += dt * 30; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => surucuDurus(k, araclar[i], i ? araclar[i].D : O.D));
      if (!iki) { kamAyarla(kamB[0], araclar[0], 8.5, 7.2, 6, 0.4); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamAyarla(kamB[0], araclar[0], 9, 7.6, 5, 0.4); kamAyarla(kamB[1], araclar[1], 9, 7.6, 5, 0.4); O.hPoz.set(0, 30, 24); O.hBak.set(0, 0, 0); O.ikiTakip({ x: araclar[0].x, z: araclar[0].z }, { x: araclar[1].x, z: araclar[1].z }, { y: 8, geri: 9, ileri: 5, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "cim2" : "cim", esi: iki ? "cim" : undefined, ad: "Çim Biçme", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyün, yumruklarla dönün. Biçtiğin yer senin rengin olur; rakibin yerini yeniden biçip geri al. Süre bitince çok yer biçen kazanır" : "Yerinde yürü: traktör gider, yumruklarınla dön. Süre dolmadan bahçenin çoğunu biç, ağaçlara ve çiçeklere çarpma",
      ogretici: [
        { tr: "Dik dur: araç gider", a: PZ.onde, b: PZ.onde, efekt: "🚜💨", sonuc: "Öne eğil: yavaşlar, çok eğil: geri gider" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡↪️", sonuc: "Traktör sağa sola döner" },
        { tr: iki ? "Biçtiğin yer senin rengin olur" : "Uzun çimlerin üstünden geç, hepsini biç", a: PZ.onde, b: PZ.onde, efekt: iki ? "🟩🟦" : "🌾➡️🌱", sonuc: iki ? "Rakibin yerini yeniden biçerek geri al" : "Süre dolmadan çok yer biç" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); sahip = new Int8Array(N * N); araclar = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = traktorYap(iki ? (i ? R.mavi : R.kirmizi) : R.kirmizi); grup.add(s.g); araclar.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        // çimi sıfırla
        ctx.fillStyle = "#2f7d3b"; ctx.fillRect(0, 0, PX * N, PX * N);
        for (let i = 0; i < 14000; i++) { ctx.fillStyle = Math.random() > 0.5 ? "rgba(20,90,35,.55)" : "rgba(70,150,60,.5)"; ctx.fillRect(Math.random() * PX * N, Math.random() * PX * N, 1.5, 3 + Math.random() * 4); }
        for (let i = 0; i < 260; i++) { ctx.fillStyle = ["#fff4a0", "#ffffff", "#ffb3d1", "#b3d9ff"][i % 4]; ctx.beginPath(); ctx.arc(Math.random() * PX * N, Math.random() * PX * N, 1.6, 0, 7); ctx.fill(); }
        doku.needsUpdate = true; sahip.fill(-1); sayac = [0, 0];
        toplam = 0; for (let row = 0; row < N; row++) for (let col = 0; col < N; col++) { const cx = -YARI + (col + 0.5) * HUCRE, cz = -YARI + (row + 0.5) * HUCRE; if (ENGEL.some(([x, z, r]) => (cx - x) ** 2 + (cz - z) ** 2 < (r * 0.9) ** 2)) sahip[row * N + col] = -2; else toplam++; }
        araclar.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 9 : -9) : 0, z: 15, a: PI, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } }));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => O.karakterTak(k, araclar[i].g, 0, 0.95, -0.7, 0.5, PI));
        const z = O.Z(); sure = iki ? 75 : (z.kolay ? 80 : z.zor ? 58 : 68); bitti = false; bitirildi = false; bitisT = 0; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 2 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); const y = i => Math.round(sayac[i] / toplam * 100); if (iki) { const k = sayac[0] === sayac[1] ? -1 : sayac[0] > sayac[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🟩 " + y(0) + "%  •  🟦 " + y(1) + "%" }); } else O.bitir(y(0) * 10, { baslik: T("Süre doldu!"), satir: "🌱 " + y(0) + "%" }); }
          return 0;
        }
        sure -= dt;
        araclar.forEach(s => {
          surus(s, dt, { vmax: iki ? 8.2 : 8.8, don: 1.7 }, iki);
          for (const [x, z, r] of ENGEL) { const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz), mn = r + 1.0; if (d < mn) { s.x = x + dx / d * mn; s.z = z + dz / d * mn; s.v *= 0.6; } }
          const m = YARI - 1.2; s.x = sinirla(s.x, -m, m); s.z = sinirla(s.z, -m, m);
        });
        if (iki) { const a = araclar[0], b = araclar[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { const it = (2.4 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        araclar.forEach((s, i) => bic(s, i));
        O.sesDongu("arabaMotor", 0.2, 0.6 + Math.abs(araclar[0].v) * 0.05);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("geriSayim", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(araclar[i], H, dt || 0.033); }); }
        else girdiOku(araclar[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const a = araclar[0]; a.x = iki ? -7 : -4; a.z = 12; a.a = PI - 0.15; a.v = 6;
        for (let i = 0; i < 90; i++) { a.z -= 0.15; a.x += Math.sin(i * 0.09) * 0.09; a.a = PI + Math.cos(i * 0.09) * 0.4 - 0.2; bic(a, 0); if (iki) { const b = araclar[1]; b.x = 8 - Math.sin(i * 0.07) * 1.2; b.z = 14 - i * 0.12; b.a = PI + 0.05; bic(b, 1); } }
        sahne_(0.05); yaz();
      }
    };
  }
  return [oyun(false), oyun(true)];
}
