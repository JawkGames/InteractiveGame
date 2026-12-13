// Interactive Game — TEST MODU (oyun değil): kameranın okuyabildiği her şey odadaki tek oyuncağa aynen yansır (ayna gibi, bize dönük).
// Kollar, bacaklar, yana adım (vucut.js) + öne eğilme, yana yatma, gövde dönüşü, çömelme / oturma, zıplama, kafa sağ-sol / yukarı-aşağı.
// Solda canlı ölçüm paneli: hangi eklem ne kadar net görünüyor, her hareketin anlık değeri, parmaklar (el modeli). Amaç: neyin iyi okunduğunu görüp
// oyunlara ona göre hareket eklemek. Menüde görünmez (gizli: true), ana ekrandaki sağ üst 🧪 düğmesiyle açılır.
import vucutKur from "./vucut.js";
export default function testKur(O, Y) {
  const { THREE, PI, p, kure, sil, koni, yKutu, sinirla } = O;
  const { us, ag, grupYap } = Y;
  const V = vucutKur(O, Y);
  const S = 1.55, X0 = 1.0;      // oyuncak ölçeği, odadaki yeri (panel solda kalır)
  let grup, o, panel, satir = {}, panelT = 0, ad = {};
  const st = {};      // ölçüm tabanları ve yumuşatılmış değerler

  // ---------------------------------- ODA ----------------------------------
  function odaKur() {
    grup = grupYap();
    const l = [], DZ = -3.6, YAN = 6.4, H = 6;
    l.push(p(yKutu(YAN * 2, H, 0.3, 0.02), 0xbfd8f2, 0, H / 2, DZ));                                   // arka duvar
    for (const s of [-1, 1]) l.push(p(yKutu(0.3, H, 10, 0.02), 0xa9c8ea, s * YAN, H / 2, DZ + 5));        // yan duvarlar
    l.push(p(yKutu(YAN * 2, 0.35, 0.12, 0.03), 0xffffff, 0, 0.17, DZ + 0.2));                            // süpürgelik
    for (const s of [-1, 1]) l.push(p(yKutu(0.12, 0.35, 10, 0.03), 0xffffff, s * (YAN - 0.2), 0.17, DZ + 5));
    // pencere: gökyüzü, çerçeve, kayıt, perdeler
    l.push(p(yKutu(2.6, 1.9, 0.06, 0.02), 0x9fdcff, -2.6, 3.4, DZ + 0.17), p(yKutu(2.8, 0.14, 0.12, 0.03), 0xffffff, -2.6, 4.4, DZ + 0.2), p(yKutu(2.8, 0.14, 0.12, 0.03), 0xffffff, -2.6, 2.4, DZ + 0.2),
      p(yKutu(0.14, 2.1, 0.12, 0.03), 0xffffff, -3.95, 3.4, DZ + 0.2), p(yKutu(0.14, 2.1, 0.12, 0.03), 0xffffff, -1.25, 3.4, DZ + 0.2), p(yKutu(0.08, 1.9, 0.08, 0.02), 0xffffff, -2.6, 3.4, DZ + 0.21),
      p(yKutu(2.6, 0.08, 0.08, 0.02), 0xffffff, -2.6, 3.4, DZ + 0.21), p(yKutu(3.2, 0.1, 0.25, 0.03), 0xffffff, -2.6, 2.3, DZ + 0.3));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) l.push(p(sil(8), i % 2 ? 0xff8fa3 : 0xff7088, -2.6 + s * (1.55 + i * 0.09), 3.35, DZ + 0.32, 0, 0, 0, 0.07, 2.4, 0.07));
    l.push(p(sil(8), 0xd9b48a, -2.6, 4.6, DZ + 0.32, 0, 0, PI / 2, 0.035, 3.9, 0.035));                   // perde çubuğu
    l.push(p(kure(10), 0xffffff, -3.1, 3.9, DZ + 0.2, 0, 0, 0, 0.35, 0.18, 0.05), p(kure(10), 0xffffff, -2.8, 3.95, DZ + 0.2, 0, 0, 0, 0.28, 0.2, 0.05));      // pencereden bulut
    // tablolar, saat
    l.push(p(yKutu(1.3, 1.0, 0.08, 0.02), 0xf2c14e, 1.6, 3.9, DZ + 0.18), p(yKutu(1.1, 0.8, 0.06, 0.02), 0x7fd1a8, 1.6, 3.9, DZ + 0.22), p(koni(3), 0x4f9e6f, 1.4, 3.8, DZ + 0.26, 0, 0, 0, 0.3, 0.5, 0.02), p(kure(10), 0xffe066, 1.9, 4.1, DZ + 0.26, 0, 0, 0, 0.1, 0.1, 0.02));
    l.push(p(sil(24), 0xffffff, 3.6, 4.3, DZ + 0.2, PI / 2, 0, 0, 0.42, 0.06, 0.42), p(sil(24), 0x5b6cff, 3.6, 4.3, DZ + 0.17, PI / 2, 0, 0, 0.47, 0.05, 0.47),
      p(yKutu(0.04, 0.3, 0.02, 0.01), 0x222222, 3.6, 4.4, DZ + 0.25), p(yKutu(0.22, 0.04, 0.02, 0.01), 0x222222, 3.68, 4.3, DZ + 0.25));
    // kitaplık: raflar, kitaplar, oyuncaklar
    const KX = -4.9;
    l.push(p(yKutu(1.6, 3.2, 0.7, 0.04), 0xc8915c, KX, 1.6, DZ + 0.55));
    for (const y of [0.35, 1.15, 1.95, 2.75]) l.push(p(yKutu(1.45, 0.07, 0.6, 0.02), 0xe0aa72, KX, y, DZ + 0.62));
    const KR = [0xff6b6b, 0x4dabf7, 0xffd43b, 0x69db7c, 0xb197fc, 0xff922b];
    for (const [y, n] of [[1.45, 6], [2.25, 5]]) for (let i = 0; i < n; i++) l.push(p(yKutu(0.14, 0.5 + (i % 3) * 0.06, 0.42, 0.02), KR[(i + y * 10) % 6 | 0], KX - 0.55 + i * 0.18, y + 0.04, DZ + 0.62, 0, 0, i === n - 1 ? 0.25 : 0));
    l.push(p(kure(12), 0xff6b6b, KX - 0.3, 0.62, DZ + 0.62, 0, 0, 0, 0.25), p(yKutu(0.4, 0.4, 0.4, 0.05), 0x4dabf7, KX + 0.35, 0.6, DZ + 0.62));
    l.push(p(kure(10), 0xffd43b, KX + 0.2, 3.02, DZ + 0.62, 0, 0, 0, 0.2), p(koni(10), 0xff922b, KX - 0.35, 3.05, DZ + 0.62, 0, 0, 0, 0.18, 0.45, 0.18));
    // lambader + saksı bitkisi
    const LX = 4.8;
    l.push(p(sil(16), 0x555a66, LX, 0.04, DZ + 1.0, 0, 0, 0, 0.35, 0.08, 0.35), p(sil(8), 0x555a66, LX, 1.6, DZ + 1.0, 0, 0, 0, 0.04, 3.1, 0.04),
      p(sil(16), 0xfff1c9, LX, 3.25, DZ + 1.0, 0, 0, 0, 0.45, 0.6, 0.45));
    l.push(p(sil(14), 0xd9734e, 3.6, 0.3, DZ + 1.0, 0, 0, 0, 0.32, 0.6, 0.32));
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; l.push(p(kure(8), i % 2 ? 0x3fa34d : 0x58c467, 3.6 + Math.cos(a) * 0.25, 0.95 + (i % 3) * 0.15, DZ + 1.0 + Math.sin(a) * 0.25, 0, 0, 0, 0.22, 0.4, 0.22)); }
    // halı (oyuncağın altında), puf
    l.push(p(sil(40), 0xff9fb5, X0, 0.02, 0.2, 0, 0, 0, 2.3, 0.02, 1.6), p(sil(40), 0xffc8d4, X0, 0.03, 0.2, 0, 0, 0, 1.8, 0.02, 1.2), p(sil(40), 0xff9fb5, X0, 0.04, 0.2, 0, 0, 0, 1.2, 0.02, 0.8));
    l.push(p(sil(20), 0x7c8cff, -3.4, 0.3, 1.2, 0, 0, 0, 0.55, 0.6, 0.55), p(sil(20), 0x93a1ff, -3.4, 0.62, 1.2, 0, 0, 0, 0.5, 0.06, 0.5));
    grup.add(ag(l));
    const isik = new THREE.PointLight(0xffe2b0, 0.8, 9); isik.position.set(LX, 3.1, DZ + 1.0); grup.add(isik);
  }

  // ---------------------------------- ÖLÇÜM PANELİ ----------------------------------
  // [anahtar, başlık, tür] — tür: "g" görünürlük 0..1, "c" -1..1 (ortası 0), "a" 0..1
  const SATIRLAR = [
    ["#", "Görünürlük"], ["burun", "Baş", "g"], ["omuz", "Omuzlar", "g"], ["bilekL", "Sol el", "g"], ["bilekR", "Sağ el", "g"], ["kalca", "Kalça", "g"], ["dizL", "Sol diz", "g"], ["dizR", "Sağ diz", "g"], ["ayakL", "Sol ayak", "g"], ["ayakR", "Sağ ayak", "g"],
    ["#", "Hareketler"], ["kolL", "Sol kol açısı", "c"], ["kolR", "Sağ kol açısı", "c"], ["bacakL", "Sol bacak kaldırma", "a"], ["bacakR", "Sağ bacak kaldırma", "a"], ["yanL", "Sol bacak yana", "c"], ["yanR", "Sağ bacak yana", "c"],
    ["kay", "Yana adım", "c"], ["egil", "Öne eğilme", "a"], ["yat", "Yana yatma", "c"], ["don", "Gövde dönüşü", "c"], ["comel", "Çömelme / oturma", "a"], ["zipla", "Zıplama", "a"],
    ["basY", "Baş sağa-sola", "c"], ["basX", "Baş yukarı-aşağı", "c"], ["adim", "Yerinde yürüme / koşma", "a"], ["dir", "Direksiyon (yumruklar)", "c"], ["elYuk", "Eller yukarıda", "a"],
    ["#", "Parmaklar (el modeli)"], ["parmak", "Açık parmak", "t"]
  ];
  function panelKur() {
    panel = document.createElement("div"); panel.id = "testPanel";
    panel.style.cssText = "position:fixed;left:10px;top:10px;bottom:10px;width:min(300px,38vw);overflow:auto;z-index:25;background:rgba(30,20,50,.72);color:#fff;font:12px/1.25 system-ui,sans-serif;padding:8px 10px;border-radius:12px;display:none;pointer-events:none";
    let h = "<div style='font-weight:800;font-size:15px;margin-bottom:4px'>🧪 " + O.t("Test Modu") + "</div>";
    for (const [k, b, tur] of SATIRLAR) {
      if (k === "#") { h += "<div style='margin:6px 0 2px;color:#ffd166;font-weight:700'>" + b + "</div>"; continue; }
      h += "<div style='display:flex;align-items:center;gap:6px;margin:2px 0'><span style='flex:0 0 46%'>" + b + "</span>" +
        (tur === "t" ? "" : "<span style='flex:1;height:8px;background:rgba(255,255,255,.18);border-radius:4px;position:relative;overflow:hidden'>" + (tur === "c" ? "<i style='position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(255,255,255,.5)'></i>" : "") + "<b id='tp_" + k + "' style='position:absolute;top:0;bottom:0;left:0;width:0;border-radius:4px'></b></span>") +
        "<span id='tv_" + k + "' style='flex:0 0 " + (tur === "t" ? "auto" : "34px") + ";text-align:right;font-variant-numeric:tabular-nums'></span></div>";
    }
    panel.innerHTML = h; document.body.appendChild(panel);
    for (const [k, , tur] of SATIRLAR) if (k !== "#") satir[k] = { b: document.getElementById("tp_" + k), v: document.getElementById("tv_" + k), tur };
  }
  function yaz(k, v) {
    const s = satir[k]; if (!s) return;
    if (s.tur === "t") { s.v.textContent = v; return; }
    if (v === null || v === undefined || isNaN(v)) { s.b.style.width = "0"; s.v.textContent = "—"; return; }
    if (s.tur === "c") { const x = sinirla(v, -1, 1); s.b.style.left = (x < 0 ? 50 + x * 50 : 50) + "%"; s.b.style.width = Math.abs(x) * 50 + "%"; s.b.style.background = "#4dabf7"; s.v.textContent = (x > 0 ? "+" : "") + x.toFixed(2); }
    else { const x = sinirla(v, 0, 1); s.b.style.left = "0"; s.b.style.width = x * 100 + "%"; s.b.style.background = s.tur === "g" ? (x > 0.6 ? "#51cf66" : x > 0.3 ? "#ffd43b" : "#ff6b6b") : "#ff922b"; s.v.textContent = Math.round(x * 100) + "%"; }
  }

  // ---------------------------------- OKUMA ----------------------------------
  const yum = (k, v, dt, h = 10) => (st[k] = st[k] === undefined ? v : st[k] + (v - st[k]) * us(dt, h));
  function parmakSay(e) {      // açık parmak: uç bileğe, orta eklemden belirgin uzaksa
    const d = (i) => Math.hypot(e.x[i] - e.x[0], e.y[i] - e.y[0]);
    let n = 0; for (const [u, m] of [[4, 2], [8, 6], [12, 10], [16, 14], [20, 18]]) if (d(u) > d(m) * 1.18) n++;
    return n;
  }
  function oku(P, dt) {
    V.vucutOku(P, o);
    const g = P.gen || 0.2, kalcaVar = P.kalcaG > 0.4, ayakVar = P.ayakSol.g > 0.35 && P.ayakSag.g > 0.35;
    ad.gor = { burun: 1, omuz: Math.min(P.sol.sx ? 1 : 0, P.sag.sx ? 1 : 0), bilekL: P.sol.g, bilekR: P.sag.g, kalca: P.kalcaG, dizL: P.dizSol.g, dizR: P.dizSag.g, ayakL: P.ayakSol.g, ayakR: P.ayakSag.g };
    // öne eğilme: omuz-kalça dikey boyu / omuz genişliği (uzaklıktan bağımsız); dik duruştaki en yüksek oran taban
    let egil;
    if (kalcaVar) { const r = (P.kalcaY - P.oy) / g; st.r0 = Math.max((st.r0 || r) * 0.9993, r); egil = Math.max(0, Math.acos(sinirla(r / st.r0, 0, 1)) - 0.12); }
    else egil = sinirla(((P.oy - P.ty) / (P.tgovde || 0.25)) * 1.2 - 0.1, 0, 1.3);
    // çömelme / oturma: kalçanın ayaklardan yüksekliği küçülür (eğilmede değişmez)
    let comel = 0, zipla = 0;
    if (kalcaVar && ayakVar) {
      const ay = (P.ayakSol.y + P.ayakSag.y) / 2, hh = (ay - P.kalcaY) / g; st.h0 = Math.max((st.h0 || hh) * 0.9994, hh);
      comel = sinirla((1 - hh / st.h0 - 0.07) / 0.5, 0, 1);
      st.ay0 = st.ay0 === undefined || ay > st.ay0 ? ay : st.ay0 + (ay - st.ay0) * 0.01;      // yer seviyesi: ayakların en alçak hali, yavaşça izler
      zipla = sinirla(((st.ay0 - ay) / g - 0.1) / 1.2, 0, 1);
    } else if (kalcaVar) {
      st.k0 = st.k0 === undefined || P.kalcaY > st.k0 ? P.kalcaY : st.k0 + (P.kalcaY - st.k0) * 0.01;
      zipla = sinirla(((st.k0 - P.kalcaY) / g - 0.12) / 1.2, 0, 1);
    }
    // yana yatma: kalça ortasından omuz ortasına çizginin dikeyle açısı (kalça yoksa ortak yatış)
    const yat = kalcaVar ? Math.atan2((P.ox - P.kalcaX) * (P.oran || 1), Math.max(0.02, P.kalcaY - P.oy)) : O.yatis(P) * 0.45;
    // gövde dönüşü: omuzların derinlik (z) farkı
    const don = (P.sol.sz || P.sag.sz) ? sinirla(Math.atan2(P.sag.sz - P.sol.sz, Math.max(0.02, (P.sag.sx - P.sol.sx) * (P.oran || 1))), -1.2, 1.2) : 0;
    // baş: burnun omuz ortasına göre kayması (sağ-sol) ve yüksekliği (yukarı-aşağı); taban yavaşça izlenir
    const n = (P.bx - P.ox) / g, hb = (P.oy - P.by) / g;
    st.n0 = st.n0 === undefined ? n : st.n0 + (n - st.n0) * 0.002; st.hb0 = st.hb0 === undefined ? hb : st.hb0 + (hb - st.hb0) * 0.002;
    const basY = sinirla((n - st.n0) * 2.6, -1.2, 1.2), basX = sinirla((hb - st.hb0) * 2.2, -0.8, 0.8);
    yum("egil", egil, dt); yum("comel", comel, dt); yum("zipla", zipla, dt, 18); yum("yat", sinirla(yat, -0.7, 0.7), dt); yum("don", don * 0.8, dt, 8); yum("basY", basY, dt); yum("basX", basX, dt);
    ad.egil = st.egil; ad.comel = st.comel; ad.zipla = st.zipla; ad.yat = st.yat / 0.7; ad.don = st.don; ad.basY = st.basY / 1.2; ad.basX = st.basX / 0.8;
    ad.kolL = o.hL.a / PI; ad.kolR = o.hR.a / PI; ad.bacakL = o.bL.gor ? o.bL.xa / 1.5 : null; ad.bacakR = o.bR.gor ? o.bR.xa / 1.5 : null;
    ad.yanL = o.bL.gor ? o.bL.za / 1.2 : null; ad.yanR = o.bR.gor ? o.bR.za / 1.2 : null; ad.kay = o.kayX / o.kayMax;
    ad.adim = Math.min(1, O.adimHiz(st.adD || (st.adD = {}), P, dt) / 2.4);
    const dr = O.direksiyon(P); ad.dir = dr === null ? null : dr;
    const a = O.elYuk(P, P.sol), b = O.elYuk(P, P.sag); ad.elYuk = a === null && b === null ? null : Math.max(a || 0, b || 0);
  }
  // vucut.js duruşuna eklenenler: gövde eğilme / dönüş, baş, çömelme (bacaklar görünmüyorsa dizler de bükülür)
  function durusEk(Dd, o_) {
    Dd.govdeX = -(st.egil || 0) * 0.95; Dd.govdeY = st.don || 0; Dd.basY = st.basY || 0; Dd.basX = st.basX || 0;
    const c = st.comel || 0; Dd.kalcaY = Dd.kalcaY - o_.cokY - c * 0.5;
    if (!o_.bL.gor && !o_.bR.gor && c > 0.02) { Dd.lUst = Dd.rUst = c * 1.5; Dd.lAlt = Dd.rAlt = -c * 2.1; }
  }

  // ---------------------------------- OYUN NESNESİ ----------------------------------
  return [{
    id: "test", ad: "Test Modu", gizli: true, elSerbest: true, elModeli: true, ipucu: "Kameranın okuduğu her şey oyuncağa yansır",
    kur() { odaKur(); panelKur(); },
    ac() {
      grup.visible = true; panel.style.display = "block";
      O.zeminHarita(O.dokuYap(512, 512, (c, w, h) => {      // ahşap parke
        for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ["#d9a86c", "#cf9b5f", "#e0b47a", "#c98f55"][(i + j * 3) % 4]; c.fillRect(i * 64, j * 128 + (i % 2) * 64, 64, 128); c.fillStyle = "rgba(90,55,25,.35)"; c.fillRect(i * 64, j * 128 + (i % 2) * 64, 2, 128); c.fillRect(i * 64, j * 128 + (i % 2) * 64, 64, 2); }
      }, 6, 6), 0.75);
      for (const k in st) delete st[k];
      const k = O.karakter(); O.karakterTak(k, grup, X0, 0, 0, S, PI);
      o = V.oyuncuYap(k, X0, S, { bize: true, kayMax: 2.4, kayOlcek: 0.7, xMax: 4.2, durus: durusEk });
      O.fov(46); sahne_(0.001);
    },
    kapat() { grup.visible = false; panel.style.display = "none"; O.zeminHarita(null); const k = O.karakter(); V.sifirla(k); k.govde.rotation.z = 0; },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) { sahne_(dt); return 0; },
    poz(P, dt) { oku(P, dt || 0.033); },
    tus() {}, dokun() {}
  }];
  function sahne_(dt) {
    o.ekY = (st.zipla || 0) * 1.4 * S;
    V.oyuncuCiz(o, dt);
    o.k.govde.rotation.z = st.yat || 0;      // durusUygula z'yi sıfırlar: her kare sonradan yazılır
    O.hPoz.set(0.2, 2.3, 7.4); O.hBak.set(0.2, 1.55, 0);
    panelT -= dt; if (panelT > 0 || !panel || panel.style.display === "none") return; panelT = 0.1;
    for (const k in ad.gor || {}) yaz(k, ad.gor[k]);
    for (const k of ["kolL", "kolR", "bacakL", "bacakR", "yanL", "yanR", "kay", "egil", "yat", "don", "comel", "zipla", "basY", "basX", "adim", "dir", "elYuk"]) yaz(k, ad[k]);
    const el = O.eller(); yaz("parmak", el.length ? el.map((e, i) => (el.length > 1 ? (e.x[0] < 0.5 ? "Sol " : "Sağ ") : "") + parmakSay(e) + "/5").join("  •  ") : O.t("El görünmüyor"));
  }
}
