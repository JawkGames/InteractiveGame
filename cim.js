// Interactive Game — ÇİM BİÇME (1 kişi) ve ÇİM SAVAŞI (2 kişi)
// Bahçedeki uzun çimleri oyuncak çim biçme traktörüyle biç. Dik dur: traktör gider. Yumruklar direksiyondur.
// 1 kişi: süre dolmadan bahçenin mümkün olduğunca çoğunu biç. 2 kişi: kendi renginle biçtiğin yer senin olur, rakibin biçtiği yeri yeniden biçip geri alabilirsin; süre bitince çok yer biçen kazanır.
import ortakKur from "./yeniOrtak.js";
export default function cimKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, konL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, takipKam, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 18, N = 96, HUCRE = YARI * 2 / N, AD = O.oyuncuAdlari;
  const BICILI = [0x97b34b, 0x41b595];
  const UZUN = [0x60763b, 0x84964b, 0x728941, 0x4c6634, 0x71834d];
  const ENGEL = [[-12, -11, 1.5, "agac"], [12, -11, 1.5, "agac"], [-12, 10, 1.5, "agac"], [12, 10, 1.5, "agac"], [0, 0, 2.0, "havuz"], [-6, -14, 1.5, "cicek"], [6, -14, 1.5, "cicek"], [-6, 14, 1.5, "cicek"], [6, 14, 1.5, "cicek"],
    [-5, 4.5, 0.7, "cuce"], [5, 4.5, 0.7, "cuce"], [-5, -4.5, 0.7, "cuce"], [5, -4.5, 0.7, "cuce"]];      // v5.153: banklar kalktı (arkasından geçilemiyordu)

  function traktorYap(renk) {
    const g = new THREE.Group(), l = [], par = [];
    l.push(p(O.govde([{ z: -1.22, w: 0.62, h: 0.22, y: 0.64 }, { z: -0.9, w: 0.7, h: 0.26, y: 0.63 }, { z: 0.4, w: 0.66, h: 0.24, y: 0.6 }, { z: 0.65, w: 0.5, h: 0.2, y: 0.6 }], { n: 5, adim: 12, seg: 28 }), renk, 0, 0, 0), p(O.govde([{ z: 0.2, w: 0.5, h: 0.24, y: 0.9 }, { z: 0.55, w: 0.56, h: 0.3, y: 0.88 }, { z: 1.15, w: 0.53, h: 0.27, y: 0.84 }, { z: 1.42, w: 0.42, h: 0.18, y: 0.77 }], { n: 3.4, adim: 16, seg: 32 }), renk, 0, 0, 0));      // yuvarlak gövde ve kaput
     l.push(...O.yuz("deri", p(O.yKutu(0.86, 0.14, 0.72, 0.05), 0x3a3d46, 0, 1.12, -0.52)));
    l.push(...O.yuz("deri", p(O.yKutu(0.86, 0.5, 0.16, 0.07), 0x2a2c33, 0, 1.38, -0.88, -0.12))); K.cevre.boruL(l, 0x3a3e46, 0, 1.08, 0.24, 0, 1.54, -0.12, 0.032);
    silL(l, R.gri, 0.45, 1.3, 1.0, 0.07, 0.6, 0, 0, 8);
    for (const sx of [-1, 1]) { K.cevre.tekerTak(g, sx * 0.85, 0.55, -0.9, 0.55, 0.4, 0xffcd2a, "arazi"); K.cevre.tekerTak(g, sx * 0.7, 0.32, 0.95, 0.32, 0.26, 0xffcd2a, "arazi"); kureL(par, 0xfff6c0, sx * 0.4, 0.88, 1.38, 0.13, 0.13, 0.06, 8); }
    kutu(l, R.gri, 0, 0.32, 1.7, 2.3, 0.2, 1.1); kutu(l, R.sari, 0, 0.45, 1.7, 2.3, 0.1, 1.1);
    for (const sx of [-1, 1]) silL(l, R.gri, sx * 0.9, 0.58, 1.0, 0.04, 0.6, PI / 2, 0, 6);
    kutu(l, 0x20374e, 0, 0.835, 1.405, 0.69, 0.32, 0.059);
    for (let i = 0; i < 6; i++) kutu(l, 0x8296b3, (i - 2.5) * 0.108, 0.83, 1.444, 0.041, 0.25, 0.038);
    for (const yan of [-1, 1]) {
      l.push(p(new THREE.TorusGeometry(0.62, 0.05, 10, 28, PI * 0.8).rotateZ(PI * 0.1).rotateY(PI / 2).scale(4.4, 1, 1), renk, yan * 0.84, 0.55, -0.9));
      kutu(l, 0x202d46, yan * 0.72, 0.63, -0.23, 0.42, 0.09, 0.68);
      kutu(l, 0xf6901c, yan * 1.01, 0.44, 1.68, 0.23, 0.11, 1.16);
      kutu(par, 0xff4530, yan * 0.66, 0.86, -1.28, 0.22, 0.12, 0.06);
    }
    for (const yan of [-1, 1]) {
      kutu(l, 0x255847, yan * 0.553, 0.93, 0.72, 0.046, 0.22, 0.53);
      for (let j = 0; j < 6; j++) kutu(l, 0x85bd48, yan * 0.583, 0.947, 0.52 + j * 0.080, 0.028, 0.135, 0.025);
      silL(l, 0x5f7686, yan * 0.947, 0.49, 1.73, 0.082, 0.073, 0, 0, 14);
      K.cevre.boruL(l, 0xf2b63b, yan * 0.22, 0.54, 1.25, yan * 0.97, 0.46, 1.57, 0.033);
    }
    { const d = O.tut.direksiyonYap({ r: 0.19 }); d.g.position.set(0, 1.58, -0.15); d.g.rotation.set(-0.75, PI, 0, "YXZ"); g.add(d.g); O.tut.surucuYeri(g, 0, 1.27, -0.56, { ters: true, olcek: 0.78, direk: d, otur: { ust: 1.4, alt: 1.3, acik: 0.2, egim: -0.12 } }); }
    K.cevre.arkaDonanim(l, 0, 0.67, -1.234, 1.29, 0xfab924);
    g.add(K.cevre.kaportaAg(l), ag(par, false, O.mParlak));
    const b = []; kutu(b, R.siyah, 0, 0, 0, 1.9, 0.04, 0.16); kutu(b, R.siyah, 0, 0, 0, 0.16, 0.04, 1.9); const bl = ag(b, false); bl.position.set(0, 0.27, 1.7); g.add(bl); g.userData.bl = bl;
    return g;
  }
  function oyun(iki) {
    let grup, araclar = [], kam = [], cimAg, sahip, sayac = [0, 0], toplam, sure, bitti, bitisT, bitirildi, kirli, ts = [0, 0], kalan;
    const kamB = [kamYeni(), kamYeni()];
    const cimMatris = new THREE.Matrix4(), cimRenk = new THREE.Color();
    function cimDurum(i, k) {
      const col = i % N, row = Math.floor(i / N);
      const x = -YARI + (col + 0.28 + (i * 7 % 9) / 22) * HUCRE;
      const z = -YARI + (row + 0.24 + (i * 13 % 11) / 23) * HUCRE;
      const boy = k === -2 ? 0 : k < 0 ? 0.75 + (i * 37 % 23) / 36 : 0.16 + i % 3 * 0.03;
      cimMatris.makeRotationY(i * 2.39996).scale(cimBoy.set(1, boy, 1)).setPosition(x, 0.031, z);
      cimAg.setMatrixAt(i, cimMatris);
      cimAg.setColorAt(i, cimRenk.set(k < 0 ? UZUN[i % 5] : iki ? O.aracRengi(k) : BICILI[k]));
    }
    const cimBoy = new THREE.Vector3();
    const citCali = (c, ax, az) => { const n = Math.round((YARI * 2 + 6) / 0.95); kutu(c, 0x2a6a2c, ax * (YARI + 2), 0.6, az * (YARI + 2), ax ? 0.8 : YARI * 2 + 5.4, 1.15, ax ? YARI * 2 + 5.4 : 0.8); for (let i = 0; i < n; i++) for (const y of [0.4, 1.05]) { const t = -YARI - 2.6 + i * 0.95; c.push(p(K.cevre.doga.tacKaba, [0x3f8f31, 0x55a338, 0x2f7a2c, 0x69b03f][(i * 3 + (y > 1 ? 1 : 0)) % 4], ax ? ax * (YARI + 2) : t, y, az ? az * (YARI + 2) : t, 0, i * 1.7, 0, ax ? 0.62 : 0.72, 0.56, ax ? 0.72 : 0.62)); } };      // budanmış yapraklı çit
    const dunya = K.cevre.kabaIle(dunyaKur);      // çevre süsleri hafif taç / kaya ile kurulur
    function dunyaKur(g) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(YARI * 2, YARI * 2), K.cevre.yuzey("cim", YARI * 2, YARI * 2, 0x829760));
      m.rotation.x = -PI / 2; m.position.y = 0.02; m.receiveShadow = true; g.add(m);
      // Her hücrede dört kıvrık yaprak. Bıçak geçince gövde kısalır ve saplar kalır.
      const gCim = new THREE.BufferGeometry(), yaprak = [], ucgen = [];
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.062, y = 0.33 + (i % 3) * 0.069, z = (i % 2 ? -1 : 1) * 0.068;
        const n = yaprak.length / 3, eg = (i - 1.5) * 0.061;
        yaprak.push(x - 0.025, 0, z, x + 0.025, 0, z, x + eg * 0.45 - 0.014, y * 0.62, z - 0.044,
          x + eg * 0.45 + 0.014, y * 0.62, z - 0.044, x + eg, y, z - 0.11);
        ucgen.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4);
      }
      gCim.setAttribute("position", new THREE.Float32BufferAttribute(yaprak, 3)); gCim.setIndex(ucgen); gCim.computeVertexNormals();
      cimAg = new THREE.InstancedMesh(gCim, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.19 }), N * N);
      cimAg.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      cimAg.receiveShadow = true; cimAg.frustumCulled = false; g.add(cimAg);
      // dış zemin + taş yol çerçevesi + çalı çiti
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), K.cevre.yuzey("cim", 300, 300, 0xb2be9b)); yer.rotation.x = -PI / 2; g.add(yer);
      const c = []; for (const [ax, az, w, d] of [[0, -1, YARI * 2 + 3, 1.4], [0, 1, YARI * 2 + 3, 1.4], [-1, 0, 1.4, YARI * 2 + 3], [1, 0, 1.4, YARI * 2 + 3]]) kutu(c, 0xd8cdb7, ax * (YARI + 0.75), 0.06, az * (YARI + 0.75), w, 0.12, d);
      for (const [ax, az, w, d] of [[0, -1, YARI * 2 + 6, 1.2], [0, 1, YARI * 2 + 6, 1.2], [-1, 0, 1.2, YARI * 2 + 6], [1, 0, 1.2, YARI * 2 + 6]]) K.cevre.kabaIle(citCali)(c, ax, az);
      g.add(K.cevre.parcaliAg(c, false, O.mPlastik, 20));
      const t = []; for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2, r = YARI + 9 + (i % 3) * 5; agacL(t, Math.cos(a) * r, Math.sin(a) * r, 1.3 + (i % 4) * 0.25); if (i % 3 === 0) caliL(t, Math.cos(a + 0.1) * (YARI + 5), Math.sin(a + 0.1) * (YARI + 5), 1.1); } g.add(K.cevre.parcaliAg(t, false, O.mPlastik, 24));
      ufukDekor(g, YARI + 12, "park");
      // bahçe ev: arkada
      const e = [];
      K.cevre.evL(e, 0, -YARI - 14, 15, 5.7, 8.5, 0xd7bd9a, 0x9d624b);
      g.add(ag(e, true, K.cevre.dogal));
      // engeller
      const o = [], gg = [];
      for (const [x, z, r, tip] of ENGEL) {
        if (tip === "agac") { agacL(o, x, z, 1.1); }
        else if (tip === "havuz") {      // taş çeşme: iki katlı, akan su
          o.push(p(new THREE.LatheGeometry([[0.01, 0.16], [1.78, 0.16], [1.82, 0.62], [1.86, 0.68], [2.06, 0.7], [2.12, 0.64], [2.06, 0.5], [2.02, 0.12], [2.16, 0.06], [2.16, 0]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 56), 0xe2d9c6, x, 0, z), p(new THREE.LatheGeometry([[0.4, 0.1], [0.3, 0.3], [0.17, 0.5], [0.16, 1.1], [0.26, 1.3], [0.9, 1.5], [1.0, 1.6], [0.94, 1.63], [0.3, 1.5], [0.12, 1.5], [0.1, 1.95], [0.36, 2.06], [0.42, 2.13], [0.01, 2.1]].map(([a, b]) => new THREE.Vector2(a, b)), 44), 0xd6ccb8, x, 0, z)); for (const q of o.slice(-2)) q.yuz = "tas";
          const sud = K.cevre.suDoku(1, 1), su = new THREE.Mesh(new THREE.PlaneGeometry(3.68, 3.68), K.cevre.suMalzeme(sud, { dalga: 0.6, derin: 0x2f9fc4, sig: 0x8fe0ee })), su2 = su.clone(); su.geometry = new THREE.CircleGeometry(1.84, 40); su.rotation.x = su2.rotation.x = -PI / 2; su.position.set(x, 0.55, z); su2.geometry = new THREE.CircleGeometry(0.93, 32); su2.position.set(x, 1.6, z); g.add(su, su2);
          const damla = []; for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; damla.push(...O.yuz("cam", p(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.cos(a) * 0.95, 1.6, Math.sin(a) * 0.95), new THREE.Vector3(Math.cos(a) * 1.22, 1.55, Math.sin(a) * 1.22), new THREE.Vector3(Math.cos(a) * 1.32, 0.56, Math.sin(a) * 1.32)), 10, 0.022, 6), 0xd8f4ff, x, 0, z))); } g.add(ag(damla, false)); }
        else if (tip === "cicek") {
          silL(o, 0x785642, x, 0.16, z, 1.67, 0.32, 0, 0, 24);
          silL(o, 0x463d2d, x, 0.332, z, 1.53, 0.056, 0, 0, 24);
          o.push(p(O.simit(1.58, 0.105, PI * 2, 28), 0xb79070, x, 0.33, z, PI/2, 0, 0));
          for (let i = 0; i < 18; i++) {
            const a = i * 2.39996, rr = 0.22 + i % 6 * 0.214, h = 0.43 + i % 5 * 0.116;
            const dx = x + Math.cos(a) * rr, dz = z + Math.sin(a) * rr;
            silL(o, 0x52723b, dx, 0.34 + h / 2, dz, 0.023, h, 0, 0, 7);
            for (const yan of [-1, 1]) o.push(p(kure(9), 0x66914d, dx + yan * 0.105, 0.36 + h * 0.44, dz, 0.35, a, yan * 0.42, 0.15, 0.037, 0.079));
            for (let j = 0; j < 6; j++) {
              const aci = j * PI / 3;
              o.push(p(kure(9), [0xec6c56, 0xf0c341, 0xd86599, 0xa176b9][i % 4], dx + Math.cos(aci) * 0.097, 0.34 + h, dz + Math.sin(aci) * 0.097, 0, -aci, 0, 0.098, 0.034, 0.05));
            }
            kureL(o, 0xafa046, dx, 0.38 + h, dz, 0.068, 0.045, 0.068, 10);
          }
        } else if (tip === "cuce") {
          kutu(o, 0x73736d, x, 0.08, z, 0.79, 0.16, 0.58);
          for (const yan of [-1, 1]) {
            kureL(o, 0x29292d, x + yan * 0.15, 0.22, z + 0.11, 0.137, 0.12, 0.23, 12);
            silL(o, 0x48556c, x + yan * 0.135, 0.38, z, 0.104, 0.32, 0, 0, 12);
            kureL(o, 0x3c6c9a, x + yan * 0.3, 0.66, z + 0.02, 0.12, 0.22, 0.12, 12);
            kureL(o, 0xe4ab7b, x + yan * 0.307, 0.52, z + 0.08, 0.074, 0.09, 0.08, 12);
          }
          kureL(o, 0x4479a8, x, 0.64, z, 0.29, 0.29, 0.24, 16);
          kutu(o, 0x473a34, x, 0.52, z + 0.184, 0.47, 0.09, 0.12);
          kutu(o, 0xd3a958, x, 0.53, z + 0.257, 0.115, 0.105, 0.04);
          kureL(o, 0xe8ac82, x, 1.03, z, 0.215, 0.23, 0.221, 18);
          kureL(o, 0xe3e2d6, x, 0.86, z + 0.135, 0.194, 0.221, 0.113, 17);
          kureL(o, 0xeeb48a, x, 0.998, z + 0.205, 0.071, 0.075, 0.079, 12);
          for (const yan of [-1, 1]) kureL(o, 0x42352c, x + yan * 0.087, 1.063, z + 0.193, 0.033, 0.035, 0.025, 10);
          koniL(o, 0xb53532, x, 1.403, z, 0.243, 0.53, 20);
          o.push(p(O.simit(0.229, 0.021, PI * 2, 22), 0xe15842, x, 1.15, z, PI / 2, 0, 0));
        }
        else if (tip === "bank") { kutu(o, R.ahsap, x, 0.55, z, 0.6, 0.12, 2.4); kutu(o, R.ahsap, x + (x > 0 ? 0.28 : -0.28), 0.95, z, 0.1, 0.7, 2.4); for (const dz of [-1, 1]) kutu(o, R.siyah, x, 0.28, z + dz * 1.0, 0.5, 0.56, 0.1); }
      }
      g.add(ag(o));
    }
    function bic(s, k) {
      const mx = s.x + Math.sin(s.a) * 1.7, mz = s.z + Math.cos(s.a) * 1.7, r = O.Z().kolay?1.72:O.Z().zor?1.09:1.35, rc = Math.ceil(r / HUCRE), c0 = Math.floor((mx + YARI) / HUCRE), r0 = Math.floor((mz + YARI) / HUCRE); let degisti = 0;
      for (let dr = -rc; dr <= rc; dr++) for (let dc = -rc; dc <= rc; dc++) {
        const col = c0 + dc, row = r0 + dr; if (col < 0 || row < 0 || col >= N || row >= N) continue;
        const cx = -YARI + (col + 0.5) * HUCRE, cz = -YARI + (row + 0.5) * HUCRE; if ((cx - mx) * (cx - mx) + (cz - mz) * (cz - mz) > r * r) continue;
        const i = row * N + col, eski = sahip[i]; if (eski === k || eski === -2) continue;
        if (eski >= 0) sayac[eski]--; sahip[i] = k; sayac[k]++; cimDurum(i, k); degisti++;
      }
      if (degisti) {
        cimAg.instanceMatrix.needsUpdate = cimAg.instanceColor.needsUpdate = true; if (Math.random() < 0.5) O.parAt(mx, 0.6, mz, 2, k ? 0x7fe8d0 : 0xa6e85c, 3, 0.09);
        const sm = O.zaman(); if (!s.bicT || sm - s.bicT > 0.16) { s.bicT = sm; O.cal("cimBic", 0.35, 0.92 + Math.random() * 0.2); }
      }
    }
    function yaz() {
      const y = i => Math.round(sayac[i] / toplam * 100), sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🟩 " + y(0) + "%"); O.sagYaz(AD[1] + " 🟦 " + y(1) + "%"); hud("⏱ " + sn); }
      else hud("⏱ " + sn + "   🌱 " + y(0) + "%");
    }
    function sahne_(dt) {
      const zm = O.zaman();
      araclar.forEach((s, i) => { s.g.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 25 + i) * 0.012 : 0, s.z); s.g.rotation.y = s.a; K.cevre.tekerDondur(s.g, s.v * dt); s.g.userData.bl.rotation.y += dt * 30; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => surucuDurus(k, araclar[i], i ? araclar[i].D : O.D));
      if (!iki) { kamAyarla(kamB[0], araclar[0], 8.5, 7.2, 6, 0.4); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamAyarla(kamB[0], araclar[0], 9, 7.6, 5, 0.4); kamAyarla(kamB[1], araclar[1], 9, 7.6, 5, 0.4); O.hPoz.set(0, 30, 24); O.hBak.set(0, 0, 0); O.ikiTakip({ x: araclar[0].x, z: araclar[0].z }, { x: araclar[1].x, z: araclar[1].z }, { y: 8, geri: 9, ileri: 5, hep: true, bol: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "cim2" : "cim", esi: iki ? "cim" : undefined, ad: "Çim Biçme", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün. Biçtiğin yer senin rengin olur; rakibin yerini yeniden biçip geri al. Süre bitince çok yer biçen kazanır" : "Dik dur: traktör gider, yumruklarınla dön. Süre dolmadan bahçenin çoğunu biç, ağaçlara ve çiçeklere çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Traktör sağa sola döner" },
        { tr: iki ? "Biçtiğin yer senin rengin olur" : "Uzun çimlerin üstünden geç, hepsini biç", a: PZ.onde, b: PZ.onde, efekt: iki ? "🟩🟦" : "🌾➡️🌱", sonuc: iki ? "Rakibin yerini yeniden biçerek geri al" : "Süre dolmadan çok yer biç" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); sahip = new Int8Array(N * N); araclar = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = traktorYap(iki ? O.boya(i) : 0x09953c); grup.add(s.g); araclar.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        // çimi sıfırla
        sahip.fill(-1); sayac = [0, 0];
        toplam = 0; for (let row = 0; row < N; row++) for (let col = 0; col < N; col++) { const cx = -YARI + (col + 0.5) * HUCRE, cz = -YARI + (row + 0.5) * HUCRE; if (ENGEL.some(([x, z, r]) => (cx - x) ** 2 + (cz - z) ** 2 < (r * 0.9) ** 2)) sahip[row * N + col] = -2; else toplam++; cimDurum(row * N + col, sahip[row * N + col]); }
        cimAg.instanceMatrix.needsUpdate = cimAg.instanceColor.needsUpdate = true;
        araclar.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 9 : -9) : 0, z: 15, a: PI, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } }));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => O.tut.bindir(k, araclar[i].g));
        const z = O.Z(); sure = iki ? 150 : (z.kolay ? 160 : z.zor ? 116 : 136);      bitti = false; bitirildi = false; bitisT = 0; O.fov(64); takipKam(); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 2 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); const y = i => Math.round(sayac[i] / toplam * 100); if (iki) { const k = sayac[0] === sayac[1] ? -1 : sayac[0] > sayac[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🟩 " + y(0) + "%  •  🟦 " + y(1) + "%" }); } else O.bitir(y(0) * 10, { baslik: T("Süre doldu!"), satir: "🌱 " + y(0) + "%" }); }
          return 0;
        }
        sure -= dt;
        araclar.forEach(s => {
          surus(s, dt, { vmax: iki ? 8.2 : 8.8, don: 1.7 }, iki);
          for (const [x, z, r] of ENGEL) { if (K.engelKay(s, x, z, r, dt, 1.0)) { if (s.v > 2.8 && (!s.carpT || O.zaman() - s.carpT > 0.5)) { s.carpT = O.zaman(); O.cal("aracCarp", 0.5); } } }
          K.alanKay(s, YARI - 1.2, YARI - 1.2, dt);
        });
        if (iki) { const a = araclar[0], b = araclar[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { const it = (2.4 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; if (Math.abs(a.v) + Math.abs(b.v) > 3 && (!a.acT || O.zaman() - a.acT > 0.5)) { a.acT = O.zaman(); O.cal("aracCarp", 0.5); } } }
        araclar.forEach((s, i) => bic(s, i));
        O.sesDongu("arabaMotor", 0.2, 0.6 + Math.abs(araclar[0].v) * 0.05);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      pozAra: true, poz(P, dt, ara) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(araclar[i], H, dt || 0.033, ara); }); }
        else girdiOku(araclar[0], P, dt || 0.033, ara);
      },
      onizle() {
        this.ac(); const a = araclar[0]; a.x = iki ? -7 : -4; a.z = 12; a.a = PI - 0.15; a.v = 6;
        for (let i = 0; i < 90; i++) { a.z -= 0.15; a.x += Math.sin(i * 0.09) * 0.09; a.a = PI + Math.cos(i * 0.09) * 0.4 - 0.2; bic(a, 0); if (iki) { const b = araclar[1]; b.x = 8 - Math.sin(i * 0.07) * 1.2; b.z = 14 - i * 0.12; b.a = PI + 0.05; bic(b, 1); } }
        sahne_(0.05); yaz();
      }
    };
  }
  return [oyun(false), oyun(true)];
}
