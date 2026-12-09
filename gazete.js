// Interactive Game — GAZETE DAĞITIMI (1 kişi)
// Mahallede bisikletle gazete dağıtıyorsun. Yerinde yürü = pedal çevir (hızlan). Yumruklarını direksiyon gibi çevir = sağa sola git.
// Sol elini hızla yukarı kaldır: sol tarafa, sağ elini kaldır: sağa gazete fırlatır. Sarı halkalı (abone) evlerin bahçesine at; abone olmayanların camını kırma!
// Yoldaki gazete demetlerini topla, çöp kutularına ve köpeğe çarpma.
import ortakKur from "./yeniOrtak.js";
export default function gazeteKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, konL, zeminYap, oyuncuYeni, girdiOku, PZ } = K;
  const T = s => O.t(s);
  const ARA = 18, SLOT_N = 9, YOL = 4.3;
  const RENK = [[0xff8a8a, 0xffe0c0], [0x8ac4ff, 0xfff4d0], [0xffd86e, 0xffffff], [0x9be39b, 0xfff0e0], [0xd7a8ff, 0xfff6e0]];

  function evGeo(renk, cati, kapi) {      // +x tarafı için: yola bakan yüz -x
    const l = [], cam = [];
    kutu(l, renk, 0, 2.1, 0, 7.4, 4.2, 6.4); kutu(l, R.krem, 0, 0.12, 0, 7.8, 0.24, 6.8);
    l.push(p(koni(4), cati, 0, 5.6, 0, 0, PI / 4, 0, 5.9, 2.8, 5.0)); kutu(l, R.gri, 1.7, 5.5, 1.2, 0.8, 2.2, 0.8);
    kutu(l, kapi, -3.72, 1.2, 0, 0.1, 2.3, 1.2); kureL(l, R.sari, -3.78, 1.2, 0.4, 0.09, 0.09, 0.09, 6);
    kutu(l, R.beyaz, -4.1, 0.15, 0, 1.4, 0.3, 2.4); kutu(l, R.beyaz, -4.25, 2.45, 0, 1.0, 0.1, 2.0);
    for (const dz of [-2.1, 2.1]) { kutu(l, R.beyaz, -3.72, 2.3, dz, 0.12, 1.5, 1.5); kutu(cam, 0xbfe8ff, -3.78, 2.3, dz, 0.05, 1.3, 1.3); kutu(l, R.beyaz, -3.8, 2.3, dz, 0.07, 1.4, 0.08); kutu(l, R.beyaz, -3.8, 2.3, dz, 0.07, 0.08, 1.4); kutu(l, R.kirmizi, -3.9, 1.5, dz, 0.3, 0.2, 1.6); }
    kutu(l, R.beyaz, -3.9, 4.0, 0, 0.07, 0.9, 0.9);      // çatı penceresi
    for (let i = 0; i < 7; i++) kutu(l, R.beyaz, -6.5, 0.45, -3 + i, 0.14, 0.9, 0.4);      // beyaz çit
    kutu(l, R.beyaz, -6.5, 0.6, 0, 0.12, 0.12, 7); kutu(l, R.krem, -5.2, 0.05, 0, 3.4, 0.08, 1.1);      // patika
    return [ag(l), ag(cam, false, O.mCam)].map(m => m.geometry);
  }
  function oyun() {
    let grup, s, zemin, evler = [], engeller = [], tomarlar = [], kagitlar = [], bisiklet, hav = {}, bitti, bitisT, bitirildi, kam, sonAtis, kalp, kagit, teslim, kombo, skor, mesafe, sure, sonraki, ek, atT = [0, 0], oncY = [null, null], kafa;
    const geo = {};
    function bisikletYap() {
      const g = new THREE.Group(), l = [], cam = [];
      for (const z of [-0.75, 0.75]) { silL(l, R.siyah, 0, 0.42, z, 0.42, 0.1, 0, PI / 2, 20); silL(l, R.beyaz, 0, 0.42, z, 0.3, 0.12, 0, PI / 2, 16); silL(l, R.gri, 0, 0.42, z, 0.07, 0.16, 0, PI / 2, 8); }
      kutu(l, R.kirmizi, 0, 0.8, 0, 0.1, 0.1, 1.15, 0, 0.25); kutu(l, R.kirmizi, 0, 0.9, 0.2, 0.1, 0.8, 0.1, 0, 0.35); kutu(l, R.kirmizi, 0, 0.75, -0.45, 0.1, 0.65, 0.1, 0, -0.3);
      kutu(l, R.siyah, 0, 1.08, -0.45, 0.28, 0.1, 0.5); kutu(l, R.gri, 0, 0.35, -0.05, 0.1, 0.1, 0.5); kutu(l, R.siyah, 0, 1.2, 0.72, 0.9, 0.08, 0.1); kutu(l, R.gri, 0, 0.8, 0.72, 0.08, 0.8, 0.08);
      kutu(l, R.turuncu, 0.45, 0.85, -0.95, 0.4, 0.5, 0.55); kutu(l, R.beyaz, 0.45, 1.13, -0.95, 0.4, 0.1, 0.5);      // gazete çantası
      for (let i = 0; i < 3; i++) silL(l, R.krem, 0.35 + i * 0.1, 1.2, -0.95, 0.07, 0.4, PI / 2, 0, 8);
      kutu(l, R.sari, 0, 0.5, 0.45, 0.5, 0.06, 0.7);
      const pedal = new THREE.Group(); pedal.position.set(0, 0.35, -0.05); kutu(l, R.siyah, 0, 0.35, -0.05, 0.1, 0.1, 0.1); g.add(ag(l));
      const pd = []; kutu(pd, R.gri, 0.3, 0, 0, 0.1, 0.5, 0.06); kutu(pd, R.gri, -0.3, 0, 0, 0.1, 0.5, 0.06, 0, 0, 0); kutu(pd, R.siyah, 0.3, 0.25, 0, 0.18, 0.05, 0.28); kutu(pd, R.siyah, -0.3, -0.25, 0, 0.18, 0.05, 0.28); pedal.add(ag(pd)); g.add(pedal);
      g.userData.pedal = pedal; return g;
    }
    function engelGeo() {
      const f = {};
      const c = []; konL(c, -0.3, 0); konL(c, 0.3, 0.2); konL(c, 0, -0.35); f.kon = ag(c).geometry;
      const b = []; silL(b, R.yesil, 0, 0.55, 0, 0.5, 1.1, 0, 0, 12); silL(b, R.siyah, 0, 1.12, 0, 0.53, 0.1, 0, 0, 12); kutu(b, R.beyaz, 0, 0.6, 0.5, 0.3, 0.3, 0.04); f.cop = ag(b).geometry;
      const d = []; kutu(d, 0xc8873f, 0, 0.55, 0, 0.4, 0.5, 0.9); kureL(d, 0xc8873f, 0, 0.85, 0.55, 0.28, 0.26, 0.28, 8); kutu(d, 0x7a4a22, 0.13, 0.95, 0.5, 0.1, 0.22, 0.08); kutu(d, 0x7a4a22, -0.13, 0.95, 0.5, 0.1, 0.22, 0.08); kutu(d, R.siyah, 0, 0.82, 0.8, 0.1, 0.08, 0.06);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(d, 0x7a4a22, sx * 0.15, 0.2, sz * 0.32, 0.1, 0.4, 0.1); kutu(d, 0xc8873f, 0, 0.7, -0.55, 0.1, 0.1, 0.5, 0, 0.7); f.kopek = ag(d).geometry;
      const a = []; kutu(a, R.mavi, 0, 0.55, 0, 1.9, 0.7, 4.0); kutu(a, R.mavi, 0, 1.1, -0.2, 1.6, 0.55, 2.0); kutu(a, R.siyah, 0, 0.85, 0.0, 1.9, 0.06, 0.5);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) silL(a, R.siyah, sx * 0.95, 0.35, sz * 1.3, 0.35, 0.28, 0, PI / 2, 12); for (const sx of [-1, 1]) kureL(a, 0xfff6c0, sx * 0.6, 0.65, 2.0, 0.17, 0.17, 0.08, 8); f.araba = ag(a).geometry;
      const t = []; kutu(t, R.krem, 0, 0.18, 0, 0.8, 0.35, 0.5); kutu(t, R.beyaz, 0, 0.37, 0, 0.76, 0.05, 0.46); for (let i = 0; i < 4; i++) kutu(t, R.siyah, 0, 0.2 + i * 0.01, 0.0, 0.5, 0.02, 0.04); kutu(t, R.kirmizi, 0, 0.1, 0, 0.84, 0.05, 0.1); f.tomar = ag(t).geometry;
      const kg = []; kutu(kg, R.krem, 0, 0, 0, 0.5, 0.06, 0.34, 0, 0.2); kutu(kg, R.siyah, 0, 0.035, 0, 0.4, 0.01, 0.02, 0, 0.2); f.kagit = ag(kg).geometry; return f;
    }
    function yerKur(g) {
      zemin = zeminYap(400, (c, w, h) => {      // dikey şerit: çim | kaldırım | asfalt (X: 120 birim; Z döngüsü 18 birim)
        const U = 120, px = x => (x + U / 2) / U * w;
        c.fillStyle = "#6fbf5e"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 9000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(60,140,60,.35)" : "rgba(160,220,110,.3)"; c.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
        c.fillStyle = "#cfc9bd"; c.fillRect(px(-6.6), 0, px(6.6) - px(-6.6), h); c.fillStyle = "#b9b2a6"; for (let i = 0; i < 4; i++) { c.fillRect(px(-6.6), h * i / 4, px(6.6) - px(-6.6), 2); }
        c.fillStyle = "#e4dfd4"; c.fillRect(px(-4.6), 0, px(4.6) - px(-4.6), h);
        c.fillStyle = "#555a63"; c.fillRect(px(-YOL), 0, px(YOL) - px(-YOL), h);
        for (let i = 0; i < 6000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.1)"; c.fillRect(px(-YOL) + Math.random() * (px(YOL) - px(-YOL)), Math.random() * h, 2, 2); }
        c.fillStyle = "#f4d03f"; c.fillRect(px(-0.15), h * 0.1, px(0.15) - px(-0.15), h * 0.45);
      }, 1, 512);
      zemin.material.map.repeat.set(1, 400 / ARA); zemin.scale.set(120 / 400, 1, 1); zemin.geometry = new THREE.PlaneGeometry(120, 400); zemin.scale.set(1, 1, 1);
      g.add(zemin);
    }
    function slotYap(g, taraf, k) {
      const e = { taraf, g: new THREE.Group(), geoI: 0, abone: false, teslim: false, z: 0 };
      e.m = new THREE.Mesh(geo.ev[0], O.mPlastik); e.m.castShadow = e.m.receiveShadow = true; e.cam = new THREE.Mesh(geo.ev[1], O.mCam);
      e.g.add(e.m, e.cam); e.m.position.x = 0; e.g.rotation.y = taraf > 0 ? 0 : PI;
      e.halka = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.05, 24), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.8 })); e.halka.position.set(-8.7, 0.08, 0); e.g.add(e.halka);
      e.bayrak = new THREE.Mesh(BOX1, new THREE.MeshBasicMaterial({ color: 0xff3040 })); e.bayrak.scale.set(0.05, 0.8, 0.5); e.bayrak.position.set(-7.4, 1.5, 2.6); e.g.add(e.bayrak);
      e.dir = new THREE.Mesh(BOX1, O.mPlastik); e.g.add(e.dir);
      e.ag = new THREE.Group(); e.g.add(e.ag); g.add(e.g);
      e.g.position.x = taraf * 15.5; evler.push(e); return e;
    }
    const BOX1 = new THREE.BoxGeometry(1, 1, 1);
    function slotDoldur(e, z) {
      e.z = z; e.g.position.z = z; const v = Math.floor(Math.random() * RENK.length); e.m.geometry = geo.ev[v * 2]; e.cam.geometry = geo.ev[v * 2 + 1];
      e.abone = Math.random() < 0.6; e.teslim = false; e.halka.visible = e.abone; e.halka.material.color.setHex(0xffd23f); e.bayrak.visible = e.abone; e.bayrak.material.color.setHex(0xff3040);
      e.kirik = false; e.cam.visible = true; e.dir.visible = false;
    }
    function ortam(g) {
      geo.ev = []; for (const [r, c] of RENK) { const [a, b] = evGeo(r, c, R.kirmizi); geo.ev.push(a, b); }
      for (let k = 0; k < SLOT_N; k++) for (const t of [1, -1]) { const e = slotYap(g, t, k); slotDoldur(e, k * ARA + (t > 0 ? 0 : ARA / 2) - 18); }
      geo.sokak = (() => { const l = []; for (const sx of [-1, 1]) { silL(l, R.siyah, sx * 5.6, 2.2, 0, 0.09, 4.4, 0, 0, 8); kutu(l, R.siyah, sx * 5.0, 4.35, 0, 1.1, 0.1, 0.2); kureL(l, 0xfff0b0, sx * 4.5, 4.25, 0, 0.22, 0.12, 0.22, 8); agacL(l, sx * 5.6, ARA / 2, 0.8); } return ag(l).geometry; })();
      geo.sokakM = []; for (let k = 0; k < SLOT_N; k++) { const m = new THREE.Mesh(geo.sokak, O.mPlastik); m.castShadow = true; m.userData.k = k; g.add(m); geo.sokakM.push(m); m.position.z = k * ARA - 9; }
      geo.eng = engelGeo();
    }
    const siraEng = ["kon", "cop", "kopek", "araba"];
    function engelEkle(z) {
      const t = siraEng[Math.floor(Math.random() * (ek.zorluk > 0.35 ? 4 : 3))], m = new THREE.Mesh(geo.eng[t], O.mPlastik); m.castShadow = true;
      const x = (t === "araba" ? (Math.random() < 0.5 ? -1 : 1) * 3.2 : (Math.random() * 2 - 1) * 3.3);
      m.position.set(x, 0, z); m.rotation.y = t === "araba" ? 0 : Math.random() * 0.6; grup.add(m);
      engeller.push({ m, t, x, z, bx: t === "araba" ? 1.15 : t === "kon" ? 0.7 : 0.65, bz: t === "araba" ? 2.2 : 0.7, vx: t === "kopek" ? (Math.random() < 0.5 ? -2.6 : 2.6) : 0, vuruldu: false });
    }
    function tomarEkle(z) { const m = new THREE.Mesh(geo.eng.tomar, O.mPlastik); m.castShadow = true; const x = (Math.random() * 2 - 1) * 3; m.position.set(x, 0.2, z); grup.add(m); tomarlar.push({ m, x, z }); }
    function kagitAt(taraf) {
      if (kagit <= 0 || atT[taraf > 0 ? 0 : 1] > 0) return; atT[taraf > 0 ? 0 : 1] = 0.4;
      let q = kagitlar.find(k => !k.aktif); if (!q) { const m = new THREE.Mesh(geo.eng.kagit, O.mPlastik); m.castShadow = true; grup.add(m); q = { m, aktif: false }; kagitlar.push(q); }
      kagit--; Object.assign(q, { aktif: true, x: s.x + taraf * 0.6, y: 1.5, z: s.z + 0.6, vx: taraf * 11, vy: 4.6, vz: s.v + 2.5, t: 0 }); q.m.visible = true; O.cal("tekme", 0.35, 1.7); s.atis = 0.35; s.atisT = taraf;
    }
    function uyar(y, taraf = 0) { O.durumYaz(y); ek.mesajT = 1.2; ek.mesaj = y; }
    function kagitGuncelle(dt) {
      for (const q of kagitlar) {
        if (!q.aktif) continue;
        q.t += dt; q.vy -= 14 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.m.position.set(q.x, Math.max(0.05, q.y), q.z); q.m.rotation.set(q.t * 9, q.t * 6, 0);
        if (q.y > 0.15) continue;
        q.aktif = false; q.m.visible = false; const taraf = Math.sign(q.x), ax = Math.abs(q.x);
        const ev = evler.find(e => e.taraf === taraf && Math.abs(q.z - e.z) < 3.4);
        if (!ev) { O.parAt(q.x, 0.2, q.z, 3, 0xe8e0c8, 2, 0.07); continue; }
        if (ax >= 12.6) {      // duvara / cama çarptı
          if (!ev.abone && !ev.kirik) { ev.kirik = true; ev.cam.visible = false; kalp--; kombo = 0; O.cal("kaza", 0.8); O.sarsinti(0.2); O.parAt(q.x, 2, q.z, 14, 0xbfe8ff, 5, 0.12); uyar("🪟💥 " + T("Camı kırdın!")); }
          continue;
        }
        if (ev.abone && !ev.teslim && ax >= 6.8) {
          ev.teslim = true; teslim++; kombo++; const puan = 10 + Math.min(10, kombo - 1) * 2; skor += puan; ev.halka.material.color.setHex(0x57d36a); ev.bayrak.material.color.setHex(0x57d36a); ev.bayrak.position.y = 1.9;
          O.cal("elmas", 0.8, 1 + Math.min(0.5, kombo * 0.05)); O.parAt(q.x, 1, q.z, 14, 0xffe066, 5, 0.12); uyar("📰 +" + puan + (kombo > 2 ? "  🔥 x" + kombo : ""));
        } else O.parAt(q.x, 0.2, q.z, 3, 0xe8e0c8, 2, 0.07);
      }
    }
    function sahne_(dt) {
      const zm = O.zaman();
      bisiklet.position.set(s.x, 0, s.z); bisiklet.rotation.y = -s.dir * 0.28 * Math.min(1, s.v / 6); bisiklet.rotation.z = s.dir * 0.12;
      s.faz += s.v * dt * 1.4; bisiklet.userData.pedal.rotation.x = s.faz;
      if (s.dok > 0 && Math.floor(zm * 14) % 2) bisiklet.visible = false; else bisiklet.visible = true;
      const k = O.karakter(), D = O.D; O.durusSifir(D); const sw = Math.sin(s.faz);
      D.lUst = 1.0 + sw * 0.5; D.rUst = 1.0 - sw * 0.5; D.lAlt = -1.35 + Math.max(0, -sw) * 0.5; D.rAlt = -1.35 + Math.max(0, sw) * 0.5;
      D.lKolX = 1.15 - s.dir * 0.3; D.rKolX = 1.15 + s.dir * 0.3; D.lDirX = D.rDirX = 0.5; D.govdeX = 0.18; D.basY = -s.dir * 0.25;
      if (s.atis > 0) { const q = 1.2 + Math.sin(Math.min(1, (0.35 - s.atis) / 0.35) * PI) * 1.6; if (s.atisT > 0) D.lKolX = q; else D.rKolX = q; }
      O.durusUygula(k, D);
      zemin.position.z = Math.floor(s.z / ARA) * ARA + 150; zemin.position.x = 0;
      for (const e of evler) { const dz = e.z - s.z; if (e.abone && !e.teslim) { e.halka.scale.setScalar(1 + Math.sin(zm * 6 + e.z) * 0.08); e.halka.visible = dz < 80; } }
      O.hPoz.set(s.x * 0.7, 3.6, s.z - 7.6); O.hBak.set(s.x * 0.45, 1.2, s.z + 10);
    }
    function yaz() { const h = "❤️".repeat(Math.max(0, kalp)); if (ek.mesajT > 0) return; K.hud("📰 " + kagit + "   ✅ " + teslim + "   " + h + "   🚲 " + Math.floor(mesafe) + " m"); }
    return {
      id: "gazete", ad: "Gazete Dağıtımı", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Yerinde yürü: pedal çevirirsin. Yumruklarınla dön. Sol ya da sağ elini hızla kaldır: o tarafa gazete atar. Sarı halkalı evlere at, camları kırma",
      ogretici: [
        { tr: "Yerinde yürü: bisiklet gider", a: PZ.onde, b: PZ.onde, efekt: "🚲💨", sonuc: "" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.dire, b: PZ.onde, efekt: "🎡↪️", sonuc: "Yolda sağa sola gidersin" },
        { tr: "Sol ya da sağ elini hızla yukarı kaldır", a: { lu: 0.15, ll: 0.1, ru: 0.15, rl: 0.1 }, b: { lu: 0.15, ll: 0.1, ru: 2.95, rl: 2.95 }, efekt: "📰➡️🏠", sonuc: "O tarafa gazete fırlar" },
        { tr: "Sarı halkalı evlere at, camları kırma", a: PZ.onde, b: PZ.onde, efekt: "🟡🏠✅", sonuc: "Üst üste isabet puanı katlar" }
      ],
      kur() {
        grup = grupYap(); yerKur(grup); ortam(grup); bisiklet = bisikletYap(); grup.add(bisiklet); s = oyuncuYeni(0); ek = {};
        kagitlar = []; engeller = []; tomarlar = [];
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); K.hudSifirla();
        Object.assign(s, { x: 0, z: 0, a: 0, v: 0, dir: 0, faz: 0, el: 0, dok: 0, atis: 0, kamT: 0, en: { onc: null, e: 0 } });
        for (const e of engeller) { grup.remove(e.m); } engeller = []; for (const t of tomarlar) grup.remove(t.m); tomarlar = []; for (const q of kagitlar) { q.aktif = false; q.m.visible = false; }
        evler.forEach((e, i) => { const k = Math.floor(i / 2); slotDoldur(e, k * ARA + (e.taraf > 0 ? 0 : ARA / 2) - 18); });
        geo.sokakM.forEach((m, k) => { m.position.z = k * ARA - 9; });
        O.karakterTak(O.karakter(), bisiklet, 0, 0.82, -0.45, 0.5, 0);
        ek = { zorluk: 0, mesajT: 0 }; sonraki = 40; kagit = 22; teslim = 0; kombo = 0; skor = 0; mesafe = 0; kalp = 3; bitti = false; bitirildi = false; bitisT = 0; oncY = [null, null]; atT = [0, 0];
        for (let z = 30; z < 140; z += 24) { engelEkle(z + Math.random() * 8); if (Math.random() < 0.5) tomarEkle(z + 12); }
        O.fov(64); sahne_(0.016);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); O.bitir(skor, { baslik: T(kalp <= 0 ? "Camlar kırıldı!" : "Gazeteler bitti!"), satir: "✅ " + teslim + " " + T("ev") + "  •  🚲 " + Math.floor(mesafe) + " m" }); } return 0; }
        const zr = O.Z(); ek.zorluk = Math.min(1, mesafe * zr.rampa / 900); ek.mesajT -= dt; atT[0] -= dt; atT[1] -= dt; s.atis -= dt; if (s.dok > 0) s.dok -= dt;
        // hız: yürüme enerjisi; yol boyunca ileri, yanlara direksiyonla
        let gaz, dir;
        if (O.kameraKontrol()) { s.kamT -= dt; if (s.kamT > 0) { gaz = Math.min(1, s.en.e / 2.4); dir = s.dirH; } else { gaz = 0; dir = 0; } }
        else { gaz = 0.7; dir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); }
        const vmax = (11 + ek.zorluk * 6) * zr.hiz, vh = 3 + gaz * (vmax - 3) * (s.dok > 0 ? 0.5 : 1); s.v += (vh - s.v) * us(dt, 2.4); s.dir += (dir - s.dir) * us(dt, 8);
        s.x = sinirla(s.x - s.dir * 7.5 * dt, -3.6, 3.6); s.z += s.v * dt; mesafe += s.v * dt;
        O.sesDongu("arabaMotor", 0.18, 0.5 + s.v * 0.035);
        // çevre döngüsü
        for (const e of evler) if (e.z < s.z - 28) slotDoldur(e, e.z + SLOT_N * ARA);
        for (const m of geo.sokakM) if (m.position.z < s.z - 28) m.position.z += SLOT_N * ARA;
        if (s.z + 90 > sonraki) { engelEkle(s.z + 100 + Math.random() * 10); if (Math.random() < 0.6) engelEkle(s.z + 106 + Math.random() * 10); if (Math.random() < 0.7) tomarEkle(s.z + 114); sonraki += 24 - ek.zorluk * 9; }
        for (let i = engeller.length - 1; i >= 0; i--) {
          const e = engeller[i];
          if (e.t === "kopek") { e.x += e.vx * dt; e.m.position.x = e.x; e.m.rotation.y = e.vx > 0 ? PI / 2 : -PI / 2; if (Math.abs(e.x) > 3.6) e.vx = -Math.sign(e.x) * Math.abs(e.vx); }
          if (e.z < s.z - 20) { grup.remove(e.m); engeller.splice(i, 1); continue; }
          if (!e.vuruldu && s.dok <= 0 && Math.abs(e.z - s.z) < e.bz + 0.6 && Math.abs(e.x - s.x) < e.bx + 0.45) {
            e.vuruldu = true; s.dok = 1.3; s.v *= 0.25; kombo = 0; const kay = Math.min(kagit, 3); kagit -= kay; O.cal(e.t === "kopek" ? "ipucuBoing" : "kaza", 0.8); O.sarsinti(0.3); O.parAt(s.x, 0.8, s.z + 0.8, 14, 0xffe066, 5, 0.13);
            for (let q = 0; q < kay; q++) { const m = new THREE.Mesh(geo.eng.kagit, O.mPlastik); m.position.set(s.x + (Math.random() - 0.5) * 2, 0.1, s.z + 1 + Math.random() * 2); grup.add(m); engeller.push({ m, t: "yere", x: m.position.x, z: m.position.z, bx: 0, bz: 0, vx: 0, vuruldu: true }); }
            uyar("💥 " + T("Çarptın!") + (kay ? "  −" + kay + " 📰" : ""));
          }
        }
        for (let i = tomarlar.length - 1; i >= 0; i--) {
          const t = tomarlar[i]; t.m.rotation.y += dt * 2; t.m.position.y = 0.3 + Math.sin(O.zaman() * 4 + t.z) * 0.08;
          if (t.z < s.z - 20) { grup.remove(t.m); tomarlar.splice(i, 1); continue; }
          if (Math.abs(t.z - s.z) < 1.3 && Math.abs(t.x - s.x) < 1.3) { grup.remove(t.m); tomarlar.splice(i, 1); kagit = Math.min(35, kagit + 8); O.cal("hizBonus", 0.7); O.parAt(t.x, 0.8, t.z, 10, 0xfff6c0, 4, 0.1); uyar("📰 +8"); }
        }
        kagitGuncelle(dt);
        if (ek.mesajT <= 0 && ek.mesaj) { ek.mesaj = ""; K.hudSifirla(); }
        // kamera ile atış: bilek hızla yukarı → o taraf (sol = ekranın solu = bisikletin solu = +x)
        yaz(); sahne_(dt);
        if (kalp <= 0) { bitti = true; bitisT = 0; O.cal("kaybet", 0.8); }
        else if (kagit <= 0 && !kagitlar.some(q => q.aktif)) { bitti = true; bitisT = 0; O.cal("kazan", 0.6); }
        return 0;
      },
      tus(k) { if (k === "a" || k === "q") kagitAt(1); else if (k === "d" || k === "e") kagitAt(-1); },
      dokun() {},
      poz(P, dt) {
        const d = dt || 0.033; O.hareketEnerji(s.en, P, d); s.kamT = 0.6;
        if (P.sol.g > 0.4 && P.sag.g > 0.4) {
          const direk = Math.atan2(P.sag.y - P.sol.y, (P.sag.x - P.sol.x) * P.oran), olu = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
          const d_ = sinirla(olu(direk / 0.6 * O.has(), 0.1), -1, 1); s.dirH = Math.sign(d_) * Math.pow(Math.abs(d_), 1.25);
        }
        const w = Math.max(P.tgovde || 0.25, 0.05);
        [[P.sol, 0, 1], [P.sag, 1, -1]].forEach(([el, i, taraf]) => {
          if (el.g > 0.4) { const y = (P.oy - el.y) / w; if (oncY[i] !== null) { const v = (y - oncY[i]) / Math.max(d, 0.02); if (v > 3.0 / O.has() && y > -0.2) kagitAt(taraf); } oncY[i] = y; } else oncY[i] = null;
        });
      },
      onizle() {
        this.ac(); s.x = -1.2; s.z = 6; s.v = 8; s.dir = 0.3; s.dok = 0; s.atis = 0.15; s.atisT = 1; s.faz = 1;
        for (const e of evler) { if (e.abone && Math.random() < 0.5) { e.teslim = true; e.halka.material.color.setHex(0x57d36a); e.bayrak.material.color.setHex(0x57d36a); } }
        const ev = evler.find(e => e.taraf > 0 && e.z > 12 && e.abone && !e.teslim); if (ev) { kagitAt(1); const q = kagitlar[0]; q.x = 6; q.y = 1.4; q.z = ev.z - 1; q.m.position.set(q.x, q.y, q.z); q.vx = 6; }
        engeller.forEach((e, i) => { if (i < 2) { e.z = s.z + 12 + i * 8; e.m.position.z = e.z; } });
        for (let i = 0; i < 4; i++) sahne_(0.05);
      }
    };
  }
  return [oyun()];
}
