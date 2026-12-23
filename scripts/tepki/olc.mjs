// TEPKİ ÖLÇÜMÜ: sahte oyuncu (sinüs / basamak hareketi) gerçek poz → oyun → kamera yolundan geçer, çizim yapılmadan görüntünün kaç ms geciktiği ölçülür.
// Kullanım: node scripts/tepki/olc.mjs <oyun klasörü> <sonuç.json> [oyun,oyun] [olc | titre]     (three ve playwright paketi ister)
//   K: arka planın (kameranın), N: nesnelerin gecikmesi (ms, ekran payı dahil); yana / zipla / kol …: ilk belirgin tepki. SIN, BAS: ölçülecek hareketler.
const KOK = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
import { chromium } from "playwright"; import http from "http"; import fs from "fs"; import path from "path";
const [,, kok, cikti, suz = "", mod = "olc"] = process.argv; const TIP = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".webp": "image/webp", ".json": "application/json" };
const s = http.createServer((q, r) => { let y = decodeURIComponent(q.url.split("?")[0]); if (y === "/") y = "/index.html"; const f = path.join(kok, y); fs.readFile(f, (h, d) => { if (h) { r.writeHead(404); return r.end(); } if (y === "/index.html") { let t = d.toString(); const i = t.lastIndexOf("requestAnimationFrame(dongu);"); const ek = `
window.__H = { THREE, O, TUM: TUM_OYUNLAR, modGec, oyunuBaslat, pozIsle, kisiAyir, dongu, P, PL, PR, temel, kamera, sahne, cizer, video,
 set: (k, v) => { if (k === "kameraVar") kameraVar = v; else if (k === "pozDurum") pozDurum = v; else if (k === "geriSayT") geriSayT = v; else if (k === "sonGorulme") sonGorulme = v; else if (k === "durum") durum = v; else if (k === "zaman") zaman = v; }, get: k => k === "durum" ? durum : null,
 kb: v => { try { kareBilgi = v; kareAralik = v.kam; } catch (e) {} }, sifirla: () => { sonPozT = 0; anaMerkez = null; try { ongAna.sifirla(); ongIki.forEach(o => o.sifirla()); } catch (e) {} }, kamPay: k => .012 + .00084 * 1000 / k };
`; d = t.slice(0, i) + ek + "window.__hazir = 1;" + t.slice(i + 29); } r.writeHead(200, { "content-type": TIP[path.extname(f)] || "application/octet-stream", "access-control-allow-origin": "*" }); r.end(d); }); }).listen(0);
const port = s.address().port, b = await chromium.launch({ executablePath: fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const hatalar = [];
p.on("pageerror", e => hatalar.push(String(e.stack || e).slice(0, 400))); p.on("console", m => { if (m.type() === "error" && !/ERR_|Failed to load/.test(m.text())) hatalar.push(m.text().slice(0, 300)); });
await p.route(/^https:\/\//, r => /three@0\.160/.test(r.request().url()) ? r.fulfill({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: fs.readFileSync(KOK + "/node_modules/three/build/three.module.min.js") }) : r.abort());
await p.addInitScript(() => { localStorage.setItem("ig_dogum", "1985"); localStorage.setItem("ig_guvenlik", "1"); localStorage.setItem("ig_zSec", "1"); localStorage.setItem("ig_tum", "1"); localStorage.setItem("ig_cocuk1", "elif"); localStorage.setItem("ig_grafik", "3"); });
await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: "domcontentloaded" }); await p.waitForFunction(() => window.__hazir, null, { timeout: 120000 }).catch(e => { console.log(hatalar); process.exit(1); });
await p.waitForTimeout(3500); await p.addScriptTag({ path: KOK + "/scripts/tepki/sayfa.js" });
const ids = (await p.evaluate(() => __H.TUM.map(o => o.id))).filter(i => !suz || suz.split(",").includes(i)); console.log(ids.length, ids.join(" "));
const son = [];
for (const id of ids) { const n0 = hatalar.length; try { if (mod === "olc") { const r = await p.evaluate(async ([id, S, B]) => { const R = []; for (const a of S) R.push(await __H.olc(id, a)); for (const a of B) R.push(await __H.bas(id, a)); return R; }, [id, (process.env.SIN ?? "egim,dir,elY,elX,kay").split(",").filter(Boolean), (process.env.BAS ?? "yana,zipla,comel,kol,tekel,yuru").split(",").filter(Boolean)]); son.push(...r); console.log(id.padEnd(11), r.map(x => x.tur ? x.tur + ":" + x.ms : x.ad + ":" + (x.kam ? "K" + x.kam[1] : "-") + "/" + (x.nes ? "N" + x.nes[0] + "," + x.nes[1] : "-")).join("  ")); }
  else { const r = await p.evaluate(id => __H.titre(id), id); son.push(r); console.log(JSON.stringify(r)); } } catch (e) { console.log(id, "HATA", String(e).slice(0, 500)); } if (hatalar.length > n0) console.log("  !", hatalar.slice(n0, n0 + 2).join(" || ")); }
fs.writeFileSync(cikti, JSON.stringify(son)); await b.close(); s.close();
