export default function saklambac(O) {
  const { THREE, p, yKutu, sil, birlestir, mPlastik, sinirla } = O;
  const SINIR = 64;
  const ayarlar = new URLSearchParams(location.search);
  const sureAyari = (ad, varsayilan) => sinirla(Math.round(Number(ayarlar.get(ad))) || varsayilan, 5, 600);
  const SAKLANMA = sureAyari("saklanma", 30), ARAMA = sureAyari("arama", 120);
  const adlar = ["Ponçik", "Zıpır"];
  const oyuncular = [0, 1].map(i => ({ durus: i === 0 ? O.D : O.yeniDurus() }));
  const engeller = [];
  const kameralar = [0, 1].map(() => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() }));
  let grup, saklanan, evre, sure, skor;

  function kutu(l, renk, x, y, z, w, h, d) {
    l.push(p(yKutu(w, h, d, 0.08), renk, x, y, z));
  }

  function engel(l, tur, x, z, w, d, h, renk) {
    const dolap = tur === "dolap" || tur === "konteyner";
    const merdiven = tur === "konteyner" || tur === "kulübe" || tur === "kamyon";
    const e = { x, z, w, d, h, dolap, merdiven, giris: z + d / 2 };
    engeller.push(e);
    if (dolap) {
      kutu(l, renk, x, h * 0.5, z - d / 2, w, h, 0.16);
      for (const s of [-1, 1]) kutu(l, renk, x + s * w / 2, h * 0.5, z, 0.16, h, d);
      kutu(l, renk, x, h - 0.08, z, w, 0.16, d);
      for (let dz = -d / 2 + 0.3; dz < d / 2; dz += 0.55)
        for (const yan of [-1, 1]) kutu(l, renk, x + yan * (w / 2 + 0.07), h / 2, z + dz, 0.12, h * 0.94, 0.11);
      e.kapi = new THREE.Group();
      const kap = [];
      kutu(kap, renk, w / 2, h / 2, 0, w, h, 0.12);
      kutu(kap, 0xccc5a7, w * 0.85, h * 0.5, 0.12, 0.13, 0.24, 0.13);
      e.kapi.add(new THREE.Mesh(birlestir(kap), mPlastik));
      e.kapi.position.set(x - w / 2, 0, e.giris);
      grup.add(e.kapi);
    } else {
      kutu(l, renk, x, h / 2, z, w, h, d);
      if (tur === "kulübe") {
        kutu(l, 0x454c48, x, h - 0.13, z, w + 0.4, 0.26, d + 0.4);
        kutu(l, 0x4c4239, x + w * 0.26, 1.15, e.giris, 1.4, 2.3, 0.11);
        kutu(l, 0x94b7be, x - w * 0.23, 1.75, e.giris, 1.4, 0.9, 0.12);
      } else if (tur === "araba" || tur === "kamyon") {
        const kabin = tur === "kamyon" ? 1.3 : 0.85;
        kutu(l, 0x526d78, x, h + kabin / 2, z - d * 0.29, w * 0.9, kabin, d * 0.39);
        kutu(l, 0x9bb8b8, x, h + kabin * 0.53, z - d * 0.49, w * 0.76, kabin * 0.63, 0.09);
        kutu(l, 0x544f49, x, 0.55, z - d * 0.5, w, 0.26, 0.2);
        for (const yan of [-1, 1]) kutu(l, 0xf4d49b, x + yan * w * 0.33, 0.94, z - d / 2, 0.48, 0.24, 0.12);
        for (const s of [-1, 1]) for (const t of [-1, 1]) {
          l.push(p(sil(20), 0x343331, x + s * w / 2, 0.45, z + t * d * 0.32, 0, 0, Math.PI / 2, 0.46, 0.3, 0.46));
        }
      }
    }
    if (merdiven) {
      for (const s of [-1, 1]) kutu(l, 0x443e36, x + s * 0.5, h / 2, e.giris + 0.2, 0.11, h, 0.11);
      for (let y = 0.35; y < h; y += 0.33) kutu(l, 0xc3a778, x, y, e.giris + 0.2, 1, 0.09, 0.12);
    }
  }

  // Dere yatağı iki yakaya doğru yükselir. Köprünün altına doğudan ve batıdan girilir.
  function arazi(x, z) {
    return -4.6 * sinirla((12 - Math.abs(z - 22)) / 7, 0, 1);
  }

  function parkKur(l) {
    const geo = new THREE.PlaneGeometry(320, 320, 160, 160);
    geo.rotateX(-Math.PI / 2);
    const konum = geo.attributes.position, renkler = [], renk = new THREE.Color();
    for (let i = 0; i < konum.count; i++) {
      const x = konum.getX(i), z = konum.getZ(i), y = arazi(x, z);
      konum.setY(i, y);
      const yol = Math.abs(x) < 4 || Math.abs(z + 12) < 3;
      renk.set(y < -3 ? 0x967e61 : yol ? 0xc5aa82 : 0x839660);
      renk.multiplyScalar(0.93 + 0.07 * Math.cos(x * 0.6 + Math.sin(z * 0.4)));
      renk.toArray(renkler, renkler.length);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(renkler, 3));
    geo.computeVertexNormals();
    const yer = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    yer.receiveShadow = true; grup.add(yer);

    for (let z = 10; z <= 34; z += 0.5) {
      kutu(l, z % 2 ? 0x9b7556 : 0xb08a63, 0, -0.18, z, 6, 0.36, 0.49);
    }
    for (const x of [-3, 3]) {
      kutu(l, 0x695344, x, 1.15, 22, 0.12, 0.16, 24);
      for (let z = 10; z <= 34; z += 3) {
        const dip = arazi(x, z);
        kutu(l, 0x5c5346, x, (1.2 + dip) / 2, z, 0.22, 1.2 - dip, 0.22);
      }
    }

    // Eski yük istifi, pazar tezgâhları ve ormanlık piknik alanı.
    function siper(x, z, w, d, h, renk) {
      kutu(l, renk, x, h / 2, z, w, h, d);
      engeller.push({ x, z, w, d, h });
    }
    for (let i = 0; i < 12; i++) {
      const x = -52 + i % 4 * 5, z = -38 + Math.floor(i / 4) * 7;
      const h = 1.7 + i % 3 * 0.65;
      siper(x, z, 3.5, 2.8, h, 0xa87a4e);
      for (const dx of [-1.2, 1.2]) kutu(l, 0x584b41, x + dx, h / 2, z, 0.14, h + 0.06, 2.86);
    }
    for (let i = 0; i < 6; i++) {
      const x = 28 + i % 3 * 9, z = -18 - Math.floor(i / 3) * 13;
      siper(x, z, 5, 2, 1.45, 0x96704f);
      for (const dx of [-2.4, 2.4]) kutu(l, 0x594e40, x + dx, 2.2, z, 0.13, 2.2, 0.13);
      for (let j = 0; j < 7; j++) kutu(l, j % 2 ? 0xe7d5a7 : [0x9c5142, 0x477677][i % 2], x + (j - 3) * 0.8, 3.35, z, 0.81, 0.18, 3.6);
      for (let j = 0; j < 6; j++) l.push(p(O.kure(10), j % 2 ? 0xb96b41 : 0x8b9b50, x - 1.7 + j * 0.65, 1.65, z, 0, 0, 0, 0.3));
    }
    for (let i = 0; i < 42; i++) {
      const a = i * 2.39996, r = 40 + i % 5 * 3.5, x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (Math.abs(z - 22) < 13 || (x < -30 && z < -18) || (x > 20 && z < -10)) continue;
      siper(x, z, 0.8, 0.8, 3, 0x6a5240);
      for (let j = 0; j < 5; j++) l.push(p(O.kure(14), [0x465f42, 0x647e4c, 0x829456][j % 3], x + Math.sin(j * 2) * 1.25, 3.6 + j * 0.36, z + Math.cos(j * 2) * 1.25, 0, a, 0, 1.8, 1.5, 1.7));
    }
    for (const x of [-18, -12, 12, 18]) {
      const z = 45;
      siper(x, z, 3.4, 1.2, 1.1, 0x966646);
      for (const dz of [-1.25, 1.25]) kutu(l, 0x956c46, x, 0.54, z + dz, 3.6, 0.18, 0.55);
    }
  }

  function icinde(e, x, z, pay = 0) {
    return Math.abs(x - e.x) < e.w / 2 + pay && Math.abs(z - e.z) < e.d / 2 + pay;
  }

  function turBaslat() {
    evre = "saklan"; sure = SAKLANMA;
    oyuncular.forEach((s, i) => Object.assign(s, {
      x: i === saklanan ? 0 : -4, y: 0, z: i === saklanan ? 3 : -4,
      yon: 0, yuruyor: 0, adim: 0, egim: 0, once: null, tirman: false, iceri: null, merdiven: null
    }));
    for (const e of engeller) if (e.kapi) e.kapi.rotation.y = 0;
  }

  function bitir(kazanan) {
    skor[kazanan]++;
    oyuncular.forEach(s => { s.yuruyor = 0; });
    evre = "sonuc"; sure = 3;
    O.durumYaz(adlar[kazanan] + (kazanan === saklanan ? " saklanmayı başardı!" : " buldu!"));
  }

  function hareket(s, i, dt) {
    const t = O.tus;
    const ileri = !!(t.ArrowUp || t.w), geri = !!(t.ArrowDown || t.s);
    const gaz = ileri || geri ? Number(ileri) - Number(geri) : O.kameraKontrol() ? sinirla((s.adim - 0.25) / 2, 0, 1) : 0;
    const yonTus = Number(!!(t.ArrowRight || t.d)) - Number(!!(t.ArrowLeft || t.a));
    const don = yonTus || (O.kameraKontrol() ? s.egim : 0);
    s.yon -= don * 1.75 * dt;
    s.yuruyor = gaz;
    const fx = Math.sin(s.yon), fz = Math.cos(s.yon);
    const kapi = engeller.find(e => e.dolap && Math.abs(s.x - e.x) < e.w / 2 && Math.abs(s.z - e.giris) < 1.6);
    if (kapi && s.y < 0.2) {
      if (i !== saklanan && oyuncular[saklanan].iceri === kapi && gaz > 0.15 && fz < -0.35) {
        kapi.kapi.rotation.y = 1.5;
        bitir(i);
        return;
      }
      if (i === saklanan && gaz > 0.15 && fz < -0.35 && !s.iceri && !(t.Enter || t.e || s.tirman)) {
        s.iceri = kapi; s.x = kapi.x; s.z = kapi.z;
        return;
      }
    }
    if (s.iceri) {
      if (gaz > 0.15 && fz > 0.45) {
        s.z = s.iceri.giris + 0.55; s.iceri = null;
      }
      return;
    }
    const merdiven = engeller.find(e => e.merdiven && Math.abs(s.x - e.x) < 1 && Math.abs(s.z - e.giris) < 1.5);
    if (merdiven && gaz > 0.15 && fz < -0.35 && (t.Enter || t.e || s.tirman)) s.merdiven = merdiven;
    if (s.merdiven) {
      const e = s.merdiven;
      s.x = e.x; s.z = e.giris + 0.36; s.y = Math.min(e.h, s.y + dt * 2.8);
      if (s.y === e.h) { s.z = e.giris - 0.6; s.merdiven = null; }
      return;
    }
    const x = sinirla(s.x + fx * gaz * dt * 6, -SINIR, SINIR);
    const z = sinirla(s.z + fz * gaz * dt * 6, -SINIR, SINIR);
    if (!engeller.some(e => s.y < e.h - 0.05 && icinde(e, x, s.z, 0.35))) s.x = x;
    if (!engeller.some(e => s.y < e.h - 0.05 && icinde(e, s.x, z, 0.35))) s.z = z;
    if (!engeller.some(e => Math.abs(e.h - s.y) < 0.06 && icinde(e, s.x, s.z))) {
      const ustte = Math.abs(s.x) <= 3 && Math.abs(s.z - 22) <= 12 && s.y >= -0.38;
      s.y = Math.max(ustte ? 0 : arazi(s.x, s.z), s.y - dt * 6);
    }
  }

  function sahne() {
    O.oyuncular().forEach((k, i) => {
      const s = oyuncular[i], c = kameralar[i];
      k.kok.position.set(s.x, s.y, s.z); k.kok.rotation.y = s.yon + Math.PI;
      k.kok.visible = !s.iceri || evre === "sonuc";
      O.durusSifir(s.durus);
      const adim = Math.sin(O.zaman() * 12) * (s.yuruyor || 0) * 0.65;
      s.durus.lUst = adim; s.durus.rUst = -adim;
      s.durus.lAlt = Math.max(0, -adim); s.durus.rAlt = Math.max(0, adim);
      s.durus.lKolX = -adim * 0.8; s.durus.rKolX = adim * 0.8;
      if (s.merdiven) {
        s.durus.lKolX = -1.6 + adim;
        s.durus.rKolX = -1.6 - adim;
      }
      O.durusUygula(k, s.durus);
      const fx = Math.sin(s.yon), fz = Math.cos(s.yon);
      let geri = 5;
      while (geri > 0.5 && engeller.some(e => s.y + 2.3 < e.h && icinde(e, s.x - fx * geri, s.z - fz * geri, 0.2))) geri -= 0.5;
      c.poz.set(s.x - fx * geri, s.y + 2.6, s.z - fz * geri);
      if (s.y < -1 && Math.abs(c.poz.x) < 3.4 && Math.abs(c.poz.z - 22) < 12.5) c.poz.y = Math.min(-0.65, c.poz.y);
      c.bak.set(s.x + fx * 4, s.y + 1.1, s.z + fz * 4);
    });
    const etkin = evre === "ara" ? 1 - saklanan : saklanan;
    O.hPoz.copy(kameralar[etkin].poz); O.hBak.copy(kameralar[etkin].bak);
    O.hPoz.y += grup.position.y; O.hBak.y += grup.position.y;
    O.solYaz(adlar[0] + "  " + skor[0]);
    O.sagYaz(adlar[1] + "  " + skor[1]);
    if (evre !== "sonuc") {
      const saniye = Math.ceil(sure);
      O.durumYaz(adlar[etkin] + (evre === "saklan" ? " · Saklan " : " · Ara ") + Math.floor(saniye / 60) + ":" + String(saniye % 60).padStart(2, "0") + " · " + adlar[1 - etkin] + " ekrana bakmasın");
    }
  }

  return {
    id: "saklambac", ad: "Saklambaç", ikiKisi: true, elSerbest: true, ayakGerek: true,
    ipucu: "Yerinde yürü ve yön değiştirmek için yana eğil. Merdivene doğru yürürken elini kaldır. Klavye: ↑/↓ yürü, ←/→ dön, Enter ile tırman.",
    kur() {
      grup = new THREE.Group(); grup.visible = false; O.sahne.add(grup);
      grup.position.y = 5;
      const l = [];
      parkKur(l);
      const turler = ["kulübe", "konteyner", "araba", "dolap", "kamyon"];
      const boyut = [[6, 5, 3.6], [4.7, 7, 3.25], [2.7, 5, 1.25], [2.1, 2, 2.6], [4, 8, 2.8]];
      const renkler = [0x96765a, 0x657e71, 0x9a6c59, 0x617b91, 0x8b845c];
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12, r = i % 2 ? 32 : 17;
        if (Math.abs(Math.cos(a) * r - 22) < 14) continue;
        const j = i % turler.length;
        engel(l, turler[j], Math.sin(a) * r, Math.cos(a) * r, ...boyut[j], renkler[j]);
      }
      // İskelenin iki yakasındaki kayıkhaneler ve istasyon dolapları.
      for (const x of [-13, 14]) {
        engel(l, "kulübe", x, 6, 5, 4, 3.3, x < 0 ? 0xab7964 : 0x698781);
        engel(l, "konteyner", x + 5, 39, 4, 6, 3.1, 0x7d9290);
        engel(l, "dolap", x - 4, 40, 2, 2, 2.6, 0x937450);
      }
      for (const s of [-1, 1]) {
        kutu(l, 0x777f71, 0, 1, s * 66, 133, 2, 0.7);
        kutu(l, 0x777f71, s * 66, 1, 0, 0.7, 2, 133);
      }
      const alan = new THREE.Mesh(birlestir(l), mPlastik);
      alan.castShadow = alan.receiveShadow = true; grup.add(alan);
    },
    ac() {
      grup.visible = true; O.zeminGoster(false); O.fov(66);
      O.oyuncular().forEach(k => O.karakterTak(k, grup, 0, 0, 0, 1, 0));
      skor = [0, 0]; saklanan = 1; turBaslat(); sahne();
    },
    kapat() { grup.visible = false; O.zeminGoster(true); },
    bekle() { sahne(); },
    guncelle(dt) {
      sure -= dt;
      if (evre === "saklan") {
        hareket(oyuncular[saklanan], saklanan, dt);
        if (sure <= 0) { evre = "ara"; sure = ARAMA; oyuncular[saklanan].yuruyor = 0; }
      } else if (evre === "ara") {
        const arayan = 1 - saklanan, a = oyuncular[arayan], b = oyuncular[saklanan];
        hareket(a, arayan, dt);
        if (evre === "ara" && !b.iceri && Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y) < 1.55 &&
          !engeller.some(e => e.h > Math.min(a.y, b.y) + 0.4 && icinde(e, (a.x + b.x) / 2, (a.z + b.z) / 2))) bitir(arayan);
        if (evre === "ara" && sure <= 0) bitir(saklanan);
      } else if (sure <= 0) {
        saklanan = 1 - saklanan; turBaslat();
      }
      for (const e of engeller) if (e.kapi && evre !== "sonuc") {
        const hedef = evre === "ara" ? oyuncular[1 - saklanan] : oyuncular[saklanan];
        const acik = !hedef.iceri && Math.abs(hedef.x - e.x) < e.w / 2 && Math.abs(hedef.z - e.giris) < 2.5;
        e.kapi.rotation.y += ((acik ? 1.5 : 0) - e.kapi.rotation.y) * Math.min(1, dt * 9);
      }
      sahne(); return 0;
    },
    poz(_, dt) {
      O.ikiP().forEach((h, i) => {
        const s = oyuncular[i];
        if (!h.var || h.kalcaG < 0.4) { s.once = null; s.adim = s.egim = 0; s.tirman = false; return; }
        const boy = Math.max(0.05, h.tgovde || 0.25);
        const egim = (h.ox - h.kalcaX) * h.oran / boy * O.has();
        s.egim = Math.sign(egim) * sinirla((Math.abs(egim) - 0.15) * 2.4, 0, 1);
        const v = [h.dizSol, h.dizSag, h.ayakSol, h.ayakSag].map(a => a.g > 0.4 ? (a.y - h.kalcaY) / boy : null);
        const farklar = s.once ? v.flatMap((a, j) => a !== null && s.once[j] !== null ? [Math.abs(a - s.once[j])] : []) : [];
        const enerji = farklar.reduce((a, b) => a + b, 0) / Math.max(1, farklar.length) / Math.max(0.02, dt || 0.033);
        s.adim += (enerji - s.adim) * 0.25;
        s.once = v;
        s.tirman = [h.sol, h.sag].some(el => el.g > 0.4 && el.y < h.oy - boy * 0.2);
      });
    },
    onizle() {
      this.ac();
      oyuncular[0].x = 3; oyuncular[0].z = 9;
      sahne();
    }
  };
}
