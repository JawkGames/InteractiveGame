// Ortak gökyüzü, görüş mesafesi ve uzak manzara. Oyun nesneleri dünya koordinatlarında kalır.
const TEMALAR = {
  kir: { sis: 0x9ec8c8, uzak: [78, 176], gok: ["#1558a6", "#62b4df", "#a4ccd5"], sirt: [0x327b64, 0x658c9d] },
  sehir: { sis: 0xa7c8d2, uzak: [78, 175], gok: ["#17578f", "#67b5e5", "#a7c8d2"], sirt: [0x3e7e6b, 0x668ba6] },
  dag: { sis: 0xb2ccdf, uzak: [87, 206], gok: ["#135aaf", "#69b2e4", "#b2ccdf"], sirt: [0x406681, 0x6b9ebb] },
  col: { sis: 0xd6ae83, uzak: [67, 175], gok: ["#356cb1", "#87bed7", "#e4bb86"], sirt: [0xa26147, 0xb38668] },
  deniz: { sis: 0x8dc7d5, uzak: [78, 182], gok: ["#115da7", "#50b4df", "#8dc7d5"], sirt: [0x448c83, 0x72adbb] },
  sualti: { sis: 0x126881, uzak: [25, 102], gok: ["#62bfcc", "#207eaa", "#0d4b6f"] },
  uzay: { sis: 0x12182c, uzak: [48, 210], gok: ["#080d1c", "#151e38", "#12182c"] },
  salon: { sis: 0x5c656a, uzak: [35, 105], gok: ["#343d45", "#69747d", "#5c656a"] }
};

const OYUN_TEMALARI = {
  sehir: "araba motor gokart park taksi gazete itfaiye tren",
  dag: "kano kayak tirmanis ipcambazi kus balon ucurtma ziplama kungfu",
  col: "kovboy tank kepce",
  deniz: "sorf yuzme tekne",
  sualti: "denizalti",
  uzay: "ay uzay",
  salon: "boks dans davul hokey bowling pence hafiza duvar ip kirma"
};

