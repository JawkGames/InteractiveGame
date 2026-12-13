// Interactive Game — DAĞ TIRMANIŞI (1 kişi) ve TIRMANIŞ YARIŞI (2 kişi)
// Ellerini sırayla yukarı kaldır (sol-sağ-sol-sağ): her hamlede bir basamak tırman. Kaya düşerken İKİ ELİNİ BİRDEN kaldır: sıkı tutun, kaya seker.
// Yakalanırsan aşağı kayarsın. Zirveye önce ulaşan kazanır; süre bitince en yüksekte olan kazanır.
// v5.151: tırmanıcı daha büyük, yüzü duvara dönük. Kolları oyuncunun kollarını aynen yapar (sağa uzat: sağa uzanır) ve omuzdan yukarı kalkan el
// duvara yapışıp tutar. Ayaklar kendiliğinden çalışır: her hamlede bir bacak kalkıp tutamağa basar. Oyuncunun işi yalnız kollar.
import ortakKur from "./yeniOrtak.js";
export default function tirmanisKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, camL, kayaL, bulutL, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], TEPE = 46, ADIM = 0.95, KAYA = 5;
  const kayaG = new THREE.DodecahedronGeometry(0.62, 0);

  function sirtYap(renk) { const g = new THREE.Group(), l = []; kutu(l, renk, 0, 1.25, 0.92, 0.42, 0.42, 0.18); kutu(l, R.gri, 0, 2.9, 0.2, 0.05, 2.6, 0.05); g.add(ag(l)); return g; }      // çanta sırtta (kameraya bakan yüz)
  const kolAci = (h, oran) => ({ a: Math.atan2(h.ex - h.sx, (h.ey - h.sy) / oran), ab: Math.atan2(h.x - h.ex, (h.y - h.ey) / oran) });
  const sar = a => Math.atan2(Math.sin(a), Math.cos(a));
  const BOY = 1.0;      // tırmanıcı ölçeği (eskiden 0.34)
  // Tırmanıcı duruşu: kollar oyuncunun kolları (yukarı kalkan el duvara uzanıp tutar), bacaklar kendiliğinden adım atar
  function tirmanDurus(q, s, D, dt) {
    O.durusSifir(D); const yum = us(dt || 0.016, 12);
    for (const [y, k] of [["L", s.kolL], ["R", s.kolR]]) {
      let a, ab;
      if (k) { a = k.a; ab = k.ab; }
      else { const ust = (y === "L") === (s.son === -1); a = ust ? (y === "L" ? -2.7 : 2.7) : (y === "L" ? -0.9 : 0.9); ab = a; }      // klavye: son hamlenin eli yukarıda
      const o = s["kz" + y] || (s["kz" + y] = { a, ab }); o.a += sar(a - o.a) * yum; o.ab += sar(ab - o.ab) * yum;
      const yukari = Math.abs(o.a) > 1.3, tut = yukari ? 0.55 : 0.15;      // omuzdan yukarıda: duvara uzanıp tutar
      if (y === "L") { D.lKolZ = o.a; D.lDirZ = sar(o.ab - o.a); D.lKolX = tut; } else { D.rKolZ = o.a; D.rDirZ = sar(o.ab - o.a); D.rKolX = tut; }
    }
    // bacaklar: her hamlede biri kalkıp üst tutamağa basar, öbürü uzanır
    s.bacF = (s.bacF || 0) + ((s.son === 1 ? 1 : 0) - (s.bacF || 0)) * us(dt || 0.016, 7);
    const f = s.bacF, kalk = Math.max(0, s.adimT) * 2;
    D.lUst = 0.25 + 0.95 * f + kalk * 0.15; D.lAlt = -0.35 - 1.25 * f; D.rUst = 0.25 + 0.95 * (1 - f) + kalk * 0.15; D.rAlt = -0.35 - 1.25 * (1 - f);
    D.govdeX = 0.12; D.basX = -0.35;      // hafif duvara eğik, başı yukarı bakar
    if (s.sersem > 0) D.basY = Math.sin(O.zaman() * 30) * 0.25;
    O.durusUygula(q, D);
  }
  function tutamakYap(xs, zs0) {
    const l = []; let n = 0;
    for (let y = 1; y < TEPE + 22; y += 0.95) { const r = Math.sin(y * 12.9898 + zs0) * 43758.5453, f = r - Math.floor(r); for (let k = 0; k < 2; k++) { const q = Math.sin(y * 78.233 + k * 3.1 + zs0) * 12543.77, g = q - Math.floor(q); kureL(l, [R.kirmizi, R.sari, R.mavi, 0x7bd96b, 0xff9a4a][(n++) % 5], xs + (g - 0.5) * 6.4 + (k ? 0.8 : -0.8) * (f - 0.5) * 2, y + f * 0.4, 0.12, 0.26, 0.2, 0.2, 5); } }
    return ag(l);
  }
  function zirveYap() { const l = []; kutu(l, R.sari, 0, TEPE + 1.2, 0.2, 9, 0.6, 1.2); kutu(l, R.gri, 0, TEPE + 3.2, 0.2, 0.15, 4, 0.15); kutu(l, R.kirmizi, 1.0, TEPE + 4.0, 0.2, 2, 1.1, 0.1); return ag(l); }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, sonuc, mesaj, mesajT;
    function dunya(g) {
      const doku = O.dokuYap(512, 512, (c, w, h) => { c.fillStyle = "#8d7b6a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const x = Math.random() * w, y = Math.random() * h; c.fillStyle = Math.random() > 0.5 ? "rgba(60,45,35,.28)" : "rgba(190,170,150,.22)"; c.beginPath(); c.arc(x, y, 3 + Math.random() * 14, 0, 6.28); c.fill(); } });
      doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(iki ? 5 : 3, 22);
      const duvarGeo = new THREE.PlaneGeometry(iki ? 30 : 18, 90, iki ? 38 : 24, 90);
      const pos = duvarGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        const damar = 0.22 + 0.18 * Math.sin(y * 1.2 + Math.sin(x * 1.6)) + 0.11 * Math.cos(x * 2.3 + y * 0.69);
        const s = Math.sin(y * 1.16 + x * 0.28 + Math.cos(x * 0.67) * 0.66);
        pos.setZ(i, -Math.max(0.02, damar + s * 0.14));
      }
      duvarGeo.computeVertexNormals();
      const duvar = new THREE.Mesh(duvarGeo,
        new THREE.MeshStandardMaterial({ map: doku, bumpMap: doku, bumpScale: 0.13, roughness: 1, envMapIntensity: 0.23 }));
      duvar.position.set(0, 35, -0.2); duvar.receiveShadow = true; K.cevre.kaplama.uygula(duvar.material, "kaya", "xy"); g.add(duvar);
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), K.cevre.yuzey("cim", 200, 60, 0xb2be9b)); yer.rotation.x = -PI / 2; yer.position.z = 15; g.add(yer);
      // Dağ eteklerine ortak çam ağaçları, kayalar ve yüksekliğe göre gökyüzü bulutları
      const dk = [];
      for (let i = 0; i < 14; i++) { const sx = i % 2 ? 1 : -1; camL(dk, sx * (12 + (i % 5) * 4.5), 2 + (i % 4) * 3.5, 1.3 + (i % 3) * 0.35); }
      for (let i = 0; i < 8; i++) kayaL(dk, (i % 2 ? 1 : -1) * (10 + i * 2), 2 + (i % 3) * 3, 1.4);
      for (let i = 0; i < 10; i++) bulutL(dk, (i % 2 ? 1 : -1) * (16 + (i % 3) * 7), 12 + i * 5.5, -14 - (i % 3) * 6, 1.6);
      for (const yan of [-1, 1]) {
        const kenar = iki ? 15.3 : 9.3;
        for (let i = 0; i < 18; i++) {
          const x = yan * (kenar + 2.2 + 0.41 * (i % 4)), y = 1.2 + i * 3.7, z = -1.35 - (i % 4) * 0.45;
          dk.push(p(K.cevre.tasGeo, [0x8c8379, 0x9a8d7c, 0x746d65][i % 3], x, y, z, 0.15 * i, -yan * 0.2, i % 3 * 0.22, 3.1 + i % 4 * 0.46, 3.1 + i % 3 * 0.64, 2.2));
        }
        K.cevre.evL(dk, yan * (kenar + 5), 7.6, 4.7, 2.5, 3.3, 0xc1a588, 0x8c6352);
      }
      g.add(ag(dk, false));
    }
    function tirmanisKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 5.5 : -5.5) : 0; s.g = sirtYap(i ? R.mavi : R.kirmizi); grup.add(s.g);
      s.th = tutamakYap(s.cx, i * 7.7); grup.add(s.th); const z = zirveYap(); z.position.x = s.cx; grup.add(z);
      s.kayalar = []; for (let k = 0; k < KAYA; k++) { const m = new THREE.Mesh(kayaG, new THREE.MeshStandardMaterial({ color: 0x6f6a66, roughness: 0.9, flatShading: true })); m.visible = false; grup.add(m); const u = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 14), new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); u.visible = false; grup.add(u); s.kayalar.push({ m, u, y: 0, a: false }); }
      return s;
    }
    function adim(s, i) {
      if (s.bitirdi || s.sersem > 0 || bitti) return;
      s.hy = Math.min(TEPE, s.hy + ADIM); O.cal("tirmanAdim", 0.42, 0.95 + (s.hy % 3) * 0.08); s.adimT = 0.25;
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure)), h = k => Math.round(k.hy);
      if (iki) { O.solYaz(AD[0] + " 🧗 " + h(ks[0]) + " m"); O.sagYaz(AD[1] + " 🧗 " + h(ks[1]) + " m"); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); } else hud("⏱ " + sn + "   🧗 " + h(ks[0]) + "/" + TEPE + " m" + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => {
        s.y += (s.hy - s.y) * Math.min(1, dt * 9);
        s.g.position.set(s.cx + Math.sin(zm * 9) * 0.03 * (s.adimT > 0 ? 1 : 0), s.y + 0.8, 0.45); s.g.rotation.set(0, 0, s.son * -0.06);
        s.kayalar.forEach(k => { if (!k.a) { k.m.visible = false; k.u.visible = false; return; } k.m.visible = true; k.m.position.set(s.cx + k.x, k.y, 0.5); k.m.rotation.x += dt * 5; k.m.rotation.z += dt * 3; const y2 = s.y + 4.5; k.u.visible = k.y - s.y < 9 && k.y > s.y + 1.2; k.u.position.set(s.cx + k.x, y2, 0.45); k.u.scale.setScalar(1 + Math.abs(Math.sin(zm * 10)) * 0.25); });
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => tirmanDurus(q, ks[i], i ? ks[i].D : O.D, dt));
      if (!iki) { const s = ks[0]; kamB[0].poz.set(0, s.y + 2.4, 7.2); kamB[0].bak.set(0, s.y + 2.4, 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => { kamB[i].poz.set(s.cx, s.y + 2.6, 9); kamB[i].bak.set(s.cx, s.y + 2.6, 0); }); const my = Math.max(ks[0].y, ks[1].y); O.hPoz.set(0, my + 5, 24); O.hBak.set(0, my + 3, 0); O.ikiTakip({ x: ks[0].cx, z: 0 }, { x: ks[1].cx, z: 0 }, { y: 5, geri: 12, ileri: 0, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "tirmanis2" : "tirmanis", esi: iki ? "tirmanis" : undefined, ad: iki ? "Tırmanış Yarışı" : "Dağa Tırman", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Ellerinizi sırayla yukarı kaldırın (sol, sağ, sol, sağ): her hamlede bir basamak çıkarsınız. Kaya düşerken iki elinizi birden kaldırıp sıkı tutun. Zirveye önce çıkan kazanır" : "Ellerini sırayla yukarı kaldır (sol, sağ, sol, sağ): her hamlede bir basamak çıkarsın. Kaya düşerken iki elini birden kaldırıp sıkı tut. Zirveye ulaş",
      ogretici: [
        { tr: "Ellerini sırayla yukarı kaldır", a: PZ.yukari, b: PZ.duz, efekt: "🧗⬆️", sonuc: "" },
        { tr: "Sol, sağ, sol, sağ: tırman", a: PZ.duz, b: PZ.yukari, efekt: "🤚🖐️", sonuc: "Her hamlede bir basamak" },
        { tr: "Kaya düşünce iki elini birden kaldır", a: PZ.yukari, b: PZ.yukari, efekt: "🪨🛡️", sonuc: "Sıkı tut, kaya seker" },
        { tr: "Zirveye ulaş", a: PZ.duz, b: PZ.duz, efekt: "🏔️🏆", sonuc: iki ? "Önce çıkan kazanır" : "Yakalanırsan aşağı kayarsın" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(tirmanisKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z();
        ks.forEach((s, i) => { Object.assign(s, { kolL: null, kolR: null, kzL: null, kzR: null, bacF: 0, x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, hy: 0, y: 0, son: 0, sersem: 0, adimT: 0, bitirdi: false, kayaT: 3, ilkAdim: 0, en: { onc: null, e: 0 } }); s.kayalar.forEach(k => { k.a = false; }); });
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.25, 0.62, BOY, 0));      // yüzü duvara dönük
        sure = iki ? 70 : (z.kolay ? 80 : z.zor ? 55 : 65); bitti = false; bitirildi = false; bitisT = 0; sonuc = null; mesaj = ""; mesajT = 0; O.fov(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true;
            if (iki) { const a = ks[0].hy, b = ks[1].hy, k = sonuc !== null ? sonuc : Math.abs(a - b) < 0.5 ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🧗 " + Math.round(a) + " m  •  🧗 " + Math.round(b) + " m" }); }
            else { const k = ks[0]; O.bitir(Math.round(k.hy) + (k.bitirdi ? 100 + Math.round(sure * 3) : 0), { baslik: k.bitirdi ? T("Zirvedesin!") : T("Süre doldu!"), satir: "🧗 " + Math.round(k.hy) + " m" }); }
          }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); const z = O.Z();
        ks.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt); s.adimT = Math.max(0, s.adimT - dt); surus(s, dt, { vmax: 0, don: 0 }, iki); s.x = 0; s.z = 0;
          const sikiTut = s.elH > 0.78 && s.el > 0.55;
          s.kayaT -= dt; if (s.kayaT <= 0 && !s.bitirdi) { s.kayaT = (z.kolay ? 4.2 : z.zor ? 2.2 : 3.2) + Math.random() * 1.6; const k = s.kayalar.find(q => !q.a); if (k) { k.a = true; k.x = (Math.random() - 0.5) * 0.5; k.y = s.y + 13; O.cal("kayaUyar", 0.5); } }
          s.kayalar.forEach(k => {
            if (!k.a) return; k.y -= 8.2 * dt;
            if (Math.abs(k.y - (s.y + 1.0)) < 0.95 && !s.bitirdi) {
              k.a = false;
              if (sikiTut) { O.cal("kayaSek", 0.65); O.parAt(s.cx, s.y + 1.6, 0.5, 10, 0xcfcfcf, 3, 0.1); mesaj = (iki ? AD[i] + ": " : "") + "🛡"; mesajT = 0.8; }
              else { s.hy = Math.max(0, s.hy - 4); s.sersem = 0.9; O.cal("kayaCarp", 0.7); O.parAt(s.cx, s.y + 1.2, 0.5, 14, 0xff6a3d, 4, 0.14); mesaj = (iki ? AD[i] + ": " : "") + "🪨 " + T("Yakalandın!"); mesajT = 1.2; }
            } else if (k.y < s.y - 6) k.a = false;
          });
          if (s.hy >= TEPE && !s.bitirdi) { s.bitirdi = true; O.cal("kazan", 0.8); O.parAt(s.cx, TEPE + 2, 0.5, 20, 0xffd23f, 6, 0.16); if (!bitti) { bitti = true; bitisT = 0; sonuc = i; } }
        });
        if (!bitti && sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) { const t = String(k); const d = i => { const s = ks[i]; if (s) { s.son = -s.son || 1; adim(s, i); } }; if (iki) { if (t === "w" || t === " ") d(0); if (t === "ArrowUp" || t === "Enter") d(1); } else if (t === " " || t === "ArrowUp" || t === "w" || t === "Enter") d(0); },
      dokun() { if (!iki && ks[0]) { ks[0].son = -ks[0].son || 1; adim(ks[0], 0); } },
      poz(P, dt) {
        const oku = (s, H, i) => {
          girdiOku(s, H, dt || 0.033);
          const oran = H.oran || 1; s.kolL = H.sol.g > 0.4 ? kolAci(H.sol, oran) : null; s.kolR = H.sag.g > 0.4 ? kolAci(H.sag, oran) : null;      // kollar aynen
          if (H.sol.g > 0.4 && H.sag.g > 0.4) { const w = Math.max(H.tgovde || 0.25, 0.05), d = (H.sag.y - H.sol.y) / w; if (d > 0.5 && s.son !== 1) { s.son = 1; adim(s, i); } else if (d < -0.5 && s.son !== -1) { s.son = -1; adim(s, i); } }
        };
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) oku(ks[i], H, i); }); } else oku(ks[0], P, 0);
      },
      onizle() { this.ac(); ks.forEach((s, i) => { s.hy = 9 + i * 4; s.y = s.hy; s.son = 1; s.kayalar[0].a = true; s.kayalar[0].x = 0.2; s.kayalar[0].y = s.y + 7; }); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
