// Interactive Game — BUZ HOKEYİ (1 kişi, robota karşı) ve HOKEY DÜELLOSU (2 kişi)
// Yerinde yürü: oyuncağın ilerler. Yumruklar yönü çevirir. Ellerini kaldır: atılma! Diski rakibin kalesine sok.
// İlk 5 golü atan ya da süre bitince önde olan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function hokeyKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = ["Ponçik", "Zıpır"], GX = 9, GZ = 17, KALE = 3.6, SR = 0.95, PR = 0.5, HEDEF = 5;

  function vurucuYap(renk) { const l = []; silL(l, 0x242830, 0, 0.07, 0, SR * 1.03, 0.14, 0, 0, 20); silL(l, renk, 0, 0.22, 0, SR, 0.28, 0, 0, 20); silL(l, R.beyaz, 0, 0.38, 0, SR * 0.78, 0.06, 0, 0, 18); silL(l, 0x2a2f38, 0, 0.56, 0, 0.2, 0.42, 0, 0, 10); kureL(l, renk, 0, 0.78, 0, 0.24, 0.18, 0.24, 10); return ag(l, true, O.mBoya); }
  function robotYap() {
    const g = new THREE.Group(), l = [], par = [];
    silL(l, 0x242830, 0, 0.08, 0, SR * 1.03, 0.16, 0, 0, 20); silL(l, 0x2056ad, 0, 0.24, 0, SR, 0.3, 0, 0, 20); silL(l, 0x284088, 0, 0.72, 0, 0.58, 0.82, 0, 0, 14);
    kutu(l, 0x1d83db, 0, 1.42, 0, 0.94, 0.72, 0.84); kutu(l, 0x262d38, 0, 1.45, 0.42, 0.72, 0.26, 0.06);
    kureL(par, 0xff3b3b, -0.2, 1.45, 0.45, 0.11, 0.11, 0.06, 8); kureL(par, 0xff3b3b, 0.2, 1.45, 0.45, 0.11, 0.11, 0.06, 8);
    kutu(l, 0x23bde1, -0.68, 0.82, 0, 0.26, 0.42, 0.42); kutu(l, 0x5d6b7a, 0.68, 0.82, 0, 0.26, 0.42, 0.42);
    silL(l, R.siyah, 0, 1.98, 0, 0.055, 0.44, 0, 0, 6); kureL(par, 0xffd23f, 0, 2.24, 0, 0.13, 0.13, 0.13, 8);
    g.add(ag(l, true, O.mBoya)); g.add(ag(par, false, O.mParlak)); return g;
  }
  function diskYap() { const l = []; silL(l, 0x181a20, 0, 0.14, 0, PR, 0.28, 0, 0, 18); silL(l, R.kirmizi, 0, 0.29, 0, PR * 0.6, 0.03, 0, 0, 14); silL(l, R.beyaz, 0, 0.305, 0, PR * 0.26, 0.02, 0, 0, 12); return ag(l, true, O.mBoya); }
  function kaleYap(z, yon) {
    const l = []; kutu(l, R.kirmizi, -KALE, 0.9, z + yon * 0.8, 0.36, 1.8, 1.8); kutu(l, R.kirmizi, KALE, 0.9, z + yon * 0.8, 0.36, 1.8, 1.8); kutu(l, R.kirmizi, 0, 1.82, z + yon * 0.8, KALE * 2 + 0.36, 0.32, 1.8);
    kutu(l, 0xe8eef5, 0, 0.9, z + yon * 1.6, KALE * 2, 1.8, 0.1); return ag(l, true, O.mBoya);
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], disk, pv, sure, bitti, bitisT, bitirildi, gol, dur, mesaj, mesajT, bot;
    function buzDoku() {
      return O.dokuYap(512, 1024, (c, w, h) => {
        const renk = c.createLinearGradient(0, 0, w, 0);
        renk.addColorStop(0, "#76bce5"); renk.addColorStop(0.5, "#c1eeff"); renk.addColorStop(1, "#76bce5");
        c.fillStyle = renk; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.strokeStyle = "rgba(160,200,230,.25)"; c.lineWidth = 1; const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50 + Math.random() * 90, y + (Math.random() - 0.5) * 12); c.stroke(); }
        c.strokeStyle = "#ed1f35"; c.lineWidth = 8; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); c.strokeStyle = "#1c55d7"; c.beginPath(); c.arc(w / 2, h / 2, 70, 0, 6.28); c.stroke();
        c.strokeStyle = "#d63a3a"; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 0, 130, 0, PI); c.stroke(); c.beginPath(); c.arc(w / 2, h, 130, PI, 6.28); c.stroke();
      });
    }
    function dunya(g) {
      const dk = buzDoku(), buz = new THREE.Mesh(new THREE.PlaneGeometry(GX * 2, GZ * 2), new THREE.MeshStandardMaterial({ map: dk, roughness: 0.14, metalness: 0.12 })); buz.rotation.x = -PI / 2; buz.position.y = 0.01; buz.receiveShadow = true; g.add(buz);
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), K.cevre.yuzey("salon", 300, 300, 0x344773)); zemin.rotation.x = -PI / 2; zemin.position.y = -0.08; g.add(zemin);
      const o = [], cam = [], par = [];
      for (const yan of [-1, 1]) for (let i = 0; i < 9; i++) {
        const z = -GZ + 1.9 + i * 3.8;
        const renk = [0x1468cd, 0xe62a47, 0x0b9eae][(i + Number(yan > 0)) % 3];
        kutu(o, renk, yan * (GX + 0.061), 0.57, z, 0.16, 0.72, 3.53);
        kutu(o, 0xffbd23, yan * (GX + 0.032), 0.21, z, 0.10, 0.18, 3.71);
      }
      kutu(o, R.beyaz, -GX - 0.3, 0.6, 0, 0.6, 1.2, GZ * 2 + 1.2); kutu(o, R.beyaz, GX + 0.3, 0.6, 0, 0.6, 1.2, GZ * 2 + 1.2);
      kutu(cam, 0xdff4ff, -GX - 0.3, 1.85, 0, 0.1, 1.1, GZ * 2 + 0.6); kutu(cam, 0xdff4ff, GX + 0.3, 1.85, 0, 0.1, 1.1, GZ * 2 + 0.6);
      for (const sz of [-1, 1]) { kutu(o, R.beyaz, -(GX + KALE) / 2, 0.6, sz * (GZ + 0.3), GX - KALE, 1.2, 0.6); kutu(o, R.beyaz, (GX + KALE) / 2, 0.6, sz * (GZ + 0.3), GX - KALE, 1.2, 0.6); }
      kutu(o, R.kirmizi, -GX - 0.3, 1.25, 0, 0.72, 0.12, GZ * 2 + 1.2); kutu(o, R.kirmizi, GX + 0.3, 1.25, 0, 0.72, 0.12, GZ * 2 + 1.2);
      kutu(o, 0x2546a5, -GX - 3.6, 0.5, 0, 3.6, 1.0, GZ * 2 + 4); kutu(o, 0x4b5b70, GX + 3.6, 0.5, 0, 3.6, 1.0, GZ * 2 + 4);
      for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, zz = -GZ + (i >> 1) * 2.7; kutu(o, [R.kirmizi, R.mavi, R.sari, 0x7bd96b][i % 4], side * (GX + 3.2), 1.5, zz, 1.15, 1.7, 1.25); kureL(o, 0xf2c9a0, side * (GX + 3.2), 2.65, zz, 0.44, 0.44, 0.44, 10); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { silL(o, 0x465261, sx * (GX + 2.4), 5.0, sz * (GZ + 1.4), 0.18, 10, 0, 0, 8); kutu(par, 0xfff5d6, sx * (GX + 2.0), 10.1, sz * (GZ + 1.2), 1.6, 0.55, 0.55); }
      g.add(ag(o, true, O.mBoya)); g.add(ag(cam, false, O.mCam)); g.add(ag(par, false, O.mParlak)); g.add(kaleYap(-GZ, -1)); g.add(kaleYap(GZ, 1));
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🏒 " + gol[0]); O.sagYaz(AD[1] + " 🏒 " + gol[1]); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); } else hud("⏱ " + sn + "   🏒 " + gol[0] + " - " + gol[1] + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => { s.g.position.set(s.x, 0, s.z); s.g.rotation.y = s.a; });
      if (bot) { bot.g.position.set(bot.x, 0, bot.z); bot.g.rotation.y = Math.atan2(disk.position.x - bot.x, disk.position.z - bot.z); }
      disk.position.y = 0; disk.rotation.y += dt * 8;
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].atilT > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], ks[0], 10, 9.5, 8, 0.5); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], s, 10, 9.5, 8, 0.5)); O.hPoz.set(0, 30, -22); O.hBak.set(0, 0, 0); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 9.5, geri: 10, ileri: 8, hep: true, bol: true, kameralar: kamB }); }
    }
    function merkez(kim) { disk.position.set(0, 0, 0); pv.x = 0; pv.z = 0; ks.forEach((s, i) => { s.x = 0; s.z = i ? GZ - 5 : -GZ + 5; s.a = i ? PI : 0; s.v = 0; s.don = 0; s.vx = 0; s.vz = 0; }); if (bot) { bot.x = 0; bot.z = GZ - 5; bot.vx = bot.vz = 0; } }
    function vur(vurucu, vx, vz) {
      const dx = disk.position.x - vurucu.x, dz = disk.position.z - vurucu.z, d = Math.hypot(dx, dz) || 0.001;
      if (d >= SR + PR) return false;
      const nx = dx / d, nz = dz / d; disk.position.x = vurucu.x + nx * (SR + PR); disk.position.z = vurucu.z + nz * (SR + PR);
      const rel = (pv.x - vx) * nx + (pv.z - vz) * nz;
      if (rel < 0) { pv.x -= 1.9 * rel * nx; pv.z -= 1.9 * rel * nz; const sp = Math.hypot(pv.x, pv.z); if (sp < 6) { pv.x = nx * 6; pv.z = nz * 6; } O.cal("hokeyVur", 0.65, 0.9 + Math.min(sp / 32, 0.35)); O.parAt(disk.position.x, 0.3, disk.position.z, 3, 0xffffff, 2, 0.08); }
      return true;
    }
    return {
      id: iki ? "hokey2" : "hokey", esi: iki ? "hokey" : undefined, ad: iki ? "Hokey Düellosu" : "Buz Hokeyi", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyün, yumruklarla yön verin, ellerinizi kaldırıp atılın. Diski rakibin kalesine sokun; 5 golü ilk atan ya da süre bitince önde olan kazanır" : "Yerinde yürü, yumruklarınla yön ver. Ellerini kaldır: atıl! Diski robotun kalesine sok. 5 golü ilk atan ya da süre bitince önde olan kazanır",
      ogretici: [
        { tr: "Yerinde yürü: oyuncağın buzda ilerler", a: PZ.onde, b: PZ.onde, efekt: "🏒💨", sonuc: "" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Yönünü seçersin" },
        { tr: "Ellerini kaldır: atıl", a: PZ.yukari, b: PZ.duz, efekt: "⚡🏒", sonuc: "Diske sertçe vurursun" },
        { tr: "Diski rakibin kalesine sok", a: PZ.onde, b: PZ.onde, efekt: "⚫🥅", sonuc: "5 gol atan kazanır" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); disk = diskYap(); grup.add(disk); pv = { x: 0, z: 0 }; ks = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = vurucuYap(i ? R.mavi : R.kirmizi); grup.add(s.g); ks.push(s); }
        if (!iki) { bot = { g: robotYap(), x: 0, z: GZ - 5, vx: 0, vz: 0 }; grup.add(bot.g); } else bot = null;
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: i ? GZ - 5 : -GZ + 5, a: i ? PI : 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, atilT: 0, atilSoguk: 0, vx: 0, vz: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.5, 0, 0.4, PI));
        const z = O.Z(); sure = z.kolay ? 100 : z.zor ? 80 : 90; gol = [0, 0]; dur = 0; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; merkez(0); O.fov(66); sahne_(0.016); yaz();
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
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        if (dur > 0) { dur -= dt; if (dur <= 0) merkez(0); sahne_(dt); yaz(); return 0; }
        ks.forEach((s, i) => {
          s.atilT = Math.max(0, s.atilT - dt); s.atilSoguk -= dt; const ox = s.x, oz = s.z;
          if (s.elH > 0.78 && s.el > 0.55 && s.atilSoguk <= 0) { s.atilT = 0.4; s.atilSoguk = 1.8; O.cal("buzKay", 0.55); }
          surus(s, dt, { vmax: s.atilT > 0 ? 14 : 7.2, don: 2.3, yurume: true, yurumeK: 0.5 }, iki); // kollar direksiyonda: iki bacak tam hız verir
          s.x = sinirla(s.x, -GX + SR + 0.2, GX - SR - 0.2); s.z = sinirla(s.z, -GZ + SR + 0.5, GZ - SR - 0.5); s.vx = (s.x - ox) / dt; s.vz = (s.z - oz) / dt;
        });
        if (bot) {
          const z = O.Z(), sp = z.kolay ? 4.6 : z.zor ? 7.6 : 6.0, ox = bot.x, oz = bot.z; let tx, tz;
          if (disk.position.z > 0.5 && Math.hypot(pv.x, pv.z) < 40) { const gx = -disk.position.x, gz = -GZ - disk.position.z, gl = Math.hypot(gx, gz) || 1; tx = disk.position.x - gx / gl * 1.4; tz = disk.position.z - gz / gl * 1.4; if (tz > disk.position.z + 0.2 && bot.z < disk.position.z) { tx = disk.position.x + (bot.x < disk.position.x ? -2.2 : 2.2); tz = disk.position.z + 2.2; } }
          else { tx = sinirla(disk.position.x * 0.5, -KALE + 1, KALE - 1); tz = GZ - 4; }
          const dx = tx - bot.x, dz = tz - bot.z, dl = Math.hypot(dx, dz) || 1, st = Math.min(dl, sp * dt);
          bot.x = sinirla(bot.x + dx / dl * st, -GX + SR + 0.2, GX - SR - 0.2); bot.z = sinirla(bot.z + dz / dl * st, 1, GZ - SR - 0.5); bot.vx = (bot.x - ox) / dt; bot.vz = (bot.z - oz) / dt;
        }
        const alic = bot ? [...ks, bot] : ks; alic.forEach(a => vur(a, a.vx, a.vz));
        disk.position.x += pv.x * dt; disk.position.z += pv.z * dt;
        const f = Math.exp(-0.28 * dt); pv.x *= f; pv.z *= f; const sp = Math.hypot(pv.x, pv.z); if (sp > 24) { pv.x *= 24 / sp; pv.z *= 24 / sp; }
        const dx = disk.position.x; if (Math.abs(dx) > GX - PR) { disk.position.x = Math.sign(dx) * (GX - PR); pv.x *= -0.92; O.cal("hokeyBant", 0.45, 1.05); }
        const dz = disk.position.z;
        if (Math.abs(dz) > GZ - PR) {
          if (Math.abs(disk.position.x) < KALE) {
            if (Math.abs(dz) > GZ) { const sk = dz > 0 ? 0 : 1; gol[sk]++; O.cal(!iki && sk === 1 ? "golYeme" : "gol", 0.8); O.parAt(disk.position.x, 1, dz, 24, sk ? R.mavi : R.kirmizi, 6, 0.16); mesaj = "🥅 " + (iki ? AD[sk] : (sk ? T("Robot") : T("Sen"))) + "!"; mesajT = 2; dur = 1.6; pv.x = pv.z = 0; if (gol[sk] >= HEDEF) { bitti = true; bitisT = 0; } }
          } else { disk.position.z = Math.sign(dz) * (GZ - PR); pv.z *= -0.92; O.cal("hokeyBant", 0.45, 1.05); }
        }
        if (sure <= 0 && !bitti) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); mesaj = "⏰"; mesajT = 2; }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks[0].x = -2; ks[0].z = -6; disk.position.set(0.5, 0, -3.5); if (bot) { bot.x = 3; bot.z = 7; } if (iki) { ks[1].x = 3; ks[1].z = 7; } sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
