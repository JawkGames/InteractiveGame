// Ortak gökyüzü, görüş mesafesi ve uzak manzara. Oyun nesneleri dünya koordinatlarında kalır.
const TEMALAR = {
  kir: { sis: 0x9ec8c8, uzak: [78, 176], gok: ["#1558a6", "#62b4df", "#a4ccd5"], sirt: [0x327b64, 0x658c9d] },
  sehir: { sis: 0xa7c8d2, uzak: [78, 175], gok: ["#17578f", "#67b5e5", "#a7c8d2"], sirt: [0x3e7e6b, 0x668ba6] },
  dag: { sis: 0xb2ccdf, uzak: [87, 206], gok: ["#135aaf", "#69b2e4", "#b2ccdf"], sirt: [0x406681, 0x6b9ebb] },
  col: { sis: 0xd6ae83, uzak: [67, 175], gok: ["#356cb1", "#87bed7", "#e4bb86"], sirt: [0xa26147, 0xb38668] },
  deniz: { sis: 0x8dc7d5, uzak: [78, 182], gok: ["#115da7", "#50b4df", "#8dc7d5"], sirt: [0x448c83, 0x72adbb] },
  sualti: { sis: 0x126881, uzak: [25, 102], gok: ["#62bfcc", "#1b7795", "#126881"] },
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
  // Gök küresi opak nesnelerden SONRA çizilir (renderOrder 1): nesnelerin önünde kalan pikseller derinlik sınamasında elenir,
  // tüm ekranı boyayıp üstüne yeniden çizme yapılmaz. Yarıçap kamera menzilinin (400) hemen içinde: ufuk zemini ve sırtlar kürenin içinde kalır.
  const gok = new THREE.Mesh(new THREE.SphereGeometry(390, 40, 24), new THREE.MeshBasicMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false
  }));
  gok.renderOrder = 1;
  const ufuk = new THREE.Group();
  sahne.add(gok, ufuk);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), new THREE.MeshBasicMaterial({ fog: false }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.16;
  ufuk.add(zemin);

  const tonlar = new Map();
  const k = new THREE.Color();
  let isik;
  let secim, derinVadi = false;
  // Tüm gündüz temaları aynı kesintisiz yoğunluk alanını paylaşır.
  let bulut;
  function bulutKatmani() {
    if (bulut) return bulut;
    bulut = document.createElement("canvas");
    const w = bulut.width = 1024, h = bulut.height = 256;
    const c = bulut.getContext("2d"), img = c.createImageData(w, h);
    let seed = 903;
    const grid = Float32Array.from({length: 65536}, () =>
      ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296));
    const mix = (a,b,t) => a + (b-a)*t;
    const yum = t => t*t*(3-2*t);
    function noise(u,v,n) {
      const x = u*n, y = v*n, ix = Math.floor(x), iy = Math.floor(y);
      const a = yum(x-ix), b = yum(y-iy);
      const i = ix & (n-1), j = (ix+1) & (n-1), k = (iy&255)*256, l = ((iy+1)&255)*256;
      return mix(mix(grid[k+i],grid[k+j],a),mix(grid[l+i],grid[l+j],a),b);
    }
    const field = new Float32Array(w*h);
    for (let y=36; y<h; y++) for (let x=0; x<w; x++) {
      const u=x/w, v=y/520 + y*y/180000;
      field[y*w+x] = noise(u,v,8)*0.46 + noise(u,v,16)*0.26 + noise(u,v,32)*0.14 +
        noise(u,v,64)*0.08 + noise(u,v,128)*0.04 + noise(u,v,256)*0.02;
    }
    for (let y=42; y<h; y++) for (let x=0; x<w; x++) {
      const i=y*w+x, d=field[i], dens=Math.min(1, Math.max(0,(d-0.49)*4.8));
      if (!dens) continue;
      const light=Math.max(0,Math.min(1,0.74 + 3.2*(d-field[(y-6)*w+((x+3)%w)]) - 0.25*dens));
      img.data[i*4]=147+108*light; img.data[i*4+1]=174+79*light; img.data[i*4+2]=201+44*light;
      img.data[i*4+3]=245*yum(dens)*Math.min(1,(y-42)/64,(h-y)/38);
    }
    c.putImageData(img,0,0);
    return bulut;
  }

  function gokDoku(tema) {
    return dokuYap(tema === TEMALAR.uzay ? 2048 : 1024, tema === TEMALAR.uzay ? 1024 : 512, (c, w, h) => {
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
          const x = rast() * w, y = rast() * h, b = 0.5 + rast() ** 6 * 1.5;
          c.fillStyle = i % 6 ? "rgba(221,233,255,.62)" : "rgba(255,213,171,.81)";
          c.beginPath(); c.arc(x, y, b, 0, 7); c.fill();
        }
        return;
      }
      if (!tema.sirt) return;
      // Güneş ve saçılma göğe bir kere işlenir. Küre dikişinde azimut sarılır.
      c.save();
      const x = w * (0.5 - Math.atan2(12, 14) / (2 * Math.PI));
      const y = h * (0.5 - Math.atan2(26, Math.hypot(12, 14)) / Math.PI);
      c.translate(x, y); c.scale(1.65, 1);
      const hale = c.createRadialGradient(0, 0, 0, 0, 0, 180);
      hale.addColorStop(0, "#fffef1"); hale.addColorStop(0.032, "#fffce6");
      hale.addColorStop(0.045, "#fff4c6ca"); hale.addColorStop(0.16, "#ffeac472");
      hale.addColorStop(0.55, "#ffeaca25"); hale.addColorStop(1, "#ffeed000");
      c.fillStyle = hale; c.fillRect(-180,-180,360,360);
      c.restore();
      c.save();
      c.globalAlpha = tema === TEMALAR.col ? 0.35 : 0.86;
      c.drawImage(bulutKatmani(), 0, 0);
      c.restore();
    });
  }

  // Dağlar (v6.0): kutupsal ızgarada sırtlı gürültü yükseklik alanı. Eğim, yükseklik ve güneşe göre orman / kaya / kar; pus uzaklıkla pişirilir.
  function sirtYap(tema) {
    const T = new Float32Array(4096); let t = 40961; for (let i = 0; i < 4096; i++) T[i] = (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
    const nz = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), a = x - ix, b = y - iy, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), v = (i, j) => T[((iy + j) * 61 + (ix + i)) & 4095]; return (v(0, 0) * (1 - A) + v(1, 0) * A) * (1 - B) + (v(0, 1) * (1 - A) + v(1, 1) * A) * B; };
    const kar = tema === TEMALAR.dag, sahil = tema === TEMALAR.deniz, col = tema === TEMALAR.col, YUK = kar ? 92 : col ? 48 : sahil ? 29 : 56, IC = tema.uzak[1] * 0.8;      // IC: dağ eteği burada başlar; zemin o uzaklıkta sise karışmış olur, ufukta keskin çizgi kalmaz
    const yum = (a, b, x) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
    const H = (x, z) => {
      const r = Math.hypot(x, z); let h = 0, g = 0.5, f = 0.012, on = 1;
      for (let o = 0; o < 6; o++) { const n = 1 - Math.abs(2 * nz(x * f + 37 + o * 7, z * f + 19 - o * 5) - 1), m = n * n * on; h += m * g; on = Math.min(1, m * 1.6); g *= 0.52; f *= 2.05; }
      const buyuk = nz(x * 0.0075 + 80, z * 0.0075 + 50); h = Math.pow(h * (0.45 + buyuk * 0.95), 1.15) * 1.5;
      if (col) { const k = h * 6, q = Math.floor(k); h = (q + yum(0.55, 0.95, k - q)) / 6; }
      return YUK * h * yum(IC, IC + 72, r) * (1 - 0.5 * yum(260, 325, r)) - 2.2 + (sahil ? -5 : 0);
    };
    const dilim = 300, kat = 26, konum = [], renk = [], yuz = [], sis = new THREE.Color(tema.sis), c = new THREE.Color(), d = new THREE.Color(), gunes = new THREE.Vector3(12, 26, 14).normalize(), n = new THREE.Vector3();
    const orman = new THREE.Color(tema.sirt[0]), uzak = new THREE.Color(tema.sirt[1]), kaya = new THREE.Color(col ? 0xc9845a : 0x8d8a86), karR = new THREE.Color(0xf6faff), cay = new THREE.Color(col ? 0xb8794e : 0x7fae56);
    for (let i = 0; i <= dilim; i++) for (let j = 0; j < kat; j++) {
      const a = i / dilim * Math.PI * 2, r = IC - 6 + (331 - IC) * Math.pow(j / (kat - 1), 1.1), x = Math.sin(a) * r, z = Math.cos(a) * r, y = H(x, z), e = 2.2;
      n.set(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize(); konum.push(x, y, z);
      const o = nz(x * 0.11, z * 0.11), dik = yum(0.62, 0.82, n.y), yk = y / YUK;
      c.copy(cay).lerp(orman, yum(0.02, 0.2, yk + o * 0.12)).lerp(kaya, (1 - dik) * (kar ? 0.85 : col ? 0.6 : 0.55) + yum(0.55, 0.85, yk) * 0.5);
      if (kar) c.lerp(karR, yum(0.34, 0.52, yk + (o - 0.5) * 0.22) * yum(0.5, 0.72, n.y + 0.08));
      if (!kar && !col) c.multiplyScalar(0.86 + 0.3 * nz(x * 0.4, z * 0.4));
      const isik = 0.42 + 0.85 * Math.max(0, n.dot(gunes)); c.multiplyScalar(isik); d.setRGB(0.10, 0.17, 0.27).multiplyScalar(Math.max(0, 1 - isik)); c.add(d);
      c.lerp(uzak, 0.18).lerp(sis, Math.min(0.96, 0.24 + 0.36 * yum(130, 315, r) + 0.6 * Math.exp(-Math.max(0, y + 1.5) / (YUK * 0.10)))); renk.push(c.r, c.g, c.b);
      if (i < dilim && j < kat - 1) { const q = i * kat + j, w = q + kat; yuz.push(q, q + 1, w, w, q + 1, w + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(renk, 3)); geo.setIndex(yuz);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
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
    isik?.(ad);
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
  return { sec, izle, isikBagla(fn) { isik = fn; fn(secim); } };
}
