// Interactive Game — OYUNCAK TANK SAVAŞI
// Ortada çitle çevrili bir arena. Oyuncak yeşil tankın kapağından belinden yukarısı çıkar. Her yandan yeşil plastik oyuncak askerler ve kurmalı teneke
// robotlar gelir: onları tankla ez; ezilmeyen dev oyuncak robota tank topu at. Kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi).
//   Dönmek: iki yumruğu direksiyon gibi tutup çevirmek (araba oyunuyla aynı okuma).
//   Gitmek: yerinde yürümek (dizlerin ve ayakların hareketi; ne kadar hızlı yürürsen tank o kadar hızlı).
//   Ateş: başını hızlıca öne eğip kaldırmak (kafa sallama).
// Düşmanlar, mermiler ve efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
export default function tankKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mParlak, mMetal, mCelik, rast, sinirla, yaklas } = O;
  const { Pz, agac, cam, us, sar, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  const FX = efektYap(O);
  const ARENA = 30, OL = 2.6;      // arena yarıçapı, tank ölçeği
  const TANK_EN = 0.62 * OL, TANK_BOY = 0.78 * OL;      // ezme kutusu (yarı genişlik / yarı uzunluk)

  // Orijinal kalıp yeşil plastik oyuncak asker materyali (hafif parlak, tek parça enjeksiyon plastik görünümü)
  const mAsker = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.27, metalness: 0.03, clearcoat: 0.34, clearcoatRoughness: 0.28, envMapIntensity: 0.95
  });

  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  ezilir: tank üstünden geçince ölür mü; can: kaç top mermisi; hasar: tanka değince kaç can götürür
  const TUR = {
    asker: { ezilir: true, can: 1, hiz: 1.6, ol: 1.0, r: 0.5, hasar: 1, puan: 10, oran: 0.58, zipla: true },      // plastik asker: tabanıyla zıplayarak ilerler
    robot: { ezilir: true, can: 1, hiz: 2.8, ol: 0.9, r: 0.5, hasar: 1, puan: 15, oran: 0.28 },      // kurmalı teneke robot: hızlı, tıkır tıkır yürür
    dev: { ezilir: false, can: 3, hiz: 0.95, ol: 2.1, r: 1.25, hasar: 2, puan: 60, oran: 0.14 }      // dev oyuncak robot: ezilmez, 3 top ister
  };
  const ILK_SIRA = ["asker", "asker", "robot", "asker", "dev"];

  // ---------------------------------- MODELLER (çok malzemeli detaylı oyuncak 3D) ----------------------------------
  // Oyuncu tankı: zırh plakaları, kamuflaj, perçinler, parlayan farlar, yan etekler, çelik egzoz/çekme halkaları,
  // mühimmat sandığı, yakıt bidonu, branda rulosu, detaylı namlu frenli kule, sis havanları ve dalgalanan flama
  function tankYap() {
    const g = new THREE.Group(), YS = 0x4e9c38, KY = 0x2d6423, AC = 0x82c95c, PAL = 0x26242e, TEK = 0x67707d;
    const ekle = (parcalar, hedef, mat = mPlastik, golge = true) => {
      const a = new THREE.Mesh(O.birlestir(parcalar), mat); a.castShadow = golge; a.receiveShadow = true; hedef.add(a); return a;
    };

    // 1) Ana zırhlı gövde (parlak oyuncak boya + mat plastik detaylar)
    const boya = [
      p(yKutu(0.84, 0.25, 1.24, 0.065), YS, 0, 0.36, 0),
      p(yKutu(0.78, 0.15, 0.38, 0.05), YS, 0, 0.31, 0.68, -0.48, 0, 0),       // eğimli ön zırh
      p(yKutu(0.74, 0.15, 0.28, 0.05), YS, 0, 0.32, -0.66, 0.42, 0, 0),       // eğimli arka zırh
      p(yKutu(0.68, 0.05, 0.9, 0.02), KY, 0, 0.495, -0.04),                   // üst zırh güvertesi
      // Ön şerit + büyük ordu yıldızı arması
      p(yKutu(0.54, 0.022, 0.09, 0.01), R.sari, 0, 0.502, 0.44),
      p(sil(16), R.beyaz, 0, 0.506, 0.27, 0, 0, 0, 0.105, 0.014, 0.105),
      p(koni(5), R.kirmizi, 0, 0.516, 0.27, 0, 0, 0, 0.072, 0.014, 0.072),
      // Kamuflaj benekleri
      ...([[-0.22, 0.32, 0.13], [0.23, -0.22, 0.16], [0.06, -0.5, 0.1], [-0.26, -0.32, 0.09], [0.25, 0.22, 0.09]]
        .map(([x, z, r]) => p(kure(10), AC, x, 0.495, z, 0, 0, 0, r, 0.022, r * 1.25))),
      // Yan çamurluk etekleri (side skirts)
      ...[-1, 1].flatMap(s => [
        p(yKutu(0.31, 0.045, 1.48, 0.016), YS, s * 0.48, 0.33, 0),
        p(yKutu(0.045, 0.13, 1.38, 0.014), KY, s * 0.625, 0.27, 0)
      ])
    ];
    ekle(boya, g, mBoya);

    // 2) Palet yuvaları, tekerlekler, ahşap sandık, kırmızı yakıt bidonu, sarılı branda, motor ızgarası
    const plastik = [
      // Motor ızgara plakaları (arka güverte)
      ...[-0.14, 0, 0.14].map(x => p(yKutu(0.1, 0.03, 0.28, 0.008), 0x262933, x, 0.52, -0.44)),
      // Ahşap mühimmat sandığı + kırmızı yedek yakıt bidonu + branda rulosu
      p(yKutu(0.24, 0.1, 0.17, 0.02), 0xb87e42, -0.22, 0.55, -0.32),
      p(yKutu(0.25, 0.025, 0.18, 0.008), 0x7a4c22, -0.22, 0.55, -0.32),
      p(yKutu(0.14, 0.14, 0.12, 0.025), R.kirmizi, 0.24, 0.57, -0.33),
      p(sil(8), R.sari, 0.24, 0.65, -0.33, 0, 0, 0, 0.025, 0.03, 0.025),
      p(sil(12), 0xd4be92, 0, 0.55, -0.62, 0, 0, PI / 2, 0.06, 0.44, 0.06),
      p(simit(0.062, 0.012, PI * 2, 12), 0x6e4426, -0.14, 0.55, -0.62, 0, PI / 2, 0),
      p(simit(0.062, 0.012, PI * 2, 12), 0x6e4426, 0.14, 0.55, -0.62, 0, PI / 2, 0),
      // Yedek palet baklaları (ön zırhta)
      p(yKutu(0.18, 0.03, 0.1, 0.008), PAL, 0, 0.34, 0.81, -0.48, 0, 0)
    ];
    for (const s of [-1, 1]) {
      plastik.push(p(yKutu(0.24, 0.26, 1.44, 0.11), PAL, s * 0.48, 0.17, 0));
      for (let i = 0; i < 6; i++) {
        plastik.push(
          p(sil(14), TEK, s * 0.555, 0.14, -0.55 + i * 0.22, 0, 0, PI / 2, 0.09, 0.055, 0.09),
          p(sil(10), 0x3b404d, s * 0.585, 0.14, -0.55 + i * 0.22, 0, 0, PI / 2, 0.042, 0.035, 0.042)
        );
      }
      for (const z of [-0.69, 0.69]) plastik.push(p(sil(14), 0x454b59, s * 0.555, 0.2, z, 0, 0, PI / 2, 0.08, 0.06, 0.08));
    }
    ekle(plastik, g, mPlastik);

    // 3) Çelik parçalar: ön far çerçeveleri, çekme halkaları, ikiz egzoz susturucuları, yan perçinler
    const celik = [
      ...[-1, 1].flatMap(s => [
        p(simit(0.058, 0.014, PI * 2, 12), 0, s * 0.29, 0.42, 0.69),
        p(simit(0.045, 0.012, PI * 2, 12), 0, s * 0.26, 0.28, 0.83, PI / 2, 0, 0),
        p(sil(10), 0, s * 0.31, 0.48, -0.68, 0.3, 0, 0, 0.042, 0.22, 0.042),
        p(simit(0.044, 0.01, PI * 2, 10), 0, s * 0.31, 0.58, -0.71, PI / 2 + 0.3, 0, 0)
      ]),
      // Çamurluk üstü perçinler
      ...[-1, 1].flatMap(s => [-0.5, -0.25, 0, 0.25, 0.5].map(z => p(kure(6), 0, s * 0.635, 0.29, z, 0, 0, 0, 0.016)))
    ];
    ekle(celik, g, mCelik);

    // 4) Parlayan ön farlar ve arka stop lambaları
    ekle([
      p(kure(10), 0xfff5b8, -0.29, 0.42, 0.69, 0, 0, 0, 0.05),
      p(kure(10), 0xfff5b8, 0.29, 0.42, 0.69, 0, 0, 0, 0.05),
      p(yKutu(0.08, 0.04, 0.03, 0.01), 0xff4252, -0.32, 0.38, -0.74),
      p(yKutu(0.08, 0.04, 0.03, 0.01), 0xff4252, 0.32, 0.38, -0.74)
    ], g, mParlak, false);

    // 5) Akan palet dişleri
    const paletler = [-1, 1].map(s => {
      const pl = new THREE.Group(); pl.position.x = s * 0.48;
      for (let i = 0; i < 13; i++) {
        const m = new THREE.Mesh(O.birlestir([p(yKutu(0.25, 0.024, 0.055, 0.006), 0x1a1820, 0, 0, 0)]), mPlastik);
        m.position.set(0, 0.308, -0.62 + i * 0.105); pl.add(m);
      }
      g.add(pl); return pl;
    });

    // 6) Detaylı kule (taret + namlu freni + sis havanları + açık kapak + anten + dalgalanan bayrak)
    const kule = new THREE.Group(); kule.position.set(0, 0.5, -0.06); g.add(kule);
    ekle([
      p(kure(20), YS, 0, 0.07, 0, 0, 0, 0, 0.39, 0.185, 0.45),
      p(sil(20), KY, 0, 0, 0, 0, 0, 0, 0.37, 0.06, 0.37),
      // Komutan kapağı + açık kapak kalkanı (önde: karakteri kapatmaz)
      p(simit(0.145, 0.028, PI * 2, 18), KY, 0, 0.215, -0.04, PI / 2, 0, 0),
      p(yKutu(0.27, 0.03, 0.23, 0.012), KY, 0, 0.29, 0.21, 1.15, 0, 0),
      // Namlu zırh kalkanı (mantlet) + kademeli namlu + duman tahliye silindiri + namlu freni
      p(yKutu(0.24, 0.16, 0.16, 0.045), KY, 0, 0.08, 0.39),
      p(sil(14), 0x3b6e28, 0, 0.08, 0.72, PI / 2, 0, 0, 0.048, 0.64, 0.048),
      p(sil(14), YS, 0, 0.08, 0.66, PI / 2, 0, 0, 0.064, 0.18, 0.064),          // fume extractor
      p(yKutu(0.11, 0.1, 0.14, 0.022), 0x2c521e, 0, 0.08, 1.06),               // muzzle brake
      p(sil(10), 0x1b1922, 0, 0.08, 1.135, PI / 2, 0, 0, 0.036, 0.02, 0.036),
      // Arka kule sepeti / çanta
      p(yKutu(0.38, 0.11, 0.14, 0.025), KY, 0, 0.08, -0.44),
      // Anten direği
      p(sil(6), 0x2d2a33, -0.26, 0.4, -0.24, 0, 0, 0, 0.012, 0.54, 0.012)
    ], kule, mBoya);

    // Kule çelik detayları: iki yanda 3'lü sis havanı tüpleri + namlu halkası
    ekle([
      p(simit(0.052, 0.01, PI * 2, 12), 0, 0, 0.08, 0.96),
      ...[-1, 1].flatMap(s => [-0.04, 0.02, 0.08].map((dz, i) => p(sil(8), 0, s * 0.34, 0.12 + i * 0.018, 0.16 + dz, 0.5, s * 0.35, 0, 0.022, 0.11, 0.022)))
    ], kule, mCelik);

    // Kule yan altın yıldız armaları
    ekle([
      p(sil(14), 0, 0.385, 0.08, 0, 0, 0, PI / 2, 0.085, 0.014, 0.085),
      p(sil(14), 0, -0.385, 0.08, 0, 0, 0, PI / 2, 0.085, 0.014, 0.085)
    ], kule, mMetal);

    // Dalgalanan kule flaması (ayrı mesh)
    const bayrak = new THREE.Mesh(O.birlestir([
      p(yKutu(0.18, 0.11, 0.01, 0.004), R.kirmizi, 0.09, 0, 0),
      p(kure(6), R.sari, 0.09, 0, 0.008, 0, 0, 0, 0.028)
    ]), mPlastik);
    bayrak.position.set(-0.26, 0.61, -0.24); kule.add(bayrak);

    g.scale.setScalar(OL);
    return { g, kule, paletler, bayrak };
  }

  // Düşman modelleri: gövde tek parça, kollar / bacaklar ayrı gruplar (yürürken sallanır). tur: asker | robot | dev
  function dusmanYap(tur) {
    const g = new THREE.Group();
    const uzuv = (x, y, parcalar, mat = mPlastik) => {
      const e = new THREE.Group(); e.position.set(x, y, 0);
      const m = new THREE.Mesh(O.birlestir(parcalar), mat); m.castShadow = true; e.add(m); g.add(e); return e;
    };
    let kollar, bacaklar, anahtar = null;

    if (tur === "asker") {
      // ORİJİNAL YEŞİL PLASTİK OYUNCAK ASKER (Classic Green Army Man):
      // Tek renk enjeksiyon-kalıp zeytin yeşili plastik, oval taban kaidesi, M1 geniş siperli miğfer,
      // yaka/cep/palaska/matara/sırt çantası+uyku tulumu, iki elle nişan alınan uzun namlulu süngülü tüfek
      const YS = 0x4f7f2c, KY = 0x446f25, AC = 0x5c8f36;
      const l = [
        // İkonik oval pahlı plastik asker kaidesi (taban)
        p(sil(22), YS, 0, 0.032, 0.02, 0, 0, 0, 0.36, 0.064, 0.28),
        p(simit(0.32, 0.022, PI * 2, 22), KY, 0, 0.048, 0.02, PI / 2, 0, 0, 1.0, 0.78, 1),
        // Üniforma ceketi: gövde, omuz apoletleri, yakalık, göğüs cepleri, çapraz fişeklik kayışı
        p(yKutu(0.36, 0.44, 0.23, 0.075), YS, 0, 0.84, 0),
        p(yKutu(0.11, 0.1, 0.04, 0.015), AC, -0.09, 0.91, 0.115),
        p(yKutu(0.11, 0.1, 0.04, 0.015), AC, 0.09, 0.91, 0.115),
        p(yKutu(0.41, 0.055, 0.06, 0.015), KY, 0, 0.86, 0.11, 0, 0, 0.72),       // çapraz kayış
        p(yKutu(0.41, 0.055, 0.06, 0.015), KY, 0, 0.86, -0.11, 0, 0, -0.72),
        p(simit(0.11, 0.028, PI * 2, 14), AC, 0, 1.06, 0, PI / 2, 0, 0),          // ceket yakası
        // Kalın palaska kemeri + ön toka + yan matara ve fişek kılıfları
        p(yKutu(0.39, 0.075, 0.26, 0.02), KY, 0, 0.63, 0),
        p(yKutu(0.08, 0.085, 0.05, 0.012), AC, 0, 0.63, 0.13),
        p(kure(10), KY, -0.21, 0.61, -0.03, 0, 0, 0, 0.065, 0.085, 0.055),        // matara
        p(yKutu(0.08, 0.1, 0.06, 0.015), KY, 0.21, 0.62, 0.04),                   // mühimmat cebi
        // Büyük asker sırt çantası + üstte uyku tulumu rulosu + katlanır kürek detayı
        p(yKutu(0.28, 0.32, 0.14, 0.045), KY, 0, 0.85, -0.18),
        p(yKutu(0.26, 0.07, 0.15, 0.02), AC, 0, 0.97, -0.18),
        p(sil(12), AC, 0, 1.05, -0.19, 0, 0, PI / 2, 0.062, 0.3, 0.062),          // uyku tulumu
        // Baş + boyun + hafif kabartmalı monokrom plastik yüz (burun, kaş, çene — boyalı göz yok!)
        p(sil(10), YS, 0, 1.09, 0, 0, 0, 0, 0.075, 0.1, 0.075),
        p(kure(16), YS, 0, 1.2, 0.01, 0, 0, 0, 0.145, 0.165, 0.15),
        p(kure(8), AC, 0, 1.195, 0.155, 0, 0, 0, 0.028, 0.038, 0.03),             // burun
        p(yKutu(0.13, 0.024, 0.03, 0.008), KY, 0, 1.24, 0.14),                    // kaş çıkıntısı
        p(yKutu(0.075, 0.02, 0.02, 0.006), KY, 0, 1.135, 0.14),                   // çene çizgisi
        // Klasik M1 geniş kenarlı Amerikan asker miğferi + miğfer bandı + yan çene kayışları
        p(kure(18), KY, 0, 1.29, -0.01, 0, 0, 0, 0.205, 0.145, 0.215),
        p(sil(20), KY, 0, 1.255, -0.005, 0.06, 0, 0, 0.235, 0.028, 0.245),        // kavisli miğfer kenarı
        p(simit(0.2, 0.018, PI * 2, 18), AC, 0, 1.295, -0.01, PI / 2, 0, 0),      // miğfer bandı
        p(kapsul(0.012, 0.11), KY, -0.14, 1.18, 0.04, 0, 0, 0.22),
        p(kapsul(0.012, 0.11), KY, 0.14, 1.18, 0.04, 0, 0, -0.22)
      ];
      // Hücum duruşunda botlu bacaklar (tabana basan)
      bacaklar = [
        uzuv(-0.1, 0.6, [
          p(kapsul(0.072, 0.26), YS, 0, -0.15, 0.04, -0.25, 0, 0),
          p(kapsul(0.064, 0.24), KY, 0, -0.37, 0.03, 0.18, 0, 0),
          p(yKutu(0.11, 0.09, 0.2, 0.03), KY, 0, -0.5, 0.08)                      // asker botu
        ], mAsker),
        uzuv(0.1, 0.6, [
          p(kapsul(0.072, 0.26), YS, 0, -0.15, -0.05, 0.25, 0, 0),
          p(kapsul(0.064, 0.24), KY, 0, -0.37, -0.08, -0.15, 0, 0),
          p(yKutu(0.11, 0.09, 0.2, 0.03), KY, 0, -0.5, -0.04)
        ], mAsker)
      ];
      // Kollar + sağ elde uzun namlulu, dipçikli, şarjörlü ve süngülü klasik plastik piyade tüfeği
      kollar = [
        uzuv(-0.21, 0.99, [
          p(kapsul(0.058, 0.22), YS, 0, -0.14, 0.04, -0.3, 0, 0.2),
          p(kure(8), AC, 0.07, -0.28, 0.12, 0, 0, 0, 0.055)
        ], mAsker),
        uzuv(0.21, 0.99, [
          p(kapsul(0.058, 0.22), YS, 0, -0.14, 0.02, -0.2, 0, -0.15),
          p(kure(8), AC, -0.05, -0.27, 0.08, 0, 0, 0, 0.055),
          // Klasik M1 / M16 plastik tüfek: dipçik + gövde + şarjör + uzun namlu + arpacık + plastik süngü
          p(yKutu(0.05, 0.095, 0.22, 0.015), KY, -0.06, -0.3, -0.06, 0.1, 0, 0),  // dipçik
          p(yKutu(0.055, 0.085, 0.34, 0.015), KY, -0.06, -0.28, 0.18),            // gövde
          p(yKutu(0.036, 0.12, 0.065, 0.01), AC, -0.06, -0.36, 0.22, 0.25, 0, 0), // şarjör
          p(sil(8), AC, -0.06, -0.26, 0.52, PI / 2, 0, 0, 0.022, 0.38, 0.022),    // uzun namlu
          p(yKutu(0.018, 0.055, 0.02, 0.005), AC, -0.06, -0.22, 0.66),            // arpacık
          p(koni(4), AC, -0.06, -0.295, 0.72, PI / 2, 0, 0, 0.024, 0.16, 0.012)   // süngü
        ], mAsker)
      ];
      kollar.forEach(k => { k.rotation.x = -1.15; });
      const govde = new THREE.Mesh(O.birlestir(l), mAsker); govde.castShadow = true; g.add(govde);
      return { g, govde, kollar, bacaklar, bar: null, anahtar: null };
    }

    // KURMALI TENEKE ROBOT (robot) veya DEV OYUNCAK ROBOT (dev)
    const dev = tur === "dev", GV = dev ? 0x3b5998 : 0xb8c2d1, KY = dev ? 0x243866 : 0x7a8599, VZ = dev ? 0xff3b4d : 0x5be8ff;
    const l = [
      // Gövde + bel kuşağı + omuz halkaları + boyun
      p(yKutu(0.54, 0.52, 0.38, 0.065), GV, 0, 0.84, 0),
      p(yKutu(0.56, 0.085, 0.4, 0.025), KY, 0, 0.59, 0),
      p(yKutu(0.36, 0.22, 0.04, 0.02), KY, 0, 0.88, 0.19),
      p(sil(10), KY, 0, 1.12, 0, 0, 0, 0, 0.095, 0.12, 0.095),
      // Baş + vida başı kulaklar + ağız ızgarası + anten
      p(yKutu(0.42, 0.34, 0.36, 0.065), GV, 0, 1.32, 0),
      p(yKutu(0.34, 0.11, 0.03, 0.03), 0x1a1e2b, 0, 1.35, 0.18),
      p(yKutu(0.22, 0.065, 0.025, 0.015), KY, 0, 1.22, 0.18),
      p(sil(12), KY, -0.24, 1.32, 0, 0, 0, PI / 2, 0.07, 0.055, 0.07),
      p(sil(12), KY, 0.24, 1.32, 0, 0, 0, PI / 2, 0.07, 0.055, 0.07),
      p(sil(8), KY, 0, 1.56, 0, 0, 0, 0, 0.018, 0.18, 0.018)
    ];
    const parlakP = [
      p(yKutu(0.3, 0.075, 0.025, 0.02), VZ, 0, 1.35, 0.195),                      // parlayan göz/vizör
      p(kure(8), dev ? R.sari : R.kirmizi, 0, 1.67, 0, 0, 0, 0, 0.052),           // parlayan anten ucu
      p(kure(8), R.kirmizi, -0.1, 0.92, 0.215, 0, 0, 0, 0.035),
      p(kure(8), R.sari, 0, 0.92, 0.215, 0, 0, 0, 0.035),
      p(kure(8), R.yesil, 0.1, 0.92, 0.215, 0, 0, 0, 0.035)
    ];
    if (dev) {
      // Dev oyuncak robot: geniş zırhlı omuzlar, omuz füzeleri, altın taç/boynuzlar ve göğüs enerji çekirdeği
      l.push(
        p(yKutu(0.22, 0.16, 0.44, 0.045), R.kirmizi, -0.37, 1.1, 0),
        p(yKutu(0.22, 0.16, 0.44, 0.045), R.kirmizi, 0.37, 1.1, 0),
        p(koni(8), R.sari, -0.37, 1.24, 0.14, PI / 2, 0, 0, 0.055, 0.14, 0.055),
        p(koni(8), R.sari, 0.37, 1.24, 0.14, PI / 2, 0, 0, 0.055, 0.14, 0.055),
        p(koni(6), R.sari, -0.15, 1.56, 0.04, 0, 0, 0.35, 0.06, 0.18, 0.06),
        p(koni(6), R.sari, 0.15, 1.56, 0.04, 0, 0, -0.35, 0.06, 0.18, 0.06),
        p(simit(0.11, 0.025, PI * 2, 16), R.sari, 0, 0.82, 0.21)
      );
      parlakP.push(p(kure(10), 0xffae2b, 0, 0.82, 0.21, 0, 0, 0, 0.085, 0.085, 0.03));
    } else {
      // Kurmalı teneke robot: sırtta ayrı dönen altın kurma anahtarı!
      anahtar = new THREE.Mesh(O.birlestir([
        p(sil(8), 0, 0, 0, -0.07, PI / 2, 0, 0, 0.024, 0.14, 0.024),
        p(simit(0.085, 0.022, PI * 2, 14), 0, -0.085, 0, -0.15),
        p(simit(0.085, 0.022, PI * 2, 14), 0, 0.085, 0, -0.15)
      ]), mMetal);
      anahtar.position.set(0, 0.86, -0.2); anahtar.castShadow = true; g.add(anahtar);
    }

    kollar = [-1, 1].map(s_ => uzuv(s_ * (dev ? 0.36 : 0.32), 0.99, [
      p(kure(10), KY, 0, 0, 0, 0, 0, 0, dev ? 0.095 : 0.07),
      p(sil(10), KY, 0, -0.15, 0, 0, 0, 0, dev ? 0.075 : 0.055, 0.28, dev ? 0.075 : 0.055),
      dev
        ? p(yKutu(0.24, 0.22, 0.24, 0.05), R.kirmizi, 0, -0.35, 0)
        : p(simit(0.08, 0.026, PI * 1.45, 14), R.kirmizi, 0, -0.34, 0, 0, PI / 2, -0.8)      // kıskaç el
    ], mBoya));
    bacaklar = [-1, 1].map(s_ => uzuv(s_ * 0.14, 0.58, [
      p(sil(10), KY, 0, -0.19, 0, 0, 0, 0, dev ? 0.09 : 0.072, 0.36, dev ? 0.09 : 0.072),
      p(yKutu(dev ? 0.22 : 0.17, 0.1, dev ? 0.3 : 0.25, 0.035), dev ? R.kirmizi : GV, 0, -0.4, 0.04)
    ], mBoya));
    kollar.forEach(k => { k.rotation.x = -0.9; });

    const govde = new THREE.Mesh(O.birlestir(l), mBoya); govde.castShadow = true; g.add(govde);
    g.add(new THREE.Mesh(O.birlestir(parlakP), mParlak));

    let bar = null;      // can çubuğu (sadece dev)
    if (dev) {
      bar = new THREE.Group(); bar.position.y = 2.08;
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.11), new THREE.MeshBasicMaterial({ color: 0x222222, depthWrite: false }));
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.89, 0.075), new THREE.MeshBasicMaterial({ color: 0xff4756, depthWrite: false }));
      b.position.z = 0.001; bar.add(a, b); bar.dolu = b; g.add(bar);
    }
    return { g, govde, kollar, bacaklar, bar, anahtar };
  }

  function mermiGeo() {
    return O.birlestir([
      p(sil(12), 0xd9a13a, 0, 0, 0, PI / 2, 0, 0, 0.095, 0.34, 0.095),
      p(koni(12), 0xcbd3e0, 0, 0, 0.24, PI / 2, 0, 0, 0.095, 0.18, 0.095),
      p(simit(0.096, 0.015, PI * 2, 12), R.kirmizi, 0, 0, 0.12),
      p(sil(10), 0x6e4426, 0, 0, -0.19, PI / 2, 0, 0, 0.075, 0.06, 0.075)
    ]);
  }

  // ---------------------------------- OYUN ----------------------------------
  function tank() {
    let grup, tk, dusmanlar = [], mermiler = [], flamalar = [], bulutlar = [], radar = null;
    let can, skor, ezilen, sure, sayac, ilk, bitti, yukleT, hasarT, egzozT = 0;
    const S = { x: 0, z: 0, yon: 0, hiz: 0, donus: 0, adim: 0, iler: 0, geri: 0 };      // tank: konum, yön (rad, +z ileri), hız
    const G = { dir: 0, adim: 0, onc: null, basY: 0, basV: 0, basOnc: null, basHazir: true, gor: false };      // kamera girdisi
    const tmp = new THREE.Vector3();
    const ileri = (a = S.yon) => [Math.sin(a), Math.cos(a)];

    // ---------------- düşmanlar ----------------
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) { const m = dusmanYap(tur); grup.add(m.g); e = { tur, ...m, aktif: false }; dusmanlar.push(e); }
      return e;
    }
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 300), aktifSay = dusmanlar.filter(d => d.aktif && d.durum === "gel").length;
      if (aktifSay >= 4 + Math.round(zor * 8)) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "asker"; }
      // çoğunlukla tankın sağından ve solundan, bazen önünden; arena kenarından girer
      const yan = Math.random(), aci = S.yon + (yan < 0.4 ? PI / 2 : yan < 0.8 ? -PI / 2 : 0) + (Math.random() - 0.5) * 0.9;
      const e = dusmanAl(tur), TR_ = TUR[tur];
      Object.assign(e, { aktif: true, durum: "gel", can: TR_.can, x: Math.sin(aci) * (ARENA - 1), z: Math.cos(aci) * (ARENA - 1), t: Math.random() * 6, faz: Math.random() * 6, vurT: 0, ezT: 0, itX: 0, itZ: 0,
        hiz: TR_.hiz * Z().hiz * (0.85 + 0.35 * zor) * (0.85 + Math.random() * 0.3) });
      e.g.visible = true; e.g.scale.setScalar(TR_.ol); e.g.rotation.set(0, 0, 0); if (e.bar) { e.bar.dolu.scale.x = 1; e.bar.dolu.position.x = 0; }
    }
    const kapatD = e => { e.aktif = false; e.g.visible = false; };
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };
    // tankın yerel çerçevesinde nokta: (yan, ileri)
    function tankYerel(x, z) { const dx = x - S.x, dz = z - S.z, [fx, fz] = ileri(); return [dx * fz - dz * fx, dx * fx + dz * fz]; }
    const PARCA = { asker: [0x4f7f2c, 0x446f25, 0x5c8f36], robot: [0xb8c2d1, 0x7a8599, 0xffcf3a, R.kirmizi], dev: [0x3b5998, 0x243866, R.kirmizi, R.sari] };
    function ezildi(e) {      // oyuncak ezilmesi: yassılaşır, plastik / teneke parçalar ve yıldızlar saçılır
      e.durum = "ez"; e.ezT = 0; ezilen++; skor += TUR[e.tur].puan; skorYaz();
      O.cal("tekme", 0.8, 0.8 + Math.random() * 0.3); O.sarsinti(0.06);
      FX.parcaAt(e.x, 0.6, e.z, 12, 4.2, PARCA[e.tur], 0.11); if (e.tur === "robot") O.cal("teneke", 0.7, 0.9 + Math.random() * 0.2); O.parAt(e.x, 1, e.z, 10, 0xffe066, 4, 0.1);
    }
    function oldu(e, buyuk) {
      e.durum = "uc"; e.ezT = 0; skor += TUR[e.tur].puan; ezilen++; skorYaz();
      const [fx, fz] = [e.x - S.x, e.z - S.z], n = Math.hypot(fx, fz) || 1; e.itX = fx / n * 9; e.itZ = fz / n * 9; e.vy = 8;
      FX.parcaAt(e.x, 1, e.z, buyuk ? 22 : 12, 5.2, PARCA[e.tur], buyuk ? 0.17 : 0.11);
      if (buyuk) O.durumYaz("💥 " + T("Dev yıkıldı!") + " +" + TUR.dev.puan);
    }
    function hasarAl(n, e) {
      if (hasarT > 0 || bitti) return;
      can -= n; hasarT = 1.1; O.flas(); O.sarsinti(0.35); O.cal("kaza", 0.8); skorYaz();
      if (e) { const [fx, fz] = [S.x - e.x, S.z - e.z], d = Math.hypot(fx, fz) || 1; S.x += fx / d * (e.tur === "dev" ? 1.6 : 0.4); S.z += fz / d * (e.tur === "dev" ? 1.6 : 0.4); }
      if (can <= 0) { bitti = true; O.cal("kaybet"); FX.patla(S.x, 1.5, S.z, 2.2, [0x4e9c38, 0x26242e, R.sari], true);
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Oyuncaklar tankı sardı!", satir: "🪖 " + ezilen }); }, 1300); }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur]; e.t += dt;
      if (e.durum === "gel") {
        const dx = S.x - e.x, dz = S.z - e.z, d = Math.hypot(dx, dz) || 1, [yan, onu] = tankYerel(e.x, e.z);
        const temas = Math.abs(yan) < TANK_EN + TR_.r && Math.abs(onu) < TANK_BOY + TR_.r;
        if (temas) {
          if (TR_.ezilir && Math.abs(S.hiz) > 0.6) { ezildi(e); return; }      // tank üstünden geçti
          e.vurT -= dt; if (e.vurT <= 0) { e.vurT = 1.2; hasarAl(TR_.hasar, e); }      // tanka yapışıp vuruyor
        } else {
          e.x += dx / d * e.hiz * dt; e.z += dz / d * e.hiz * dt;
          for (const o of dusmanlar) if (o !== e && o.aktif && o.durum === "gel") {      // birbirinin içine girmesinler
            const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), r = (TR_.r + TUR[o.tur].r) * 0.9;
            if (od < r && od > 1e-3) { e.x += ox / od * (r - od) * 0.5; e.z += oz / od * (r - od) * 0.5; }
          }
        }
        // yürüyüş: plastik asker tabanıyla zıplayıp hafif yalpalar; robotlar kurma anahtarını döndürerek tıkır tıkır yürür
        const s = Math.sin(e.t * (4 + e.hiz * 2) + e.faz);
        if (TR_.zipla) {
          const hop = Math.sin(e.t * 5.2 + e.faz);
          e.g.position.set(e.x, Math.abs(hop) * 0.34, e.z);
          e.g.rotation.set(Math.abs(hop) * 0.08, Math.atan2(dx, dz), hop * 0.11);
        } else {
          e.bacaklar[0].rotation.x = s * 0.52; e.bacaklar[1].rotation.x = -s * 0.52;
          e.kollar[0].rotation.x = -0.9 - s * 0.38; e.kollar[1].rotation.x = -0.9 + s * 0.38;
          if (e.anahtar) e.anahtar.rotation.z += dt * 7.5;
          e.g.position.set(e.x, Math.abs(s) * 0.05 * TR_.ol, e.z);
          e.g.rotation.set(0, Math.atan2(dx, dz), Math.sin(e.t * 14) * 0.05);
        }
      } else if (e.durum === "ez") {
        e.ezT += dt; e.g.scale.set(TR_.ol * (1 + e.ezT * 1.5), TR_.ol * Math.max(0.06, 1 - e.ezT * 6), TR_.ol * (1 + e.ezT * 1.5));
        if (e.ezT > 0.6) { FX.duman(e.x, 0.2, e.z, 0.5, 0.7, 0, 0.5, 0xb59a6a); kapatD(e); }
      } else if (e.durum === "uc") {      // top mermisiyle havaya uçar, dönerek düşer
        e.ezT += dt; e.vy -= 18 * dt; e.x += e.itX * dt; e.z += e.itZ * dt; const y = Math.max(0, e.g.position.y + e.vy * dt);
        e.g.position.set(e.x, y, e.z); e.g.rotation.x += dt * 9; e.g.rotation.z += dt * 6;
        if (e.ezT > 1.4 || (y <= 0 && e.ezT > 0.3)) { FX.duman(e.x, 0.3, e.z, 0.7, 0.8, 0, 0.5, 0xb59a6a); kapatD(e); }
      }
      if (e.bar) e.bar.lookAt(O.kamera.position);
    }

    // ---------------- tank topu ----------------
    function ates() {
      if (yukleT > 0 || bitti) return; yukleT = 1.0;
      const [fx, fz] = ileri(); tk.kule.updateMatrixWorld(true); tk.kule.localToWorld(tmp.set(0, 0.08, 1.18));
      let m = mermiler.find(q => !q.aktif); if (!m) m = mermiler[0];
      Object.assign(m, { aktif: true, x: tmp.x, y: tmp.y, z: tmp.z, vx: fx * 30, vz: fz * 30, vy: 0.6, t: 0 }); m.m.visible = true; m.m.rotation.set(0, S.yon, 0);
      FX.ates(tmp.x, tmp.y, tmp.z, 0.78, 0.2); FX.duman(tmp.x, tmp.y, tmp.z, 0.65, 0.9, 0, 0.5); O.cal("patlama", 0.55, 1.35); O.sarsinti(0.18); S.geri = 0.28;
    }
    function mermiGuncelle(m, dt) {
      m.t += dt; m.vy -= 4 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.m.position.set(m.x, m.y, m.z);
      if (Math.random() < 0.6) FX.duman(m.x, m.y, m.z, 0.18, 0.45, 0, 0.75);
      let vurdu = null;
      for (const e of dusmanlar) if (e.aktif && e.durum === "gel" && Math.hypot(e.x - m.x, e.z - m.z) < TUR[e.tur].r + 0.35 && m.y < 2.2 * TUR[e.tur].ol) { vurdu = e; break; }
      if (vurdu || m.y < 0.15 || m.t > 1.6 || Math.hypot(m.x, m.z) > ARENA + 4) {
        m.aktif = false; m.m.visible = false;
        FX.patla(m.x, Math.max(0.4, m.y), m.z, 1.25, [0x8a8f9a, 0xb59a6a, R.turuncu], true, true); O.cal("patlama", 0.85, 0.9 + Math.random() * 0.2); O.sarsinti(0.15);
        for (const e of dusmanlar) {      // patlama alanı: küçükleri uçurur, deve yalnız tam isabet sayar
          if (!e.aktif || e.durum !== "gel") continue;
          const d = Math.hypot(e.x - m.x, e.z - m.z);
          if (e.tur === "dev") { if (e === vurdu) { e.can--; e.bar.dolu.scale.x = Math.max(0.001, e.can / TUR.dev.can); e.bar.dolu.position.x = -0.44 * (1 - e.can / TUR.dev.can); if (e.can <= 0) oldu(e, true); else { O.cal("nakavt", 0.6, 0.8); const [fx, fz] = ileri(); e.x += fx * 1.2; e.z += fz * 1.2; } } }
          else if (d < 3.2) oldu(e, false);
        }
      }
    }

    // ---------------- giriş (kamera) ----------------
    // Direksiyon: iki bileğin eğimi (araba oyunu gibi). Yürüme: diz ve ayak bileklerinin (kalçaya göre) hareket hızı.
    // Ateş: burnun omuzlara göre hızlıca aşağı inmesi (kafa sallama).
    function girdiOku(H, dt) {
      const elVar = H.sol.g > 0.4 && H.sag.g > 0.4, direk = elVar ? Math.atan2(H.sag.y - H.sol.y, (H.sag.x - H.sol.x) * H.oran) : 0;
      const olu = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
      const d_ = sinirla(olu(direk / 0.6 * O.has(), 0.1), -1, 1); G.dir = Math.sign(d_) * Math.pow(Math.abs(d_), 1.25);
      // yürüme enerjisi: diz / ayak noktalarının kalçaya göre hızı (gövde kayması çıkarılır)
      const w = Math.max(H.tgovde || 0.25, 0.05), nok = [H.dizSol, H.dizSag, H.ayakSol, H.ayakSag], v = nok.map(h => h.g > 0.4 ? (h.y - H.kalcaY) / w : null);
      if (G.onc && dt > 0) {
        let top = 0, say = 0;
        for (let i = 0; i < 4; i++) if (v[i] !== null && G.onc[i] !== null) { top += Math.abs(v[i] - G.onc[i]) / Math.max(dt, 0.02); say++; }
        const e = say ? top / say : 0; G.adim += (e - G.adim) * (e > G.adim ? 0.35 : 0.12);
      }
      G.onc = v;
      // kafa sallama: burun - omuz yüksekliği (gövde boyu cinsinden), hızlı iniş ateşler
      const by = (H.by - H.oy) / w;
      if (G.basOnc !== null && dt > 0) { const hz = (by - G.basOnc) / Math.max(dt, 0.02); G.basV += (hz - G.basV) * 0.6; }
      G.basOnc = by;
      if (G.basHazir && G.basV > 2.2 / O.has()) { G.basHazir = false; ates(); }
      if (!G.basHazir && G.basV < 0.3) G.basHazir = true;
    }

    // ---------------- sahne ----------------
    function sahne_(dt) {
      const k = O.karakter(), zm = O.zaman();
      tk.g.position.set(S.x, Math.abs(S.hiz) > 0.3 ? Math.sin(zm * 24) * 0.018 : 0, S.z);
      tk.g.rotation.y = S.yon;
      S.geri = Math.max(0, (S.geri || 0) - dt); tk.kule.position.z = -0.06 - S.geri * 0.32;      // atışta kule geri teper
      tk.bayrak.rotation.y = Math.sin(zm * 5 + S.hiz) * 0.35;
      tk.paletler.forEach(pl => pl.children.forEach((m, j) => { m.position.z = -0.62 + (((j * 0.105 + S.iler) % 1.365) + 1.365) % 1.365; }));
      // Giderken arka egzozlardan hafif duman pufu
      if (Math.abs(S.hiz) > 1.2) {
        egzozT -= dt;
        if (egzozT <= 0) {
          egzozT = 0.22;
          const [fx, fz] = ileri();
          FX.duman(S.x - fx * 1.85, 1.5, S.z - fz * 1.85, 0.28, 0.55, 0, 0.72);
        }
      }
      // Çevre animasyonları: kale flamaları, dönen radar ve süzülen bulutlar
      for (let i = 0; i < flamalar.length; i++) flamalar[i].rotation.y = Math.sin(zm * 3.2 + i * 1.1) * 0.32;
      if (radar) radar.rotation.y += dt * 0.85;
      for (const b of bulutlar) { b.m.position.x += b.hiz * dt; if (b.m.position.x > 85) b.m.position.x = -85; }
      // oyuncak kapaktan çıkmış: kollar direksiyonu tutar gibi dönüşe göre, baş ileri bakar
      const Dd = O.D; O.durusSifir(Dd);
      Dd.lKolX = 1.1 - G.dir * 0.5; Dd.rKolX = 1.1 + G.dir * 0.5; Dd.lDirX = Dd.rDirX = 0.6; Dd.lKolZ = -0.15; Dd.rKolZ = 0.15; Dd.basY = -G.dir * 0.3; Dd.govdeY = -G.dir * 0.15;
      if (hasarT > 0) Dd.basX = Math.sin(zm * 30) * 0.2;
      O.durusUygula(k, Dd);
      FX.guncelle(dt);
      // kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi)
      const [fx, fz] = ileri();
      O.hPoz.set(S.x - fx * 7.5, 5.2, S.z - fz * 7.5); O.hBak.set(S.x + fx * 9, 1.6, S.z + fz * 9);
    }

    function sahneKur() {
      grup = grupYap(); FX.kur(grup, { duman: 75, parca: 130, ates: 20 });
      tk = tankYap(); tk.g.traverse(m => { if (m.isMesh) m.castShadow = true; }); grup.add(tk.g);
      const mg = mermiGeo();
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(mg, mBoya); m.visible = false; grup.add(m); mermiler.push({ m, aktif: false }); }

      // ARENA & ÇEVRE: çift katmanlı dev LEGO duvarı, mazgallı kale kuleleri + dalgalanan flamalar,
      // parlayan stadyum projektörleri, kum torbası siperleri, detaylı mühimmat sandıkları, variller, bariyerler,
      // komuta çadırları + dönen radar, pencereli-bacalı oyuncak şehir, ağaç kuşağı, tepeler ve süzülen bulutlar
      const l = [], parlakL = [], kaba = [], RENK = [R.kirmizi, R.sari, R.mavi, R.yesil, R.turuncu, R.mor];

      // 1) Arena ortasında ince boyalı kum/toprak merkez halkası
      kaba.push(
        p(simit(5.4, 0.16, PI * 2, 42), 0xe8d5a8, 0, 0.02, 0, PI / 2, 0, 0),
        p(simit(ARENA - 0.8, 0.24, PI * 2, 64), 0xdfd0a6, 0, 0.02, 0, PI / 2, 0, 0)
      );

      // 2) Çift katmanlı renkli dev LEGO blok çit duvarı (üstte 2'li çıkıntılarla)
      for (let i = 0; i < 72; i++) {
        const a = i / 72 * PI * 2, x = Math.sin(a) * (ARENA + 1.05), z = Math.cos(a) * (ARENA + 1.05), rnk = RENK[i % 6];
        l.push(
          p(yKutu(2.55, 0.96, 0.68, 0.1), rnk, x, 0.48, z, 0, a, 0),
          p(yKutu(2.45, 0.34, 0.62, 0.08), RENK[(i + 2) % 6], x, 1.12, z, 0, a, 0),
          p(sil(12), RENK[(i + 2) % 6], x + Math.cos(a) * 0.55, 1.36, z - Math.sin(a) * 0.55, 0, 0, 0, 0.19, 0.14, 0.19),
          p(sil(12), RENK[(i + 2) % 6], x - Math.cos(a) * 0.55, 1.36, z + Math.sin(a) * 0.55, 0, 0, 0, 0.19, 0.14, 0.19)
        );
      }

      // 3) 6 adet detaylı oyuncak kale kulesi + dalgalanan flamalar + 6 adet parlayan projektör direği
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * PI * 2 + 0.26, x = Math.sin(a) * (ARENA + 3.6), z = Math.cos(a) * (ARENA + 3.6);
        l.push(
          p(sil(18), 0x8f96a6, x, 0.35, z, 0, 0, 0, 1.52, 0.7, 1.52),
          p(sil(18), 0xc2c8d4, x, 2.6, z, 0, 0, 0, 1.32, 4.8, 1.32),
          p(sil(18), 0x8f96a6, x, 5.05, z, 0, 0, 0, 1.5, 0.24, 1.5),
          p(koni(18), RENK[i], x, 5.95, z, 0, 0, 0, 1.68, 1.65, 1.68),
          p(yKutu(0.42, 0.6, 0.16, 0.08), 0x262233, x - Math.sin(a) * 1.28, 3.2, z - Math.cos(a) * 1.28, 0, a, 0),
          p(sil(8), 0x4b5563, x, 7.15, z, 0, 0, 0, 0.055, 1.35, 0.055),
          p(kure(8), R.sari, x, 7.85, z, 0, 0, 0, 0.11)
        );
        const fl = new THREE.Mesh(O.birlestir([p(koni(3), RENK[(i + 3) % 6], 0.42, 0, 0, 0, 0, -PI / 2, 0.24, 0.84, 0.04)]), mPlastik);
        fl.position.set(x, 7.55, z); grup.add(fl); flamalar.push(fl);

        // Stadyum projektör direği (parlayan ışık panelli)
        const pa = a + 0.52, px = Math.sin(pa) * (ARENA + 2.3), pz = Math.cos(pa) * (ARENA + 2.3);
        l.push(
          p(sil(10), 0x6b7280, px, 0.25, pz, 0, 0, 0, 0.34, 0.5, 0.34),
          p(sil(8), 0x9aa0ab, px, 4.3, pz, 0, 0, 0, 0.13, 8.2, 0.13),
          p(yKutu(1.6, 0.62, 0.42, 0.08), 0x3b404d, px, 8.5, pz, 0, pa, 0)
        );
        parlakL.push(p(yKutu(1.36, 0.42, 0.1, 0.04), 0xfff6c2, px - Math.sin(pa) * 0.2, 8.5, pz - Math.cos(pa) * 0.2, 0, pa, 0));
      }

      // 4) Arena kenarı detayları: kum torbası barikatları, çapraz çıtalı mühimmat sandıkları, metal kuşaklı variller, çizgili bariyerler
      const sandik = (x, z, s, ry) => {
        l.push(
          p(yKutu(1.15 * s, 1.15 * s, 1.15 * s, 0.06), 0xc98f4d, x, 0.58 * s, z, 0, ry, 0),
          p(yKutu(1.22 * s, 0.12 * s, 1.22 * s, 0.025), 0x855226, x, 1.08 * s, z, 0, ry, 0),
          p(yKutu(1.22 * s, 0.12 * s, 1.22 * s, 0.025), 0x855226, x, 0.08 * s, z, 0, ry, 0),
          p(yKutu(1.18 * s, 0.11 * s, 0.08 * s, 0.02), 0xa86c33, x + Math.sin(ry) * 0.56 * s, 0.58 * s, z + Math.cos(ry) * 0.56 * s, 0, ry, 0.72)
        );
      };
      const varil = (x, z, rnk) => l.push(
        p(sil(14), rnk, x, 0.56, z, 0, 0, 0, 0.44, 1.12, 0.44),
        p(simit(0.445, 0.04, PI * 2, 14), 0x3b404d, x, 0.28, z, PI / 2, 0, 0),
        p(simit(0.445, 0.04, PI * 2, 14), 0x3b404d, x, 0.86, z, PI / 2, 0, 0)
      );
      const kumTorba = (x, z, ry) => {
        for (let r = 0; r < 2; r++) for (let k = -1; k <= 1; k++) {
          const dx = Math.cos(ry) * (k * 0.52 + (r ? 0.2 : 0)), dz = -Math.sin(ry) * (k * 0.52 + (r ? 0.2 : 0));
          l.push(p(kure(10), r ? 0xd9c296 : 0xc7ad7f, x + dx, 0.18 + r * 0.28, z + dz, 0, ry, 0, 0.34, 0.18, 0.22));
        }
      };
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * PI * 2 + 0.14, r = ARENA - 1.5;
        if (i % 3 === 0) {
          kumTorba(Math.sin(a) * r, Math.cos(a) * r, a);
          varil(Math.sin(a + 0.08) * (r + 0.3), Math.cos(a + 0.08) * (r + 0.3), [R.kirmizi, R.mavi, R.sari][i % 3]);
        } else if (i % 3 === 1) {
          sandik(Math.sin(a) * r, Math.cos(a) * r, 0.9, a + 0.3);
          sandik(Math.sin(a + 0.06) * (r - 0.1), Math.cos(a + 0.06) * (r - 0.1), 0.65, a - 0.2);
        } else {
          // Kırmızı-beyaz çizgili oyuncak bariyer + 2 trafik konisi
          const bx = Math.sin(a) * r, bz = Math.cos(a) * r;
          l.push(
            p(yKutu(1.9, 0.24, 0.14, 0.03), R.kirmizi, bx, 0.65, bz, 0, a, 0),
            p(yKutu(0.45, 0.25, 0.16, 0.02), R.beyaz, bx, 0.65, bz, 0, a, 0),
            p(sil(8), 0x4b5563, bx + Math.cos(a) * 0.72, 0.38, bz - Math.sin(a) * 0.72, 0, 0, 0, 0.06, 0.76, 0.06),
            p(sil(8), 0x4b5563, bx - Math.cos(a) * 0.72, 0.38, bz + Math.sin(a) * 0.72, 0, 0, 0, 0.06, 0.76, 0.06)
          );
        }
      }

      // 5) Arena dışında askeri komuta çadırları + dönen radar çanağı
      for (let i = 0; i < 4; i++) {
        const a = i * PI / 2 + 0.65, cx = Math.sin(a) * (ARENA + 7.5), cz = Math.cos(a) * (ARENA + 7.5);
        l.push(
          p(yKutu(4.2, 1.8, 3.2, 0.1), 0x5c7d42, cx, 0.9, cz, 0, a, 0),
          p(koni(4), 0x4a6933, cx, 2.55, cz, 0, a + PI / 4, 0, 3.4, 1.7, 2.8),
          p(yKutu(1.1, 1.35, 0.12, 0.06), 0x262922, cx - Math.sin(a) * 1.58, 0.68, cz - Math.cos(a) * 1.58, 0, a, 0)
        );
      }
      const rX = Math.sin(0.95) * (ARENA + 6.5), rZ = Math.cos(0.95) * (ARENA + 6.5);
      l.push(p(sil(12), 0x6b7280, rX, 1.5, rZ, 0, 0, 0, 0.55, 3.0, 0.55));
      radar = new THREE.Mesh(O.birlestir([
        p(kure(14), 0xdce4f0, 0, 0.25, 0.2, -0.35, 0, 0, 1.25, 1.25, 0.28),
        p(sil(8), R.kirmizi, 0, 0.25, 0.55, PI / 2 - 0.35, 0, 0, 0.06, 0.65, 0.06),
        p(kure(8), R.sari, 0, 0.45, 0.85, 0, 0, 0, 0.14)
      ]), mCelik);
      radar.position.set(rX, 3.25, rZ); radar.castShadow = true; grup.add(radar);

      // 6) Dış dünya: pencereli, kapılı, bacalı oyuncak şehir evleri + ağaç kuşağı + katmanlı tepeler + süzülen bulutlar
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * PI * 2 + (i % 2) * 0.08, r = ARENA + 14 + (i % 3) * 8, w = 3.2 + (i % 3) * 1.2, h = 3.4 + (i % 4) * 1.6, d = 3.0 + (i % 2) * 1.0;
        const hx = Math.sin(a) * r, hz = Math.cos(a) * r;
        kaba.push(
          p(yKutu(w, h, d, 0.16), [0xfff0d2, 0xffe4c4, 0xe8f4ff, 0xfce8f3][i % 4], hx, h / 2, hz, 0, a, 0),
          p(koni(4), RENK[i % 6], hx, h + 1.2, hz, 0, a + PI / 4, 0, w * 0.82, 2.4, d * 0.82),
          p(yKutu(0.55, 1.1, 0.55, 0.06), 0x8a5233, hx + Math.cos(a) * 0.8, h + 1.5, hz - Math.sin(a) * 0.8, 0, a, 0),
          p(yKutu(0.8, 0.8, 0.12, 0.06), 0x7ce3ff, hx - Math.sin(a) * (d / 2 + 0.02), h * 0.55, hz - Math.cos(a) * (d / 2 + 0.02), 0, a, 0)
        );
      }
      const agacGeo = agac(), camGeo = cam();
      for (let i = 0; i < 30; i++) {
        const a = i / 30 * PI * 2 + 0.05, r = ARENA + 10 + (i % 4) * 5.5;
        const m = new THREE.Mesh(i % 2 ? agacGeo : camGeo, mPlastik);
        m.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
        m.scale.setScalar(1.1 + (i % 3) * 0.4); m.castShadow = true; grup.add(m);
      }
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * PI * 2;
        kaba.push(p(kure(16), [0x6ebd62, 0x5caa55, 0x80cc70][i % 3], Math.sin(a) * 105, -4, Math.cos(a) * 105, 0, 0, 0, 28, 17 + (i % 3) * 4, 20));
      }
      for (let i = 0; i < 8; i++) {
        const bp = [];
        for (let k = 0; k < 4; k++) bp.push(p(kure(10), 0xffffff, k * 2.2 - 3.3, Math.sin(k * 2) * 0.6, 0, 0, 0, 0, 2.2 + (k % 2) * 0.8, 1.4 + (k % 2) * 0.4, 1.7));
        const bm = new THREE.Mesh(O.birlestir(bp), mPlastik);
        bm.position.set(-70 + i * 20, 24 + (i % 3) * 4, -45 + (i % 4) * 28);
        grup.add(bm); bulutlar.push({ m: bm, hiz: 0.65 + (i % 3) * 0.25 });
      }
      grup.add(ag(l), ag(kaba, false), new THREE.Mesh(O.birlestir(parlakL), mParlak));
    }

    return {
      id: "tank", ad: "Oyuncak Tank", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Direksiyonu çevir: tank döner. Yerinde yürü: tank gider. Başını hızlıca öne eğ: top atar! Askerleri ve robotları ez, dev robota ateş et",
      ogretici: [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: Pz("onde", { lu: 1.2, ru: -1.2 }), b: Pz("onde", { lu: 0.8, ru: -1.6 }), efekt: "🎡↪️", sonuc: "Tank sağa sola döner" },
        { tr: "Yerinde yürü", a: Pz("duz"), b: Pz("duz"), efekt: "🚶➡️🚜", sonuc: "Ne kadar hızlı yürürsen tank o kadar hızlı gider" },
        { tr: "Başını hızlıca öne eğ", a: Pz("duz"), b: Pz("duz"), efekt: "🙇💥", sonuc: "Tank topu atar" },
        { tr: "Askerleri ve robotları ez, dev robota top at", a: Pz("onde"), b: Pz("onde"), efekt: "🪖🤖🚜💣", sonuc: "Tanka yapışan düşman can götürür" }
      ],
      kur() { sahneKur(); },
      ac() {
        grup.visible = true; FX.sifirla();
        O.zeminHarita(O.dokuYap(512, 512, (c, w, h) => {      // keskin toprak-kum arena: taş dokusu, palet izleri ve canlı çim adacıkları
          c.fillStyle = "#c9a468"; c.fillRect(0, 0, w, h);
          for (let i = 0; i < 8500; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "240,212,158" : "136,96,54"},${0.09 + Math.random() * 0.18})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
          for (let i = 0; i < 55; i++) { c.fillStyle = "rgba(104,162,74,.42)"; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 5 + Math.random() * 11, 3 + Math.random() * 6, Math.random() * 3, 0, 7); c.fill(); }
          for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(110,82,48,.32)"; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 0, 7); c.fill(); }
        }, 10, 10), 0.95);
        const k = O.karakter(); O.karakterTak(k, tk.kule, 0, -0.22, -0.04, 0.42, PI);      // kapaktan belinden yukarısı çıkar
        dusmanlar.forEach(kapatD); mermiler.forEach(m => { m.aktif = false; m.m.visible = false; });
        Object.assign(S, { x: 0, z: -6, yon: 0, hiz: 0, donus: 0, iler: 0, geri: 0 }); Object.assign(G, { dir: 0, adim: 0, onc: null, basV: 0, basOnc: null, basHazir: true });
        can = Z().kolay ? 8 : 6; skor = 0; ezilen = 0; sure = 0; sayac = 2; ilk = 0; bitti = false; yukleT = 0; hasarT = 0; egzozT = 0;
        skorYaz(); O.fov(62); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminHarita(null); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt; yukleT -= dt; hasarT -= dt;
        let dir = G.dir, gaz = Math.min(1, G.adim / 2.2);
        if (!O.kameraKontrol()) { dir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); gaz = O.tus.ArrowUp || O.isaretci.basili ? 1 : O.tus.ArrowDown ? -0.5 : 0; if (O.isaretci.basili) dir = sinirla((O.isaretci.x - 0.5) * 3, -1, 1); }
        if (bitti) { dir = 0; gaz = 0; }
        S.donus += (dir * 1.5 - S.donus) * us(dt, 6); S.yon -= S.donus * dt;      // direksiyon sağa → tank sağa döner
        S.hiz += (gaz * 7.5 - S.hiz) * us(dt, 3);
        const [fx, fz] = ileri(); S.x += fx * S.hiz * dt; S.z += fz * S.hiz * dt; S.iler += S.hiz * dt / OL;
        const r = Math.hypot(S.x, S.z), sinir = ARENA - TANK_BOY - 1.5; if (r > sinir) { S.x *= sinir / r; S.z *= sinir / r; S.hiz *= 0.5; }
        O.sesDongu("arabaMotor", 0.3, 0.55 + Math.abs(S.hiz) * 0.06);
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 300); sayac = (2.6 - 1.5 * zor) / Z().yogun; } }
        for (const e of dusmanlar) if (e.aktif) dusmanGuncelle(e, dt);
        for (const m of mermiler) if (m.aktif) mermiGuncelle(m, dt);
        sahne_(dt);
        return 0;
      },
      tus(k) { if (k === " ") ates(); },
      dokun() { if (!O.kameraKontrol()) ates(); },
      poz(P, dt) { girdiOku(P, dt || 0.033); },
      onizle() {
        this.ac(); S.yon = 0.3; G.dir = 0.4;
        for (const [tur, x, z] of [["asker", -4, 4], ["robot", 5, 6], ["dev", 1, 12], ["asker", -7, 9], ["asker", 7, 1], ["robot", -2, 8]]) {
          const e = dusmanAl(tur); Object.assign(e, { aktif: true, durum: "gel", can: TUR[tur].can, x, z: z - 6, t: Math.random() * 3, faz: 0, vurT: 1, hiz: 0 }); e.g.visible = true; e.g.scale.setScalar(TUR[tur].ol);
          dusmanGuncelle(e, 0.016);
        }
        yukleT = 0; ates(); for (const m of mermiler) if (m.aktif) { m.x += m.vx * 0.15; m.z += m.vz * 0.15; m.m.position.set(m.x, m.y, m.z); }
        for (let i = 0; i < 20; i++) sahne_(0.05);
      }
    };
  }
  return [tank()];
}