export default function atmosferKur(THREE, sahne, dokuYap) {
  const gok = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), new THREE.MeshBasicMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false
  }));
  gok.renderOrder = -2;
  const ufuk = new THREE.Group();
  sahne.add(gok, ufuk);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), new THREE.MeshBasicMaterial({ fog: false }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.16;
  ufuk.add(zemin);

  const tonlar = new Map();
  const k = new THREE.Color();
  let secim, derinVadi = false;
  function gokDoku(tema) {
    return dokuYap(1024, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h * 0.52);
      g.addColorStop(0, tema.gok[0]); g.addColorStop(0.64, tema.gok[1]); g.addColorStop(1, tema.gok[2]);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (tema === TEMALAR.uzay) {
        let tohum = 2299;
        const rast = () => (tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296;
        for (let i = 0; i < 65; i++) {
          const x = rast() * w, y = h * 0.36 + Math.sin(x / w * 2 * Math.PI) * 76 + rast() * 66;
          const r = 15 + rast() * 56;
          for (const ox of [-w, 0, w]) {
            const cx = x + ox, glow = c.createRadialGradient(cx, y, 0, cx, y, r);
            glow.addColorStop(0, i % 2 ? "rgba(81,112,188,.13)" : "rgba(141,99,147,.11)");
            glow.addColorStop(1, "rgba(110,110,160,0)");
            c.fillStyle = glow; c.fillRect(cx - r, y - r, r * 2, r * 2);
          }
        }
        for (let i = 0; i < 2100; i++) {
          const x = rast() * w, y = rast() * h, b = 0.55 + rast() ** 5 * 1.9;
          c.fillStyle = i % 6 ? "rgba(221,233,255,.62)" : "rgba(255,213,171,.81)";
          c.fillRect(x, y, b, b);
        }
        return;
      }
      if (!tema.sirt) return;
      // Bulutlar kürenin dokusunda kalır, farklı ekran yarılarında ve yükseltilerde süreklidir.
      let tohum = 903;
      const r = () => ((tohum = Math.imul(1664525, tohum) + 1013904223 >>> 0) / 4294967296);
      c.save(); c.scale(1, 0.48);
      for (let i = 0; i < 14; i++) {
        const cx = r() * w, cy = 166 + r() * 312, en = 42 + r() * 72;
        for (let j = 0; j < 60; j++) {
          const x = cx + (r() - 0.5) * en, y = cy + (r() - 0.5) * en * 0.55;
          const yaricap = 4 + r() * en * 0.3;
          for (const ox of [-w, 0, w]) {
            const dx = x + ox;
            if (dx + yaricap < 0 || dx - yaricap > w) continue;
            const sis = c.createRadialGradient(dx, y, 0, dx, y, yaricap);
            sis.addColorStop(0, j < 27 ? "rgba(172,186,200,.15)" : "rgba(255,250,235,.24)");
            sis.addColorStop(1, "rgba(230,237,241,0)");
            c.fillStyle = sis; c.fillRect(dx - yaricap, y - yaricap, yaricap * 2, yaricap * 2);
          }
        }
      }
      c.restore();
    });
  }

  function sirtYap(tema) {
    const konum = [], renk = [], yuz = [], dilim = 192;
    for (let i = 0; i < dilim; i++) {
      const a = i * Math.PI * 2 / dilim;
      const sirti = Math.sin(a * 4.0) + 0.48 * Math.cos(a * 11 + 0.8) + 0.21 * Math.sin(a * 27) + 0.08 * Math.cos(a * 59) + 0.12 * Math.sin(a * 83);
      const kar = tema === TEMALAR.dag, sahil = tema === TEMALAR.deniz;
      const yuk = kar ? 42 : sahil ? 15 : 27;
      const yaricap = [108, 127, 149, 170, 202, 229, 249, 278];
      const yarik = Math.sin(a * 19 + 1.2) * 0.95 + Math.cos(a * 33) * 0.26;
      const yukseklik = [-2, yuk * (0.25 + sirti * 0.11 + yarik * 0.07), yuk * (0.51 + sirti * 0.19), -3,
        yuk * (0.57 + sirti * 0.12 - yarik * 0.10), yuk * (0.89 + sirti * 0.33), yuk * (1 + sirti * 0.45), -3];
      const renkler = [tema.sis, tema.sirt[0], tema.sirt[0], tema.sis,
        tema.sirt[1], kar ? 0x7799b9 : tema.sirt[1], kar ? 0xd3edff : tema.sirt[1], tema.sis];
      for (let j = 0; j < yaricap.length; j++) {
        const r = yaricap[j] + (Math.sin(a * 7 + j) + 0.36 * Math.cos(a * 19 - j * 2)) * (j ? 7 : 0);
        konum.push(Math.sin(a) * r, yukseklik[j], Math.cos(a) * r);
        k.set(renkler[j]).multiplyScalar(0.91 + 0.09 * Math.cos(a * 9 + j) + yarik * 0.055).toArray(renk, renk.length);
        if (j + 1 < yaricap.length) {
          const n = i * yaricap.length + j, m = (i + 1) % dilim * yaricap.length + j;
          yuz.push(n, n + 1, m, m, n + 1, m + 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(renk, 3));
    geo.setIndex(yuz);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  }

  const gunduz = gok.material;
  const yukseklik = { value: 0 };
  let yuksekGok, yukselis = false;
  function yuksekGokYap() {
    const yildiz = gokDoku(TEMALAR.uzay);
    const mat = new THREE.MeshBasicMaterial({ map: gunduz.map, side: THREE.BackSide, fog: false, depthWrite: false });
    mat.onBeforeCompile = shader => {
      shader.uniforms.yukseklik = yukseklik;
      shader.uniforms.yildizDoku = { value: yildiz };
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float yukseklik;\nuniform sampler2D yildizDoku;")
        .replace("#include <map_fragment>", `#include <map_fragment>
          float h = yukseklik;
          vec2 uv = vMapUv;
          float atmosfer = smoothstep(16.0, 69.0, h);
          vec3 aksam = mix(vec3(0.87, 0.31, 0.14), vec3(0.11, 0.21, 0.49), smoothstep(0.37, 0.77, uv.y));
          vec3 gece = mix(vec3(0.092, 0.123, 0.229), vec3(0.009, 0.021, 0.070), smoothstep(0.35, 0.88, uv.y));
          vec3 uzay = texture2D(yildizDoku, uv).rgb;
          vec3 alt = mix(diffuseColor.rgb, vec3(0.26,0.49,0.81), smoothstep(12.0, 46.0, h) * 0.33);
          alt = mix(alt, aksam, atmosfer);
          alt = mix(alt, gece + uzay * 0.24, smoothstep(70.0, 117.0, h));
          float a = uv.x * 6.283185;
          float perde = uv.y - 0.51 - sin(3.0*a + 0.5*sin(4.0*a))*0.095 - sin(7.0*a)*0.04;
          float isik = exp(-abs(perde)*31.0) * (0.42+0.58*pow(abs(sin(35.0*a+sin(9.0*a))),2.0));
          float ikinci = exp(-abs(perde + 0.081 + sin(a*11.0)*0.03)*38.0)*0.53;
          float aurora = smoothstep(92.0, 142.0, h)*(1.0-smoothstep(174.0, 224.0, h));
          alt += isik * aurora * vec3(0.035,0.58,0.35) + ikinci * aurora * vec3(0.34,0.22,0.53);
          diffuseColor.rgb = mix(alt, uzay, smoothstep(176.0, 250.0, h));
        `);
    };
    return mat;
  }

  function sec(id) {
    const temel = id === "ip2" ? "ipcambazi" : id.replace(/2$/, "");
    const ad = Object.keys(OYUN_TEMALARI).find(a => OYUN_TEMALARI[a].split(" ").includes(temel)) || "kir";
    yukselis = temel === "ziplama";
    derinVadi = temel === "ipcambazi";
    if (ad === secim) {
      gok.material = yukselis ? (yuksekGok ||= yuksekGokYap()) : gunduz;
      return;
    }
    if (!tonlar.has(ad)) {
      const t = TEMALAR[ad], doku = gokDoku(t);
      doku.wrapT = THREE.ClampToEdgeWrapping;
      tonlar.set(ad, { doku, sirt: t.sirt ? sirtYap(t) : null });
    }
    const oncekiSirt = tonlar.get(secim)?.sirt;
    if (oncekiSirt) ufuk.remove(oncekiSirt);
    secim = ad;
    const tema = TEMALAR[ad], { doku, sirt } = tonlar.get(ad);
    if (sirt) ufuk.add(sirt);
    gunduz.map = doku; gunduz.needsUpdate = true;
    gok.material = yukselis ? (yuksekGok ||= yuksekGokYap()) : gunduz;
    zemin.material.color.set(tema.sis);
    sahne.fog.color.set(tema.sis);
    [sahne.fog.near, sahne.fog.far] = tema.uzak;
  }

  function izle(kamera) {
    gok.position.copy(kamera.position);
    yukseklik.value = kamera.position.y;
    ufuk.visible = !yukselis || yukseklik.value < 63;
    zemin.visible = !derinVadi && !!tonlar.get(secim)?.sirt;
    ufuk.position.set(kamera.position.x, 0, kamera.position.z);
  }

  sec("kosu");
  return { sec, izle };
}
