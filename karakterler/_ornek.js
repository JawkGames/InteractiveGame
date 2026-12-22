// Örnek çocuk tanımı (listede yok). Kopyalayıp karakterler/<id>.js yapın, hepsi.js'e ekleyin. Kurallar: STIL.md
export default {
  id: "ornek", ad: "Örnek", cinsiyet: "erkek", ust: "tisort", alt: "pantolon", kumas: { alt: "kot" },
  yuz: { gozEn: 0.060, gozUst: 0.040, burun: 1, agizEn: 0.064 },
  renk: { ten: 0xf3c19c, tenGolge: 0xdc946c, goz: 0x5a3a22, sac: 0x5a3218, sacAcik: 0x7a4824, sacKoyu: 0x3c200e, ust: 0x3aa0ff, alt: 0x2b416b },
  sac(B) {
    const { R, dok } = B, h = B.yeniAg(); B.sacTaban(h, { renk: R.sacKoyu });
    dok(h, { n: 17, az: [-0.95, 0.95], el: a => B.sacCizgi(a) + 0.10, ayar: (u, az, r) => ({ yon: [0.4, -1, -0.3], boy: 0.16, kat: 0.026, en: 0.05, renk: R.sac }) });      // ön
    for (const e of [1.0, 0.6, 0.2, -0.2, -0.6]) dok(h, { n: 21, az: [1.0, 5.28], el: [e, e + 0.2], ayar: (u, az, r) => ({ yon: [0, -1, 0], boy: 0.2, kat: 0.026, en: 0.06, renk: r() < 0.3 ? R.sacAcik : R.sac }) });
    B.sacAg(h);
  }
};
