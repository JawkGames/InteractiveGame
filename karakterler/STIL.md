# Çocuk karakterleri — stil rehberi (v6.1)

Oyuncu karakterleri **gerçekçi, sevimli çocuklardır** (6–9 yaş): gerçek göz kapağı, tel tel saç, dokuma kumaş, bükülen kol ve bacak. Oyuncak, bebek ya da yuvarlak parçalardan dizilmiş figür görünümü olmaz.
Tanıdık bir film, oyun ya da markanın karakterine benzemezler.

## Dosyalar
- `insan.js` yapım araçları: yüz heykeli, göz, ağız, kulak, el, `boru` (kesitten akan yüzey), `tel` / `dok` / `orgu` (saç), malzemeler.
- `cocuk.js` iskelet, beden, giysi kalıpları, ayakkabı; `YUZ_PROFIL` her çocuğun yüz oranları.
- `karakterler/<id>.js` tanım, `karakterler/ortak.js` ortak aksesuar (fiyonk, beyzbol şapkası, arma, baskı yolları), `karakterler/hepsi.js` liste. Örnek: `_ornek.js`.

## Tanım
- `ust`: tisort | uzunKol | kazak | kapusonlu | elbise; `alt`: etek | pantolon | sort | tayt. `kolsuz`, `pufKol`, `cil`, `rugan` (atkılı ayakkabı), `kemersiz`, `yaka: "yok"`.
- `kumas: { ust, alt }`: triko, orgu, kot, muslin (yüzey türleri `yuzey.js`). `bol`: giysinin bedenden uzaklığı.
- `baski(x, R)` / `etekBaski(x, R)`: kumaş baskısı 2B tuvale çizilir; birim = oyun birimi, x = 0 ön orta, y yukarı (göğüs ≈ 0.33). Desen, çizgi, puan, amblem böyle yapılır (yüzeye parça yapıştırılmaz).
- Yetişkin / iri beden: `beden: { omuz, kalca (eklem x), govde, kol, bacak (kalınlık katı), bas (kafa ölçeği) }`; `bot: y` uzun konçlu bot; `renk.eldiven` eldivenli el, `renk.sakal` + `yuz.sakal` tıraş gölgesi.
- `ustBoy, etekY, sortY, pacaY, corapY, pli, taytCizgi: [renk, aralık], kolBoya(y, R)`: kalıp ayarları.
- Renkler doğal ton: saf, floresan renk kullanma. `paca` kıvrık paça, `serit` ayakkabı şeridi, `corapUst` çorap bandı.

## Saç
- Tutamlar kalın, tok ve parlaktır (`dilim` 4-5); kısa oğlan saçı için `kabarikSac(B, { yon, kabar, dik, bukle })`.
- `B.sacTaban` kafa derisini örter (saç çizgisi `B.sacCizgi(az)`), üstüne `B.dok(h, { n, az: [a, b], el, ayar })` ile tutam sıraları. az: 0 ön, ±π/2 kulak, π arka; el: yükseklik açısı.
- Tutam ayarları: `yon, boy, en, kal, kat` (yüzeyden uzaklık), `kalk` (kökte dikleşme), `yer` (yerçekimi), `dalga, bukle, ic` (içe kıvrım), `uc` (uç inceliği). `varis: [az, el]` verilirse tutam oraya taranır (örgü, topuz).
- Sallanan saç: `B.orguEkle(B.grup(B.bas, x, y, z))` içine `B.orgu`. Şapka parçaları `B.kepEkle`.
- Kaş açık kalsın; şapkalı çocukta perçem kökü şapka kenarının altında başlasın.

## Ölçüler (önü -z, solu -x)
- Bas uzayı: kafatası merkezi (0, 0.05, 0.026), yarıçap 0.266 × 0.258 × 0.290; göz (±0.107, -0.022), ağız y -0.156, çene ucu ≈ -0.25. `bas` grubu 1.15 ölçekli.
- Gövde uzayı: `B.govYuzey(x, y, d)` yüzey noktası ve normali; cep / pat `B.yama`, askı / ip `B.serit`, yaka `B.yakaKanat`, ek giysi katı `B.katGov`, kol oyuğu biyesi `kolBiye`, şort şeridi `yanSerit`.
- Eklem yerleri değişmez: omuz (±0.240, 0.47), dirsek -0.30, kalça ±0.14, diz -0.40, taban -0.435.
