// Interactive Game — YÜZEY SİSTEMİ (v6.0): tek malzemede parça başına gerçek yüzey.
// birlestir her köşeye "yuz" niteliği yazar: [pürüz, metallik, tür, lif yönü]. Buradaki gölgelendirici türe göre damar, taş, fırçalı metal,
// kauçuk, dokuma, yaprak (rüzgâr + ışık geçirgenliği) ve boya pürüzünü nesne uzayında ekler. Doku tek (256², kodla üretilir), örnekleme 1-2 kez.
// Tablo: ad → [pürüz, metallik, tür kodu]. Yeni yüzey = yeni satır (gerekirse gölgelendiriciye bir dal).
export const YUZ = {
  boya: [0.36, 0, 1],        // boyalı ahşap / sert plastik: ipeksi, çok ince portakal kabuğu
  parlak: [0.16, 0, 1],      // vernikli, cilalı oyuncak
  ahsap: [0.6, 0, 2],        // ham / yağlı ahşap: boyuna damar, budak
  tas: [0.86, 0, 3],         // taş, beton, sıva
  metal: [0.34, 0.9, 4],     // fırçalı çelik
  krom: [0.1, 1, 0],
  pirinc: [0.24, 1, 4],
  kaucuk: [0.86, 0, 5],
  kumas: [0.92, 0, 6],       // dokuma
  pelus: [1, 0, 7],          // tüylü
  yaprak: [0.58, 0, 8],
  cimen: [0.66, 0, 9],
  toprak: [0.96, 0, 3],
  kar: [0.7, 0, 10],
  bulut: [1, 0, 11],
  cam: [0.05, 0.25, 0],
  mat: [0.8, 0, 1],
  vernik: [0.14, 0.12, 0],   // araba boyası (tek ağlı arabalar)
  tugla: [0.88, 0, 13],      // sıralı tuğla (renk = tuğla rengi)
  cayir: [0.95, 0, 14],      // uzaktan görünen çimenlik (tepe, set)
  sac: [0.46, 0, 15],        // saç: tel tel, boyuna parıltı
  isik: [0.3, 0, 12],        // kendi ışığı: far, stop, neon, ekran
  deri: [0.5, 0, 0],
  triko: [0.9, 0, 16],       // ince tişört / elbise kumaşı: yumuşak kırışık, yakından ilmek
  orgu: [0.96, 0, 17],       // kazak, bere, ribana: V ilmekli örgü
  kot: [0.88, 0, 18],        // kot: çapraz dokuma, yıpranmış açık iplik
  muslin: [0.34, 0, 19]      // yağmurluk, mont: su geçirmez parlak kumaş
};
// Yüzey verilmemiş parçalarda renkten tahmin: nötr koyu = kauçuk, soğuk gri = metal, kahverengi = ahşap, sıcak gri = taş, kalan = boya
const hsl = {};
export function yuzBul(c, oyuncu) {
  if (oyuncu) return "parlak";
  c.getHSL(hsl, "srgb"); const { h, s, l } = hsl;
  if (l < 0.2 && s < 0.3) return "kaucuk";
  if (s < 0.34 && l > 0.3 && l < 0.86 && h > 0.52 && h < 0.72 && l * (1 - s) > 0.24) return "metal";
  if (h > 0.035 && h < 0.13 && s > 0.17 && s < 0.68 && l > 0.13 && l < 0.7) return "ahsap";
  if (s < 0.17 && l > 0.25 && l < 0.82) return "tas";
  return "boya";
}

