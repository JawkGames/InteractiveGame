// Interactive Game — DENİZALTI (1 kişi) ve DENİZALTI YARIŞI (2 kişi)
// Oyuncak denizaltıyla denizin dibinde parlayan elmasları topla. Dik dur: denizaltı ilerler. Yumruklar yönü çevirir.
// Ellerini kaldır: yüksel, indir: dal. Dikenli mayınlara ve kayalara çarpma! 2 kişi: elmasları paylaşırsınız, çok elmas toplayan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function denizaltiKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, takipKam, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 58, AD = O.oyuncuAdlari, YMAX = 30;
  const KAYA = [[-18, -12, 12, 9], [22, -22, 14, 14], [30, 20, 10, 7], [-32, 24, 16, 16], [4, 28, 9, 6], [-8, -38, 11, 10], [42, -2, 9, 6], [-44, -16, 11, 8], [12, 2, 7, 5]];
  const yukH = (x, z) => { let h = 0; for (const [tx, tz, r, th] of KAYA) { const d = Math.hypot(x - tx, z - tz); if (d < r) h = Math.max(h, th * (1 - d / r)); } return h; };

  function denizaltiYap(renk) {
    const g = new THREE.Group(), l = [], kas = [], cam = [], isik = [];
    // Sevimli araştırma denizaltısı: örgü gövde, kaynaklı panel çizgileri, pirinç halkalı büyük kubbe cam, kule, dümenler, kafesli pervane
    const PIR = 0xe0b04a, KOYU = 0x35485d, gov = [{ z: -2.62, w: 0.3, h: 0.3, y: 0 }, { z: -2.15, w: 0.66, h: 0.6, y: 0 }, { z: -1.1, w: 1.04, h: 0.94, y: 0 }, { z: 0.5, w: 1.1, h: 1.0, y: 0 }, { z: 1.4, w: 1.0, h: 0.93, y: 0 }, { z: 1.8, w: 0.86, h: 0.8, y: 0 }], G = O.govde(gov, { n: 2.15, adim: 44, seg: 44 });
    l.push(p(G, renk, 0, 0, 0), p(G, KOYU, 0, -0.05, 0, 0, 0, 0, 1.012, 0.58, 1.004), p(G, 0xfdfaf0, 0, -0.035, 0, 0, 0, 0, 1.007, 0.68, 1.002));
    for (const [z, r, q] of [[-1.35, 1.0, 0.91], [-0.35, 1.1, 0.99], [0.75, 1.1, 1.0]]) { const h = O.simit(1, 0.012, PI * 2, 56); kas.push(p(h, 0x9aa7b2, 0, 0, z, 0, 0, 0, r, q, 1.6)); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; kas.push(p(kure(8), 0xc9d2da, Math.cos(a) * r * 1.005, Math.sin(a) * q * 1.005, z + 0.07, 0, 0, 0, 0.018)); } }
    l.push(p(O.govde([{ z: -0.62, w: 0.12, h: 0.4, y: 1.14 }, { z: -0.35, w: 0.36, h: 0.46, y: 1.2 }, { z: 0.3, w: 0.38, h: 0.47, y: 1.21 }, { z: 0.72, w: 0.2, h: 0.4, y: 1.14 }], { n: 2.8, adim: 18, seg: 28 }), renk, 0, 0, 0)); kas.push(p(O.simit(0.27, 0.035), PIR, 0, 1.67, 0.02, PI / 2), p(sil(24), 0x8f6a2c, 0, 1.68, 0.02, 0, 0, 0, 0.25, 0.05, 0.25));      // kule + kapak
    kas.push(p(sil(16), PIR, 0.2, 1.95, -0.22, 0, 0, 0, 0.045, 0.72, 0.045), p(new THREE.TorusGeometry(0.09, 0.045, 12, 16, PI / 2), PIR, 0.2, 2.31, -0.13, 0, -PI / 2, 0), p(sil(18), PIR, 0.2, 2.4, -0.06, PI / 2, 0, 0, 0.075, 0.16, 0.075)); isik.push(p(sil(16), 0xbfeaff, 0.2, 2.4, 0.025, PI / 2, 0, 0, 0.06, 0.02, 0.06));      // periskop
    cam.push(p(kure(36), 0x7fd0ee, 0, 0.02, 1.72, 0, 0, 0, 0.84, 0.78, 0.78)); kas.push(p(O.simit(0.845, 0.06, PI * 2, 48), PIR, 0, 0.0, 1.8, 0, 0, 0, 1, 0.93, 1)); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; kas.push(p(kure(10), 0x8f6a2c, Math.cos(a) * 0.85, Math.sin(a) * 0.79, 1.86, 0, 0, 0, 0.032)); }
    for (const s of [-1, 1]) {
      l.push(p(O.govde([{ z: -0.3, w: 0.42, h: 0.03, y: 0 }, { z: -0.1, w: 0.46, h: 0.06, y: 0 }, { z: 0.2, w: 0.42, h: 0.05, y: 0 }, { z: 0.34, w: 0.34, h: 0.015, y: 0 }], { n: 3, adim: 10, seg: 24 }), renk, s * 1.32, -0.12, 0.35, 0.05, 0, s * -0.12), p(O.govde([{ z: -0.36, w: 0.4, h: 0.02, y: 0 }, { z: -0.1, w: 0.44, h: 0.05, y: 0 }, { z: 0.25, w: 0.3, h: 0.04, y: 0 }, { z: 0.4, w: 0.2, h: 0.012, y: 0 }], { n: 3, adim: 10, seg: 24 }), renk, s * 0.72, 0, -2.2));      // dümen kanatları
      l.push(p(O.govde([{ z: -0.36, w: 0.4, h: 0.02, y: 0 }, { z: -0.1, w: 0.44, h: 0.05, y: 0 }, { z: 0.25, w: 0.3, h: 0.04, y: 0 }, { z: 0.4, w: 0.2, h: 0.012, y: 0 }], { n: 3, adim: 10, seg: 24 }), renk, 0, s * 0.68, -2.2, 0, 0, PI / 2));
      l.push(p(new THREE.CapsuleGeometry(0.15, 1.9, 8, 20).rotateX(PI / 2), KOYU, s * 0.86, -0.72, 0)); for (const z of [-0.7, 0.7]) K.cevre.boruL(l, 0x596977, s * 0.86, -0.72, z, s * 0.6, -0.55, z, 0.05);      // kızak
      for (const z of [-1.0, 0.2, 1.1]) { const x = z > 1 ? 1.0 : z < -0.5 ? 1.02 : 1.07; kas.push(p(O.simit(0.2, 0.042), PIR, s * x, 0.24, z, 0, PI / 2, 0)); cam.push(p(kure(20), 0x7fd0ee, s * (x - 0.03), 0.24, z, 0, 0, 0, 0.07, 0.185, 0.185)); }
      kas.push(p(new THREE.CylinderGeometry(0.17, 0.11, 0.26, 20), 0x596977, s * 0.74, -0.52, 1.66, PI / 2)); isik.push(p(kure(18), 0xfff6cf, s * 0.74, -0.52, 1.79, 0, 0, 0, 0.145, 0.145, 0.05));
    }
    kas.push(p(new THREE.CylinderGeometry(0.56, 0.62, 0.36, 36, 1, true), PIR, 0, 0, -2.72, PI / 2), p(new THREE.CylinderGeometry(0.54, 0.6, 0.36, 36, 1, true).scale(-1, 1, 1), 0x8f6a2c, 0, 0, -2.72, PI / 2), p(O.simit(0.56, 0.03), PIR, 0, 0, -2.9), p(O.simit(0.62, 0.03), PIR, 0, 0, -2.54));
    const kanat = [p(kure(18), PIR, 0, 0, -0.02, 0, 0, 0, 0.12, 0.12, 0.18)]; for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; kanat.push(p(kure(18), 0xd4a43c, Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0, 0.55 * Math.cos(a), 0.55 * Math.sin(a), a, 0.24, 0.12, 0.026)); }
    const perv = ag(kanat); perv.position.z = -2.72; g.userData.perv = perv;      // v5.154: pervane ayrı parça, hıza göre döner
    g.add(K.cevre.kaportaAg(l), ag(kas), ag(cam, false, O.mCam), ag(isik, false, O.mParlak), perv); return g;
  }
  function mayinYap() { const l = []; l.push(p(kure(28), 0x3c424c, 0, 0, 0, 0, 0, 0, 0.8)); l.push(...O.yuz("metal", p(O.simit(0.81, 0.035), 0x5c6472, 0, 0, 0, PI / 2))); for (let i = 0; i < 14; i++) { const a = i * 2.39996, y = 1 - 2 * (i + 0.5) / 14, q = Math.sqrt(1 - y * y), x = Math.cos(a) * q, z = Math.sin(a) * q; K.cevre.boruL(l, 0x6b7280, x * 0.74, y * 0.74, z * 0.74, x * 0.98, y * 0.98, z * 0.98, 0.075); l.push(...O.yuz("parlak", p(kure(14), R.kirmizi, x * 1.0, y * 1.0, z * 1.0, 0, 0, 0, 0.12))); } for (let i = 0; i < 5; i++) l.push(...O.yuz("metal", p(O.simit(0.07, 0.02), 0x7a828e, 0, -0.9 - i * 0.11, 0, 0, i % 2 ? PI / 2 : 0, 0))); return ag(l); }

  function oyun(iki) {
    let balina, baliklar, mola, hedefNo;
    function canlilar(g){
      baliklar=Array.from({length:18},(_,i)=>{
        const m=K.cevre.baligiYap([0xff5523,0xffbf00,0x00c8b7,0x3864ff][i%4]);
        m.scale.setScalar(1.2+i%3*0.27);g.add(m);return m;
      });
      const l=[], t=[];
      kureL(l,0x164a80,0,0,0,4.9,1.64,1.71,32);
      kureL(l,0xa8dce2,0.5,-0.72,0,4.12,1.04,1.48,24);
      kureL(l,0x194372,-4,0,0,2.65,0.8,0.84,20);
      for(const j of [-1,1]){
        l.push(p(kure(18),0x143957,0.3,-0.67,j*1.91,0.26*j,0.72*j,0,1.96,0.23,0.61));
        kureL(l,0x071832,3,0.12,j*1.29,0.19,0.19,0.15,16);
        kureL(l,0xffffff,3.06,0.18,j*1.4,0.06,0.06,0.05,10);
        t.push(p(kure(20),0x164877,-0.63,0,j*1.05,0,0.53*j,0,0.8,0.2,1.6));
        for(let k=0;k<9;k++) kureL(l,0x42789a,-2.8+k*0.47,1.23, j*(0.46+0.21*Math.sin(k)),0.12,0.055,0.09,8);
      }
      balina=new THREE.Group();balina.add(ag(l));
      balina.kuyruk=ag(t);balina.kuyruk.position.x=-5.8;balina.add(balina.kuyruk);
      balina.visible=false;g.add(balina);
    }
    function gecis(dt){
      const t=O.zaman();
      baliklar.forEach((m,i)=>{
        const a=t*0.27+i%6*0.09+Math.floor(i/6)*2.1;
        const r=14+Math.floor(i/6)*10+i%3*1.3;
        m.position.set(Math.sin(a)*r,7+Math.floor(i/6)*4+Math.sin(t+i)*1.2,Math.cos(a)*r-10);
        m.rotation.y=a+PI/2;m.userData.kuyruk.rotation.y=Math.sin(t*10+i)*0.6;
      });
      for(const s of subs) s.sallan=Math.max(0,s.sallan-dt);
      if(!balina.visible){
        mola-=dt;if(mola>0)return;
        const s=subs[hedefNo++%subs.length];
        balina.yon=s.x>0?-1:1;
        balina.position.set(s.x-23*balina.yon,s.y,sinirla(s.z+Math.cos(s.a)*s.v*2,-SINIR,SINIR));
        balina.rotation.y=balina.yon>0?0:PI;balina.visible=true;
      }
      const v=balina.position;
      v.x+=balina.yon*10*dt;
      v.y=Math.max(yukH(v.x,v.z)+1.6,v.y+Math.cos(t*2)*dt);
      balina.kuyruk.rotation.z=Math.sin(t*3)*0.38;
      for(const s of subs){
        if(!s.sallan && ((s.x-v.x)/6)**2+((s.y-v.y)/2.5)**2+((s.z-v.z)/3)**2<1){
          s.sallan=1.8; O.cal("suAltiCarp",0.46);
          O.parAt(s.x,s.y,s.z,16,0x98eeff,3,0.15);
        }
      }
      if(Math.abs(v.x)>SINIR+9){balina.visible=false;mola=O.Z().kolay?16:O.Z().zor?6:10;}
    }

    let grup, subs = [], kamB = [kamYeni(), kamYeni()], elmaslar = [], mayin = [], puan = [0, 0], sure, bitti, bitisT, bitirildi;
    const rastgele = () => { for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, r = 8 + Math.random() * (SINIR - 14), x = Math.cos(a) * r, z = Math.sin(a) * r, y = 3 + Math.random() * 24; if (y > yukH(x, z) + 2) return [x, y, z]; } return [0, 15, 10]; };
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), K.cevre.yuzey("kum", 600, 600, 0xd7c4a4)); zem.rotation.x = -PI / 2; zem.receiveShadow = true; g.add(zem);
      const yuzeyDoku = K.cevre.suDoku(12, 12);
      const yuzey = new THREE.Mesh(new THREE.PlaneGeometry(340, 340),
        new THREE.MeshBasicMaterial({ map: yuzeyDoku, color: 0xa2cfcc, transparent: true, opacity: 0.66, depthWrite: false }));
      yuzey.rotation.x = PI / 2; yuzey.position.y = YMAX + 9; g.add(yuzey);
      const o = [];
      // Deniz dağı: koni sınırı içinde kalan, oluklu ve basamaklı kaya (çarpışma yüksekliği aynı: h * (1 - d / r))
      const kayalik = new THREE.ConeGeometry(1, 1, 64, 26, true), konum = kayalik.attributes.position, tonD = [];
      for (let i = 0; i < konum.count; i++) {
        const x = konum.getX(i), z = konum.getZ(i), y = konum.getY(i), a = Math.atan2(z, x), t = y + 0.5;
        const kirik = 0.95 + 0.07 * Math.sin(a * 5 + t * 4) * Math.sin(a * 3 - 1) + 0.045 * Math.sin(a * 13 + t * 9) + 0.035 * Math.sin(t * 46 + Math.sin(a * 4) * 2);
        konum.setXYZ(i, x * kirik, y, z * kirik); const v = 0.7 + 0.4 * O.N.gurultu(x * 2, y * 5, z * 2) + 0.12 * Math.sin(t * 46 + Math.sin(a * 4) * 2); tonD.push(v, v, v * 1.02);
      }
      kayalik.computeVertexNormals(); kayalik.setAttribute("color", new THREE.Float32BufferAttribute(tonD, 3)); kayalik.userData.ton = true; kayalik.userData.yuz = "tas";
      for (const [x, z, r, h] of KAYA) {
        o.push(p(kayalik, 0x8a9a94, x, h / 2, z, 0, x, 0, r, h, r));
        for (let j = 0; j < 9; j++) {
          const a = j * 2.39996 + x;
          const cx = x + Math.cos(a) * r * (0.52 + (j % 4) * 0.1), cz = z + Math.sin(a) * r * (0.52 + (j % 4) * 0.1);
          const y = yukH(cx, cz), renk = [0xde594a, 0xe6a43a, 0xa45aca][j % 3], boy = 0.8 + j % 4 * 0.35;
          K.cevre.mercanL(o, cx, y - 0.1, cz, 0.9 + boy * 0.55, j % 4, [0xff6f5e, 0xffb23e, 0xc77dff, 0xff8fc0, 0x4fd1c5][(j + Math.abs(Math.round(x))) % 5]);
        }
      }
      for (let i = 0; i < 60; i++) {
        const a = i * 2.39996, r = 6 + (i * 5.17 % 1) * (SINIR + 20), x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (yukH(x, z) > 0.5) continue;
        K.cevre.kayaL(o, x, z, 0.48 + i % 3 * 0.21, 0, false);
        K.cevre.denizYosunuL(o, x + 1, 0, z, 0.9 + (i % 3) * 0.25, [0x3f9a4a, 0x2f8a63, 0x86a83a][i % 3]); if (i % 2) K.cevre.mercanL(o, x - 0.9, 0, z + 0.7, 0.9 + (i % 4) * 0.2, i % 4, [0xff6f5e, 0xffb23e, 0xc77dff, 0xff8fc0, 0x4fd1c5][i % 5]);
      }
      // Batığın kırık omurgası, kaburgaları ve güvertede kalan yük.
      kutu(o, 0x544c40, 20, 0.6, -6, 2.8, 0.65, 9.6);
      for (let i = 0; i < 11; i++) {
        const z = -10.2 + i * 0.83, w = 0.95 + Math.sin(i / 10 * PI) * 1.32;
        for (const yan of [-1, 1]) kutu(o, 0x665847, 20 + yan * w * 0.82, 1.44, z, 0.17, 2.8, 0.24, 0, 0, -yan * 0.27);
        if (i % 3) kutu(o, 0x75624e, 20.09, 2.02, z, w * 2.1, 0.14, 0.71, 0, 0, -0.12);
      }
      kutu(o, 0x665844, 20, 3.25, -6, 0.25, 5.2, 0.3, 0, 0.18, -0.26);
      for (let i = 0; i < 34; i++) {
        const a = i * 2.39996, r = 9 + (i % 6) * 5.9, x = Math.cos(a) * r, z = Math.sin(a) * r;
        const y = yukH(x, z);
        for (let j = 0; j < 3; j++) {
          const h = 0.7 + 0.4 * j;
          const renk = [0xf7644b, 0xea8146, 0xa051c2][(i + j) % 3];
          K.cevre.boruL(o, renk, x + j * 0.18, y - 0.12, z, x - 0.2 + j * 0.31, y + h, z + 0.22, 0.112);
          kureL(o, renk, x - 0.2 + j * 0.31, y + h, z + 0.22, 0.23, 0.11, 0.17, 10);
          K.cevre.boruL(o, renk, x + j * 0.17, y + h * 0.39, z + 0.07, x + j * 0.45, y + h * 0.74, z + 0.37, 0.073);
        }
      }
      g.add(K.cevre.parcaliAg(o, true, K.cevre.dogal, 30));
      const k = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; silL(k, i % 2 ? R.kirmizi : R.beyaz, Math.cos(a) * (SINIR + 3), 0.6, Math.sin(a) * (SINIR + 3), 0.4, 1.2, 0, 0, 6); } g.add(ag(k));
    }
    function yaz() { const sn = Math.max(0, Math.ceil(sure)); if (iki) { O.solYaz(AD[0] + " 💎 " + puan[0]); O.sagYaz(AD[1] + " 💎 " + puan[1]); hud("⏱ " + sn); } else hud("⏱ " + sn + "   💎 " + puan[0] + "   ⬇ " + Math.round(YMAX - subs[0].y) + " m"); }
    function sahne_(dt) {
      const zm = O.zaman();
      subs.forEach((s, i) => { s.g.position.set(s.x, s.y, s.z); s.g.rotation.set(-s.vy * 0.05, s.a, s.sal * 0.2 + Math.sin(s.sallan*11)*s.sallan*0.36); s.g.userData.perv.rotation.z += (2.5 + Math.abs(s.v || 0) * 2.2) * Math.min(dt || 0.016, 0.05); });
      elmaslar.forEach((c, i) => { c.m.visible = c.canli; c.m.position.y = c.y + Math.sin(zm * 2.5 + i) * 0.15; });
      mayin.forEach(m => { m.m.position.set(m.x, m.y + Math.sin(zm * 1.5 + m.ph) * 0.4, m.z); m.m.rotation.y = zm * 0.5; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, subs[i], i ? subs[i].D : O.D, subs[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], subs[0], 9, subs[0].y + 3, 6, subs[0].y); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { subs.forEach((s, i) => kamAyarla(kamB[i], s, 9, s.y + 3, 6, s.y)); O.hPoz.set(0, 60, 50); O.hBak.set(0, 8, 0); O.ikiTakip({ x: subs[0].x, z: subs[0].z }, { x: subs[1].x, z: subs[1].z }, { y: 16, geri: 9, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
    }
    function elmasKoy(c) { const [x, y, z] = rastgele(); c.x = x; c.y = y; c.z = z; c.canli = true; c.bekle = 0; c.m.position.set(x, y, z); }
    return {
      id: iki ? "denizalti2" : "denizalti", esi: iki ? "denizalti" : undefined, ad: iki ? "Denizaltı Yarışı" : "Denizaltı", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi kaldırıp yükselin, indirip dalın. Elmasları paylaşıyorsunuz: çok elmas toplayan kazanır" : "Dik dur: denizaltı gider, yumruklarınla dön. Ellerini kaldır: yüksel, indir: dal. Elmasları topla, mayınlara ve kayalara çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚢💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Denizaltı sağa sola döner" },
        { tr: "Ellerini yukarı kaldır: yüksel, indir: dal", a: PZ.yukari, b: PZ.duz, efekt: "⬆️⬇️", sonuc: "Kayaların altından ve üstünden geç" },
        { tr: "Parlayan elmasları topla", a: PZ.onde, b: PZ.onde, efekt: "💎✨", sonuc: iki ? "Çok elmas toplayan kazanır" : "Dikenli mayınlara çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); canlilar(grup); subs = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = denizaltiYap(iki ? O.boya(i) : R.sari); grup.add(s.g); subs.push(s); }
        elmaslar = []; for (let i = 0; i < 12; i++) { const m = O.elmasYap(1.85); grup.add(m); elmaslar.push({ m, x: 0, y: 0, z: 0, canli: true, bekle: 0 }); }
        mayin = []; for (let i = 0; i < 6; i++) { const m = mayinYap(); grup.add(m); mayin.push({ m, x: 0, y: 0, z: 0, dx: 0, dz: 0, ph: i }); }
      },
      ac() {
        grup.visible = true; O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla();
        subs.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 5 : -5) : 0, z: -40, a: 0, y: 14, vy: 0, v: 0, don: 0, el: 0, elH: 0.4, dir: 0, kamT: 0, sersem: 0, sal: 0, en: { onc: null, e: 0 } }));
        mola=5; hedefNo=0; balina.visible=false; subs.forEach(s=>s.sallan=0); gecis(0); elmaslar.forEach(elmasKoy); mayin.forEach(m => { const [x, y, z] = rastgele(); m.x = x; m.y = y; m.z = z; const a = Math.random() * 6.28; m.dx = Math.cos(a); m.dz = Math.sin(a); }); puan = [0, 0];
        const z = O.Z(); sure = iki ? 70 : (z.kolay ? 85 : z.zor ? 62 : 74); bitti = false; bitirildi = false; bitisT = 0; O.fov(66); takipKam(); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("denizaltiMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("denizaltiMotor", 0); if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "💎 " + puan[0] + "  •  💎 " + puan[1] }); } else O.bitir(puan[0] * 10, { baslik: T("Süre doldu!"), satir: "💎 " + puan[0] }); }
          return 0;
        }
        sure -= dt; gecis(dt);
        subs.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          surus(s, dt, { vmax: (iki ? 6.4 : 7.0) * (s.sersem > 0 ? 0.4 : 1), don: 1.3 }, iki);
          const hv = (s.el - 0.4) * 9; s.vy += (hv - s.vy) * us(dt, 12); s.y = sinirla(s.y + s.vy * dt, 0, YMAX);
          s.sal += (s.dir - s.sal) * us(dt, 14);
          const zem = yukH(s.x, s.z) + 1.3; if (s.y < zem) { s.y = zem; if (s.vy < -1.5 && s.sersem <= 0) { O.cal("suAltiCarp", 0.6); s.sersem = 0.7; } s.vy = Math.max(0, s.vy); s.v *= 0.9; }
          K.sinirKay(s, SINIR, dt);      // kenarda takılmaz: burnu içeri bükülür, akıp gider
          if (Math.random() < dt * 6) O.parAt(s.x - Math.sin(s.a) * 2.6, s.y + 0.3, s.z - Math.cos(s.a) * 2.6, 1, 0xdff4ff, 1, 0.1);
        });
        if (iki) { const a = subs[0], b = subs[1], dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, d = Math.hypot(dx, dz) || 1; if (d < 3.2 && Math.abs(dy) < 2.2) { const it = (3.2 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        elmaslar.forEach(c => {
          if (!c.canli) { c.bekle += dt; if (c.bekle > 1.4) elmasKoy(c); return; }
          subs.forEach((s, i) => { if (c.canli && (s.x - c.x) ** 2 + (s.y - c.y) ** 2 + (s.z - c.z) ** 2 < 2.2 * 2.2) { c.canli = false; c.bekle = 0; puan[i]++; O.cal("inciAl", 0.6, 0.92 + Math.min(puan[i], 12) * 0.03); O.parAt(c.x, c.y, c.z, 8, 0xffb3de, 3.5, 0.1); } });
        });
        mayin.forEach(m => {
          m.x += m.dx * 1.6 * O.Z().hiz * dt; m.z += m.dz * 1.6 * O.Z().hiz * dt; const d = Math.hypot(m.x, m.z); if (d > SINIR - 4) { m.dx = -m.x / d; m.dz = -m.z / d; }
          subs.forEach(s => { if (s.sersem <= 0 && (s.x - m.x) ** 2 + (s.y - m.y) ** 2 + (s.z - m.z) ** 2 < 2.4 * 2.4) { s.sersem = 1.3; s.v *= 0.2; s.vy = -3; O.cal("mayinPatla", 0.65); O.parAt(m.x, m.y, m.z, 14, 0xff8a3d, 5, 0.13); m.dx = -m.dx; m.dz = -m.dz; } });
        });
        O.sesDongu("denizaltiMotor", 0.2, 0.78 + Math.abs(subs[0].v) * 0.045);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      pozAra: true, poz(P, dt, ara) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(subs[i], H, dt || 0.033, ara); }); }
        else girdiOku(subs[0], P, dt || 0.033, ara);
      },
      onizle() {
        this.ac(); const a = subs[0]; a.x = -6; a.z = -26; a.y = 12; a.a = 0.3; a.vy = 1;
        elmaslar.forEach((c, i) => { c.x = -6 + Math.sin(0.3) * (8 + i * 4) + (i % 2 ? 3 : -3); c.z = -26 + Math.cos(0.3) * (8 + i * 4); c.y = 10 + (i % 3) * 2.5; c.m.position.set(c.x, c.y, c.z); });
        mayin[0].x = 2; mayin[0].y = 12; mayin[0].z = -16;
        if (iki) { const b = subs[1]; b.x = 6; b.z = -28; b.y = 9; b.a = -0.2; }
        puan = [3, iki ? 2 : 0]; sahne_(0.05); yaz();
        if (iki) { O.hPoz.set(-3.5, 15.0, -45); O.hBak.set(0.4, 10.5, -24); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
