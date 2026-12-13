// Şeker (kız): açık pembemsi ten, mavi gözler; bal sarısı, çene hizasında küt kesim (bob) saç ve düz kesik kakül,
// başın yanında kırmızı fiyonk toka. Açık mavi, beyaz puantiyeli elbise, beyaz yuvarlak (bebe) yaka,
// fırfırlı beyaz çorap, bilek kayışlı kırmızı rugan ayakkabı.
const PI = Math.PI;

// Elipsoid yüzeyinde bir nokta ve o noktada dışa bakan dönüş (yassı süsler için: puantiye, amblem)
function yuzey(cx, cy, cz, a, b, c, x, y, onde = true) {
  const t = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2;
  const z = cz + (onde ? -1 : 1) * c * Math.sqrt(Math.max(0, t));
  let nx = (x - cx) / (a * a), ny = (y - cy) / (b * b), nz = (z - cz) / (c * c);
  const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
  if (onde) return { x, y, z, rx: Math.atan2(ny, -nz), ry: -Math.asin(nx) };
  return { x, y, z, rx: -Math.atan2(ny, nz), ry: PI + Math.asin(nx) };
}

export default {
  id: "ada", ad: "Şeker", cinsiyet: "kiz",
  ust: "elbise",
  renk: {
    ten: 0xfbd9c9, tenGolge: 0xeeb39e, yanak: 0xff9aa6, dudak: 0xd4535a,
    goz: 0x3f86d6, kirpik: 0x3a2618, kas: 0xb8873a,
    sac: 0xe9b84c, sacAcik: 0xf3c862, sacKoyu: 0xd8a33e,
    ust: 0x9fd0f5, ust2: 0xffffff, yaka: 0xffffff, etekSus: 0xffffff,
    corap: 0xffffff, ayakkabi: 0xd8203a, taban: 0x8e1426, bagcik: 0xd8203a,
    fiyonk: 0xe0263c, fiyonkKoyu: 0xa8162a, kayis: 0x9c1028
  },
  sac(B) {
    const { p, kure, yarimKure, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.075, 0.035, 0, 0, 0, 0.322, 0.3, 0.312)               // tepe kabuğu
    ];
    // Küt kesim gövdesi: içte arkaya-yana bakan iki yarım küre (dolgu) ...
    for (const k of [-1, 1]) s.push(p(yarimKure(20), R.sacKoyu, 0, 0.0, 0.03, 0, k * 0.55 - PI / 2, -PI / 2, 0.24, 0.3, 0.32));
    // ... ve dışta, başın arkasından yanlarına dizilmiş düz inen kalın tutamlar (alt uçları çene hizasında, hafif dışa açılır)
    const n = 17, bMax = 2.2;
    for (let i = 0; i < n; i++) {
      const b = -bMax + (2 * bMax * i) / (n - 1), on = Math.abs(b) > 1.85;
      const R0 = 0.295, t = 0.19, boy = on ? 0.32 : 0.4, yc = on ? -0.005 : 0.02;
      const renk = i % 4 === 1 ? R.sacKoyu : i % 4 === 3 ? R.sacAcik : R.sac;
      s.push(p(B.kapsul(0.06, boy), renk, R0 * Math.sin(b), yc, 0.03 + R0 * Math.cos(b) * 1.02, -t * Math.cos(b), 0, t * Math.sin(b)));
    }
    // Düz kesik kakül + ön tepe: alt kenarı kaşların üstünde dümdüz (y ≈ 0.13) biten kubbe
    const kakul = B.lathe([[0.262, 0.128], [0.294, 0.132], [0.304, 0.16], [0.3, 0.2], [0.274, 0.26], [0.215, 0.32], [0.12, 0.362], [0.001, 0.378]], 30);
    s.push(p(kakul, R.sac, 0, 0, 0.012, 0.05, 0, 0, 1, 1, 1));
    s.push(p(kure(14), R.sacAcik, -0.06, 0.315, -0.13, -0.5, 0.2, 0.3, 0.1, 0.035, 0.07));     // tepede ışık parlaması
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, simit, kapsul, R, bas, govde, K } = B;
    // Kırmızı fiyonk toka: başın sol üst yanında, öne-yana bakar (kendi eklem noktasında kurulur)
    const fg = B.grup(bas, -0.225, 0.25, -0.13);
    fg.rotation.set(-0.35, 0.75, 0.35);
    const f = [p(kure(12), R.fiyonk, 0, 0, -0.012, 0, 0, 0, 0.032, 0.036, 0.026)];      // düğüm
    for (const k of [-1, 1]) f.push(
      p(kure(14), R.fiyonk, k * 0.068, 0.006, 0, 0, 0, k * 0.22, 0.072, 0.052, 0.03),       // kanat
      p(kure(10), R.fiyonkKoyu, k * 0.04, 0.002, -0.012, 0, 0, k * 0.22, 0.03, 0.03, 0.022),  // kanat içindeki kıvrım gölgesi
      p(kapsul(0.016, 0.06), R.fiyonk, k * 0.03, -0.06, 0.004, 0, 0, k * 0.4)              // sarkan uç
    );
    B.ag(f, fg);
    // Bebe yaka: boynun önünde iki yuvarlak beyaz kanat
    const g = [];
    for (const k of [-1, 1]) g.push(p(kure(16), R.yaka, k * 0.072, 0.525, -0.118, 0.95, k * 0.35, k * -0.25, 0.095, 0.066, 0.018));
    // Beyaz puantiyeler: gövdede ve etekte
    const dot = (x, y, z, rx, ry, r = 0.02) => g.push(p(kure(8), 0xffffff, x, y, z, rx, ry, 0, r, r, 0.006));
    for (const [x, y] of [[0.12, 0.25], [-0.15, 0.3], [0.18, 0.4], [-0.08, 0.2], [0.05, 0.16], [-0.2, 0.42], [0.21, 0.22]]) {
      const q = yuzey(0, 0.31, 0, 0.255, 0.255, 0.185, x, y); dot(q.x, q.y, q.z - 0.006, q.rx, q.ry);
      const r = yuzey(0, 0.31, 0, 0.255, 0.255, 0.185, -x, y, false); dot(r.x, r.y, r.z + 0.006, r.rx, r.ry);
    }
    // Etek (lathe profili): yarıçap y'ye göre
    const etekR = y => y < -0.15 ? 0.35 + (-0.15 - y) * 0.2 : y < -0.05 ? 0.31 + (-0.05 - y) * 0.4 : 0.265 + (0.05 - y) * 0.45;
    const sira = [[-0.14, 0, 12], [-0.04, 0.26, 12], [0.06, 0, 10]];
    for (const [y, faz, n] of sira) for (let i = 0; i < n; i++) {
      const a = faz + (i / n) * PI * 2, r = etekR(y) + 0.008;
      dot(r * Math.sin(a), y, -r * Math.cos(a), 0, -a, 0.022);
    }
    B.ag(g, govde);
    // Fırfırlı çorap kıvrımı + ayakkabı bilek kayışı ve düğmesi
    for (const [diz, k] of [[K.solDiz, -1], [K.sagDiz, 1]]) {
      const a = [
        p(simit(0.072, 0.016, PI * 2, 18), R.corap, 0, -0.27, 0, PI / 2, 0, 0),
        p(simit(0.082, 0.014, PI, 14), R.kayis, 0, -0.394, -0.07, -0.25, 0, 0),          // bilek kayışı
        p(kure(8), 0xffe7a0, k * 0.084, -0.375, -0.075, 0, 0, 0, 0.014)       // kayış düğmesi
      ];
      B.ag(a, diz, B.M.goz);
    }
  }
};
