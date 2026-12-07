# App Store Connect'e ekran görüntülerini yükler (GitHub Actions çalıştırır)
#   magaza/ios/0*.png  -> iOS 1.0 sürümü, en-US, 6.9" iPhone ekran görüntüleri
#   magaza/ios/iap-kilit.png -> "tum_oyunlar" satın alma ürünü inceleme görüntüsü
import os, sys, time, glob, hashlib, json, urllib.request, urllib.error
import jwt

APP_ID = "6843907287"
IAP_ID = "6843909003"
API = "https://api.appstoreconnect.apple.com"
KAT = os.path.join(os.path.dirname(__file__), "..", "magaza", "ios")

def token():
    simdi = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": simdi, "exp": simdi + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})

def istek(yontem, yol, govde=None):
    r = urllib.request.Request(API + yol, method=yontem, data=json.dumps(govde).encode() if govde else None,
                               headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r) as c:
            m = c.read(); return json.loads(m) if m else {}
    except urllib.error.HTTPError as e:
        print("HATA", yontem, yol, e.code, e.read().decode()[:1500]); sys.exit(1)

def yukle(tur, iliski, iliski_tur, iliski_id, dosya):
    veri = open(dosya, "rb").read()
    rez = istek("POST", "/v1/" + tur, {"data": {"type": tur, "attributes": {"fileName": os.path.basename(dosya), "fileSize": len(veri)},
               "relationships": {iliski: {"data": {"type": iliski_tur, "id": iliski_id}}}}})["data"]
    for op in rez["attributes"]["uploadOperations"]:
        parca = veri[op["offset"]: op["offset"] + op["length"]]
        r = urllib.request.Request(op["url"], method=op["method"], data=parca, headers={h["name"]: h["value"] for h in op["requestHeaders"]})
        urllib.request.urlopen(r).read()
    istek("PATCH", f"/v1/{tur}/{rez['id']}", {"data": {"type": tur, "id": rez["id"],
          "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(veri).hexdigest()}}})
    print("yüklendi:", os.path.basename(dosya))

# 1) Uygulama ekran görüntüleri
surumler = istek("GET", f"/v1/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=5")["data"]
surum = next(s for s in surumler if s["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"))
yerel = next(l for l in istek("GET", f"/v1/appStoreVersions/{surum['id']}/appStoreVersionLocalizations")["data"] if l["attributes"]["locale"] == "en-US")
setler = istek("GET", f"/v1/appStoreVersionLocalizations/{yerel['id']}/appScreenshotSets")["data"]
set_ = next((s for s in setler if s["attributes"]["screenshotDisplayType"] == "APP_IPHONE_67"), None)
if set_:      # eskileri sil, yenileri sırayla yükle
    for g in istek("GET", f"/v1/appScreenshotSets/{set_['id']}/appScreenshots")["data"]:
        istek("DELETE", f"/v1/appScreenshots/{g['id']}")
else:
    set_ = istek("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": "APP_IPHONE_67"},
           "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": yerel["id"]}}}}})["data"]
for f in sorted(glob.glob(os.path.join(KAT, "0*.png"))):
    yukle("appScreenshots", "appScreenshotSet", "appScreenshotSets", set_["id"], f)

# 2) Satın alma ürünü inceleme görüntüsü
iap = os.path.join(KAT, "iap-kilit.png")
if os.path.exists(iap):
    yukle("inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseV2", "inAppPurchases", IAP_ID, iap)
print("bitti")
