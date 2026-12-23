// Gerçek çizim aralığını örnekler. Simülasyonun dt sınırı/oyun hızı bundan bağımsızdır.
export function kareButcesiKur({ enIyi = 0, enDusuk = 3 } = {}) {
  let sure, kare, gec, dusuk, iyi, bekle;
  function sifirla(ara = 0) {
    sure = kare = gec = dusuk = iyi = 0;
    bekle = ara;
  }
  sifirla();
  function olc(dt, kademe, etkin = true) {
    if (!etkin) { sifirla(); return kademe; }
    if (!Number.isFinite(dt) || dt <= 0) return kademe;
    const ornek = Math.min(dt, .5); // yalnız bir uzun takılma tüm pencereye hükmetmesin
    if (bekle > 0) { bekle -= ornek; return kademe; }
    sure += ornek;
    kare++;
    if (ornek > .0345) gec++;
    if (sure < 1.2) return kademe;
    const fps = kare / sure, gecPayi = gec / kare;
    sure = kare = gec = 0;
    dusuk = fps < 31 && gecPayi > .32 ? dusuk + 1 : 0;
    iyi = fps >= 55 && gecPayi < .025 ? iyi + 1 : 0;
    if (kademe < enDusuk && (dusuk >= 2 || (fps < 25 && gecPayi > .68))) {
      const adim = fps < 23 ? 2 : 1;
      sifirla(.8);
      return Math.min(enDusuk, kademe + adim);
    }
    if (kademe > enIyi && iyi >= 8) {
      sifirla(2.4);
      return kademe - 1;
    }
    return kademe;
  }
  return { olc, sifirla };
}

// ÇÖZÜNÜRLÜK BÜTÇESİ: oyun akıcılığı (saniyede 60 kare) tutmuyorsa önce sahnenin iç çözünürlüğü azar azar düşer; ekran çözünürlüğü, yazılar ve
// keskinleştirme aynı kalır, hiçbir gölgelendirici yeniden derlenmez (takılma olmaz). Rahatlayınca geri yükselir; yükselince yine zorlanıyorsa bir sonraki
// deneme daha geç yapılır. Küçültmek işe yaramıyorsa (iş çözünürlükte değilse) görüntü eski hâline döner ve uzun süre dokunulmaz.
//   olc(dt, hedef, etkin): dt gerçek kare aralığı, hedef istenen aralık (sn). Döner: ölçek (1 = tam)
export const OLCEKLER = [1, .92, .84, .77, .7, .64, .58];
export function olcekButcesiKur({ basla = 0, taban = OLCEKLER.length - 1 } = {}) {
  let i = Math.min(basla, taban), enAlt = taban, sure, kare, gec, top, iyi, bekle, sabir = 5, yukT = 1e9, ilk = null, kilit = 0, ceza = 30, rahatT = 0, darda = false;
  function sifirla(ara = 0) { sure = kare = gec = top = iyi = 0; bekle = ara; rahatT = 0; ilk = null; }
  sifirla(.5);
  function olc(dt, hedef, etkin = true) {
    if (!etkin) { sifirla(.5); return OLCEKLER[i]; }
    if (!(dt > 0) || dt > .25) return OLCEKLER[i];      // tek uzun takılma (sekme, bildirim) sayılmaz
    if (kilit > 0) kilit -= dt; yukT += dt;
    if (bekle > 0) { bekle -= dt; return OLCEKLER[i]; }
    sure += dt; kare++; top += dt; if (dt > hedef * 1.4) gec++;
    if (sure < .7) return OLCEKLER[i];
    const ort = top / kare, pay = gec / kare, zor = pay > .2 || ort > hedef * 1.18; sure = kare = gec = top = 0;
    darda = zor && (i >= enAlt || kilit > 0);
    if (zor) {
      iyi = rahatT = 0;
      if (kilit > 0) return OLCEKLER[i];
      if (i < enAlt) { ilk ||= { i, ort }; if (yukT < 6) sabir = Math.min(90, sabir * 2.2); i = Math.min(enAlt, i + (ort > hedef * 1.7 ? 2 : 1)); bekle = .25; }
      else if (ilk && ort > ilk.ort * .9) { kilit = ceza = Math.min(480, ceza * 2); i = ilk.i; ilk = null; bekle = .5; }      // sonuna kadar küçüldü, hızlanmadı: iş çözünürlükte değil, görüntü geri verilir
      return OLCEKLER[i];
    }
    ilk = null; if (pay < .04) { iyi += .7; rahatT += .7; } else iyi = Math.max(0, iyi - .7);
    if (i > 0 && iyi >= sabir) { i--; iyi = 0; yukT = 0; bekle = .25; }
    return OLCEKLER[i];
  }
  // rahat: en az 5 sn tam çözünürlükte takılmadan akıyor (ekran kartında boş yer var) • darda: en küçük ölçekte bile yetişmiyor
  return { olc, sifirla, get olcek() { return OLCEKLER[i]; }, get sira() { return i; }, get rahat() { return i === 0 && rahatT >= 5; }, get darda() { return darda; }, koy(n) { i = Math.min(enAlt, Math.max(0, n)); sifirla(1); }, tabanla(t) { enAlt = Math.min(taban, t); if (i > enAlt) i = enAlt; } };
}

// EKRAN DÜZENİ: ekranın tazeleme süresini izler, kareleri onun tam katına oturtur (90 Hz'de her tazelemede, 120'de ikide bir, 144'te ikide bir):
// "60'a sabitle" 90 Hz ekranda kareleri 11 / 22 ms diye düzensiz dağıtıp titretiyordu.
export function ekranDuzeniKur(enCok = 60) {
  let T = 1000 / 60, son = 0, sonCizim = -1e9, sinir = 0; const L = [], B = [];
  return {
    ciz(damga, bos = false) {      // bu tazelemede çizilsin mi. bos: sahne çizilmiyor (menü); o sırada da 30 kare geliyorsa ekran sınırlıdır (pil tasarrufu), oyun yavaş sayılmaz
      const a = damga - son; son = damga; if (bos) { if (a > 3 && a < 70) B.push(a); if (B.length >= 30) { B.sort((x, y) => x - y); sinir = B[15] > 26 ? B[15] : 0; B.length = 0; } return true; }
      if (a > 3 && a < 26) { L.push(a); if (L.length >= 40) { L.sort((x, y) => x - y); T = L[14]; L.length = 0; } }      // alt üçte bir: takılan kareler süreyi büyütmez
      const ara = this.ara, g = damga - sonCizim; if (g < ara - Math.min(2, T * .4)) return false;
      sonCizim = g > ara * 3 ? damga : damga - Math.min(g % ara, T * .3); return true;
    },
    get T() { return T; }, get ara() { return sinir || Math.max(1, Math.floor((1000 / enCok + 1.4) / T)) * T; }
  };
}
