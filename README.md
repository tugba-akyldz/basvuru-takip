# Başvuru Takip

![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-1572B6?logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black) ![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-green)

🌐 **Canlı demo:** https://tugba-akyldz.github.io/basvuru-takip/ (denemek için "Örnek veri yükle" düğmesine bas)

İş başvurularını tek yerden takip eden, kurulum gerektirmeyen küçük bir web uygulaması. Hangi şirkete, ne zaman, hangi CV ile başvurduğunu; başvurunun hangi aşamada olduğunu ve yaklaşan mülakatlarını görürsün.

Çok sayıda ilana başvururken "Bu şirkete başvurmuş muydum? Beni arayan kimdi? Hangi CV'yi göndermiştim?" sorularına cevap bulmak için yapıldı.

![Başvuru Takip: özet kartları, yaklaşan mülakatlar, durum ve kaynak dağılımı](docs/ekran-goruntusu.png)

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

Repo → **Settings → Pages** → Source: `main` / `(root)`. Birkaç dakika sonra `https://tugba-akyldz.github.io/basvuru-takip/` adresinde açılır.

## Bu projede neler yaptım?

- Kendi iş arama sürecimdeki bir ihtiyacı (çok sayıda başvuruyu takip etmek) küçük bir ürüne dönüştürdüm
- Başvuru sürecini bir **durum akışı** olarak modelledim ve süreç göstergeleri tanımladım: dönüş oranı, aşama dağılımı, takip gerektiren başvurular
- Veri güvenliği: kullanıcı girdisini güvenli biçimde ekrana yazma, içe aktarılan veriyi doğrulama, yedekleme

## Hazırlayan

**Tuğba Akyıldız** · Yönetim Bilişim Sistemleri
[LinkedIn](https://www.linkedin.com/in/tu%C4%9Fba-aky%C4%B1ld%C4%B1z-a53209294) · [GitHub](https://github.com/tugba-akyldz) · [Portfolyo](https://tugba-akyldz.github.io)

## Lisans

MIT
