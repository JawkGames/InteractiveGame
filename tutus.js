// Interactive Game — TUTUŞ (v6.5): el bir şeyi gerçekten tutsun, ayak gerçekten bassın, sürücü koltuğa otursun. Bütün oyunların ortak sistemi (O.tut).
//   elTut(k, D, yan, P, { eksen, kutup })   : yan -1 sol / +1 sağ el, avuç içi dünya noktası P'ye gelir; eksen: tutulan çubuğun yönü (dünya), kutup: dirseğin baktığı yön (gövde uzayı)
//   ayakBas(k, D, yan, P)                   : ayak tabanı dünya noktası P'ye basar
//   direksiyonYap({ r })                    : dönen direksiyon (g: yerleştirilen, cark: dönen); direksiyonTut(k, D, d, don) iki eli simide koyar
//   bindir(k, arac)                         : çocuğu aracın sürücü yerine oturtur (arac.userData.surucu = { yer, olcek, direk, ... }); sur(k, s, D) her karede poz verir
// Sıra: önce D'ye gövde / kalça pozu yazılır, sonra bu işlevler kolu / bacağı D'ye yazar. Kol ölçüleri cocuk.js iskeletiyle aynıdır.
export default function tutusKur(O) {
  const { THREE, PI, p, birlestir } = O, V3 = THREE.Vector3, V = () => new V3();
  const UST_KOL = 0.30, AVUC = [0.026, 0.272], UST_BACAK = 0.40, TABAN = [0.428, 0.045], MENZIL = 0.57, sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
  const F = V(), S = V(), W = V(), E = V(), v = V(), u = V(), w = V(), pl = V(), ek = V(), bx = V(), by = V(), bz = V(), G = V(), ey = V(), hata = V(), m = new THREE.Matrix4(), mt = new THREE.Matrix4(), aci = new THREE.Euler(), nokta = V(), yonE = V(), dq = new THREE.Quaternion();

  function govdeHazir(k, D) {      // yalnız gereken dünya matrisleri
    k.kalca.position.y = O.KALCA_Y + D.kalcaY; k.govde.rotation.set(D.govdeX, D.govdeY, 0);
    k.kok.updateWorldMatrix(true, false); k.kalca.updateWorldMatrix(false, false); k.govde.updateWorldMatrix(false, false);
  }
  function elTut(k, D, yan, P, { eksen, kutup } = {}) {
    govdeHazir(k, D); const om = yan < 0 ? k.solOmuz : k.sagOmuz, t = yan < 0 ? "l" : "r";
    mt.copy(k.govde.matrixWorld).invert(); F.copy(P).applyMatrix4(mt); S.copy(om.position); W.copy(F); if (eksen) ek.copy(eksen).transformDirection(mt);
    let bukum = 0, burk = 0, acik = 0;
    for (let i = 0; i < 4; i++) {
      v.subVectors(W, S); const L2 = AVUC[1], d = sinirla(v.length(), 0.10, UST_KOL + L2 - 0.004); v.normalize();
      const a = (UST_KOL * UST_KOL + d * d - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, UST_KOL * UST_KOL - a * a));
      if (kutup) pl.set(kutup[0] * yan, kutup[1], kutup[2]); else pl.set(yan * 0.75, -0.75, 0.25); pl.addScaledVector(v, -pl.dot(v)).normalize();
      E.copy(v).multiplyScalar(a).addScaledVector(pl, h); u.copy(E).normalize(); w.copy(v).multiplyScalar(d).sub(E).normalize();
      bukum = Math.acos(sinirla(u.dot(w), -1, 1)); ey.copy(w); w.addScaledVector(u, -u.dot(w)); if (w.lengthSq() < 1e-6) w.copy(pl).negate(); w.normalize();
      by.copy(u).negate(); bz.copy(w).negate(); bx.crossVectors(by, bz);
      // ön kol eksenleri: x aynı, y = -ön kol yönü, z = x × y; avucu çubuğa çeviren burkulma
      G.crossVectors(bx, hata.copy(ey).negate()).normalize(); burk = 0;
      if (eksen) { burk = Math.atan2(ek.dot(bx), ek.dot(G)); if (burk > PI / 2) burk -= PI; else if (burk < -PI / 2) burk += PI; burk = sinirla(burk, -1.45, 1.45); }
      // avuç içi: bilekten -yan·x tarafında
      const c = Math.cos(burk), s = Math.sin(burk); hata.copy(E).add(S).addScaledVector(ey, L2).addScaledVector(bx, -yan * AVUC[0] * c).addScaledVector(G, yan * AVUC[0] * s);
      acik = hata.negate().add(F).length(); W.add(hata); if (v.subVectors(W, S).lengthSq() > MENZIL * MENZIL) W.copy(S).addScaledVector(v.normalize(), MENZIL);
    }
    m.makeBasis(bx, by, bz); aci.setFromRotationMatrix(m, "XYZ");
    D[t + "KolX"] = aci.x; D[t + "KolY"] = aci.y; D[t + "KolZ"] = aci.z; D[t + "DirX"] = bukum; D[t + "DirY"] = burk; D[t + "DirZ"] = 0; return acik;      // hedefe kalan açıklık (0: tam tutuyor)
  }
  function ayakBas(k, D, yan, P) {
    govdeHazir(k, D); const ust = yan < 0 ? k.solKalca : k.sagKalca, t = yan < 0 ? "l" : "r"; F.copy(P).applyMatrix4(mt.copy(k.kalca.matrixWorld).invert()).sub(ust.position);
    const L1 = UST_BACAK, L2 = Math.hypot(...TABAN), de = Math.atan2(TABAN[1], TABAN[0]), d = sinirla(F.length(), 0.25, L1 + L2 - 0.004), be = Math.acos(sinirla((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    const py = -(L1 + L2 * Math.cos(be)), pz = L2 * Math.sin(be), c = Math.asin(sinirla(F.x / -py, -0.9, 0.9));
    D[t + "Ust"] = Math.atan2(F.z, F.y) - Math.atan2(pz, Math.cos(c) * py); if (D[t + "Ust"] > PI) D[t + "Ust"] -= 2 * PI; else if (D[t + "Ust"] < -PI) D[t + "Ust"] += 2 * PI;
    D[t + "Alt"] = -(be + de); ust.rotation.z = c;
  }
  // Nesnenin yerel noktası / yönü ile tutma
  const nokta_ = (n, x, y, z) => n.localToWorld(nokta.set(x, y, z)), yon_ = (n, x, y, z) => yonE.set(x, y, z).transformDirection(n.matrixWorld);
  function nesneTut(k, D, yan, n, [x, y, z], [ex, ey_, ez], kutup) { n.updateWorldMatrix(true, false); yon_(n, ex, ey_, ez); elTut(k, D, yan, nokta_(n, x, y, z), { eksen: yonE, kutup }); }
  function nesneBas(k, D, yan, n, x, y, z) { n.updateWorldMatrix(true, false); ayakBas(k, D, yan, nokta_(n, x, y, z)); }

  let dirGeo = {};
  function direksiyonYap({ r = 0.17, kal = 0.020 } = {}) {
    const an = r + "/" + kal; dirGeo[an] ||= birlestir([
      ...O.yuz("kaucuk", p(new THREE.TorusGeometry(r, kal, 12, 40), 0x24262d, 0, 0, 0)),
      ...O.yuz("metal", ...[0, 2.2, -2.2].map(a => p(new THREE.BoxGeometry(0.026, r, 0.012), 0xc9d0d8, Math.sin(a + PI) * r * 0.5, Math.cos(a + PI) * r * 0.5, 0.006, 0, 0, -a)), p(new THREE.CylinderGeometry(r * 0.24, r * 0.28, 0.034, 22), 0x2b2e36, 0, 0, 0.004, PI / 2, 0, 0)),
      ...O.yuz("krom", p(new THREE.CylinderGeometry(r * 0.13, r * 0.13, 0.012, 18), 0xe8edf2, 0, 0, -0.016, PI / 2, 0, 0))]);
    const g = new THREE.Group(), cark = new THREE.Mesh(dirGeo[an], O.mPlastik); cark.castShadow = true; g.add(cark); return { g, cark, r };      // sürücüye bakan yüz: -z tersi (sürücü +z'de oturur)
  }
  function direksiyonTut(k, D, d, don = 0, kutup) { d.cark.rotation.z = -don; for (const y of [-1, 1]) { const a = y * 1.30; nesneTut(k, D, y, d.cark, [Math.sin(a) * d.r, Math.cos(a) * d.r, 0], [Math.cos(a), -Math.sin(a), 0], kutup); } }

  // Oturuş: uyluklar önde, dizden aşağı bükük
  function otur(k, D, { ust = 1.42, alt = 1.25, acik = 0.15, egim = -0.06 } = {}) { D.lUst = D.rUst = ust; D.lAlt = D.rAlt = -alt; D.govdeX = egim; k.solKalca.rotation.z = -acik; k.sagKalca.rotation.z = acik; }
  const surucuBul = a => { let q = null; a.traverse(o => { if (!q && o.userData.surucu) q = o.userData.surucu; }); return q; };
  function bindir(k, arac) { const q = surucuBul(arac); if (!q) return false; O.karakterTak(k, q.yer, 0, -O.KALCA_Y * q.olcek, 0, q.olcek, 0); k.binek = q; return true; }
  // yer: kalçanın geldiği nokta (önü -z). a: { olcek, otur: {...}, ayak: [x, y, z] (yer uzayında pedal) }
  function surucuYeri(arac, x, y, z, a = {}) { const yer = new THREE.Group(); yer.position.set(x, y, z); if (a.ters) yer.rotation.y = PI; arac.add(yer); return arac.userData.surucu = { yer, olcek: 0.8, ...a }; }
  function sur(k, D, dir = 0) {
    const q = k.binek; otur(k, D, q.otur); D.basY = -dir * 0.28; D.govdeY = -dir * 0.06;
    if (q.ayak) for (const y of [-1, 1]) nesneBas(k, D, y, q.yer, y * q.ayak[0], q.ayak[1], q.ayak[2]);
    if (q.bas) D.basX = q.bas;
    if (q.pedal) for (const y of [-1, 1]) nesneBas(k, D, y, q.pedal.n, y * q.pedal.y[0], q.pedal.y[1], q.pedal.y[2]);
    if (q.direk) direksiyonTut(k, D, q.direk, dir * 0.95, q.kutup);
    if (q.tutamak) for (const y of [-1, 1]) nesneTut(k, D, y, q.tutamak.n, [y * q.tutamak.y[0], q.tutamak.y[1], q.tutamak.y[2]], [y * q.tutamak.e[0], q.tutamak.e[1], q.tutamak.e[2]], q.kutup);
  }
  return { elTut, ayakBas, nesneTut, nesneBas, direksiyonYap, direksiyonTut, otur, bindir, surucuYeri, sur, nokta: nokta_ };
}
