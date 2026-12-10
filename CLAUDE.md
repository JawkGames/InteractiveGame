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
- Araçlarda geri vites yok: ayağını kaldırmak yavaşlatır / durdurur.

## Anlatım ekranı
- `ogreticiGoster(başlık, adımlar, {amac, iki, basla})`: oyun başlamadan, geri sayımdan önce; amaç cümlesi (`AMAC`) + adım kartları (oyuncunun karakteriyle, 2P'de kız + erkek), 4'ten fazla adım sayfalara bölünür.

## Çeviri kuralı (AAB öncesi)
- **AAB'den önce kullanıcının onayladığı Türkçe anlatımlar diğer dillere çevrilmeden AAB alınmaz.** Kullanıcının bir Türkçe anlatımı onayladığını görünce "diğer dillere çevireyim mi?" diye sor.
- Şu an yalnız Türkçe olan (çeviri bekleyen) yazılar: `AMAC` cümleleri, `MENU_AMAC`, anlatım kartı düğme/ipucu yazıları ("Başla", "🙆 Taç pozu: başla", "Kolunu yana aç: sayfa değiştir"), saklambaç anlatım adımları, park 3. adım sonucu. Değişen anlatım anahtarlarının diğer dil karşılıkları (dil/*.js) eski anlamı taşıyor; çeviride güncellenmeli.
