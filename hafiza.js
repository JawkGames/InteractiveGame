// Interactive Game — HAFIZA USTASI (1 kişi) ve HAFIZA DÜELLOSU (2 kişi)
// Üç renkli düğme yanıp söner. Sırayı aklında tut ve aynı sırayla tekrarla: ellerin başının üstünde = kırmızı (üst), omuz hizasında = sarı (orta), göğüs hizasında = mavi (alt).
// Her turda dizi bir uzar. Yanlış yaparsan elenirsin. 2 kişi: aynı dizi, aynı anda; daha çok tur geçen kazanır.
import ortakKur from "./yeniOrtak.js";
export default function hafizaKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], RENK = [0x0067f3, 0xffba08, 0xef1f38], PX = [-1.05, 1.05, 0], PY = [1.5, 1.5, 4.2], PB = [[1.9, 2.4], [1.9, 2.4], [3.4, 1.6]], MAXTUR = 14;
  const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], dizi, faz, fazT, gi, tur, bitti, bitisT, bitirildi, mesaj, mesajT, rng;
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), K.cevre.yuzey("salon", 200, 200, 0x354477)); zem.rotation.x = -PI / 2; g.add(zem);
      const o = [], par = [];
      for (let i = 0; i < 20; i++) kureL(par, [0xff6fa5, 0x57b7ff, 0xffd23f][i % 3], -30 + i * 3.2, 7 + (i * 13 % 9), -10, 0.38, 0.38, 0.38, 8);
      for (let i = -3; i <= 3; i++) { kutu(o, 0x322659, i * 6.5, 5.5, -12, 0.7, 11, 0.7); kutu(par, i % 2 ? 0x57b7ff : 0xff6fa5, i * 6.5, 5.5, -11.6, 0.16, 10.2, 0.08); }
      for (const yan of [-1, 1]) for (let i = 0; i < 7; i++) {
        const x = yan * (10.2 + i * 2.1);
        kutu(o, [0x273f8f, 0x6634a7, 0x1f6592][i % 3], x, 1.1, -9.7, 1.86, 2.2, 0.83);
        kutu(o, 0x273842, x, 1.37, -9.24, 1.55, 0.92, 0.08);
        kutu(par, [0xffb915, 0x10bed9, 0xf656a0][i % 3], x - 0.55, 1.37, -9.18, 0.1, 0.19, 0.04);
        for (let j = 0; j < 4; j++) kutu(o, 0x4772a4, x + 0.1, 0.66 + j * 0.09, -9.25, 0.89, 0.036, 0.085);
      }
      g.add(ag(o, true, O.mBoya)); g.add(ag(par, false, O.mParlak));
    }
    function panelKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 6.5 : -6.5) : 0; s.pads = [];
      const l = [], par = [];
      kutu(l, i ? 0x0c54d0 : 0x682ec1, s.cx, 2.75, -0.5, 4.4, 6.1, 0.45);
      kutu(l, 0x261d4a, s.cx, 0.12, 0.6, 5.2, 0.24, 3.2);
      kutu(par, i ? 0x6ce5ff : 0xffd23f, s.cx, 5.85, -0.25, 4.5, 0.16, 0.12);
      kutu(par, i ? 0x6ce5ff : 0xff6fa5, s.cx - 2.22, 2.75, -0.25, 0.12, 6.1, 0.12);
      kutu(par, i ? 0x6ce5ff : 0xff6fa5, s.cx + 2.22, 2.75, -0.25, 0.12, 6.1, 0.12);
      grup.add(ag(l, true, O.mBoya)); grup.add(ag(par, false, O.mParlak));
      for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(O.yKutu(PB[k][0], PB[k][1], 0.5, 0.17), new THREE.MeshStandardMaterial({ color: RENK[k], emissive: RENK[k], emissiveIntensity: 0.05, roughness: 0.4 })); m.position.set(s.cx + PX[k], PY[k], 0); grup.add(m); s.pads.push({ m, ys: 0 }); }
      s.g = new THREE.Group(); s.g.position.set(s.cx - (iki ? 0 : 3.6), 0, 1.4); if (iki) s.g.position.set(s.cx, 0, 2.6); grup.add(s.g);
      s.noktalar = []; for (let k = 0; k < MAXTUR + 2; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), new THREE.MeshBasicMaterial({ color: 0x273e78 })); d.position.set(s.cx - 2.0 + k * 0.28, 5.9, 0); grup.add(d); s.noktalar.push(d); }
      return s;
    }
    function parla(s, k, sn) { s.pads[k].ys = sn; }
    // sol kol yukarı = mavi (soldaki), sağ kol yukarı = sarı (sağdaki), iki kol yukarı = kırmızı (üstteki)
    function seviye(s) {
      if (!O.kameraKontrol() || !(s.kamT > 0)) return -1;
      const L = s.elL ?? -1, R = s.elR ?? -1, lu = L > 0.7, ru = R > 0.7, ld = L < 0.35, rd = R < 0.35;
      return lu && ru ? 2 : lu && rd ? 0 : ru && ld ? 1 : -1;
    }
    function yaz() {
      if (iki) { O.solYaz(AD[0] + " 🧠 " + ks[0].puan + (ks[0].oldu ? " ✖" : "")); O.sagYaz(AD[1] + " 🧠 " + ks[1].puan + (ks[1].oldu ? " ✖" : "")); hud(T("Tur") + " " + tur + "   " + (faz === "goster" ? "👀" : faz === "gir" ? "✋" : "") + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Tur") + " " + tur + "   " + (faz === "goster" ? "👀 " + T("İzle") : faz === "gir" ? "✋ " + T("Sıra sende") : "") + "   🧠 " + ks[0].puan + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      ks.forEach((s, i) => { s.pads.forEach(pd => { pd.ys = Math.max(0, pd.ys - dt); const it = pd.ys > 0 ? 1.0 : 0.05; pd.m.material.emissiveIntensity += (it - pd.m.material.emissiveIntensity) * Math.min(1, dt * 18); pd.m.scale.z = pd.ys > 0 ? 1.5 : 1; }); s.noktalar.forEach((d, k) => { d.visible = k < dizi.length; d.material.color.setHex(s.oldu ? 0x772222 : k < (faz === "gir" ? s.i : (faz === "ara" ? dizi.length : 0)) ? 0x32ef6c : 0x273e78); }); });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, faz === "gir" && !ks[i].oldu ? 0 : 1));
      ks.forEach((s, i) => { kamB[i].poz.set(s.cx + (iki ? 0 : 0.6), 3.4, 11); kamB[i].bak.set(s.cx + (iki ? 0 : 0.6), 2.6, 0); });
      if (!iki) { O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); } else { O.hPoz.set(0, 4, 20); O.hBak.set(0, 2.6, 0); O.ikiTakip({ x: ks[0].cx, z: 0 }, { x: ks[1].cx, z: 0 }, { y: 3.4, geri: 11, ileri: 0, hep: true, kameralar: kamB }); }
    }
    function turBasla() {
      tur++; let son = dizi.length ? dizi[dizi.length - 1] : -1, k; do { k = Math.floor(rng() * 3); } while (k === son); dizi.push(k); if (dizi.length === 1) { do { k = Math.floor(rng() * 3); } while (k === dizi[0]); dizi.push(k); }
      faz = "goster"; fazT = 1.0; gi = 0; ks.forEach(s => { s.i = 0; s.tamam = false; s.stab = 0; s.son = -2; s.sure = 0; });
    }
    const NOTA = ["hafizaNota1", "hafizaNota2", "hafizaNota3"];
    function giris(s, i, lv) {
      if (faz !== "gir" || s.oldu || s.tamam) return;
      parla(s, lv, 0.3); O.cal(NOTA[lv] || "hafizaNota1", 0.6);
      if (lv === dizi[s.i]) { s.i++; if (s.i >= dizi.length) { s.tamam = true; mesaj = (iki ? AD[i] + ": " : "") + "✔"; mesajT = 0.8; } }
      else { s.oldu = true; O.cal("hafizaHata", 0.7); mesaj = (iki ? AD[i] + ": " : "") + T("Yanlış!"); mesajT = 1.4; }
    }
    return {
      id: iki ? "hafiza2" : "hafiza", esi: iki ? "hafiza" : undefined, ad: iki ? "Hafıza Düellosu" : "Renk Hafızası", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Düğmeler yanıp sönünce sırayı aklınızda tutun, sonra tekrarlayın: sol kol yukarı = mavi, sağ kol yukarı = sarı, iki kol yukarı = kırmızı. Yanlış yapan elenir; daha çok tur geçen kazanır" : "Düğmeler yanıp sönünce sırayı aklında tut, sonra tekrarla: sol kol yukarı = mavi, sağ kol yukarı = sarı, iki kol yukarı = kırmızı. Her turda dizi uzar",
      ogretici: [
        { tr: "Önce düğmelerin yanış sırasını izle", a: PZ.duz, b: PZ.duz, efekt: "👀🔴🟡🔵", sonuc: "" },
        { tr: "İki kol yukarı: kırmızı", a: PZ.duz, b: PZ.yukari, efekt: "🔴⬆️", sonuc: "" },
        { tr: "Sol kol yukarı: mavi, sağ kol yukarı: sarı", a: { lu: -2.95, ll: -2.95, ru: 0.15, rl: 0.1 }, b: { lu: -0.15, ll: -0.1, ru: 2.95, rl: 2.95 }, efekt: "🟡↔️🔵", sonuc: "Aynı sırayla tekrarla" },
        { tr: "Her turda dizi bir uzar", a: PZ.duz, b: PZ.duz, efekt: "🧠➕", sonuc: iki ? "Yanlış yapan elenir" : "Yanlış yaparsan oyun biter" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(panelKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); rng = tohum(8642);
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, puan: 0, i: 0, oldu: false, tamam: false, stab: 0, son: -2, sure: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0, 0, 0.55, PI));
        dizi = []; tur = 0; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; faz = "ara"; fazT = 1.2; O.fov(58); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const a = ks[0].puan, b = ks[1].puan, k = a === b ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🧠 " + a + "  •  🧠 " + b }); } else O.bitir(ks[0].puan * 10, { baslik: T("Yanlış!"), satir: "🧠 " + ks[0].puan + " " + T("Tur") }); }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); fazT -= dt; ks.forEach(s => surus(s, dt, { vmax: 0, don: 0 }, iki));
        ks.forEach(s => { s.x = 0; s.z = 0; });
        if (faz === "ara" && fazT <= 0) turBasla();
        else if (faz === "goster" && fazT <= 0) {
          if (gi < dizi.length) { const k = dizi[gi++]; ks.forEach(s => parla(s, k, 0.55)); O.cal(NOTA[k] || "hafizaNota1", 0.65); fazT = 0.85; } else { faz = "gir"; fazT = 0; ks.forEach(s => { s.sure = 6 + dizi.length * 1.2; s.stab = 0; s.son = -2; }); }
        } else if (faz === "gir") {
          ks.forEach((s, i) => {
            if (s.oldu || s.tamam) return; s.sure -= dt; const lv = seviye(s);
            if (lv >= 0 && lv === s.aday) s.stab += dt; else { s.aday = lv; s.stab = 0; }
            if (lv >= 0 && s.stab > 0.3 && lv !== s.son) { s.son = lv; giris(s, i, lv); } if (lv < 0 || (lv !== s.son)) { if (lv >= 0 && lv !== s.son) { } }
            if (s.sure <= 0 && !s.oldu && !s.tamam) { s.oldu = true; O.cal("hafizaHata", 0.65); mesaj = (iki ? AD[i] + ": " : "") + T("Süre doldu!"); mesajT = 1.4; }
          });
          const canli = ks.filter(s => !s.oldu), bekleyen = canli.filter(s => !s.tamam);
          if (canli.length === 0) { bitti = true; bitisT = 0; }
          else if (bekleyen.length === 0) {
            ks.forEach(s => { if (s.tamam) s.puan = tur; }); O.cal("kazan", 0.6);
            if (iki && canli.length === 1 && ks.length === 2) { bitti = true; bitisT = 0; } else if (tur >= MAXTUR) { bitti = true; bitisT = 0; } else { faz = "ara"; fazT = 1.2; }
          }
        }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) {
        const t = String(k), lv = (a, b, c) => (a.includes(t) ? 2 : b.includes(t) ? 1 : c.includes(t) ? 0 : -1);
        if (iki) { const l0 = lv(["w", "s"], ["d"], ["a"]), l1 = lv(["ArrowUp", "ArrowDown"], ["ArrowRight"], ["ArrowLeft"]); if (l0 >= 0) giris(ks[0], 0, l0); if (l1 >= 0) giris(ks[1], 1, l1); }
        else { const l = lv(["ArrowUp", "w", " ", "ArrowDown", "s"], ["ArrowRight", "d"], ["ArrowLeft", "a"]); if (l >= 0) giris(ks[0], 0, l); }
      },
      dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); dizi = [0, 2, 1]; tur = 3; faz = "gir"; ks.forEach(s => { s.i = 1; }); parla(ks[0], 2, 5); if (iki) parla(ks[1], 1, 5); sahne_(0.05); ks.forEach(s => s.pads.forEach((pd, k) => { pd.m.material.emissiveIntensity = k === 2 ? 1 : 0.05; })); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
