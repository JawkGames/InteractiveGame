// Interactive Game — TEST MODU (oyun değil): arka planda kameranın gördüğü görüntü (ayna, tam ekran) ya da bomboş beyaz oda;
// oyuncak oyuncunun ÜSTÜNE oturur ve kameranın okuduğu her şeyi taklit eder: kollar (derinlikle: kameraya uzanma / yumruk),
// bacaklar (vucut.js), yer / boy, gövde (omuz ortası → kalça ortası çizgisi: yana yatma + öne / geriye eğilme + dönüş), baş.
// Üstünde iskelet çizgileri (el noktaları kameraya yaklaştıkça büyür, kızarır) ve sol altta okunan açılar / derinlik.
// Sahnedeki başka hiçbir şey görünmez: oyuncunun önüne nesne geçmez. İki eli başın üstüne kaldırıp indirmek yeniden ortalar.
// Menüde görünmez (gizli: true), ana ekrandaki sağ üst 🧪 düğmesiyle açılır.
import vucutKur from "./vucut.js";
export default function testKur(O, Y) {
  const { THREE, PI, sinirla } = O;
  const { us, grupYap } = Y;
  const V = vucutKur(O, Y);
  const KAM_Y = 1.5, KAM_Z = 8, PERDE_Z = -6;      // kamera dümdüz ileri bakar; video perdesi oyuncağın arkasında
  const GOVDE = 0.47, KALCA_Y = 0.84;               // oyuncağın kalçadan omza boyu, kalça yüksekliği (cocuk.js)
  const DER = 1.0;                                  // MediaPipe z (derinlik) kazancı: x ile kabaca aynı ölçekte
  const YUM_HIZ = 2.6, YUM_ACI = 0.6;               // yumruk: bilek kameraya (omuz genişliği / sn) bu hızla yaklaşıp kol bu açıdan fazla öne uzanınca
  let grup, o, perde, perdeMat, perdeDoku = null, iskelet, ctx, ipucu, ipT = 0, gosterge, dugme, beyaz = false;
  let gizli = [], eskiSis = null, eskiArka = null, eskiOnce = null;
  const st = {}, kol = [{ yt: 0, oz: null, yumT: 0, aci: 0 }, { yt: 0, oz: null, yumT: 0, aci: 0 }];
  const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), YY = new THREE.Vector3(0, 1, 0);
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), wp = new THREE.Vector3();
  try { beyaz = localStorage.getItem("ig_test_beyaz") === "1"; } catch (e) {}

  // ---------------------------------- GÖRÜNTÜ ↔ DÜNYA ----------------------------------
  // P koordinatı (u: 0..1 ayna, v: 0..1) → ekran (NDC) → oyuncağın durduğu z = 0 düzlemi. Video ekranı "kaplar" (taşan kısım kırpılır).
  function kaplama() {
    const vid = document.getElementById("video"), va = vid && vid.videoWidth ? vid.videoWidth / vid.videoHeight : 4 / 3, ea = O.kamera.aspect;
    return va > ea ? { sx: va / ea, sy: 1 } : { sx: 1, sy: ea / va };      // video genişliğinin / yüksekliğinin ekrana oranı
  }
  function ndc(u, v, k) { return [(u - 0.5) * 2 * k.sx, -(v - 0.5) * 2 * k.sy]; }
  const yarim = () => KAM_Z * Math.tan(O.kamera.fov * PI / 360);
  function dunya(u, v, k) { const yh = yarim(), [x, y] = ndc(u, v, k); return [x * yh * O.kamera.aspect, KAM_Y + y * yh]; }
  const birimU = k => 2 * k.sx * yarim() * O.kamera.aspect;      // görüntüde 1 birim u (ve MediaPipe z) = bu kadar dünya birimi
  function perdeYerlestir(k) {
    const d = KAM_Z - PERDE_Z, yh = d * Math.tan(O.kamera.fov * PI / 360);
    perde.scale.set(2 * yh * O.kamera.aspect * k.sx * (beyaz ? 4 : 1), 2 * yh * k.sy * (beyaz ? 4 : 1), 1); perde.position.set(0, KAM_Y, PERDE_Z);
  }

  // ---------------------------------- TABAN (düz duruş) ----------------------------------
  // Eğilme / baş / bacak boyları oyuncunun DÜZ DURUŞUNDA ölçülen tabana göre okunur (omuz genişliğine oranla: uzaklıktan bağımsız).
  // Taban: açılışta ilk ~0.7 sn; iki el başın üstünde tutulup indirilince; kameraya yaklaşıp uzaklaşınca (omuz genişliği %28 değişip 1.2 sn kalırsa).
  const TOP_KARE = 20;
  let taban = null, top = null, yukT = 0, isaret = false, uzakT = 0;
  function bacakBoy(H, diz, ayak, yon) {
    if (!(H.kalcaG > 0.5 && diz.g > 0.5 && ayak.g > 0.5)) return null;
    const w = 1 / (H.oran || 1), hx = H.kalcaX + yon * 0.28 * H.gen;
    return [Math.hypot(diz.x - hx, (diz.y - H.kalcaY) * w), Math.hypot(ayak.x - diz.x, (ayak.y - diz.y) * w)];
  }
  function olc(P) {
    const g = P.gen || 0.2, m = { g, n: (P.bx - P.ox) / g, hb: (P.oy - P.by) / g, z: ((P.sol.sz || 0) + (P.sag.sz || 0)) / 2 / g };
    if (P.kalcaG > 0.5) m.r = Math.hypot((P.kalcaX - P.ox) * (P.oran || 1), P.kalcaY - P.oy) / g;      // omuz ortası → kalça ortası: yana yatınca kısalmaz
    const bl = bacakBoy(P, P.dizSol, P.ayakSol, -1), br = bacakBoy(P, P.dizSag, P.ayakSag, 1), b = bl && br ? [(bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2] : bl || br;
    if (b) { m.lu = b[0] / g; m.la = b[1] / g; }
    return m;
  }
  function topla(m) {
    for (const k in m) { top.t[k] = (top.t[k] || 0) + m[k]; top.n[k] = (top.n[k] || 0) + 1; }
    if (++top.say >= TOP_KARE) { taban = {}; for (const k in top.t) if (top.n[k] >= TOP_KARE * 0.5) taban[k] = top.t[k] / top.n[k]; top = null; ipYaz(O.t("Ortalandı") + " ✓", 1.6); }
  }
  function tabanBasla() { top = { t: {}, n: {}, say: 0 }; uzakT = 0; }
  function ipYaz(y, sure) { if (!ipucu) return; ipucu.textContent = y; ipT = sure || 0; }

  // ---------------------------------- OKUMA ----------------------------------
  const yum = (k, v, dt, h = 10) => (st[k] = st[k] === undefined ? v : st[k] + (v - st[k]) * us(dt, h));
  const olu = (v, e) => Math.abs(v) < e ? 0 : v - Math.sign(v) * e;
  function oku(P, dt) {
    st.P = P;
    const m = olc(P);
    // bacak boyları tabandan (uzaklığa göre ölçeklenir): yakından / uzaktan bakınca bacaklar "kalkmış" sanılmaz
    if (taban && taban.lu) { o.refU = taban.lu * m.g; o.refA = taban.la * m.g; }
    V.vucutOku(P, o);
    // iki el başın üstünde tutulup indirilince: yeniden ortala
    const yukari = P.sol.g > 0.5 && P.sag.g > 0.5 && P.sol.y < P.by && P.sag.y < P.by;
    yukT = yukari ? yukT + dt : 0; if (yukT > 0.7 && !isaret) { isaret = true; ipYaz("🙌 " + O.t("Ellerini indir, dik dur"), 0); }
    if (!yukari && isaret) { isaret = false; tabanBasla(); }
    if (!taban && !top) tabanBasla();
    if (top) { if (!yukari) topla(m); }
    else if (taban) { uzakT = Math.abs(m.g / taban.g - 1) > 0.28 ? uzakT + dt : 0; if (uzakT > 1.2) tabanBasla(); }
    const T_ = taban || m, s = taban ? 1 : 0, kalcaVar = P.kalcaG > 0.5;

    // ÖNE / GERİYE EĞİLME iki yoldan: (1) omuz-kalça çizgisi tabana göre kısalır (kameraya doğru eğilince boy görüntüde kısalır),
    // (2) derinlik: MediaPipe omuz z'si kalça ortasına göredir; omuzlar kameraya yaklaşınca öne, uzaklaşınca geriye.
    const eZ = T_.z !== undefined ? Math.atan2(-(m.z - T_.z) * DER, Math.max(0.6, (T_.r || 1.2) / (P.oran || 1))) : 0;
    const eF = m.r !== undefined && T_.r ? Math.max(0, Math.acos(sinirla(m.r / T_.r, 0, 1)) - 0.12) : 0;
    const egil = kalcaVar ? (eZ < -0.12 ? -1 : 1) * Math.max(eF, Math.abs(eZ) * 0.6) : eZ * 0.9;
    // gövde dönüşü: omuzların derinlik (z) farkı
    const don = (P.sol.sz || P.sag.sz) ? sinirla(Math.atan2((P.sag.sz - P.sol.sz) * DER, Math.max(0.02, (P.sag.sx - P.sol.sx))), -1.2, 1.2) : 0;
    // baş: burnun omuz ortasına göre kayması / yüksekliği (tabana göre; kol kaldırırken omuz noktası oynadığı için ölü bölge geniş)
    const basY = sinirla(olu(m.n - T_.n, 0.07) * 2.6, -1.2, 1.2), basX = sinirla(olu(m.hb - T_.hb, 0.06) * 2.2, -0.8, 0.8);
    yum("egil", sinirla(egil * s, -0.7, 1.45), dt); yum("eZ", eZ * s, dt); yum("don", don * 0.8, dt, 8); yum("basY", basY * s, dt); yum("basX", basX * s, dt);

    // GÖVDE ÇİZGİSİ dünyada: kalça ortası → omuz ortası (görüntüdeki açı = yana yatma; ne kadar eğikse o kadar yatar, sınır yok)
    const k = kaplama(), r = m.r !== undefined ? m.r : (T_.r || 1.1);
    const [ox, oyy] = dunya(P.ox, P.oy, k);
    const [kx, ky] = kalcaVar ? dunya(P.kalcaX, P.kalcaY, k) : dunya(P.ox, P.oy + r * m.g, k);
    const L = Math.hypot(ox - kx, oyy - ky), boy = L / Math.max(0.35, Math.cos(Math.min(1.2, Math.abs(st.egil || 0))));      // eğilince görünen gövde kısalır: gerçek boy
    yum("S", sinirla(boy / GOVDE, 0.3, 6), dt, 4); yum("x", kx, dt, 14); yum("y", ky, dt, 14);
    yum("gx", kalcaVar ? (ox - kx) / Math.max(1e-3, L) : 0, dt, 12); yum("gy", kalcaVar ? (oyy - ky) / Math.max(1e-3, L) : 1, dt, 12);

    // KOLLAR derinlikle: omuz → dirsek → bilek 3B yönleri (x, y görüntüden; z MediaPipe derinliğinden). Kameraya uzanan kol öne gelir.
    const bu = birimU(k);
    [P.sol, P.sag].forEach((h, i) => {
      const c = kol[i], gor = h.g > 0.5 && (h.ez || h.z || h.sz);
      c.gor = !!gor; if (!gor) { c.oz = null; return; }
      const [sx, sy] = dunya(h.sx, h.sy, k), [ex, ey] = dunya(h.ex, h.ey, k), [bx, by] = dunya(h.x, h.y, k);
      const ust = [ex - sx, ey - sy, -(h.ez - h.sz) * bu * DER], alt = [bx - ex, by - ey, -(h.z - h.ez) * bu * DER];
      for (let j = 0; j < 3; j++) { yum("u" + i + j, ust[j], dt, 12); yum("a" + i + j, alt[j], dt, 12); }
      // öne uzanma açısı (bütün kol): bilek omzun ne kadar önünde
      const on = -(h.z - h.sz) * bu * DER, yan = Math.hypot(bx - sx, by - sy);
      c.aci = c.aci + (Math.atan2(on, Math.max(1e-3, yan)) - c.aci) * us(dt, 10);
      // yumruk: bilek kameraya hızla yaklaşıyor ve kol öne uzanmış
      const zN = (h.z - h.sz) / (P.gen || 0.2);
      if (c.oz !== null) { const hiz = (c.oz - zN) / Math.max(dt, 0.016); if (hiz > YUM_HIZ && c.aci > YUM_ACI && c.yumT <= 0) c.yumT = 0.6; }
      c.oz = zN;
    });
  }
  // vucut.js duruşuna eklenenler: baş. Gövde ve kollar sahne_'de 3B yönlerden yazılır. Kalça yüksekliğini görüntü belirler.
  function durusEk(Dd) { Dd.govdeX = 0; Dd.govdeY = 0; Dd.basY = st.basY || 0; Dd.basX = st.basX || 0; Dd.kalcaY = 0; }

  // Gövdeyi ve kolları dünya yönlerine çevirir (oyuncak bize dönük: ayna)
  function yonYaz(K) {
    // gövde: kalça → omuz yönü (yana yatma görüntüden, öne eğilme derinlikten), sonra kendi ekseninde dönüş
    const eg = st.egil || 0, gx = st.gx ?? 0, gy = st.gy ?? 1;
    v1.set(gx * Math.cos(eg), gy * Math.cos(eg), Math.sin(eg)).normalize();
    K.kalca.updateMatrixWorld(true); K.kalca.getWorldQuaternion(q1).invert();
    v1.applyQuaternion(q1).normalize();
    K.govde.quaternion.setFromUnitVectors(UP, v1).multiply(q2.setFromAxisAngle(YY, st.don || 0));
    K.govde.updateMatrixWorld(true);
    // kollar: ekranın solundaki kol, oyuncağın ekranın solunda kalan omzuna
    const a = K.solOmuz.getWorldPosition(wp).x, b = K.sagOmuz.getWorldPosition(v2).x, P = st.P;
    if (!P) return;
    const solEkran = P.sol.sx < P.sag.sx ? 0 : 1, omuzlar = a < b ? [[K.solOmuz, K.solDirsek], [K.sagOmuz, K.sagDirsek]] : [[K.sagOmuz, K.sagDirsek], [K.solOmuz, K.solDirsek]];
    for (let i = 0; i < 2; i++) {
      if (!kol[i].gor || st["u" + i + "0"] === undefined) continue;
      const [om, di] = omuzlar[i === solEkran ? 0 : 1];
      v1.set(st["u" + i + "0"], st["u" + i + "1"], st["u" + i + "2"]); if (v1.lengthSq() < 1e-8) continue; v1.normalize();
      K.govde.getWorldQuaternion(q1).invert(); v1.applyQuaternion(q1).normalize();
      om.quaternion.setFromUnitVectors(DOWN, v1); om.updateMatrixWorld(true);
      v1.set(st["a" + i + "0"], st["a" + i + "1"], st["a" + i + "2"]); if (v1.lengthSq() < 1e-8) continue; v1.normalize();
      om.getWorldQuaternion(q1).invert(); v1.applyQuaternion(q1).normalize();
      di.quaternion.setFromUnitVectors(DOWN, v1);
    }
  }

  // ---------------------------------- İSKELET ÇİZGİLERİ ----------------------------------
  function iskeletCiz() {
    const c = iskelet, w = c.clientWidth, h = c.clientHeight; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    ctx.clearRect(0, 0, w, h); const P = st.P; if (!P) return;
    const k = kaplama(), ek = (u, v) => { const [x, y] = ndc(u, v, k); return [(x + 1) / 2 * w, (1 - y) / 2 * h]; };
    const nokta = [], cizgi = (a, b) => { if (!a || !b) return; ctx.beginPath(); ctx.moveTo(...ek(a[0], a[1])); ctx.lineTo(...ek(b[0], b[1])); ctx.stroke(); };
    const n = (x, y, g, d) => g === undefined || g > 0.5 ? (nokta.push([x, y, d || 0]), [x, y]) : null;
    const g = P.gen || 0.2, dz = hh => sinirla(-(hh.z - hh.sz) / g, 0, 2);      // bilek omzun ne kadar önünde (omuz genişliği)
    const omL = n(P.sol.sx, P.sol.sy), omR = n(P.sag.sx, P.sag.sy), deL = n(P.sol.ex, P.sol.ey), deR = n(P.sag.ex, P.sag.ey), elL = n(P.sol.x, P.sol.y, P.sol.g, dz(P.sol)), elR = n(P.sag.x, P.sag.y, P.sag.g, dz(P.sag));
    const kal = P.kalcaG > 0.5, kaL = kal ? n(P.kalcaX - 0.14 * P.gen, P.kalcaY) : null, kaR = kal ? n(P.kalcaX + 0.14 * P.gen, P.kalcaY) : null;
    const dzL = n(P.dizSol.x, P.dizSol.y, P.dizSol.g), dzR = n(P.dizSag.x, P.dizSag.y, P.dizSag.g), ayL = n(P.ayakSol.x, P.ayakSol.y, P.ayakSol.g), ayR = n(P.ayakSag.x, P.ayakSag.y, P.ayakSag.g), bas = n(P.bx, P.by);
    ctx.lineWidth = Math.max(2, w / 400); ctx.strokeStyle = beyaz ? "rgba(40,30,80,.55)" : "rgba(255,255,255,.75)"; ctx.lineCap = "round";
    cizgi(omL, omR); cizgi(omL, deL); cizgi(deL, elL); cizgi(omR, deR); cizgi(deR, elR); cizgi(omL, kaL); cizgi(omR, kaR); cizgi(kaL, kaR);
    cizgi(kaL, dzL); cizgi(dzL, ayL); cizgi(kaR, dzR); cizgi(dzR, ayR); cizgi(bas, omL && omR ? [(omL[0] + omR[0]) / 2, (omL[1] + omR[1]) / 2] : null);
    // gövde çizgisi (omuz ortası → kalça ortası): oyuncağın gövdesi buna yatar
    if (kal) { ctx.strokeStyle = "rgba(81,207,102,.9)"; ctx.lineWidth = Math.max(3, w / 260); cizgi([P.ox, P.oy], [P.kalcaX, P.kalcaY]); }
    const r0 = Math.max(3, w / 260);
    for (const q of nokta) {      // derinlik: kameraya yaklaşan el büyür ve kızarır
      const [x, y] = ek(q[0], q[1]), d = q[2] / 2;
      ctx.fillStyle = d > 0.05 ? `rgb(255,${Math.round(212 - 160 * d)},${Math.round(59 - 40 * d)})` : beyaz ? "#7048e8" : "#ffd43b";
      ctx.beginPath(); ctx.arc(x, y, r0 * (1 + d * 2.2), 0, PI * 2); ctx.fill();
    }
  }
  // Sol alt: okunan açılar ve derinlik
  const der = v => Math.round(v * 180 / PI) + "°";
  function gostergeYaz() {
    if (!gosterge) return;
    const satir = (ad, v) => `<span style="opacity:.75">${ad}</span> <b>${v}</b>`;
    const el = (c, ok) => c.gor ? `${ok} ${der(Math.max(0, c.aci))} ${c.yumT > 0 ? "👊" : ""}` : `${ok} –`;
    const yumruk = kol[0].yumT > 0 || kol[1].yumT > 0;
    gosterge.innerHTML =
      `<div>${O.t("Gövde")}: ${satir(O.t("Eğilme"), der(st.egil || 0))} · ${satir(O.t("Yatma"), der(Math.atan2(st.gx || 0, st.gy ?? 1)))} · ${satir(O.t("Dönüş"), der(st.don || 0))}</div>` +
      `<div>${O.t("Derinlik")}: ${el(kol[0], "◀")} &nbsp; ${el(kol[1], "▶")}</div>` +
      (yumruk ? `<div style="font-size:22px;color:#ff6b6b">👊 ${O.t("Yumruk!")}</div>` : "");
  }

  // ---------------------------------- SAHNE: başka hiçbir şey görünmesin ----------------------------------
  // Motor her karede ortak duruşu (D) oyuncağa yeniden yazar ve gökyüzü / ufuk görünürlüğünü ayarlar; bu yüzden gövde, kollar ve
  // sahne temizliği çizimden hemen önce (sahne.onBeforeRender) yazılır: yoksa gövde yatışı her karede silinir.
  function sonYaz() { if (!grup || !grup.visible || !o) return; sahneTemizle(); o.k.kok.updateMatrixWorld(true); yonYaz(o.k); o.k.kok.updateMatrixWorld(true); }
  function sahneTemizle() {      // her kare: oyunların / çevrenin açtığı şeyler oyuncunun önüne geçmesin
    for (const c of O.sahne.children) if (c !== grup && !c.isLight && c.visible) { c.visible = false; if (!gizli.includes(c)) gizli.push(c); }
    O.sahne.fog = null;
    if (beyaz) O.sahne.background = BEYAZ;
  }
  const BEYAZ = new THREE.Color(0xffffff);
  function modYaz() {
    perdeMat.map = beyaz ? null : perdeDoku; perdeMat.color.set(0xffffff); perdeMat.needsUpdate = true;
    O.sahne.background = beyaz ? BEYAZ : eskiArka;
    if (dugme) dugme.textContent = beyaz ? "📷 " + O.t("Kamera") : "⬜ " + O.t("Beyaz oda");
  }

  // ---------------------------------- OYUN NESNESİ ----------------------------------
  function sahne_(dt) {
    V.oyuncuCiz(o, dt);
    const kk = o.k.kok; kk.scale.setScalar(st.S || 1); kk.position.set(st.x || 0, (st.y ?? KALCA_Y) - KALCA_Y * (st.S || 1), 0);      // oyuncunun üstüne
    for (const c of kol) if (c.yumT > 0) c.yumT -= dt;
    O.hPoz.set(0, KAM_Y, KAM_Z); O.hBak.set(0, KAM_Y, 0); perdeYerlestir(kaplama()); iskeletCiz(); gostergeYaz();
    if (ipT > 0) { ipT -= dt; if (ipT <= 0) ipT = 0; }
    if (ipT <= 0 && !isaret && ipucu) ipucu.textContent = "🙌 " + O.t("İki elini kaldırıp indir: yeniden ortala");
  }
  return [{
    id: "test", ad: "Test Modu", gizli: true, elSerbest: true, ipucu: "Kameranın okuduğu her şey oyuncağa yansır",
    kur() {
      grup = grupYap();
      perdeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
      perde = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), perdeMat); perde.renderOrder = -10; grup.add(perde);
      iskelet = document.createElement("canvas"); iskelet.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:calc(100vh - var(--alt));z-index:12;pointer-events:none;display:none"; document.body.appendChild(iskelet); ctx = iskelet.getContext("2d");
      ipucu = document.createElement("div"); ipucu.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:25;background:rgba(40,24,70,.7);color:#fff;font:700 15px system-ui,sans-serif;padding:8px 16px;border-radius:14px;display:none;pointer-events:none;white-space:nowrap";
      document.body.appendChild(ipucu);
      gosterge = document.createElement("div"); gosterge.style.cssText = "position:fixed;left:12px;bottom:118px;z-index:25;background:rgba(40,24,70,.7);color:#fff;font:600 14px/1.5 system-ui,sans-serif;padding:8px 12px;border-radius:12px;display:none;pointer-events:none;max-width:calc(100vw - 24px)";
      document.body.appendChild(gosterge);
      dugme = document.createElement("button"); dugme.style.cssText = "position:fixed;left:12px;bottom:64px;z-index:26;background:#fff;color:#3b2a6b;font:800 16px system-ui,sans-serif;padding:10px 16px;border:3px solid #7048e8;border-radius:16px;display:none;cursor:pointer";
      const degis = e => { e.stopPropagation(); e.preventDefault(); beyaz = !beyaz; try { localStorage.setItem("ig_test_beyaz", beyaz ? "1" : "0"); } catch (er) {} modYaz(); };
      dugme.addEventListener("pointerdown", e => e.stopPropagation()); dugme.addEventListener("click", degis);
      document.body.appendChild(dugme);
    },
    ac() {
      grup.visible = true; ipucu.style.display = iskelet.style.display = gosterge.style.display = dugme.style.display = "block"; taban = top = null; isaret = false; yukT = 0;
      for (const k in st) delete st[k];
      for (const c of kol) { c.oz = null; c.yumT = 0; c.aci = 0; c.gor = false; }
      const vid = document.getElementById("video"); if (vid) vid.style.opacity = "0";      // küçük kamera önizlemesi gizli: görüntü zaten arkada
      if (vid && !perdeDoku) { perdeDoku = new THREE.VideoTexture(vid); perdeDoku.colorSpace = THREE.SRGBColorSpace; perdeDoku.wrapS = THREE.RepeatWrapping; perdeDoku.repeat.x = -1; }      // ayna
      gizli = []; eskiSis = O.sahne.fog; eskiArka = O.sahne.background;
      O.zeminGoster(false);
      const k = O.karakter(); O.karakterTak(k, grup, 0, 0, 0, 1, PI);
      o = V.oyuncuYap(k, 0, 1, { bize: true, kayMax: 0, kayOlcek: 0, xMax: 99, durus: durusEk });
      eskiOnce = O.sahne.onBeforeRender; O.sahne.onBeforeRender = function (...a) { sonYaz(); if (eskiOnce) eskiOnce.apply(this, a); };
      O.fov(50); modYaz(); sahne_(0.001);
    },
    kapat() {
      const vid = document.getElementById("video"); if (vid) vid.style.opacity = "";
      grup.visible = false; ipucu.style.display = iskelet.style.display = gosterge.style.display = dugme.style.display = "none";
      O.sahne.onBeforeRender = eskiOnce || function () {}; eskiOnce = null;
      for (const c of gizli) c.visible = true; gizli = []; O.sahne.fog = eskiSis; O.sahne.background = eskiArka;
      O.zeminGoster(true);
      const k = O.karakter(); V.sifirla(k); k.govde.rotation.set(0, 0, 0);
      for (const n of [k.solOmuz, k.sagOmuz, k.solDirsek, k.sagDirsek]) n.rotation.set(0, 0, 0);
    },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) { sahne_(dt); return 0; },
    poz(P, dt) { oku(P, dt || 0.033); },
    tus() {}, dokun() {}
  }];
}
