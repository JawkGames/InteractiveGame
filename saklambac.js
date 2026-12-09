export default function saklambac(O) {
  const { THREE, p, yKutu, sil, birlestir, mPlastik, sinirla } = O;
  const SINIR = 40;
  const ayarlar = new URLSearchParams(location.search);
  const sureAyari = (ad, varsayilan) => sinirla(Math.round(Number(ayarlar.get(ad))) || varsayilan, 5, 600);
  const SAKLANMA = sureAyari("saklanma", 30), ARAMA = sureAyari("arama", 120);
  const adlar = ["Ponçik", "Zıpır"];
  const oyuncular = [0, 1].map(() => ({ durus: O.yeniDurus() }));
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
    const klavye = !O.kameraKontrol(), t = O.tus;
    const gaz = klavye ? Number(!!t[i ? "ArrowUp" : "w"]) : sinirla((s.adim - 0.25) / 2, 0, 1);
    const don = klavye ? Number(!!t[i ? "ArrowRight" : "d"]) - Number(!!t[i ? "ArrowLeft" : "a"]) : s.egim;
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
      if (i === saklanan && gaz > 0.15 && fz < -0.35 && !s.iceri) {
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
    if (merdiven && gaz > 0.15 && fz < -0.35 && (klavye ? t[i ? "Enter" : "e"] : s.tirman)) s.merdiven = merdiven;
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
    if (!engeller.some(e => Math.abs(e.h - s.y) < 0.06 && icinde(e, s.x, s.z))) s.y = Math.max(0, s.y - dt * 5);
  }

  function sahne() {
    O.oyuncular().forEach((k, i) => {
      const s = oyuncular[i], c = kameralar[i];
      k.kok.position.set(s.x, s.y, s.z); k.kok.rotation.y = s.yon + Math.PI;
      k.kok.visible = !s.iceri || evre === "sonuc";
      O.durusSifir(s.durus);
      const adim = Math.sin(O.zaman() * 12) * (s.yuruyor || 0) * 0.65;
      s.durus.lUst = adim; s.durus.rUst = -adim;
      if (s.merdiven) {
        s.durus.lKolX = -1.6 + adim;
        s.durus.rKolX = -1.6 - adim;
      }
      O.durusUygula(k, s.durus);
      const fx = Math.sin(s.yon), fz = Math.cos(s.yon);
      let geri = 5;
      while (geri > 0.5 && engeller.some(e => s.y + 2.3 < e.h && icinde(e, s.x - fx * geri, s.z - fz * geri, 0.2))) geri -= 0.5;
      c.poz.set(s.x - fx * geri, s.y + 2.6, s.z - fz * geri);
      c.bak.set(s.x + fx * 4, s.y + 1.1, s.z + fz * 4);
    });
    const etkin = evre === "ara" ? 1 - saklanan : saklanan;
    O.hPoz.copy(kameralar[etkin].poz); O.hBak.copy(kameralar[etkin].bak);
    O.ikiTakip(oyuncular[0], oyuncular[1], { hep: true, kameralar, etkin: evre === "sonuc" ? null : etkin });
    O.solYaz(adlar[0] + "  " + skor[0]);
    O.sagYaz(adlar[1] + "  " + skor[1]);
    if (evre !== "sonuc") {
      const saniye = Math.ceil(sure);
      O.durumYaz(adlar[etkin] + (evre === "saklan" ? " · Saklan " : " · Ara ") + Math.floor(saniye / 60) + ":" + String(saniye % 60).padStart(2, "0"));
    }
  }

  return {
    id: "saklambac", ad: "Saklambaç", ikiKisi: true, elSerbest: true, ayakGerek: true,
    ipucu: "Yerinde yürü ve yön değiştirmek için yana eğil. Merdivene doğru yürürken elini kaldır. Klavye: Ponçik W/A/D/E, Zıpır ↑/←/→/Enter.",
    kur() {
      grup = new THREE.Group(); grup.visible = false; O.sahne.add(grup);
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x999477, roughness: 1 }));
      zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; grup.add(zemin);
      const l = [];
      const turler = ["kulübe", "konteyner", "araba", "dolap", "kamyon"];
      const boyut = [[6, 5, 3.6], [4.7, 7, 3.25], [2.7, 5, 1.25], [2.1, 2, 2.6], [4, 8, 2.8]];
      const renkler = [0x96765a, 0x657e71, 0x9a6c59, 0x617b91, 0x8b845c];
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12, r = i % 2 ? 32 : 17;
        const j = i % turler.length;
        engel(l, turler[j], Math.sin(a) * r, Math.cos(a) * r, ...boyut[j], renkler[j]);
      }
      for (const s of [-1, 1]) {
        kutu(l, 0x777f71, 0, 1, s * 42, 85, 2, 0.7);
        kutu(l, 0x777f71, s * 42, 1, 0, 0.7, 2, 85);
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
