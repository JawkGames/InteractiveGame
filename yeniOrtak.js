// Interactive Game — yeni araç oyunları (kepçe, gazete, itfaiye, sumo, çim biçme) için ortak yardımcılar.
//   Araç: bacak açma (O.ayakGaz): ayaklar bitişik = durur, sağ ayağı sağa aç = ileri (açtıkça hızlanır), sol ayağı sola aç = geri; ayaklar görünmezse durur. Yürüme oyunları (a.yurume): dört uzvun hızı (O.adimHiz).
//   Kendi giden oyunlar (a.kendi = gaz): sağa sola yatmak yön verir (O.yatis).  Direksiyon: iki yumruğun eğimi.  Kepçe / hortum / pedal: ellerin yüksekliği.
//   Klavye (kamera yokken): 1 kişilik oyunda ok tuşları + A/D, W/S; 2 kişilik oyunda sol oyuncu A/D W/S, sağ oyuncu ok tuşları.
import cevreKur from "./cevre.js";
export default function ortakKur(O) {
  const { THREE, R, PI, birlestir, mPlastik, sinirla, sahne } = O;
  const C = O.cevre || (O.cevre = cevreKur(O));
  const us = (dt, k) => 1 - Math.exp(-dt * k);
  const { BOX, kutu, silL, kureL, koniL } = C;
  const ag = (l, golge = true, m = mPlastik) => { const a = new THREE.Mesh(birlestir(l), m); a.castShadow = golge; a.receiveShadow = true; return a; };
  const grupYap = () => { const g = new THREE.Group(); g.visible = false; sahne.add(g); return g; };
  const sar = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  // ortak detaylı tekerlek, ağaç (yapraklı/çam/palmiye), koni, çit, çalı, kaya, ev, bulut, lamba ve ufuk dekorları cevre.js'den gelir
  const { teker, agacL, camAgacParca: camL, palmiyeParca: palmiyeL, caliL, kayaL, bulutL, evL, lambaL, konL, citYap, ufukDekor } = C;
  // zemin: canvas dokusu
  function zeminYap(boyut, cizim, tekrar = 1, px = 1024) {
    const doku = O.dokuYap(px, px, cizim); doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(tekrar, tekrar);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(boyut, boyut), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.95 }));
    m.rotation.x = -PI / 2; m.receiveShadow = true; return m;
  }
  // oyuncu durumu + giriş
  const oyuncuYeni = idx => ({ idx, en: { onc: null, e: 0 }, adD: {}, ad: 0, ag: 1, yatH: 0, dirH: 0, elH: 0, el: 0, dir: 0, kamT: 0, a: 0, x: 0, z: 0, v: 0, don: 0, D: O.yeniDurus(), ek: {} });
  function girdiOku(s, H, dt) {
    s.ad = O.adimHiz(s.adD, H, dt); s.ag = O.ayakGaz(s.agD || (s.agD = {}), H, dt); s.yatH = O.yatis(H); s.kamT = 0.6;
    s.kayH = O.yanKayma(H); s.elL = O.elYuk(H, H.sol); s.elR = O.elYuk(H, H.sag); s.salla = Math.max(s.salla || 0, O.altSalla(s.salD || (s.salD = {}), H, dt));      // yana adım, tek tek el yüksekliği, aşağıdan savurma (oyun okuyunca sıfırlar)
    const dr = O.direksiyon(H);
    if (dr !== null) {
      s.dirH = dr;
      const w = Math.max(H.tgovde || 0.25, 0.05); s.elH = sinirla(((H.oy - (H.sol.y + H.sag.y) / 2) / w + 0.4) / 0.9, 0, 1);      // eller göğüste: 0.1 • omuzda: 0.45 • başın üstünde: 1
    }
  }
  // bir karelik sürüş: hız (ayak gazı; a.yurume ise yerinde yürüme), dönüş (yumruklar), el yüksekliği (s.el). a: { vmax, don, yurume, yurumeK (yürümede gereken hız oranı), kendi }
  function surus(s, dt, a, iki = false) {
    const kam = O.kameraKontrol(); let gaz, dir;
    if (kam && a.vmax > 0 && !a.yurume && !a.kendi) O.ayakUyari(!!(s.agD && s.agD.yok));      // bacak açma gazı: ayaklar kadrajda değilse araç durur, uyarı çıkar
    if (kam) { s.kamT -= dt; if (s.kamT > 0) { gaz = a.kendi ? a.kendi : a.yurume ? Math.min(1, s.ad / (2.4 * (a.yurumeK || 1))) : s.ag; dir = a.kendi ? s.yatH : s.dirH; s.el += (s.elH - s.el) * us(dt, 7); } else { gaz = 0; dir = 0; s.ad *= Math.exp(-dt * 3); } }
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
  const PZ = { duz: { lu: -0.15, ll: -0.1, ru: 0.15, rl: 0.1 }, yukari: { lu: -2.95, ll: -2.95, ru: 2.95, rl: 2.95 }, onde: { lu: -0.6, ll: -1.9, ru: 0.6, rl: 1.9 }, dire: { lu: -0.92, ll: 1.14, ru: 1.05, rl: -1.75, dk: 0.55 }, direL: { lu: -0.92, ll: 1.14, ru: 1.05, rl: -1.75, dk: 0.55 }, direR: { lu: -1.05, ll: 1.75, ru: 0.92, rl: -1.14, dk: -0.55 } };
  PZ.bacKapa = Object.assign({}, PZ.onde, { al: -0.08, ar: -0.08 }); PZ.bacSag = Object.assign({}, PZ.onde, { al: -0.08, ar: 0.42 }); PZ.bacSol = Object.assign({}, PZ.onde, { al: 0.42, ar: -0.08 });      // bacak açma gazı: ayaklar bitişik / sağ ayak sağa / sol ayak sola      // direksiyon: iki yumruk göğüs önünde, direksiyon (dk) bir yana / öbür yana döner
  // engelKay(s, x, z, r, dt, ar): dairesel engel (ortak, bütün araç oyunları). Yalnız tam önden (kafa kafaya) bindirme çarpmadır → true döner,
  // oyun hızı keser / ceza verir. Yandan ya da burnun bir kenarıyla değmek çarpma değildir: araç engelin yanından itilir,
  // biraz o yöne döner ve hızını koruyarak akıp gider (oyun takılmaz, zorlaşmaz).
  const KAFA_ESIK = 0.82;
  function engelKay(s, x, z, r, dt, ar = 1) {
    const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz) || 0.001, mn = r + ar;
    if (d >= mn) return false;
    const nx = dx / d, nz = dz / d, fx = Math.sin(s.a), fz = Math.cos(s.a), yon = s.v < 0 ? -1 : 1;
    const kafa = -(fx * nx + fz * nz) * yon;      // 1 = tam üstüne gidiyor
    s.x = x + nx * mn; s.z = z + nz * mn;
    if (kafa > KAFA_ESIK) return true;
    let tx = -nz, tz = nx; if ((tx * fx + tz * fz) * yon < 0) { tx = -tx; tz = -tz; }      // engelin hangi yanından geçecekse o yöne
    const it = Math.max(0, kafa) * Math.abs(s.v) * dt;
    s.x += tx * it * 0.9; s.z += tz * it * 0.9;
    s.a += Math.sign(Math.cos(s.a) * tx - Math.sin(s.a) * tz) * yon * Math.max(0, kafa) * 1.8 * dt;      // burnu yavaşça engelden çevir
    return false;
  }
  // duvarKay(s, nx, nz, dt): duvara / alan sınırına değme (n = duvardan dışarı bakan birim yön). Duvara dik bindirmek çarpmadır (true);
  // duvar boyunca sürtünerek gitmek değildir: hız korunur, burun duvara paralel döner. Konumu oyun kendisi düzeltir.
  function duvarKay(s, nx, nz, dt) {
    const fx = Math.sin(s.a), fz = Math.cos(s.a), yon = s.v < 0 ? -1 : 1, kafa = (fx * nx + fz * nz) * yon;
    if (kafa > KAFA_ESIK) return true;
    let tx = -nz, tz = nx; if ((tx * fx + tz * fz) * yon < 0) { tx = -tx; tz = -tz; }
    s.a += Math.sign(Math.cos(s.a) * tx - Math.sin(s.a) * tz) * yon * Math.max(0, kafa) * 1.8 * dt;
    return false;
  }
  // sinirKay(s, R, dt): daire biçimli oyun alanının kenarı
  function sinirKay(s, R_, dt) { const d = Math.hypot(s.x, s.z); if (d <= R_) return false; s.x *= R_ / d; s.z *= R_ / d; return duvarKay(s, s.x / R_, s.z / R_, dt); }
  return { engelKay, duvarKay, sinirKay, THREE, R, PI, us, kutu, silL, kureL, koniL, ag, grupYap, sar, teker, agacL, camL, palmiyeL, caliL, kayaL, bulutL, evL, lambaL, konL, citYap, ufukDekor, cevre: C, zeminYap, oyuncuYeni, girdiOku, surus, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ, BOX };
}
