# InteractiveGame – çalışma notları

Kamerayla (MediaPipe poz) oynanan 3D oyuncak mini oyun derlemesi (1P / 2P). Three.js, ES modülleri; ortak motor `O` (index.html).

## Çalışma kuralları
- Her zaman `main` dalında çalış. `ios` dalına dokunma; kullanıcı "iOS gönder" deyince `ios = main` yapılır.
- Her değişiklikte `index.html` içindeki `const SURUM` artırılır.
- Gönderimden sonra kullanıcıya commit'e sabit test linki verilir: `https://raw.githack.com/JawkGames/InteractiveGame/<commit>/index.html`
- Yeni oyun modülü `scripts/hazirla.js` listesine eklenir.
- Kontrol: tüm js için `node --check`, `node scripts/dil-kontrol.js`, hareket algılama kukla testi `node scripts/hareket-dene.js` (sahte poz verisiyle 37 senaryo; hız/yatış/direksiyon değeri değişince çalıştır).

## Hareket kuralı (eforlu yarışlar)
- `O.adimHiz`: dört uzvun (iki kol, iki bacak) her biri hıza kendi payını katar; yarı uzuv = yarı hız, en yüksek hız aşılmaz, titreme hız vermez.
- Kollar direksiyon / gidon tutan oyunlarda (`yurumeK: 0.5`, gazete) iki bacak tek başına tam hız verir.
- Araç gazı bacak açmadır (`O.ayakGaz`, v5.135): ayaklar bitişik = durur, sağ ayağı sağa açtıkça ileri hızlanır, sol ayağı sola açınca geri gider (yavaş). Ayaklar kadrajda değilse araç durur ve "Ayaklarını göster" uyarısı çıkar (`O.ayakUyari`); eski yönteme düşülmez. Sonsuz yolda (itfaiye) geri gidilmez. v5.136: `BAC_TAM` 0.4 (aynı açıklık ≈ 2 kat hız). Direksiyon hassasiyeti `DIR_HAS = 0.5` ile yarıya indi (ayardaki 1 = eski 0.5).

## Anlatım ekranı
- `ogreticiGoster(başlık, adımlar, {amac, iki, basla})`: oyun başlamadan, geri sayımdan önce; amaç cümlesi (`AMAC`) + adım kartları (oyuncunun karakteriyle, 2P'de kız + erkek), 4'ten fazla adım sayfalara bölünür.

## Çeviri kuralı (AAB öncesi)
- **AAB'den önce kullanıcının onayladığı Türkçe anlatımlar diğer dillere çevrilmeden AAB alınmaz.** Kullanıcının bir Türkçe anlatımı onayladığını görünce "diğer dillere çevireyim mi?" diye sor.
- Çeviri bekleyen yazı yok (v5.129: anlatım yazıları 14 dile çevrildi). Yeni Türkçe anlatım eklenince EN sözlüğünün sonuna ve tüm `dil/*.js` dizilerinin sonuna aynı sırayla eklenir.
