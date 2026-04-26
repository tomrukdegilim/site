# HD Havale Admin Panel

Bu proje, paylastigin ekran goruntusune yakin bir admin panel baslangic iskeletidir.

## Su anda neler hazir

- Koyu tema admin panel arayuzu
- Sol menulu yapu
- Ust profil alani
- Sirketler liste ekrani
- Filtre, tablo, durum kutulari ve sayfalama taslagi
- Mobil uyumlu temel yerlesim

## Projeyi calistirma

Terminalde bu klasorde sunlari calistir:

```bash
npm install
npm run dev
```

Ardindan tarayicida su adrese gir:

```text
http://localhost:3000
```

## Onemli dosyalar

- `src/app/page.tsx`: Ana sayfa
- `src/components/admin-dashboard.tsx`: Admin panel ekraninin ana bileseni
- `src/app/globals.css`: Tema, renkler ve genel stiller
- `src/app/layout.tsx`: Uygulama iskeleti ve sayfa metadata bilgileri

## Siradaki gelistirme adimlari

1. Login ekrani eklemek
2. Gercek veritabani baglamak
3. Sirket ekle ve duzenle formu yapmak
4. Banka hesaplari modulu eklemek
5. Yatirim ve cekim modullerini eklemek
6. Rol ve yetki sistemi kurmak
7. Gercek API endpointleri yazmak

## Onerilen teknoloji plani

- `Next.js`: On yuz ve API
- `PostgreSQL`: Veritabani
- `Prisma`: Veritabani yonetimi
- `NextAuth`: Giris sistemi

## Not

Bu ilk surumde veriler sabit yazildi. Bir sonraki adimda bunlari gercek API ve veritabani ile baglayabiliriz.
