// Interactive Game — TEST MODU (oyun değil): arka planda kameranın gördüğü görüntü (ayna), oyuncak oyuncunun ÜSTÜNE oturur
// ve kameranın okuduğu her şeyi taklit eder: kollar, bacaklar (vucut.js), yer / boy (kalça noktası ve gövde boyu), öne eğilme, yana yatma,
// gövde dönüşü, baş sağ-sol / yukarı-aşağı. Üstünde ince beyaz iskelet çizgileri: kameranın o an neyi nerede gördüğü.
// Amaç: neyin iyi okunduğunu görüp oyunlara ona göre hareket eklemek. İki eli başın üstüne kaldırıp indirmek yeniden ortalar (düz duruş tabanı).
// Menüde görünmez (gizli: true), ana ekrandaki sağ üst 🧪 düğmesiyle açılır.
import vucutKur from "./vucut.js";
export default function testKur(O, Y) {
  const { THREE, PI, sinirla } = O;
  const { us, grupYap } = Y;
  const V = vucutKur(O, Y);
  const KAM_Y = 1.5, KAM_Z = 8, PERDE_Z = -6;      // kamera dümdüz ileri bakar; video perdesi oyuncağın arkasında
  const GOVDE = 0.47, KALCA_Y = 0.84;               // oyuncağın kalçadan omza boyu, kalça yüksekliği (cocuk.js)
  let grup, o, perde, perdeMat, iskelet, ctx, ipucu, ipT = 0;
  const st = {};

  // ---------------------------------- GÖRÜNTÜ ↔ DÜNYA ----------------------------------
  // P koordinatı (u: 0..1 ayna, v: 0..1) → ekran (NDC) → oyuncağın durduğu z = 0 düzlemi. Video ekranı "kaplar" (taşan kısım kırpılır).
  function kaplama() {
    const vid = document.getElementById("video"), va = vid && vid.videoWidth ? vid.videoWidth / vid.videoHeight : 4 / 3, ea = O.kamera.aspect;
    return va > ea ? { sx: va / ea, sy: 1 } : { sx: 1, sy: ea / va };      // video genişliğinin / yüksekliğinin ekrana oranı
  }
  function ndc(u, v, k) { return [(u - 0.5) * 2 * k.sx, -(v - 0.5) * 2 * k.sy]; }
  function dunya(u, v, k) {
    const yh = KAM_Z * Math.tan(O.kamera.fov * PI / 360), [x, y] = ndc(u, v, k);
    return [x * yh * O.kamera.aspect, KAM_Y + y * yh];
  }
  function perdeYerlestir(k) {
    const d = KAM_Z - PERDE_Z, yh = d * Math.tan(O.kamera.fov * PI / 360);
    perde.scale.set(2 * yh * O.kamera.aspect * k.sx, 2 * yh * k.sy, 1); perde.position.set(0, KAM_Y, PERDE_Z);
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
    const g = P.gen || 0.2, m = { g, n: (P.bx - P.ox) / g, hb: (P.oy - P.by) / g };
    if (P.kalcaG > 0.5) m.r = (P.kalcaY - P.oy) / g;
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
    // bacak boyları tabandan (uzaklığa göre ölçeklenir): yakından / uzaktan bakınca bacaklar "kalkmış" sanılmaz (uçma bundan oluyordu)
    if (taban && taban.lu) { o.refU = taban.lu * m.g; o.refA = taban.la * m.g; }
    V.vucutOku(P, o);
    // iki el başın üstünde tutulup indirilince: yeniden ortala
    const yukari = P.sol.g > 0.5 && P.sag.g > 0.5 && P.sol.y < P.by && P.sag.y < P.by;
    yukT = yukari ? yukT + dt : 0; if (yukT > 0.7 && !isaret) { isaret = true; ipYaz("🙌 " + O.t("Ellerini indir, dik dur"), 0); }
    if (!yukari && isaret) { isaret = false; tabanBasla(); }
    if (!taban && !top) tabanBasla();
    if (top) { if (!yukari) topla(m); }
    else if (taban) { uzakT = Math.abs(m.g / taban.g - 1) > 0.28 ? uzakT + dt : 0; if (uzakT > 1.2) tabanBasla(); }
    const T_ = taban || m, s = taban ? 1 : 0;
    // yer ve boy: oyuncak kalça noktasına oturur, gövde boyu oyuncunun gövde boyu kadar (kalça görünmüyorsa tabandaki oranla omuzdan tahmin)
    const k = kaplama(), r = m.r !== undefined ? m.r : (T_.r || 1.1);
    const [ox, oyy] = dunya(P.ox, P.oy, k), [kx, ky] = dunya(P.kalcaG > 0.5 ? P.kalcaX : P.ox, P.oy + r * m.g, k);
    const boy = (oyy - ky) / Math.cos(Math.min(1.2, st.egil || 0));      // eğilince görünen gövde kısalır: gerçek boy
    yum("S", sinirla(boy / GOVDE, 0.3, 6), dt, 4); yum("x", kx * 0.6 + ox * 0.4, dt, 14); yum("y", ky, dt, 14);
    // öne eğilme: omuz-kalça dikey boyu tabana göre kısalır (kalça görünmüyorsa okunmaz)
    const egil = m.r !== undefined && T_.r ? Math.max(0, Math.acos(sinirla(m.r / T_.r, 0, 1)) - 0.18) : 0;
    // yana yatma: kalça ortasından omuz ortasına çizginin dikeyle açısı
    const yat = P.kalcaG > 0.5 ? Math.atan2((P.ox - P.kalcaX) * (P.oran || 1), Math.max(0.02, P.kalcaY - P.oy)) : 0;
    // gövde dönüşü: omuzların derinlik (z) farkı
    const don = (P.sol.sz || P.sag.sz) ? sinirla(Math.atan2(P.sag.sz - P.sol.sz, Math.max(0.02, (P.sag.sx - P.sol.sx) * (P.oran || 1))), -1.2, 1.2) : 0;
    // baş: burnun omuz ortasına göre kayması / yüksekliği (tabana göre; kol kaldırırken omuz noktası oynadığı için ölü bölge geniş)
    const basY = sinirla(olu(m.n - T_.n, 0.07) * 2.6, -1.2, 1.2), basX = sinirla(olu(m.hb - T_.hb, 0.06) * 2.2, -0.8, 0.8);
    yum("egil", egil * s, dt); yum("yat", sinirla(yat, -0.7, 0.7), dt); yum("don", don * 0.8, dt, 8); yum("basY", basY * s, dt); yum("basX", basX * s, dt);
  }
  // vucut.js duruşuna eklenenler: gövde eğilme / dönüş, baş. Kalça yüksekliğini görüntü belirler (çömelme / zıplama kendiliğinden).
  function durusEk(Dd) { Dd.govdeX = -(st.egil || 0) * 0.95; Dd.govdeY = st.don || 0; Dd.basY = st.basY || 0; Dd.basX = st.basX || 0; Dd.kalcaY = 0; }

  // ---------------------------------- İSKELET ÇİZGİLERİ ----------------------------------
  function iskeletCiz() {
    const c = iskelet, w = c.clientWidth, h = c.clientHeight; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    ctx.clearRect(0, 0, w, h); const P = st.P; if (!P) return;
    const k = kaplama(), ek = (u, v) => { const [x, y] = ndc(u, v, k); return [(x + 1) / 2 * w, (1 - y) / 2 * h]; };
    const nokta = [], cizgi = (a, b) => { if (!a || !b) return; ctx.beginPath(); ctx.moveTo(...ek(a[0], a[1])); ctx.lineTo(...ek(b[0], b[1])); ctx.stroke(); };
    const n = (x, y, g) => g === undefined || g > 0.5 ? (nokta.push([x, y]), [x, y]) : null;
    const omL = n(P.sol.sx, P.sol.sy), omR = n(P.sag.sx, P.sag.sy), deL = n(P.sol.ex, P.sol.ey), deR = n(P.sag.ex, P.sag.ey), elL = n(P.sol.x, P.sol.y, P.sol.g), elR = n(P.sag.x, P.sag.y, P.sag.g);
    const kal = P.kalcaG > 0.5, kaL = kal ? n(P.kalcaX - 0.14 * P.gen, P.kalcaY) : null, kaR = kal ? n(P.kalcaX + 0.14 * P.gen, P.kalcaY) : null;
    const dzL = n(P.dizSol.x, P.dizSol.y, P.dizSol.g), dzR = n(P.dizSag.x, P.dizSag.y, P.dizSag.g), ayL = n(P.ayakSol.x, P.ayakSol.y, P.ayakSol.g), ayR = n(P.ayakSag.x, P.ayakSag.y, P.ayakSag.g), bas = n(P.bx, P.by);
    ctx.lineWidth = Math.max(2, w / 400); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineCap = "round";
    cizgi(omL, omR); cizgi(omL, deL); cizgi(deL, elL); cizgi(omR, deR); cizgi(deR, elR); cizgi(omL, kaL); cizgi(omR, kaR); cizgi(kaL, kaR);
    cizgi(kaL, dzL); cizgi(dzL, ayL); cizgi(kaR, dzR); cizgi(dzR, ayR); cizgi(bas, omL && omR ? [(omL[0] + omR[0]) / 2, (omL[1] + omR[1]) / 2] : null);
    ctx.fillStyle = "#ffd43b"; for (const q of nokta) { const [x, y] = ek(q[0], q[1]); ctx.beginPath(); ctx.arc(x, y, Math.max(3, w / 260), 0, PI * 2); ctx.fill(); }
  }

  // ---------------------------------- OYUN NESNESİ ----------------------------------
  function sahne_(dt) {
    V.oyuncuCiz(o, dt);
    const kk = o.k.kok; kk.scale.setScalar(st.S || 1); kk.position.set(st.x || 0, (st.y ?? KALCA_Y) - KALCA_Y * (st.S || 1), 0);      // oyuncunun üstüne
    o.k.govde.rotation.z = st.yat || 0;      // durusUygula z'yi sıfırlar: her kare sonradan yazılır
    O.hPoz.set(0, KAM_Y, KAM_Z); O.hBak.set(0, KAM_Y, 0); perdeYerlestir(kaplama()); iskeletCiz();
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
    },
    ac() {
      grup.visible = true; ipucu.style.display = iskelet.style.display = "block"; taban = top = null; isaret = false; yukT = 0;
      for (const k in st) delete st[k];
      const vid = document.getElementById("video"); if (vid) vid.style.opacity = "0";      // küçük kamera önizlemesi gizli: görüntü zaten arkada
      if (vid && !perdeMat.map) { const t = new THREE.VideoTexture(vid); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; perdeMat.map = t; perdeMat.needsUpdate = true; }      // ayna
      O.zeminGoster(false);
      const k = O.karakter(); O.karakterTak(k, grup, 0, 0, 0, 1, PI);
      o = V.oyuncuYap(k, 0, 1, { bize: true, kayMax: 0, kayOlcek: 0, xMax: 99, durus: durusEk });
      O.fov(50); sahne_(0.001);
    },
    kapat() { const vid = document.getElementById("video"); if (vid) vid.style.opacity = ""; grup.visible = false; ipucu.style.display = iskelet.style.display = "none"; O.zeminGoster(true); const k = O.karakter(); V.sifirla(k); k.govde.rotation.z = 0; },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) { sahne_(dt); return 0; },
    poz(P, dt) { oku(P, dt || 0.033); },
    tus() {}, dokun() {}
  }];
}