export function yuzeyKur(THREE, dokuYap, grafikDuzeyi) {
  const zaman = { value: 0 };
  // R: bulutsu gürültü, G: ince tane, B: boyuna lif (v yönünde uzun), A: kullanılmaz (saydamlık çarpımı veriyi bozar)
  const doku = dokuYap(256, 256, (c, w, h) => {
    let t = 9173; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296, grid = Float32Array.from({ length: 65536 }, r);
    const g = (x, y, nx, ny, k) => { x *= nx; y *= ny; const ix = Math.floor(x), iy = Math.floor(y), a = x - ix, b = y - iy, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b);
      const v = (i, j) => grid[(((iy + j) % ny) * 211 + ((ix + i) % nx) * 7 + k * 977) & 65535]; return (v(0, 0) * (1 - A) + v(1, 0) * A) * (1 - B) + (v(0, 1) * (1 - A) + v(1, 1) * A) * B; };
    const im = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, q = y / h, i = (y * w + x) * 4;
      const bul = 0.44 * g(u, q, 4, 4, 1) + 0.28 * g(u, q, 9, 9, 2) + 0.17 * g(u, q, 21, 21, 3) + 0.11 * g(u, q, 47, 47, 4);
      const tane = 0.5 * g(u, q, 64, 64, 5) + 0.5 * r();
      const e = u + 0.035 * g(u, q, 5, 3, 6), lif = 0.42 * g(e % 1, q, 22, 2, 7) + 0.34 * g(e % 1, q, 60, 3, 8) + 0.24 * g(u, q, 120, 5, 9);
      im.data[i] = 255 * Math.min(1, Math.max(0, (bul - 0.5) * 1.7 + 0.5)); im.data[i + 1] = 255 * tane; im.data[i + 2] = 255 * Math.min(1, Math.max(0, (lif - 0.5) * 1.9 + 0.5)); im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  });
  doku.colorSpace = THREE.NoColorSpace;

  function yuzeyli(m, sabit) {      // sabit: "kumas" gibi: malzemenin bütün parçaları bu yüzeydir
    const S = sabit && YUZ[sabit];
    const eski = m.onBeforeCompile, taban = eski === THREE.Material.prototype.onBeforeCompile ? null : eski;
    m.onBeforeCompile = function (s, r) {
      if (taban) taban.call(this, s, r);
      s.uniforms.yzDoku = { value: doku }; s.uniforms.yzZaman = zaman; s.uniforms.yzKalite = grafikDuzeyi;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 yuz; varying vec4 vYuz; varying vec3 vYP, vYN; uniform float yzZaman;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vYuz = ${S ? `vec4(${S[0].toFixed(3)}, ${S[1].toFixed(3)}, ${(S[2] / 255).toFixed(6)}, yuz.w)` : "yuz"}; vYP = position; vYN = normal;
          float yzT = floor(vYuz.z * 255.0 + 0.5);
          if (yzT > 7.5 && yzT < 9.5) {      // rüzgâr: yaprak yavaş salınır, çimen tabanından eğilir
            vec3 yzW = (modelMatrix * vec4(position, 1.0)).xyz;
            float yzS = sin(yzZaman * 1.5 + yzW.x * 0.45 + yzW.z * 0.6) + 0.5 * sin(yzZaman * 3.7 + yzW.x * 2.1 - yzW.z * 1.7 + position.y * 3.0);
            float yzG = yzT > 8.5 ? 0.14 * position.y : 0.013 * min(max(position.y, 0.0), 5.0);
            transformed.x += yzS * yzG; transformed.z += yzS * yzG * 0.55;
          }`);
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec4 vYuz; varying vec3 vYP, vYN; uniform sampler2D yzDoku; uniform float yzKalite; float yzTur, yzYuk, yzPur;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          yzTur = floor(vYuz.z * 255.0 + 0.5); yzYuk = 0.0; yzPur = 0.0;
          if (yzTur > 0.5 && yzKalite < 1.5) {
            vec3 an = abs(vYN), gx = dFdx(vYP), gy = dFdy(vYP), q = vYP;
            float lif = vYuz.w;      // lif ekseni y olacak biçimde döndür
            if (lif < 0.25) { q = q.yxz; gx = gx.yxz; gy = gy.yxz; an = an.yxz; } else if (lif > 0.75) { q = q.xzy; gx = gx.xzy; gy = gy.xzy; an = an.xzy; }
            vec2 uv, dx, dy;
            if (an.x > an.y && an.x > an.z) { uv = q.zy; dx = gx.zy; dy = gy.zy; } else if (an.z > an.y) { uv = q.xy; dx = gx.xy; dy = gy.xy; } else { uv = q.xz; dx = gx.xz; dy = gy.xz; }
            float kat = yzTur < 1.5 ? 1.6 : yzTur < 2.5 ? 0.62 : yzTur < 3.5 ? 0.75 : yzTur < 4.5 ? 1.4 : yzTur < 5.5 ? 1.8 : yzTur < 7.5 ? 1.1 : yzTur > 15.5 ? 1.0 : yzTur > 10.5 ? 0.13 : 0.5;
            vec3 d = textureGrad(yzDoku, uv * kat, dx * kat, dy * kat).rgb - 0.5;
            float uzak = 1.0 - smoothstep(14.0, 42.0, vViewPosition.z);
            if (yzTur < 1.5) { diffuseColor.rgb *= 1.0 + d.r * 0.04 + d.g * 0.025; yzYuk = d.r * 0.05 + d.g * 0.04; yzPur = d.r * 0.2; }
            else if (yzTur < 2.5) {
              float ha = d.b * 1.15 + d.r * 0.35; diffuseColor.rgb *= 1.0 + ha * vec3(0.52, 0.62, 0.72);
              yzYuk = d.b * 0.5; yzPur = -d.b * 0.34;
            } else if (yzTur < 3.5) {
              vec3 e = textureGrad(yzDoku, uv * 0.16, dx * 0.16, dy * 0.16).rgb - 0.5; float cat = smoothstep(0.055, 0.0, abs(e.r - 0.02)) ;
              diffuseColor.rgb *= (1.0 + d.r * 0.44 + d.g * 0.2 + e.r * 0.55) * (1.0 - 0.22 * cat); yzYuk = d.r * 1.25 + e.r * 5.0 + d.g * 0.34 - cat * 0.5; yzPur = d.r * 0.12;
            } else if (yzTur < 4.5) { diffuseColor.rgb *= 1.0 + d.r * 0.14 + d.b * 0.1; yzYuk = d.b * 0.09; yzPur = d.b * 0.2 + d.r * 0.28; }
            else if (yzTur < 5.5) { diffuseColor.rgb *= 1.0 + d.r * 0.22 + d.g * 0.12; yzYuk = d.g * 0.25; yzPur = d.r * 0.2; }
            else if (yzTur < 6.5) { vec2 k = sin(uv * 560.0); float or = k.x * k.y * uzak * smoothstep(8.0, 2.5, vViewPosition.z); diffuseColor.rgb *= 1.0 + d.r * 0.2 + or * 0.09; yzYuk = or * 0.05 + d.r * 0.3; }
            else if (yzTur < 7.5) { vec3 e = textureGrad(yzDoku, uv * 3.1, dx * 3.1, dy * 3.1).rgb - 0.5; diffuseColor.rgb *= 1.0 + d.r * 0.34 + e.b * 0.42 + e.g * 0.2; yzYuk = e.b * 0.34 + d.r * 0.5; }
            else if (yzTur < 9.5) { diffuseColor.rgb *= 1.0 + d.r * 0.3; yzPur = d.r * 0.2; }
            else if (yzTur < 10.5) { diffuseColor.rgb *= 1.0 + d.r * 0.07; yzYuk = d.r * 0.7 + d.g * 0.1; yzPur = d.g * 0.3; }
            else if (yzTur > 12.5 && yzTur < 13.5) {      // tuğla: 24 x 8 cm, derz açık, her tuğla ayrı ton
              vec3 bn = abs(vYN); vec2 bu = vec2(bn.x > bn.z ? vYP.z : vYP.x, vYP.y) / vec2(0.26, 0.09); if (bn.y > 0.7) bu = vYP.xz / vec2(0.26, 0.09);
              float sr = floor(bu.y); bu.x += 0.5 * mod(sr, 2.0); vec2 bf = fract(bu), bw = fwidth(bu) + 1e-4;
              float dz = smoothstep(0.03, 0.03 + bw.x + 0.02, bf.x) * smoothstep(0.97, 0.97 - bw.x - 0.02, bf.x) * smoothstep(0.08, 0.08 + bw.y + 0.05, bf.y) * smoothstep(0.92, 0.92 - bw.y - 0.05, bf.y); dz = mix(dz, 0.82, smoothstep(0.3, 1.0, bw.y));
              float bt = fract(sin(dot(vec2(floor(bu.x), sr), vec2(12.99, 78.23))) * 43758.5);
              diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.78, 0.74, 0.68), 0.72), diffuseColor.rgb * (0.80 + 0.34 * bt) * (1.0 + d.r * 0.3 + d.g * 0.2), dz); yzYuk = dz * 0.5 + d.g * 0.2;
            }
            else if (yzTur > 15.5) {      // giysiler: hepsinde yumuşak geniş kırışık, üstüne dokunun kendi ilmeği (uzaklaşınca söner)
              vec3 e = textureGrad(yzDoku, uv * 1.15, dx * 1.15, dy * 1.15).rgb - 0.5; float yk = smoothstep(5.5, 1.6, vViewPosition.z), or = 0.0; diffuseColor.rgb *= 1.0 + e.r * 0.05; yzYuk = e.r * 0.17;
              if (yzTur < 16.5) { vec2 k = sin(uv * vec2(1150.0, 900.0)); yk *= 1.0 - smoothstep(0.6, 1.6, fwidth(uv.x) * 1150.0 + fwidth(uv.y) * 900.0); or = k.x * k.y; diffuseColor.rgb *= 1.0 + or * 0.05 * yk + d.g * 0.10; yzYuk += or * 0.018 * yk + d.g * 0.05; }
              else if (yzTur < 17.5) { vec2 q2 = uv * vec2(78.0, 92.0); yk = 1.0 - smoothstep(0.12, 0.42, fwidth(q2.x) + fwidth(q2.y)); float fx = abs(fract(q2.x) - 0.5); q2.y += fx * 1.3; float il = abs(fract(q2.y) - 0.5) * 2.0, kn = smoothstep(0.0, 0.16, fx) * smoothstep(0.5, 0.40, fx); or = (1.0 - il * il) * kn; diffuseColor.rgb *= mix(0.94, 0.70 + 0.40 * or, yk); yzYuk += or * 0.34 * yk; yzPur = 0.03; }
              else if (yzTur < 18.5) { yk *= 1.0 - smoothstep(0.6, 1.6, fwidth(uv.x + uv.y * 0.62) * 1050.0); or = sin((uv.x + uv.y * 0.62) * 1050.0); vec3 g2 = textureGrad(yzDoku, uv * vec2(4.0, 1.2), dx * vec2(4.0, 1.2), dy * vec2(4.0, 1.2)).rgb - 0.5; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + vec3(0.035), clamp(0.18 + or * 0.13 * yk + g2.b * 0.5 + e.r * 0.45, 0.0, 0.75)); yzYuk += or * 0.045 * yk; }
              else { yzYuk = e.r * 0.6; yzPur = e.r * 0.15; }
            }
            else if (yzTur > 14.5) { vec3 e = textureGrad(yzDoku, uv * vec2(2.6, 1.1), dx * vec2(2.6, 1.1), dy * vec2(2.6, 1.1)).rgb - 0.5; float t = e.b * 0.9 + d.b * 0.5; diffuseColor.rgb *= 1.0 + t * 0.62; yzYuk = e.b * 0.42; yzPur = -e.b * 0.3; }
            else if (yzTur > 13.5) { vec3 e = textureGrad(yzDoku, uv * 0.07, dx * 0.07, dy * 0.07).rgb - 0.5; vec3 e2 = textureGrad(yzDoku, uv * 1.9, dx * 1.9, dy * 1.9).rgb - 0.5; diffuseColor.rgb *= 1.0 + e.r * vec3(0.75, 0.45, 0.4) + d.r * 0.4 + (e2.r + e2.g) * 0.45 * uzak; yzYuk = d.r * 0.9 + e2.r * 0.5; }
            else if (yzTur < 11.5) { diffuseColor.rgb *= 1.0 + d.r * 0.12; yzYuk = d.r * 1.9; }
            if (yzTur < 2.5 || yzTur > 3.5) yzYuk *= uzak;
            { float b = max(an.x, max(an.y, an.z)), k = min(an.x, min(an.y, an.z)); yzYuk *= smoothstep(0.0, yzTur > 15.5 ? 0.42 : 0.05, b * 2.0 + k - an.x - an.y - an.z); }      // doku yönü değişen çizgide kabartma sıfırlanır: dikiş izi kalmaz
          }`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          if (yzTur > 0.5 || vYuz.x > 0.0) roughnessFactor = clamp(vYuz.x + yzPur, 0.05, 1.0);`)
        .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
          if (vYuz.y > 0.0) metalnessFactor = vYuz.y;`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          if (yzYuk != 0.0 && yzKalite < 1.5) {
            vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition), rx = cross(sy, normal), ry = cross(normal, sx); float dt = dot(sx, rx);
            normal = normalize(max(abs(dt), 1e-7) * normal + 0.03 * sign(dt) * (dFdx(yzYuk) * rx + dFdy(yzYuk) * ry));
          }`)
        .replace("#include <opaque_fragment>", `
          if (yzTur > 6.5) {
            float yzK = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
            if (yzTur < 7.5) outgoingLight += diffuseColor.rgb * yzK * yzK * 0.55;                         // peluş: kenarda tüy ışıltısı
            else if (yzTur < 9.5) outgoingLight += diffuseColor.rgb * diffuseColor.rgb * vec3(1.0, 1.05, 0.35) * 0.55 + diffuseColor.rgb * 0.06;      // yaprak: arkadan geçen ışık
            else if (yzTur > 12.5) outgoingLight += vec3(0.0);
            else if (yzTur > 11.5) outgoingLight = outgoingLight * 0.35 + diffuseColor.rgb * 1.55;                       // ışık
            else if (yzTur > 10.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb * vec3(0.93, 0.97, 1.04), 0.42 + 0.3 * yzK);      // bulut: içinde saçılan ışık
            else outgoingLight += vec3(0.05, 0.08, 0.13) * (0.4 + yzK);                                    // kar: mavi iç ışık
          }
          #include <opaque_fragment>`);
    };
    const kod = "|yz6" + (sabit || ""); const anahtar = m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? null : m.customProgramCacheKey;
    m.customProgramCacheKey = function () { return (anahtar ? anahtar.call(this) : taban ? taban.toString() : "") + kod; };
    m.clone = function () { const k = new this.constructor().copy(this); if (taban) k.onBeforeCompile = taban; return yuzeyli(k, sabit); };      // kopyalar da yüzey sistemini taşır
    return m;
  }
  return { yuzeyli, zaman, doku };
}
