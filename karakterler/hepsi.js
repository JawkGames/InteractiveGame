// Interactive Game — seçim ekranındaki tüm çocuklar, ekrandaki sırayla.
// Burada sadece ad ve cinsiyet var; çocuğun kendi dosyası (karakterler/<id>.js) gerektiğinde yüklenir:
// açılışta sadece seçili çocuk(lar), seçim ekranı açılırken de hepsi.
// Yeni çocuk eklemek için dosyasını yazıp buraya bir satır ekleyin (id = dosya adı).
export const LISTE = [
  { id: "poncik", ad: "Ponçik", cinsiyet: "kiz" },
  { id: "zipir", ad: "Zıpır", cinsiyet: "erkek" },
  { id: "elif", ad: "Elif", cinsiyet: "kiz" },
  { id: "can", ad: "Can", cinsiyet: "erkek" },
  { id: "defne", ad: "Defne", cinsiyet: "kiz" },
  { id: "mert", ad: "Mert", cinsiyet: "erkek" },
  { id: "zeynep", ad: "Zeynep", cinsiyet: "kiz" },
  { id: "emir", ad: "Emir", cinsiyet: "erkek" },
  { id: "ada", ad: "Ada", cinsiyet: "kiz" },
  { id: "kerem", ad: "Kerem", cinsiyet: "erkek" },
  { id: "lina", ad: "Lina", cinsiyet: "kiz" },
  { id: "ali", ad: "Ali", cinsiyet: "erkek" }
];
export const yukle = id => import("./" + id + ".js").then(m => m.default);
