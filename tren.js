// Interactive Game — OYUNCAK TREN (1 kişi) ve TREN DÜELLOSU (2 kişi)
// Oyuncak trenle çimenlikte bekleyen yolcuları topla, vagonların uzasın. Yerinde yürü: tren gider. Yumruklar yönü çevirir.
// Ellerini kaldır: düdük çal, yolcular sana koşar. Kendi vagonuna çarparsan vagonların kopar! 2 kişi: rakibin vagonuna çarparsan onun vagonlarını koparırsın.
import ortakKur from "./yeniOrtak.js";
export default function trenKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, caliL, lambaL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 40, AD = ["Ponçik", "Zıpır"], ADIM = 0.3, ARA = 8, MAXV = 32;
  const VR = [0xffd23f, 0x7bd96b, 0xc79be8, 0xff9a4a, 0x57b7ff, 0xff6fa5];

  function lokoYap(renk) {
    const g = new THREE.Group(), l = [], par = [];
    silL(l, renk, 0, 0.95, 0.35, 0.52, 1.55, PI / 2, 0, 14); kutu(l, R.beyaz, 0, 1.0, -0.85, 1.04, 1.32, 0.92); kutu(l, renk, 0, 1.75, -0.85, 1.2, 0.14, 1.08);
    silL(l, 0x26242e, 0, 1.72, 0.95, 0.19, 0.54, 0, 0, 10); silL(l, R.sari, 0, 2.0, 0.95, 0.27, 0.1, 0, 0, 10);
    silL(l, R.sari, 0, 0.95, 0.72, 0.54, 0.08, PI / 2, 0, 14); silL(l, R.sari, 0, 0.95, 0.0, 0.54, 0.08, PI / 2, 0, 14);
    kutu(l, 0x4b5563, 0, 0.3, 0, 1.14, 0.22, 2.86); koniL(l, R.sari, 0, 0.35, 1.72, 0.42, 0.44, 4);
    for (const sx of [-1, 1]) { teker(l, sx * 0.58, 0.38, 0.9, 0.36, 0.16); teker(l, sx * 0.58, 0.38, -0.2, 0.36, 0.16); teker(l, sx * 0.58, 0.45, -1.0, 0.45, 0.16); }
    kureL(par, 0xfff6c0, 0, 0.98, 1.18, 0.22, 0.22, 0.1, 8); g.add(ag(l, true, O.mBoya), ag(par, false, O.mParlak)); return g;
  }
  const vagonGeo = new Map();
  function vagonYap(renk) {
    const g = new THREE.Group(), l = [], camL = [];
    kutu(l, 0x4b5563, 0, 0.3, 0, 1.04, 0.2, 2.05); kutu(l, renk, 0, 0.95, 0, 1.28, 0.92, 1.88); kutu(l, R.beyaz, 0, 1.46, 0, 1.42, 0.14, 2.02);
    kutu(camL, 0x8be2ff, 0, 1.0, 0, 1.32, 0.38, 1.44);
    for (const sx of [-1, 1]) for (const z of [-0.62, 0.62]) teker(l, sx * 0.58, 0.36, z, 0.3, 0.14);
    g.add(ag(l, true, O.mBoya), ag(camL, false, O.mCam)); return g;
  }
  function yolcuYap(renk) { const l = []; silL(l, renk, 0, 0.5, 0, 0.26, 0.7, 0, 0, 8); kureL(l, 0xf2c9a0, 0, 1.05, 0, 0.23, 0.23, 0.23, 8); kutu(l, R.beyaz, 0, 1.3, 0, 0.5, 0.06, 0.5); return ag(l); }

  function oyun(iki) {
    let grup, trenler = [], kamB = [kamYeni(), kamYeni()], yolcular = [], sure, bitti, bitisT, bitirildi;
    const rastgele = () => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (SINIR - 5); return [Math.cos(a) * r, Math.sin(a) * r]; };
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), K.cevre.yuzey("cim", 600, 600, 0xb2be9b));
      yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
      const o = [];
      for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28, r = SINIR + 4 + (i % 3) * 3; agacL(o, Math.cos(a) * r, Math.sin(a) * r, 1.2 + (i % 4) * 0.2); if (i % 4 === 0) caliL(o, Math.cos(a + 0.08) * (SINIR + 2.5), Math.sin(a + 0.08) * (SINIR + 2.5), 1.1); }
      for (let i = 0; i < 52; i++) { const a = i / 52 * 6.28; kutu(o, i % 2 ? R.beyaz : R.kirmizi, Math.cos(a) * (SINIR + 1), 0.5, Math.sin(a) * (SINIR + 1), 0.25, 1.0, 0.25); }
      // Hem yaklaşma yönünden hem üstten okunabilen istasyon ve eski servis hattı.
      K.cevre.evL(o, 0, -34, 9, 3.2, 4, 0xc7ae91, 0x96624a);
      kutu(o, 0x948a78, 0, 0.08, -29.8, 13.2, 0.16, 3.7);
      kutu(o, 0xe0c38a, 0, 0.17, -28.08, 13.2, 0.019, 0.16);
      kutu(o, 0x62736c, 0, 3.08, -30.7, 10.4, 0.16, 2.3);
      for (const x of [-4.6, -2.6, 2.6, 4.6]) kutu(o, 0x657065, x, 1.6, -29.64, 0.14, 3, 0.14);
      K.cevre.bankL(o, -3.1, -31, 0); K.cevre.bankL(o, 3.1, -31, 0);
      lambaL(o, -6.3, -29.6, 4.2); lambaL(o, 6.3, -29.6, 4.2);
      kutu(o, 0x82766a, 0, 0.018, -25.2, 62, 0.035, 3);
      for (const dz of [-0.66, 0.66]) kutu(o, 0x7e7970, 0, 0.095, -25.2 + dz, 62, 0.1, 0.08);
      for (let x = -30; x <= 30; x += 0.74) kutu(o, 0x665547, x, 0.048, -25.2, 0.25, 0.07, 2.25);
      for (let i = 0; i < 26; i++) {
        const x = (i % 2 ? -1 : 1) * (9 + (i % 12) * 1.91), z = -33 - (i % 3) * 1.15;
        K.cevre.cayirL(o, x, z, 0.85);
      }
      g.add(ag(o)); ufukDekor(g, SINIR + 10, "park");
    }
    function trenKur(i, bas) {
      const t = oyuncuYeni(i); t.g = lokoYap(i ? R.mavi : R.kirmizi); grup.add(t.g); t.vag = []; for (let k = 0; k < MAXV; k++) { const m = vagonYap(VR[(k + i * 2) % VR.length]); m.visible = false; grup.add(m); t.vag.push(m); }
      return t;
    }
    function trenSifirla(t, i) {
      Object.assign(t, { x: iki ? (i ? 10 : -10) : 0, z: 12, a: PI, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sersem: 0, nv: 0, duduk: 0, dudukSoguk: 0, en: { onc: null, e: 0 } });
      t.iz = []; for (let k = 0; k < 400; k++) t.iz.push([t.x - Math.sin(t.a) * k * ADIM, t.z - Math.cos(t.a) * k * ADIM, t.a]);
      t.mes = 0; t.vag.forEach(m => { m.visible = false; });
    }
    function yolcuKoy(y, x, z) { const r = x === undefined ? rastgele() : [x, z]; y.x = r[0]; y.z = r[1]; y.canli = true; y.m.visible = true; y.m.position.set(y.x, 0, y.z); y.hz = 0; }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🚃 " + trenler[0].nv); O.sagYaz(AD[1] + " 🚃 " + trenler[1].nv); hud("⏱ " + sn); } else hud("⏱ " + sn + "   🚃 " + trenler[0].nv + (trenler[0].duduk > 0 ? "   📯" : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      trenler.forEach((t, i) => {
        t.g.position.set(t.x, Math.abs(t.v) > 0.5 ? Math.sin(zm * 30 + i) * 0.015 : 0, t.z); t.g.rotation.y = t.a;
        t.vag.forEach((m, k) => { if (k >= t.nv) { m.visible = false; return; } const q = t.iz[Math.min(t.iz.length - 1, (k + 1) * ARA + 4)], q2 = t.iz[Math.min(t.iz.length - 1, (k + 1) * ARA + 7)]; m.visible = true; m.position.set(q[0], 0, q[1]); m.rotation.y = Math.atan2(q[0] - q2[0], q[1] - q2[1]); });
      });
      yolcular.forEach((y, i) => { if (y.canli) y.m.position.y = Math.abs(Math.sin(zm * 3 + i)) * 0.25; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, trenler[i], i ? trenler[i].D : O.D, trenler[i].duduk > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], trenler[0], 9, 7.5, 6, 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { trenler.forEach((t, i) => kamAyarla(kamB[i], t, 9, 7.8, 5, 0.6)); O.hPoz.set(0, 46, 38); O.hBak.set(0, 0, 0); O.ikiTakip({ x: trenler[0].x, z: trenler[0].z }, { x: trenler[1].x, z: trenler[1].z }, { y: 9, geri: 9, ileri: 5, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "tren2" : "tren", esi: iki ? "tren" : undefined, ad: iki ? "Tren Düellosu" : "Düdüklü Tren", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyün, yumruklarla dönün, ellerinizi kaldırıp düdük çalın. Yolcu toplayıp vagonlarınızı uzatın; rakibin vagonuna çarparsanız onun vagonlarını koparırsınız" : "Yerinde yürü: tren gider, yumruklarınla dön. Ellerini kaldır: düdük, yolcular sana koşar. Yolcu topla, vagonların uzasın; kendi vagonuna çarpma",
      ogretici: [
        { tr: "Dik dur: araç gider", a: PZ.onde, b: PZ.onde, efekt: "🚂💨", sonuc: "Öne eğil: yavaşlar, çok eğil: geri gider" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡↪️", sonuc: "Tren sağa sola döner" },
        { tr: "Ellerini kaldır: düdük çal", a: PZ.yukari, b: PZ.duz, efekt: "📯🧍", sonuc: "Yakındaki yolcular sana koşar" },
        { tr: "Yolcu topla, vagonların uzasın", a: PZ.onde, b: PZ.onde, efekt: "🧍➡️🚃", sonuc: iki ? "Rakibin vagonuna çarpıp onu kopar" : "Kendi vagonuna çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); trenler = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) trenler.push(trenKur(i));
        yolcular = []; for (let i = 0; i < 40; i++) { const m = yolcuYap(VR[i % VR.length]); m.visible = false; grup.add(m); yolcular.push({ m, x: 0, z: 0, canli: false, hz: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); trenler.forEach((t, i) => trenSifirla(t, i));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => O.karakterTak(q, trenler[i].g, 0, 1.75, -0.85, 0.36, PI));
        yolcular.forEach((y, i) => { y.canli = false; y.m.visible = false; if (i < (iki ? 16 : 12)) yolcuKoy(y); });
        const z = O.Z(); sure = iki ? 70 : (z.kolay ? 80 : z.zor ? 58 : 70); bitti = false; bitirildi = false; bitisT = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("trenCuf", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("trenCuf", 0); const n = trenler.map(t => t.nv); if (iki) { const k = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🚃 " + n[0] + "  •  🚃 " + n[1] }); } else O.bitir(n[0] * 10, { baslik: T("Süre doldu!"), satir: "🚃 " + n[0] }); }
          return 0;
        }
        sure -= dt;
        trenler.forEach((t, i) => {
          t.sersem = Math.max(0, t.sersem - dt); t.duduk = Math.max(0, t.duduk - dt); t.dudukSoguk -= dt;
          surus(t, dt, { vmax: (iki ? 7.6 : 8.2) * (t.sersem > 0 ? 0.4 : 1), don: 1.9 }, iki);
          const d = Math.hypot(t.x, t.z); if (d > SINIR) { t.x *= SINIR / d; t.z *= SINIR / d; t.v *= 0.6; }
          t.mes += Math.hypot(t.x - t.iz[0][0], t.z - t.iz[0][1]); if (t.mes >= ADIM) { t.iz.unshift([t.x, t.z, t.a]); t.iz.length = Math.min(t.iz.length, 400); t.mes = 0; }
          if (t.elH > 0.78 && t.el > 0.55 && t.dudukSoguk <= 0) { t.duduk = 1.0; t.dudukSoguk = 2.2; O.cal("trenDuduk", 0.75); }
        });
        trenler.forEach((t, i) => {
          // yolcu
          yolcular.forEach(y => {
            if (!y.canli) return; const dx = t.x - y.x, dz = t.z - y.z, d = Math.hypot(dx, dz);
            if (t.duduk > 0 && d < 9) { y.x += dx / d * 6 * dt; y.z += dz / d * 6 * dt; y.m.position.x = y.x; y.m.position.z = y.z; }
            if (d < 2.0 && t.nv < MAXV) { y.canli = false; y.m.visible = false; t.nv++; O.cal("vagonEkle", 0.65, 0.92 + Math.min(t.nv, 14) * 0.025); O.parAt(y.x, 0.8, y.z, 6, 0xffd23f, 3, 0.1); }
          });
          // vagon çarpışmaları
          const kes = (hedef, bas) => { const dusen = hedef.nv - bas; if (dusen <= 0) return; for (let k = bas; k < hedef.nv; k++) { const q = hedef.iz[Math.min(hedef.iz.length - 1, (k + 1) * ARA + 4)], y = yolcular.find(z => !z.canli); if (y && k % 2 === 0) yolcuKoy(y, q[0] + (Math.random() - 0.5) * 3, q[1] + (Math.random() - 0.5) * 3); O.parAt(q[0], 0.8, q[1], 3, 0xffffff, 3, 0.1); } hedef.nv = bas; O.cal("vagonKop", 0.7); };
          if (t.sersem <= 0) {
            for (let k = 3; k < t.nv; k++) { const q = t.iz[Math.min(t.iz.length - 1, (k + 1) * ARA + 4)]; if ((t.x - q[0]) ** 2 + (t.z - q[1]) ** 2 < 1.05 * 1.05) { kes(t, Math.floor(k / 2)); t.sersem = 1.2; break; } }
            if (iki) { const o = trenler[1 - i]; for (let k = 0; k < o.nv; k++) { const q = o.iz[Math.min(o.iz.length - 1, (k + 1) * ARA + 4)]; if ((t.x - q[0]) ** 2 + (t.z - q[1]) ** 2 < 1.2 * 1.2) { kes(o, k); t.v *= 0.5; break; } } }
          }
        });
        if (iki) { const a = trenler[0], b = trenler[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { const it = (2.4 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        const say = yolcular.filter(y => y.canli).length; if (say < (iki ? 16 : 12)) { const y = yolcular.find(q => !q.canli); if (y && Math.random() < dt * 1.5) yolcuKoy(y); }
        O.sesDongu("trenCuf", Math.abs(trenler[0].v) > 0.35 ? 0.22 : 0.06, 0.75 + Math.abs(trenler[0].v) * 0.06);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(trenler[i], H, dt || 0.033); }); }
        else girdiOku(trenler[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const t = trenler[0]; t.nv = 6; t.a = PI - 0.4; t.x = 6; t.z = 4; t.iz = []; for (let k = 0; k < 400; k++) { const aa = PI - 0.4 + Math.min(k, 90) * 0.012; t.iz.push([t.x - Math.sin(aa) * k * ADIM * 1.0 + k * 0.012, t.z - Math.cos(aa) * k * ADIM * 1.0, aa]); }
        yolcular.slice(0, 8).forEach((y, i) => yolcuKoy(y, t.x - 8 + (i % 4) * 3.5, t.z - 9 + Math.floor(i / 4) * 5));
        if (iki) { const b = trenler[1]; b.nv = 4; b.x = -6; b.z = -4; b.iz = []; for (let k = 0; k < 400; k++) b.iz.push([b.x, b.z + k * ADIM * 0 - k * ADIM, PI]); b.a = 0; b.iz = b.iz.map(q => [q[0], -4 - q[1] * 0 + (q[1] + 4) * -1, q[2]]); }
        sahne_(0.05); yaz();
      }
    };
  }
  return [oyun(false), oyun(true)];
}
