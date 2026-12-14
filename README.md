# Başvuru Takip

İş başvurularını tek yerden takip eden, kurulum gerektirmeyen küçük bir web uygulaması. Hangi şirkete, ne zaman, hangi CV ile başvurduğunu; başvurunun hangi aşamada olduğunu ve yaklaşan mülakatlarını görürsün.

Çok sayıda ilana başvururken "Bu şirkete başvurmuş muydum? Beni arayan kimdi? Hangi CV'yi göndermiştim?" sorularına cevap bulmak için yapıldı.

## Özellikler

- Başvuru ekleme, düzenleme, silme (şirket, pozisyon, kaynak, tarih, durum, CV, mülakat tarihi, kişi/telefon, ilan linki, not)
- Durum akışı: Başvuruldu → Arandım / Görüşme → Mülakat → Teklif, ayrıca Olumsuz ve Vazgeçtim
- Özet kartları: toplam başvuru, süren başvuru, mülakat/teklif aşamasındaki başvuru, dönüş oranı
- Yaklaşan mülakatlar listesi
- "Takip et" uyarısı: 7 günden uzun süredir cevap gelmeyen başvurular
- Duruma ve kaynağa göre dağılım grafikleri
- Arama, duruma/kaynağa göre filtre, sıralama
- Yedekleme: kopyalanabilir metin veya .json dosyası olarak dışa aktarma, dosyadan içe aktarma
- Açık/koyu tema, telefonda da çalışır

## Dönüş oranı nasıl hesaplanıyor?

`(Başvuruldu dışındaki durumlar) / (Vazgeçtim hariç tüm başvurular)`. Yani bir başvuru, hangi yönde olursa olsun (arama, mülakat, teklif veya ret) bir cevap aldıysa "dönüş almış" sayılır.

## Kullanım

1. `index.html` dosyasını tarayıcıda aç, ya da GitHub Pages'te yayınla.
2. "+ Yeni başvuru" ile ilk kaydı ekle. Uygulamayı denemek için "Örnek veri yükle" düğmesi var.
3. Durumu kart üzerindeki açılır menüden tek tıkla değiştir.

## Veriler nerede saklanıyor?

Yalnızca kendi tarayıcının `localStorage` alanında. Hiçbir sunucuya gönderilmez, hesap gerekmez. Bunun sonucu olarak:

- Veriler cihaza ve tarayıcıya özeldir; telefonda ve bilgisayarda ayrı kayıtlar olur.
- Tarayıcı verilerini temizlersen kayıtlar silinir. Bu yüzden ara sıra **Dışa aktar** ile yedek al, gerekirse **İçe aktar** ile geri yükle.

## Teknik notlar

- Saf HTML, CSS ve JavaScript; bağımlılık yok, derleme adımı yok.
- Kullanıcı girdisi `innerHTML` ile değil `textContent` ile yazılır (XSS'e karşı); ilan linkleri yalnızca `http/https` olarak kabul edilir.
- İçe aktarılan dosyadaki her kayıt doğrulanıp temizlenir.

## Yayınlama (GitHub Pages)

Repo → **Settings → Pages** → Source: `main` / `(root)`. Birkaç dakika sonra `https://KULLANICI_ADI.github.io/basvuru-takip/` adresinde açılır.

## Lisans

MIT
