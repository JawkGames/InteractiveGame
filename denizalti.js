// Interactive Game — DENİZALTI (1 kişi) ve DENİZALTI YARIŞI (2 kişi)
// Oyuncak denizaltıyla denizin dibinde parlayan incileri topla. Yerinde yürü: denizaltı ilerler. Yumruklar yönü çevirir.
// Ellerini kaldır: yüksel, indir: dal. Dikenli mayınlara ve kayalara çarpma! 2 kişi: incileri paylaşırsınız, çok inci toplayan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function denizaltiKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 58, AD = ["Ponçik", "Zıpır"], YMAX = 30;
  const KAYA = [[-18, -12, 12, 9], [22, -22, 14, 14], [30, 20, 10, 7], [-32, 24, 16, 16], [4, 28, 9, 6], [-8, -38, 11, 10], [42, -2, 9, 6], [-44, -16, 11, 8], [12, 2, 7, 5]];
  const yukH = (x, z) => { let h = 0; for (const [tx, tz, r, th] of KAYA) { const d = Math.hypot(x - tx, z - tz); if (d < r) h = Math.max(h, th * (1 - d / r)); } return h; };

  function denizaltiYap(renk) {
    const g = new THREE.Group(), l = [], par = [];
    kureL(l, renk, 0, 0, 0, 1.1, 1.0, 2.6, 12); kutu(l, renk, 0, 0.95, -0.1, 0.8, 0.5, 1.0); silL(l, R.gri, 0, 1.6, -0.1, 0.05, 0.6, 0, 0, 5); kutu(l, R.gri, 0, 1.9, 0.1, 0.1, 0.1, 0.35);
    kutu(l, R.gri, 0, 0.4, -2.55, 0.12, 1.0, 0.5); kutu(l, R.gri, 0, 0.4, -2.55, 1.0, 0.1, 0.5); for (let i = 0; i < 3; i++) kureL(par, 0xbfe8ff, 0, 0.05, 0.7 - i * 0.7, 1.12, 0.3, 0.2, 8);
    kureL(par, 0xffd86e, 0, 1.0, 0.4, 0.3, 0.3, 0.05, 8);
    g.add(ag(l, true, O.mBoya), ag(par, false, O.mParlak)); const pr = ag([], false); return g;
  }
  function inciYap() { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfff0f6, emissive: 0xff9ad0, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 })); return m; }
  function mayinYap() { const l = []; kureL(l, 0x3a3f4a, 0, 0, 0, 0.8, 0.8, 0.8, 10); for (let i = 0; i < 10; i++) { const a = i * 2.4, b = (i / 10) * 3.1 - 1.55; const x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b); kureL(l, R.kirmizi, x * 0.95, y * 0.95, z * 0.95, 0.2, 0.2, 0.2, 5); } return ag(l); }

  function oyun(iki) {
    let grup, subs = [], kamB = [kamYeni(), kamYeni()], incis = [], mayin = [], puan = [0, 0], sure, bitti, bitisT, bitirildi;
    const rastgele = () => { for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, r = 8 + Math.random() * (SINIR - 14), x = Math.cos(a) * r, z = Math.sin(a) * r, y = 3 + Math.random() * 24; if (y > yukH(x, z) + 2) return [x, y, z]; } return [0, 15, 10]; };
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0xe6d49a, roughness: 1 })); zem.rotation.x = -PI / 2; zem.receiveShadow = true; g.add(zem);
      const su = new THREE.Mesh(new THREE.SphereGeometry(190, 20, 12), new THREE.MeshBasicMaterial({ color: 0x0f6aa8, side: THREE.BackSide, fog: false })); g.add(su);
      const o = [];
      for (const [x, z, r, h] of KAYA) { o.push(p(kure(12), 0x7d8a96, x, 0, z, 0, 0, 0, r, h * 1.02, r)); for (let i = 0; i < 6; i++) { const a = i * 1.1 + x; const cx = x + Math.cos(a) * r * 0.55, cz = z + Math.sin(a) * r * 0.55, hh = yukH(cx, cz); silL(o, [0xff6f91, 0xffb347, 0xb06fff][i % 3], cx, hh + 1.2, cz, 0.28, 2.4, 0, 0, 6); kureL(o, [0xff6f91, 0xffb347, 0xb06fff][i % 3], cx, hh + 2.5, cz, 0.6, 0.45, 0.6, 7); } }
      for (let i = 0; i < 60; i++) { const a = i * 2.39, r = 6 + (i * 5.17 % 1) * (SINIR + 20); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (yukH(x, z) > 0.5) continue; kureL(o, i % 2 ? 0xb9a46a : 0xcdb97c, x, 0.2, z, 0.8, 0.3, 0.8, 6); silL(o, [0x4ccf8a, 0x34b57a][i % 2], x + 1, 0.9, z, 0.07, 1.8, 0, 0, 4); }
      // batık gemi
      kutu(o, R.ahsap, 20, 1.6, -6, 4, 2.4, 9, 0.5); kutu(o, R.koyuAhsap, 20, 3.3, -6, 0.2, 4.4, 0.2); kutu(o, R.beyaz, 20.6, 4.6, -6.4, 2, 1.8, 0.1);
      g.add(ag(o));
      const k = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; silL(k, i % 2 ? R.kirmizi : R.beyaz, Math.cos(a) * (SINIR + 3), 0.6, Math.sin(a) * (SINIR + 3), 0.4, 1.2, 0, 0, 6); } g.add(ag(k));
    }
    function yaz() { const sn = Math.max(0, Math.ceil(sure)); if (iki) { O.solYaz(AD[0] + " 🦪 " + puan[0]); O.sagYaz(AD[1] + " 🦪 " + puan[1]); hud("⏱ " + sn); } else hud("⏱ " + sn + "   🦪 " + puan[0] + "   ⬇ " + Math.round(YMAX - subs[0].y) + " m"); }
    function sahne_(dt) {
      const zm = O.zaman();
      subs.forEach((s, i) => { s.g.position.set(s.x, s.y, s.z); s.g.rotation.set(-s.vy * 0.05, s.a, s.sal * 0.2); });
      incis.forEach((c, i) => { c.m.visible = c.canli; c.m.position.y = c.y + Math.sin(zm * 2.5 + i) * 0.15; });
      mayin.forEach(m => { m.m.position.set(m.x, m.y + Math.sin(zm * 1.5 + m.ph) * 0.4, m.z); m.m.rotation.y = zm * 0.5; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, subs[i], i ? subs[i].D : O.D, subs[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], subs[0], 9, subs[0].y + 3, 6, subs[0].y); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { subs.forEach((s, i) => kamAyarla(kamB[i], s, 9, s.y + 3, 6, s.y)); O.hPoz.set(0, 60, 50); O.hBak.set(0, 8, 0); O.ikiTakip({ x: subs[0].x, z: subs[0].z }, { x: subs[1].x, z: subs[1].z }, { y: 16, geri: 9, ileri: 6, hep: true, kameralar: kamB }); }
    }
    function inciKoy(c) { const [x, y, z] = rastgele(); c.x = x; c.y = y; c.z = z; c.canli = true; c.bekle = 0; c.m.position.set(x, y, z); }
    return {
      id: iki ? "denizalti2" : "denizalti", esi: iki ? "denizalti" : undefined, ad: iki ? "Denizaltı Yarışı" : "Denizaltı", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyün, yumruklarla dönün, ellerinizi kaldırıp yükselin, indirip dalın. Incileri paylaşıyorsunuz: çok inci toplayan kazanır" : "Yerinde yürü: denizaltı gider, yumruklarınla dön. Ellerini kaldır: yüksel, indir: dal. Incileri topla, mayınlara ve kayalara çarpma",
      ogretici: [
        { tr: "Dik dur: araç gider", a: PZ.onde, b: PZ.onde, efekt: "🚢💨", sonuc: "Öne eğil: yavaşlar, çok eğil: geri gider" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡↪️", sonuc: "Denizaltı sağa sola döner" },
        { tr: "Ellerini yukarı kaldır: yüksel, indir: dal", a: PZ.yukari, b: PZ.duz, efekt: "⬆️⬇️", sonuc: "Kayaların altından ve üstünden geç" },
        { tr: "Parlayan incileri topla", a: PZ.onde, b: PZ.onde, efekt: "🦪✨", sonuc: iki ? "Çok inci toplayan kazanır" : "Dikenli mayınlara çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); subs = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = denizaltiYap(i ? R.mavi : R.sari); grup.add(s.g); subs.push(s); }
        incis = []; for (let i = 0; i < 12; i++) { const m = inciYap(); grup.add(m); incis.push({ m, x: 0, y: 0, z: 0, canli: true, bekle: 0 }); }
        mayin = []; for (let i = 0; i < 6; i++) { const m = mayinYap(); grup.add(m); mayin.push({ m, x: 0, y: 0, z: 0, dx: 0, dz: 0, ph: i }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        subs.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 5 : -5) : 0, z: -40, a: 0, y: 14, vy: 0, v: 0, don: 0, el: 0, elH: 0.4, dir: 0, kamT: 0, sersem: 0, sal: 0, en: { onc: null, e: 0 } }));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => O.karakterTak(q, subs[i].g, 0, 1.15, 0.2, 0.34, PI));
        incis.forEach(inciKoy); mayin.forEach(m => { const [x, y, z] = rastgele(); m.x = x; m.y = y; m.z = z; const a = Math.random() * 6.28; m.dx = Math.cos(a); m.dz = Math.sin(a); }); puan = [0, 0];
        const z = O.Z(); sure = iki ? 70 : (z.kolay ? 85 : z.zor ? 62 : 74); bitti = false; bitirildi = false; bitisT = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🦪 " + puan[0] + "  •  🦪 " + puan[1] }); } else O.bitir(puan[0] * 10, { baslik: T("Süre doldu!"), satir: "🦪 " + puan[0] }); }
          return 0;
        }
        sure -= dt;
        subs.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          surus(s, dt, { vmax: (iki ? 6.4 : 7.0) * (s.sersem > 0 ? 0.4 : 1), don: 1.3 }, iki);
          const hv = (s.el - 0.4) * 9; s.vy += (hv - s.vy) * us(dt, 3); s.y = sinirla(s.y + s.vy * dt, 0, YMAX);
          s.sal += (s.dir - s.sal) * us(dt, 4);
          const zem = yukH(s.x, s.z) + 1.3; if (s.y < zem) { s.y = zem; if (s.vy < -1.5 && s.sersem <= 0) { O.cal("kaza", 0.5); s.sersem = 0.7; } s.vy = Math.max(0, s.vy); s.v *= 0.9; }
          const d = Math.hypot(s.x, s.z); if (d > SINIR) { s.x *= SINIR / d; s.z *= SINIR / d; s.v *= 0.6; }
          if (Math.random() < dt * 6) O.parAt(s.x - Math.sin(s.a) * 2.6, s.y + 0.3, s.z - Math.cos(s.a) * 2.6, 1, 0xdff4ff, 1, 0.1);
        });
        if (iki) { const a = subs[0], b = subs[1], dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, d = Math.hypot(dx, dz) || 1; if (d < 3.2 && Math.abs(dy) < 2.2) { const it = (3.2 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        incis.forEach(c => {
          if (!c.canli) { c.bekle += dt; if (c.bekle > 1.4) inciKoy(c); return; }
          subs.forEach((s, i) => { if (c.canli && (s.x - c.x) ** 2 + (s.y - c.y) ** 2 + (s.z - c.z) ** 2 < 2.2 * 2.2) { c.canli = false; c.bekle = 0; puan[i]++; O.cal("elmas", 0.5, 0.9 + Math.min(puan[i], 12) * 0.03); O.parAt(c.x, c.y, c.z, 8, 0xffb3de, 3.5, 0.1); } });
        });
        mayin.forEach(m => {
          m.x += m.dx * 1.6 * dt; m.z += m.dz * 1.6 * dt; const d = Math.hypot(m.x, m.z); if (d > SINIR - 4) { m.dx = -m.x / d; m.dz = -m.z / d; }
          subs.forEach(s => { if (s.sersem <= 0 && (s.x - m.x) ** 2 + (s.y - m.y) ** 2 + (s.z - m.z) ** 2 < 2.4 * 2.4) { s.sersem = 1.3; s.v *= 0.2; s.vy = -3; O.cal("patlama", 0.4); O.parAt(m.x, m.y, m.z, 14, 0xff8a3d, 5, 0.13); m.dx = -m.dx; m.dz = -m.dz; } });
        });
        O.sesDongu("arabaMotor", 0.12, 0.4 + Math.abs(subs[0].v) * 0.04);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("geriSayim", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(subs[i], H, dt || 0.033); }); }
        else girdiOku(subs[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const a = subs[0]; a.x = -6; a.z = -26; a.y = 12; a.a = 0.3; a.vy = 1;
        incis.forEach((c, i) => { c.x = -6 + Math.sin(0.3) * (8 + i * 4) + (i % 2 ? 3 : -3); c.z = -26 + Math.cos(0.3) * (8 + i * 4); c.y = 10 + (i % 3) * 2.5; c.m.position.set(c.x, c.y, c.z); });
        mayin[0].x = 2; mayin[0].y = 12; mayin[0].z = -16;
        if (iki) { const b = subs[1]; b.x = 6; b.z = -28; b.y = 9; b.a = -0.2; }
        puan = [3, iki ? 2 : 0]; sahne_(0.05); yaz();
      }
    };
  }
  return [oyun(false), oyun(true)];
}
