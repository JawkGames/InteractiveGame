// GEÇİCİ: mağaza görselleri (16:9, 1920x1080). Yalnız görsel dalında çalışır.
const puppeteer = require("puppeteer-core"), fs = require("fs");
const OYUN = ["tirmanis:kiz", "uzay:erkek", "kayak:erkek", "sorf:kiz", "itfaiye:erkek", "gokart:kiz", "denizalti:erkek", "balon:kiz", "kosu:kiz", "kungfu:erkek", "ucurtma:kiz", "ipcambazi:erkek", "okcu:kiz", "kano:erkek"];
(async () => {
  fs.mkdirSync("gorsel", { recursive: true });
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new",
    args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const cek = async (q, dosya, img) => {
    const p = await b.newPage();
    p.on("pageerror", e => console.log(dosya, "HATA", e.message));
    await p.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1.5 });
    try {
      await p.goto("http://localhost:8123/index.html?" + q, { waitUntil: "load", timeout: 120000 });
      if (img) await p.waitForFunction(() => [...document.images].some(i => i.style.zIndex === "2147483647" && i.complete), { timeout: 150000 });
      else await new Promise(r => setTimeout(r, 25000));
      await new Promise(r => setTimeout(r, 1500));
      await p.screenshot({ path: "gorsel/" + dosya + ".png" });
      console.log("tamam", dosya);
    } catch (e) { console.log(dosya, "OLMADI", e.message); }
    await p.close();
  };
  await cek("gorsel=1", "ana-1player");
  await cek("gorsel=2", "ana-2player");
  for (const s of OYUN) await cek("gorsel=" + s, "oyun-" + s.split(":")[0], true);
  await b.close();
})();
