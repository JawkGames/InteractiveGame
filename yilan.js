// Interactive Game — KOBRA (1 kişi) ve KOBRA DÜELLOSU (2 kişi)   (v5.153)
// Tren oyununun yılan hâli: çim biçme bahçesinde (içi boş, yalnız çimen) kobra yılanı sür, yumurtaları topla, kuyruğun uzasın.
// Kafa küçük, kuyruk kısa başlar; gövde tek parça, yumuşak incelen bir boru (uç uca eklenmiş parçalar gibi durmaz).
// Sürüş trenle aynı: sağ ayağı sağa aç = ileri, yumruklar direksiyon. Kafanı kendi kuyruğuna çarparsan kuyruk oradan kopar.
// 2 kişi: süre yok, topladıkça uzarsınız; kafası rakibin gövdesine çarpan kaybeder.
import ortakKur from "./yeniOrtak.js";
export default function yilanKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, sinirla } = O;
  const { us, kutu, kureL, ag, grupYap, agacL, caliL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 18, AD = ["Ponçik", "Zıpır"], ADIM = 0.1, NR = 170, SP = 0.2, MAXBOY = NR * SP - 0.4, IZ = Math.ceil(MAXBOY / ADIM) + 30, M = 10;
  const BOY0 = 2.6, BOY_YEM = 1.1;      // başlangıç boyu, yumurta başına uzama (metre)
  const RENK = [{ sirt: 0x4d8f2f, bant: 0x2c5a1c, karin: 0xe6d98a, kaput: 0x3b7426, ic: 0xf0d77a }, { sirt: 0x2f7fc0, bant: 0x1b4f80, karin: 0xcfe8ff, kaput: 0x2566a3, ic: 0xbfe0ff }];

  // ---------- gövde: tek parça boru, her karede izden yeniden kurulur ----------
  function govdeYap(renk) {
    const n = NR * M, poz = new Float32Array(n * 3), rnk = new Float32Array(n * 3), idx = [];
    for (let r = 0; r < NR - 1; r++) for (let j = 0; j < M; j++) { const a = r * M + j, b = r * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(poz, 3)); g.setAttribute("color", new THREE.BufferAttribute(rnk, 3)); g.setIndex(idx);
    g.attributes.position.setUsage(THREE.DynamicDrawUsage);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.05 })); m.castShadow = true; m.frustumCulled = false;
    m.userData.renk = { sirt: new THREE.Color(renk.sirt), bant: new THREE.Color(renk.bant), karin: new THREE.Color(renk.karin) };
    return m;
  }
  function kafaYap(renk) {
    const g = new THREE.Group(), l = [];
    kureL(l, renk.sirt, 0, 0, 0.12, 0.27, 0.17, 0.36, 14); kureL(l, renk.karin, 0, -0.06, 0.14, 0.22, 0.1, 0.3, 12);      // baş (küçük)
    for (const sx of [-1, 1]) { kureL(l, 0xffd23f, sx * 0.17, 0.07, 0.26, 0.07, 0.07, 0.06, 10); kureL(l, R.siyah, sx * 0.2, 0.08, 0.29, 0.02, 0.055, 0.03, 6); kureL(l, R.siyah, sx * 0.07, 0.02, 0.46, 0.02, 0.02, 0.02, 6); }
    g.add(ag(l));
    // kobra kaputu: başın arkasında yassı, geniş, gözlük desenli
    const k = []; kureL(k, renk.kaput, 0, -0.12, -0.2, 0.62, 0.5, 0.1, 16); kureL(k, renk.ic, 0, -0.14, -0.14, 0.4, 0.36, 0.06, 14);
    for (const sx of [-1, 1]) { kureL(k, R.siyah, sx * 0.16, -0.06, -0.09, 0.08, 0.08, 0.03, 10); kureL(k, R.beyaz, sx * 0.16, -0.06, -0.075, 0.035, 0.035, 0.02, 8); }
    const kaput = ag(k); kaput.rotation.x = -0.25; g.add(kaput);
    const dil = []; kutu(dil, 0xe0283c, 0, -0.04, 0.6, 0.03, 0.015, 0.22); kutu(dil, 0xe0283c, -0.03, -0.04, 0.72, 0.02, 0.015, 0.08, 0.5); kutu(dil, 0xe0283c, 0.03, -0.04, 0.72, 0.02, 0.015, 0.08, -0.5);
    const d = ag(dil, false); g.add(d); g.userData.dil = d; g.userData.kaput = kaput;
    return g;
  }
  function yumurtaYap() {
    const l = []; kureL(l, 0xfff6e6, 0, 0.32, 0, 0.24, 0.32, 0.24, 12);
    for (let i = 0; i < 6; i++) { const a = i * 1.05, y = 0.22 + (i % 3) * 0.14; kureL(l, [0xff8fb5, 0x7cc8ff, 0xffd23f][i % 3], Math.cos(a) * 0.22, y, Math.sin(a) * 0.22, 0.06, 0.06, 0.03, 6); }
    return ag(l);
  }
  // iz: kafanın geçtiği noktalar (ADIM aralıklı); 0 = kafa
  function izBaslat(s) { s.iz = Array.from({ length: IZ }, (_, k) => [s.x - Math.sin(s.a) * k * ADIM, s.z - Math.cos(s.a) * k * ADIM]); }
  function izKaydet(s) {
    let [x, z] = s.iz[0], d = Math.hypot(s.x - x, s.z - z); if (d < ADIM) return;
    const dx = (s.x - x) / d * ADIM, dz = (s.z - z) / d * ADIM;
    while (d >= ADIM) { x += dx; z += dz; d -= ADIM; s.iz.pop(); s.iz.unshift([x, z]); }
  }
  const izNokta = (s, uz, o) => { const f = Math.min(IZ - 2, uz / ADIM), k = Math.floor(f), t = f - k, a = s.iz[k], b = s.iz[k + 1]; o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; return o; };
  const YUK = 0.75, YUK_UZ = 1.3;      // kobra duruşu: gövdenin ön kısmı yerden kalkık
  const kalkik = d => d < YUK_UZ ? YUK * (Math.cos(d / YUK_UZ * PI) + 1) / 2 : 0;
  function govdeKur(s, zm) {
    const g = s.govde.geometry, pa = g.attributes.position.array, ca = g.attributes.color.array, rn = s.govde.userData.renk, P = [0, 0], Q = [0, 0], c = new THREE.Color();
    const boy = s.boy;
    for (let r = 0; r < NR; r++) {
      const d = Math.min(boy, r * SP + 0.05), f = d / boy;
      izNokta(s, d, P); izNokta(s, d + 0.15, Q);
      let tx = P[0] - Q[0], tz = P[1] - Q[1]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;      // ileri (kafaya doğru)
      const rx = tz, rz = -tx;      // sağ
      let rad = 0.27 * (d < 0.45 ? 0.72 + d * 0.62 : 1) * (f > 0.55 ? Math.max(0.06, 1 - (f - 0.55) / 0.45 * 0.94) : 1);
      if (r * SP + 0.05 > boy) rad = 0.015;
      const kal = Math.sin(d * 2.2 - zm * 7) * 0.08 * (1 - f) * (d > 0.8 ? 1 : 0);      // yılan kıvrılması
      const y = rad + kalkik(d), cx = P[0] + rx * kal, cz = P[1] + rz * kal;
      const bant = 0.5 + 0.5 * Math.sin(d * 5.2);
      for (let j = 0; j < M; j++) {
        const th = j / M * PI * 2, cs = Math.cos(th), sn = Math.sin(th), i = (r * M + j) * 3;
        pa[i] = cx + rx * cs * rad; pa[i + 1] = y + sn * rad * 0.82; pa[i + 2] = cz + rz * cs * rad;
        if (sn < -0.25) c.copy(rn.karin); else c.copy(rn.sirt).lerp(rn.bant, bant * bant * 0.85);
        ca[i] = c.r; ca[i + 1] = c.g; ca[i + 2] = c.b;
      }
    }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    // kafa: izin başında, kalkık boynun ucunda
    izNokta(s, 0, P); izNokta(s, 0.25, Q);
    s.kafa.position.set(P[0], YUK + 0.27, P[1]); s.kafa.rotation.set(0, Math.atan2(P[0] - Q[0], P[1] - Q[1]), 0);
    s.kafa.userData.dil.visible = Math.sin(zm * 3 + s.idx) > 0.55; s.kafa.userData.dil.scale.z = 0.6 + 0.4 * Math.abs(Math.sin(zm * 20));
    s.kafa.userData.kaput.scale.setScalar(Math.min(1, 0.7 + boy * 0.05));
    // binici: boynun arkasında, gövdenin üstünde
    const bd = Math.min(boy * 0.55, 2.0); izNokta(s, bd, P); izNokta(s, bd - 0.3, Q);
    s.binek.position.set(P[0], 0.5, P[1]); s.binek.rotation.y = Math.atan2(Q[0] - P[0], Q[1] - P[1]);
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], yumurtalar = [], sure, bitti, bitisT, bitirildi, kaybeden = -1, mesaj = "", mesajT = 0;
    function dunya(g) {
      const cim = new THREE.Mesh(new THREE.PlaneGeometry(YARI * 2, YARI * 2), K.cevre.yuzey("cim", YARI * 2, YARI * 2, 0x7fa45a)); cim.rotation.x = -PI / 2; cim.position.y = 0.02; cim.receiveShadow = true; g.add(cim);
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), K.cevre.yuzey("cim", 300, 300, 0xb2be9b)); yer.rotation.x = -PI / 2; g.add(yer);
      const c = [];
      for (const [ax, az, w, d] of [[0, -1, YARI * 2 + 3, 1.4], [0, 1, YARI * 2 + 3, 1.4], [-1, 0, 1.4, YARI * 2 + 3], [1, 0, 1.4, YARI * 2 + 3]]) kutu(c, 0xd8cdb7, ax * (YARI + 0.75), 0.06, az * (YARI + 0.75), w, 0.12, d);
      for (const [ax, az, w, d] of [[0, -1, YARI * 2 + 6, 1.2], [0, 1, YARI * 2 + 6, 1.2], [-1, 0, 1.2, YARI * 2 + 6], [1, 0, 1.2, YARI * 2 + 6]]) { kutu(c, 0x2f8f43, ax * (YARI + 2), 0.7, az * (YARI + 2), w, 1.4, d); for (let i = 0; i < 18; i++) { const t = -YARI - 2 + i * 2.4; kureL(c, i % 2 ? 0x3da251 : 0x2b8a40, ax ? ax * (YARI + 2) : t, 1.45, az ? az * (YARI + 2) : t, 0.85, 0.5, 0.85, 8); } }
      g.add(ag(c, false));
      const t = []; for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2, r = YARI + 9 + (i % 3) * 5; agacL(t, Math.cos(a) * r, Math.sin(a) * r, 1.3 + (i % 4) * 0.25); if (i % 3 === 0) caliL(t, Math.cos(a + 0.1) * (YARI + 5), Math.sin(a + 0.1) * (YARI + 5), 1.1); } g.add(ag(t, false));
      ufukDekor(g, YARI + 12, "park");
      const e = []; K.cevre.evL(e, 0, -YARI - 14, 15, 5.7, 8.5, 0xd7bd9a, 0x9d624b); g.add(ag(e, true, K.cevre.dogal));
    }
    function yilanKurIc(i) {
      const s = oyuncuYeni(i), r = RENK[iki ? i : 0];
      s.govde = govdeYap(r); grup.add(s.govde); s.kafa = kafaYap(r); grup.add(s.kafa); s.binek = new THREE.Group(); grup.add(s.binek);
      return s;
    }
    function sifirla(s, i) {
      Object.assign(s, { x: iki ? (i ? 7 : -7) : 0, z: 10, a: PI, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, boy: BOY0, hedefBoy: BOY0, yem: 0, sersem: 0, tisT: 1.5 + i * 1.4, en: { onc: null, e: 0 } });
      izBaslat(s);
    }
    const rastgele = () => [(Math.random() - 0.5) * 2 * (YARI - 2), (Math.random() - 0.5) * 2 * (YARI - 2)];
    function yumurtaKoy(y) {
      for (let d = 0; d < 20; d++) { const [x, z] = rastgele(); if (ks.every(s => Math.hypot(s.x - x, s.z - z) > 4)) { y.x = x; y.z = z; break; } }
      y.canli = true; y.m.visible = true; y.m.position.set(y.x, 0, y.z); y.t = 0;
    }
    function yaz() {
      if (iki) { O.solYaz(AD[0] + " 🥚 " + ks[0].yem); O.sagYaz(AD[1] + " 🥚 " + ks[1].yem); hud(mesajT > 0 ? mesaj : ""); }
      else hud("⏱ " + Math.max(0, Math.ceil(sure)) + "   🐍 " + ks[0].yem + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach(s => govdeKur(s, zm));
      yumurtalar.forEach((y, i) => { if (y.canli) { y.t += dt; y.m.position.y = Math.abs(Math.sin(zm * 2.4 + i)) * 0.12; y.m.rotation.y += dt; y.m.scale.setScalar(Math.min(1, y.t * 3)); } });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], ks[0], 8.5, 7.2, 6, 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], s, 8.5, 7.4, 5, 0.6)); O.hPoz.set(0, 34, 26); O.hBak.set(0, 0, 0); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 8, geri: 8.5, ileri: 5, hep: true, bol: true, kameralar: kamB }); }
    }
    // kafa bir gövdeye değdi mi? (bas: kontrolün başladığı uzaklık; kendi gövdesinde boyun hariç)
    function degdi(bas, s, govdeSahibi) {
      const P = [0, 0]; for (let d = bas; d < govdeSahibi.boy - 0.25; d += 0.2) { izNokta(govdeSahibi, d, P); if ((s.x - P[0]) ** 2 + (s.z - P[1]) ** 2 < 0.42 * 0.42) return d; }
      return -1;
    }
    return {
      id: iki ? "yilan2" : "yilan", esi: iki ? "yilan" : undefined, ad: iki ? "Kobra Düellosu" : "Kobra", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Ayağınızı açarak gidin, yumruklarla dönün. Yumurtaları toplayıp kuyruğunuzu uzatın. Kafasıyla rakibin gövdesine çarpan kaybeder" : "Ayağını açarak git, yumruklarınla dön. Yumurtaları topla, kobranın kuyruğu uzasın. Kendi kuyruğuna çarparsan kuyruk oradan kopar",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: kobra ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🐍💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Kobra sağa sola döner" },
        { tr: "Yumurtaları topla: kuyruğun uzar", a: PZ.onde, b: PZ.onde, efekt: "🥚➡️🐍", sonuc: "" },
        { tr: iki ? "Rakibin gövdesine çarpma" : "Kendi kuyruğuna çarpma", a: PZ.onde, b: PZ.onde, efekt: "🐍💥", sonuc: iki ? "Kafası rakibin gövdesine çarpan kaybeder" : "Çarparsan kuyruk oradan kopar" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(yilanKurIc(i));
        yumurtalar = []; for (let i = 0; i < 22; i++) { const m = yumurtaYap(); m.visible = false; grup.add(m); yumurtalar.push({ m, x: 0, z: 0, canli: false, t: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); ks.forEach((s, i) => sifirla(s, i));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].binek, 0, 0.05, 0, 0.36, PI)); ch.forEach(q => { q.kok.visible = false; });      // v5.154: bu oyunda çocuk görünmez, yalnız araç
        yumurtalar.forEach((y, i) => { y.canli = false; y.m.visible = false; if (i < (iki ? 16 : 12)) yumurtaKoy(y); });
        const z = O.Z(); sure = iki ? 0 : (z.kolay ? 150 : z.zor ? 100 : 120); kaybeden = -1; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true; const n = ks.map(s => s.yem);
            if (iki) { const k = kaybeden >= 0 ? 1 - kaybeden : n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: (kaybeden >= 0 ? "💥 " + AD[kaybeden] + " " + T("çarptı!") + "   " : "") + "🥚 " + n[0] + "  •  🥚 " + n[1] }); }
            else O.bitir(n[0] * 10, { baslik: T("Süre doldu!"), satir: "🐍 " + n[0] });
          }
          return 0;
        }
        if (!iki) sure -= dt; mesajT = Math.max(0, mesajT - dt);
        ks.forEach(s => {
          s.sersem = Math.max(0, s.sersem - dt);
          surus(s, dt, { vmax: (iki ? 6.2 : 6.6) * (s.sersem > 0 ? 0.45 : 1), don: 2.0 }, iki);
          K.alanKay(s, YARI - 1, YARI - 1, dt);      // kenarda takılmaz: burnu içeri bükülür
          izKaydet(s);
          s.boy += (s.hedefBoy - s.boy) * us(dt, 2.2);      // yavaş yavaş uzar
          s.tisT = (s.tisT || 0) - dt;
          if (s.tisT <= 0 && s.v > 1.2) { s.tisT = 3.6 + Math.random() * 2.4; O.cal("yilanTisla", 0.36, 0.94 + Math.random() * 0.16); }
        });
        ks.forEach((s, i) => {
          yumurtalar.forEach(y => {
            if (!y.canli || Math.hypot(s.x - y.x, s.z - y.z) > 1.05) return;
            y.canli = false; y.m.visible = false; s.yem++; s.hedefBoy = Math.min(MAXBOY, BOY0 + s.yem * BOY_YEM);
            O.cal("yilanYe", 0.7, 0.94 + Math.min(s.yem, 14) * 0.02); O.parAt(y.x, 0.6, y.z, 8, 0xffd23f, 3, 0.1);
          });
          if (s.sersem <= 0) {      // kendi kuyruğu: oradan kopar
            const d = degdi(1.8, s, s);
            if (d > 0) { const yeni = Math.max(BOY0, d - 0.4), kayip = Math.round((s.hedefBoy - yeni) / BOY_YEM); s.hedefBoy = yeni; s.boy = Math.min(s.boy, yeni + 0.3); s.yem = Math.max(0, s.yem - kayip); s.sersem = 1.0; O.cal("kuyrukKop", 0.7); const P = izNokta(s, d, [0, 0]); O.parAt(P[0], 0.5, P[1], 12, 0x9be15d, 4, 0.12); mesaj = (iki ? AD[i] + ": " : "") + "✂️ " + T("Kuyruk koptu!"); mesajT = 1.2; }
          }
          if (iki && !bitti) {      // kafası rakibin gövdesine çarpan kaybeder
            const o = ks[1 - i];
            if (degdi(0.6, s, o) > 0) { kaybeden = i; bitti = true; bitisT = 0; s.v = 0; O.cal("kaybet", 0.7); O.cal("kuyrukKop", 0.75); O.parAt(s.x, 0.8, s.z, 18, 0xff5a3d, 5, 0.14); mesaj = "💥 " + AD[i] + " " + T("çarptı!"); mesajT = 3; }
          }
        });
        if (iki) { const a = ks[0], b = ks[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 1.0) { const it = (1.0 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }      // kafa kafaya: itişir
        if (yumurtalar.filter(y => y.canli).length < (iki ? 16 : 12)) { const y = yumurtalar.find(q => !q.canli); if (y && Math.random() < dt * 1.5) yumurtaKoy(y); }
        if (!iki && sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() {
        this.ac();
        ks.forEach((s, i) => { s.yem = 6; s.boy = s.hedefBoy = BOY0 + 6 * BOY_YEM; s.x = (iki ? (i ? 5 : -5) : 2); s.z = 2; s.a = PI; izBaslat(s); for (let k = 0; k < 120; k++) { s.a += Math.sin(k * 0.05) * 0.03; s.x += Math.sin(s.a) * 0.1; s.z += Math.cos(s.a) * 0.1; izKaydet(s); } });
        yumurtalar.slice(0, 6).forEach((y, i) => { y.canli = true; y.m.visible = true; y.t = 1; y.x = -4 + i * 1.8; y.z = -6 + (i % 2) * 2; y.m.position.set(y.x, 0, y.z); });
        sahne_(0.05); yaz();
        if (!iki) { const s = ks[0]; O.hPoz.set(s.x - Math.sin(s.a) * 5, 4.2, s.z - Math.cos(s.a) * 5); O.hBak.set(s.x + Math.sin(s.a) * 3, 0, s.z + Math.cos(s.a) * 3); } else { O.hPoz.set(0, 15, 13); O.hBak.set(0, 0, -1); }      // kart resmi: yakın
      }
    };
  }
  return [oyun(false), oyun(true)];
}
