// Interactive Game — yeni araç oyunları (kepçe, gazete, itfaiye, sumo, çim biçme) için ortak yardımcılar.
//   Araç: dik dur = gider, öne eğil = yavaşlar/durur, çok eğil = geri (O.egilmeGaz). Yürüme oyunları (a.yurume): ayak kaldır-indir (O.adimHiz).
//   Kendi giden oyunlar (a.kendi = gaz): sağa sola yatmak yön verir (O.yatis).  Direksiyon: iki yumruğun eğimi.  Kepçe / hortum / pedal: ellerin yüksekliği.
//   Klavye (kamera yokken): 1 kişilik oyunda ok tuşları + A/D, W/S; 2 kişilik oyunda sol oyuncu A/D W/S, sağ oyuncu ok tuşları.
export default function ortakKur(O) {
  const { THREE, R, PI, p, sil, kure, koni, birlestir, mPlastik, sinirla, sahne } = O;
  const us = (dt, k) => 1 - Math.exp(-dt * k);
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  // parça listesine ucuz (bevelsiz) kutu / silindir / küre ekler
  const kutu = (l, renk, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => l.push(p(BOX, renk, x, y, z, rx, ry, rz, w, h, d));
  const silL = (l, renk, x, y, z, r, h, rx = 0, rz = 0, seg = 14) => l.push(p(sil(seg), renk, x, y, z, rx, 0, rz, r, h, r));
  const kureL = (l, renk, x, y, z, sx, sy, sz, seg = 12) => l.push(p(kure(seg), renk, x, y, z, 0, 0, 0, sx, sy, sz));
  const koniL = (l, renk, x, y, z, r, h, seg = 10) => l.push(p(koni(seg), renk, x, y, z, 0, 0, 0, r, h, r));
  const ag = (l, golge = true, m = mPlastik) => { const a = new THREE.Mesh(birlestir(l), m); a.castShadow = golge; a.receiveShadow = true; return a; };
  const grupYap = () => { const g = new THREE.Group(); g.visible = false; sahne.add(g); return g; };
  const sar = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  // teker: lastik + jant (eksen x)
  const teker = (l, x, y, z, r, en) => { silL(l, R.siyah, x, y, z, r, en, 0, PI / 2, 16); silL(l, R.gri, x + Math.sign(x) * en * 0.06, y, z, r * 0.52, en * 1.02, 0, PI / 2, 12); };
  const agacL = (l, x, z, s = 1) => {
    silL(l, R.koyuAhsap, x, 0.9 * s, z, 0.22 * s, 1.8 * s, 0, 0, 8);
    kureL(l, 0x3f9a45, x, 2.5 * s, z, 1.25 * s, 1.1 * s, 1.25 * s, 10); kureL(l, 0x52b04f, x + 0.4 * s, 3.1 * s, z - 0.2 * s, 0.85 * s, 0.8 * s, 0.85 * s, 10);
  };
  const konL = (l, x, z) => { silL(l, R.turuncu, x, 0.3, z, 0.26, 0.6, 0, 0, 10); koniL(l, R.turuncu, x, 0.3, z, 0.3, 0.62, 10); silL(l, R.beyaz, x, 0.34, z, 0.2, 0.1, 0, 0, 10); silL(l, R.siyah, x, 0.01, z, 0.38, 0.03, 0, 0, 4); };
  // kare çit: halkalı direkler + iki yatay tahta
  function citYap(yari, renk = R.beyaz, renk2 = R.kirmizi) {
    const l = [], n = Math.round(yari * 2 / 3);
    for (const [ax, az, rot] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) {
      const bx = ax * yari, bz = az * yari;
      kutu(l, renk, bx, 0.8, bz, rot ? 0.12 : yari * 2 + 0.3, 0.14, rot ? yari * 2 + 0.3 : 0.12);
      kutu(l, renk2, bx, 0.45, bz, rot ? 0.1 : yari * 2 + 0.3, 0.12, rot ? yari * 2 + 0.3 : 0.1);
      for (let i = 0; i <= n; i++) { const t = -yari + i * (yari * 2 / n); kutu(l, renk, rot ? bx : t, 0.55, rot ? t : bz, 0.2, 1.1, 0.2); }
    }
    return ag(l);
  }
  // zemin: canvas dokusu
  function zeminYap(boyut, cizim, tekrar = 1, px = 1024) {
    const doku = O.dokuYap(px, px, cizim); doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(tekrar, tekrar);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(boyut, boyut), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.95 }));
    m.rotation.x = -PI / 2; m.receiveShadow = true; return m;
  }
  // oyuncu durumu + giriş
  const oyuncuYeni = idx => ({ idx, en: { onc: null, e: 0 }, adD: {}, ad: 0, ag: 1, yatH: 0, dirH: 0, elH: 0, el: 0, dir: 0, kamT: 0, a: 0, x: 0, z: 0, v: 0, don: 0, D: O.yeniDurus(), ek: {} });
  function girdiOku(s, H, dt) {
    s.ad = O.adimHiz(s.adD, H, dt); s.ag = O.egilmeGaz(H); s.yatH = O.yatis(H); s.kamT = 0.6;
    const dr = O.direksiyon(H);
    if (dr !== null) {
      s.dirH = dr;
      const w = Math.max(H.tgovde || 0.25, 0.05); s.elH = sinirla(((H.oy - (H.sol.y + H.sag.y) / 2) / w + 0.4) / 0.9, 0, 1);      // eller göğüste: 0.1 • omuzda: 0.45 • başın üstünde: 1
    }
  }
  // bir karelik sürüş: hız (ayak gazı; a.yurume ise yerinde yürüme), dönüş (yumruklar), el yüksekliği (s.el). a: { vmax, don, yurume, kendi }
  function surus(s, dt, a, iki = false) {
    const kam = O.kameraKontrol(); let gaz, dir;
    if (kam) { s.kamT -= dt; if (s.kamT > 0) { gaz = a.kendi ? a.kendi : a.yurume ? Math.min(1, s.ad / 2.4) : s.ag; dir = a.kendi ? s.yatH : s.dirH; s.el += (s.elH - s.el) * us(dt, 7); } else { gaz = 0; dir = 0; s.ad *= Math.exp(-dt * 3); } }
    else {
      const t = O.tus, ok = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"], hf = ["a", "d", "w", "s"], K = iki ? (s.idx ? ok : hf) : null;
      const bas = i => K ? !!t[K[i]] : !!(t[ok[i]] || t[hf[i]]);
      dir = (bas(1) ? 1 : 0) - (bas(0) ? 1 : 0); gaz = 0.65;
      if (bas(2)) s.elH = 1; if (bas(3)) s.elH = 0; s.el += (s.elH - s.el) * us(dt, 7);
    }
    if (s.gazZorla) { gaz = Math.max(gaz, s.gazZorla); s.gazZorla = 0; }      // hamle / turbo gibi kısa zorunlu gaz
    s.dir = dir; s.gaz = gaz;
    s.v += (gaz * a.vmax - s.v) * us(dt, 3.2);
    s.don += (dir * a.don - s.don) * us(dt, 6);
    s.a -= s.don * dt * (0.4 + 0.6 * Math.min(1, Math.abs(s.v) / a.vmax));
    s.x += Math.sin(s.a) * s.v * dt; s.z += Math.cos(s.a) * s.v * dt;
  }
  // kamera: oyuncunun arkasından
  const kamYeni = () => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() });
  function kamAyarla(k, s, geri, yuk, ileri, bakY = 1.2) { const fx = Math.sin(s.a), fz = Math.cos(s.a); k.poz.set(s.x - fx * geri, yuk, s.z - fz * geri); k.bak.set(s.x + fx * ileri, bakY, s.z + fz * ileri); }
  let sonYazi = ""; const hud = y => { if (y !== sonYazi) { sonYazi = y; O.durumYaz(y); } };
  const hudSifirla = () => { sonYazi = "\u0000"; };
  // poz → karakter: direksiyon tutan kollar (el yüksekliği kolları kaldırır)
  function surucuDurus(k, s, D, ek = 0) {
    O.durusSifir(D);
    D.lKolX = 1.05 + s.el * 1.1 - s.dir * 0.5; D.rKolX = 1.05 + s.el * 1.1 + s.dir * 0.5; D.lDirX = D.rDirX = 0.6; D.lKolZ = -0.15; D.rKolZ = 0.15; D.basY = -s.dir * 0.3; D.govdeY = -s.dir * 0.15;
    if (ek) D.basX = Math.sin(O.zaman() * 30) * 0.2;
    O.durusUygula(k, D);
  }
  const PZ = { duz: { lu: -0.15, ll: -0.1, ru: 0.15, rl: 0.1 }, yukari: { lu: -2.95, ll: -2.95, ru: 2.95, rl: 2.95 }, onde: { lu: -0.6, ll: -1.9, ru: 0.6, rl: 1.9 }, dire: { lu: 1.2, ru: -1.2, ll: -1.9, rl: 1.9 } };
  return { THREE, R, PI, us, kutu, silL, kureL, koniL, ag, grupYap, sar, teker, agacL, konL, citYap, zeminYap, oyuncuYeni, girdiOku, surus, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ, BOX };
}
