# PRD Mockup Webshop Zand & Zon

Dec 6, 2026 · @Ary

## 0. Konteks Proyek

Dokumen ini lengkap dengan sendirinya: semua informasi yang dibutuhkan untuk membangun mockup ada di sini, tanpa dokumen lain. Dokumen ditulis dalam bahasa Indonesia; teks antarmuka aplikasi dalam bahasa Inggris dan Belanda; kode, nama file, dan nama variabel dalam bahasa Inggris.

**Tentang Zand & Zon.** Zand & Zon adalah marketplace online multi-brand terkurasi untuk pakaian berbahan serat alami, untuk pasar Belanda dan Belgia, dalam bahasa Belanda dan Inggris, dengan harga dalam euro. Target pembeli: orang dewasa 25–50 tahun yang memilih pakaian berdasarkan bahan, serta pembeli berkulit sensitif.

**Cara kerja model konsinyasi (sesuai `new_brief.pdf`):**

- Brand pakaian yang sudah diverifikasi Zand & Zon menitipkan stok pilihan (15–30 produk per brand, hak milik tetap di brand).
- Setiap item didaftarkan di toko Zand & Zon dan ditandai (*tagged*) dengan brand pemiliknya.
- Pembeli bisa membeli dari beberapa brand dalam **satu keranjang dan satu pembayaran**.
- Zand & Zon melakukan **pick & pack** semua item ke dalam **satu kotak (satu paket)** dan mengirimkannya langsung dari stok Zand & Zon dengan satu nomor resi.
- Zand & Zon mengambil komisi per brand dalam laporan settlement bulanan; barang tak terjual dikembalikan setelah periode yang disepakati.
- Retur diajukan pembeli dari akunnya dan dikirim balik ke Zand & Zon agar item yang layak dapat dikembalikan ke stok.

**Aturan serat** (inti konsep Zand & Zon):

| Aturan | Serat |
| --- | --- |
| Diizinkan | Serat nabati: linen, organic cotton, hemp, ramie. Serat hewani: wool, merino, cashmere, alpaca, silk |
| Review manual (belum diputuskan) | Regenerated cellulose: lyocell, viscose, modal |
| Diblokir | Serat sintetis: polyester, nylon, acrylic, elastane |

Setiap produk wajib mencantumkan komposisi serat dalam persen (total 100%). Produk yang mengandung serat diblokir, walaupun sedikit (misalnya 95% organic cotton + 5% elastane), tidak boleh dijual.

**Metode pembayaran** yang umum di NL/BE: iDEAL | Wero, Bancontact (Belgia), kartu kredit/debit, PayPal, Apple Pay, Google Pay, dan pay later (Klarna). **Kurir** yang umum: PostNL, DHL, DPD, GLS, bpost.

**Platform lengkap** nantinya terdiri dari webshop, panel admin dengan pelacakan konsinyasi (Phase 1), serta aplikasi mobile iOS/Android dan brand portal (Phase 2), di atas satu backend. **Dokumen ini hanya membahas mockup webshop untuk pembeli.** Panel admin dan brand portal adalah aplikasi terpisah.

**Istilah:**

| Istilah | Arti |
| --- | --- |
| Order | Satu kali checkout pembeli, bisa berisi produk dari beberapa brand |
| Paket (parcel) | Satu kotak pengiriman dari gudang Zand & Zon berisi seluruh item order dengan satu resi |
| Resi | Nomor pelacakan (tracking number) dari kurir |
| Retur | Pengembalian barang oleh pembeli, maksimal 14 hari setelah paket diterima |
| Klien | Tim Zand & Zon yang akan mencoba mockup ini |

## 1. Ringkasan

**Apa:** mockup webshop Zand & Zon yang bisa langsung dicoba klien di browser: cari produk, filter berdasarkan serat, masuk keranjang dari beberapa brand, checkout, lalu melihat seluruh item dikemas dalam satu paket dengan tracking tunggal.

**Tujuan:**

- Menunjukkan bahwa kami memahami konsep bisnis (serat alami, konsinyasi multi-brand, kirim dalam satu kotak) lewat produk yang bisa diklik, bukan hanya dokumen.
- Memvalidasi alur utama dan tampilan dengan klien sebelum pengembangan aplikasi produksi dimulai.
- Menjadi dasar desain dan komponen saat pengembangan sesungguhnya.

**Prinsip:**

- **Tanpa backend.** Semua data berasal dari file data dummy (JSON) yang dimuat saat pertama dibuka, lalu disimpan dan diubah di `localStorage`.
- **Semua fitur terasa hidup.** Login, wishlist, keranjang, checkout, order, tracking, dan retur benar-benar mengubah data, dan tetap ada setelah halaman di-refresh.
- **Yang di luar webshop disimulasikan.** Mockup ini **hanya webshop untuk pembeli**, tanpa tampilan admin atau brand. Hal yang biasanya dilakukan brand dan kurir (mengirim paket, memperbarui status, memproses retur) berjalan **otomatis berdasarkan waktu**, sehingga pembeli melihat paketnya bergerak tanpa ada yang perlu diklik di balik layar.
- **Bisa di-reset.** Satu tombol mengembalikan semua data ke kondisi awal sebelum demo berikutnya.

**Hasil akhir:** satu web app statis (tanpa server) yang bisa dibagikan lewat satu link dan dibuka di desktop maupun ponsel.

## 2. Ruang Lingkup

| Termasuk dalam mockup | Tidak termasuk |
| --- | --- |
| Semua halaman webshop di bagian 4 | Dashboard brand dan panel admin |
| Pencarian, filter, dan urutan produk | Pembayaran sungguhan (Shopify Payments / Mollie / Adyen) |
| Akun pelanggan (daftar, login, profil, alamat) | Email dan push notification sungguhan |
| Wishlist, keranjang multi-brand, kode diskon | Tracking kurir sungguhan (agregator) |
| Checkout dengan ongkir satu kotak & gratis ongkir gabungan | Ongkir real-time dan pilihan ekspedisi (Sendcloud) |
| Order dalam satu kotak konsinyasi dengan tracking | Aplikasi iOS/Android |
| Retur dari akun | Ulasan dan fit feedback |
| Bahasa Inggris dan Belanda | Keamanan dan enkripsi data |

**Catatan:** password disimpan apa adanya di `localStorage` karena hanya untuk demo. Tampilkan peringatan kecil di halaman login: "Demo only, do not use a real password".

## 3. Pengguna & Skenario Demo

| Pengguna | Siapa | Yang ingin dilihat |
| --- | --- | --- |
| Pembeli tamu | Pengunjung tanpa akun | Menjelajah, mencari berdasarkan serat, checkout sebagai tamu |
| Pembeli terdaftar | Akun dummy **Emma de Vries** (Amsterdam) dengan riwayat order | Wishlist, alamat tersimpan, riwayat order, tracking per paket, retur |
| Klien Zand & Zon (penonton demo) | Tim Zand & Zon | Apakah konsep, aturan serat, dan alur konsinyasi satu kotak sudah dipahami |

**Akun demo:** `emma@example.com` / `demo1234`. Akun ini sudah punya dua alamat, tiga produk di wishlist, dan tiga order lama (dua sudah diterima termasuk satu yang bisa diretur, satu sedang dikirim).

**Skenario utama yang harus berjalan:**

1. Mencari "linen shirt", memfilter 100% linen dan ukuran M, membuka produk, melihat komposisi serat dan sertifikat.
2. Menambahkan produk dari tiga brand berbeda ke keranjang; keranjang menampilkan tag brand per item, satu pengiriman satu kotak, dan progres gratis ongkir gabungan.
3. Checkout (tamu atau login), memilih metode pembayaran (iDEAL, Bancontact, kartu, PayPal, Apple Pay, Google Pay, Klarna), lalu melihat halaman sukses dengan ringkasan satu paket.
4. Membuka order di akun dan melihat status paket bergerak otomatis dalam beberapa menit sampai diterima.
5. Mengajukan retur untuk item yang sudah diterima (dikirim kembali ke Zand & Zon).
6. Mengganti bahasa ke Belanda di tengah alur tanpa kehilangan keranjang.

## 4. Struktur Halaman & Navigasi

Semua rute diawali kode bahasa (`/en/...` atau `/nl/...`). Mockup memakai hash routing (`#/en/...`) supaya bisa di-host statis tanpa konfigurasi server.

| Rute | Halaman | Catatan |
| --- | --- | --- |
| `/` | Homepage | Hero kampanye, kategori, "shop by fibre", brand pilihan, produk baru |
| `/women`, `/men` | Kategori | Daftar produk dengan filter dan urutan |
| `/c/:category` | Subkategori | Misalnya `/women/shirts`, `/men/knitwear` |
| `/fibre/:fibre` | Halaman serat | Penjelasan serat (misalnya linen) dan semua produknya |
| `/search?q=` | Hasil pencarian | Mencari di nama produk, brand, dan serat |
| `/p/:slug` | Detail produk | Foto, harga, ukuran, warna, serat, perawatan, sertifikat, brand |
| `/brands` | Daftar brand | Semua brand terverifikasi |
| `/b/:slug` | Halaman brand | Cerita, produksi, sertifikat, koleksi |
| `/wishlist` | Wishlist | Tamu: disimpan di perangkat; login: tersimpan di akun |
| `/cart` | Keranjang | Dikelompokkan per brand |
| `/checkout` | Checkout | Langkah: kontak dan alamat, pengiriman, pembayaran, review |
| `/order/:id/success` | Order berhasil | Ringkasan paket per brand |
| `/login`, `/register` | Masuk dan daftar | Termasuk lupa password (simulasi) |
| `/account` | Akun | Ringkasan, profil |
| `/account/orders` | Riwayat order | Status setiap order |
| `/account/orders/:id` | Detail order | Timeline tracking per paket, tombol retur |
| `/account/returns/new` | Ajukan retur | Pilih item, alasan, metode |
| `/account/addresses` | Alamat | Tambah, ubah, hapus, alamat utama |
| `/about`, `/fibre-guide`, `/faq`, `/shipping-returns`, `/privacy`, `/terms` | Halaman informasi | Konten statis |
| `*` | 404 | Link kembali ke homepage dan pencarian |

**Navigasi global:**

- **Header:** logo, menu Women / Men / Brands / Fibres (mega menu), kolom pencarian dengan saran, ikon akun, wishlist (dengan jumlah), keranjang (dengan jumlah), pilihan bahasa EN/NL.
- **Footer:** informasi, layanan pelanggan, metode pembayaran (ikon), pendaftaran newsletter (simulasi), pilihan negara NL/BE.
- **Mobile:** menu hamburger, pencarian di header, filter dalam drawer dari bawah.
- **Banner persetujuan cookie** saat pertama kali membuka situs.
- Link kecil **"Reset demo"** di footer (bagian 6.5).

## 5. Kebutuhan Fungsional

Setiap kebutuhan diberi kode (misalnya `F-PLP-03`) supaya mudah dirujuk saat review dan pengujian. Kolom terakhir adalah kriteria penerimaan.

### 5.1 Homepage (HOME)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-HOME-01 | Hero kampanye dengan judul, teks, dan tombol | Tombol membuka halaman kategori atau kampanye terkait |
| F-HOME-02 | Blok "Shop by fibre" (linen, organic cotton, wool, hemp, silk, cashmere) | Setiap kartu membuka `/fibre/:fibre` |
| F-HOME-03 | Kategori Women dan Men | Membuka halaman kategori |
| F-HOME-04 | Brand pilihan (4–6 brand) | Membuka halaman brand |
| F-HOME-05 | Produk baru dan terlaris (carousel) | Kartu produk sama dengan di daftar produk (bagian 5.2) |
| F-HOME-06 | Pesan nilai: natural fibres only, verified brands, one basket, 14-day returns | Tampil di bawah hero |

### 5.2 Daftar Produk: kategori, serat, brand, pencarian (PLP)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-PLP-01 | Grid kartu produk: foto (berganti saat hover), brand, nama, harga, label serat utama ("100% linen"), ikon wishlist | Klik kartu membuka detail; klik ikon menyimpan ke wishlist tanpa pindah halaman |
| F-PLP-02 | Filter: serat, brand, ukuran, warna, rentang harga, sertifikasi (GOTS, OEKO-TEX, RWS, dll.), kategori | Bisa memilih beberapa nilai sekaligus; jumlah produk per opsi tampil; filter aktif tampil sebagai chip yang bisa dihapus |
| F-PLP-03 | Filter "100% satu serat" (misalnya hanya 100% linen) | Produk campuran tidak tampil saat aktif |
| F-PLP-04 | Urutan: relevan, terbaru, harga naik, harga turun | Hasil berubah langsung |
| F-PLP-05 | Jumlah hasil dan pagination atau "load more" (24 per halaman) | Tetap pada posisi saat kembali dari detail produk |
| F-PLP-06 | Filter dan urutan tersimpan di URL | Link bisa dibagikan dan menghasilkan tampilan yang sama |
| F-PLP-07 | Status kosong | Pesan "No products found" dan tombol reset filter |
| F-PLP-08 | Label: New, Low stock, Sold out | Produk habis tetap tampil tetapi tidak bisa dibeli |

### 5.3 Pencarian (SRCH)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-SRCH-01 | Saran saat mengetik (setelah 2 huruf): produk, brand, dan serat | Maksimal 5 produk, 3 brand, 3 serat; Enter membuka hasil |
| F-SRCH-02 | Mencari di nama, brand, serat, kategori, dan warna, dalam EN dan NL | "linen shirt" dan "linnen overhemd" sama-sama menemukan kemeja linen |
| F-SRCH-03 | Toleran salah ketik ringan dan huruf besar/kecil | "lnen" tetap menemukan linen |
| F-SRCH-04 | Pencarian terakhir disimpan | Maksimal 5, tampil saat kolom pencarian kosong diklik, bisa dihapus |

### 5.4 Detail Produk (PDP)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-PDP-01 | Galeri foto besar dengan thumbnail dan zoom; swipe di ponsel | Minimal 3 foto per produk |
| F-PDP-02 | Brand (link), nama, harga, harga coret jika diskon | Harga dalam euro, format NL (€ 89,00) |
| F-PDP-03 | Pilihan warna dan ukuran dengan stok per varian | Ukuran habis dicoret; tombol "Add to bag" nonaktif sampai ukuran dipilih |
| F-PDP-04 | Panduan ukuran (modal tabel) | Dibuka dari link di bawah pilihan ukuran |
| F-PDP-05 | **Komposisi serat** sebagai blok utama: persentase per serat, asal serat, dan klaim yang bisa dicek ("100% linen", "polyester-free") | Klaim dibuat otomatis dari data serat, tidak diketik manual |
| F-PDP-06 | Perawatan, sertifikat (dengan nomor dan tanggal berlaku), negara produksi | Sertifikat menampilkan logo dan bisa dibuka |
| F-PDP-07 | Info pengiriman: "Shipped from Zand & Zon stock · 1–2 working days · € 4,95" | Diambil dari aturan pengiriman konsinyasi dan pengaturan ongkir |
| F-PDP-08 | Tambah ke keranjang dan wishlist | Mini cart terbuka dari samping dengan konfirmasi |
| F-PDP-09 | Blok tentang brand dan "More from this brand" | Maksimal 4 produk |
| F-PDP-10 | Produk serupa (serat atau kategori sama) | Maksimal 4 produk |
| F-PDP-11 | Baru dilihat | Disimpan di localStorage, maksimal 8 produk |

### 5.5 Brand (BRAND)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-BRAND-01 | Daftar brand dengan logo, negara, serat utama | Bisa difilter berdasarkan serat |
| F-BRAND-02 | Halaman brand: hero, cerita, cara produksi, lokasi, sertifikat, badge "Verified by Zand & Zon" | Sertifikat menampilkan tanggal berlaku |
| F-BRAND-03 | Koleksi brand dengan filter yang sama seperti PLP | Memakai komponen PLP |

### 5.6 Wishlist (WISH)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-WISH-01 | Simpan dan hapus produk dari mana saja | Ikon hati berubah status; jumlah di header ikut berubah |
| F-WISH-02 | Wishlist tamu digabung ke akun saat login | Tidak ada duplikat |
| F-WISH-03 | Pindah ke keranjang | Meminta pilih ukuran jika belum dipilih |

### 5.7 Keranjang (CART)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-CART-01 | Item dari berbagai brand tampil dalam satu blok pengiriman "Zand & Zon parcel", tiap item tetap menampilkan nama brand | Satu kotak pengiriman untuk seluruh keranjang |
| F-CART-02 | Ubah jumlah, ganti ukuran, hapus, pindah ke wishlist | Total dihitung ulang langsung; jumlah tidak melebihi stok |
| F-CART-03 | Ongkir satu kotak sesuai pengaturan (bagian 6.2) dan progres menuju gratis ongkir gabungan | "Add € 21,00 more for free shipping across your whole basket" |
| F-CART-04 | Kode diskon | Kode valid mengurangi total; kode salah menampilkan pesan |
| F-CART-05 | Ringkasan: subtotal, ongkir, diskon, total, termasuk PPN 21% | Angka konsisten di keranjang, checkout, dan halaman sukses |
| F-CART-06 | Keranjang tersimpan setelah refresh dan digabung saat login | Item yang stoknya habis ditandai |
| F-CART-07 | Mini cart (drawer) dari header | Menampilkan item terakhir dan tombol ke keranjang dan checkout |

### 5.8 Checkout (CHK)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-CHK-01 | Checkout sebagai tamu atau login | Tamu cukup mengisi email |
| F-CHK-02 | Alamat pengiriman NL/BE dengan validasi kode pos (NL: 1234 AB, BE: 4 digit) | Pengguna login bisa memilih alamat tersimpan |
| F-CHK-03 | Langkah pengiriman: tampil satu paket gabungan dari stok Zand & Zon dengan perkiraan tiba | Tidak ada pilihan ekspedisi (di luar lingkup mockup) |
| F-CHK-04 | Pilihan pembayaran: iDEAL \| Wero, Bancontact (hanya BE), kartu, PayPal, Apple Pay, Google Pay, Klarna (pay later) | Bancontact muncul hanya jika negara BE |
| F-CHK-05 | Halaman pembayaran tiruan dengan tombol "Pay", "Fail", dan "Cancel" | Gagal atau batal kembali ke checkout dengan pesan, keranjang tetap ada |
| F-CHK-06 | Persetujuan syarat dan info hak penarikan 14 hari | Wajib dicentang sebelum bayar |
| F-CHK-07 | Halaman sukses: nomor order, daftar item dengan tag brand, total, "Shipped together in one box" | Keranjang dikosongkan; stok berkurang |

### 5.9 Akun (ACC)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-ACC-01 | Daftar, login, logout, lupa password (simulasi pesan terkirim) | Email unik; validasi format |
| F-ACC-02 | Profil: nama, email, telepon, preferensi bahasa, newsletter | Perubahan tersimpan |
| F-ACC-03 | Alamat: tambah, ubah, hapus, set utama | Minimal satu alamat utama jika ada alamat |
| F-ACC-04 | Riwayat order: nomor, tanggal, total, status ringkas ("Delivered", "Shipped", "Processing") | Urut dari terbaru |
| F-ACC-05 | Detail order: satu paket dengan daftar item (bertag brand), nomor resi, kurir, dan timeline status | Timeline bertambah otomatis sesuai jadwal simulasi (6.3) tanpa perlu refresh |
| F-ACC-06 | Order tamu bisa dilacak lewat nomor order + email | Halaman `/track` sederhana |
| F-ACC-07 | Hapus akun dan download data saya (GDPR, simulasi) | Download menghasilkan file JSON data pengguna |

### 5.10 Retur (RET)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-RET-01 | Tombol retur hanya untuk paket berstatus Delivered dan masih dalam 14 hari | Menampilkan sisa hari retur |
| F-RET-02 | Pilih item dan jumlah, alasan (ukuran, tidak sesuai, rusak, lainnya), catatan | Minimal satu item |
| F-RET-03 | Konfirmasi dengan instruksi pengiriman balik ke gudang Zand & Zon | Status retur bergerak otomatis: Requested → Approved → Received → Refunded (6.3) |
| F-RET-04 | Refund tampil di detail order | Jumlah refund sesuai item yang diretur |

### 5.11 Umum (GEN)

| Kode | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F-GEN-01 | Pilihan bahasa EN/NL di semua halaman | Semua teks antarmuka dan data produk berganti; keranjang tetap |
| F-GEN-02 | Banner cookie: Accept all, Reject non-essential, Settings | Pilihan tersimpan; banner tidak muncul lagi |
| F-GEN-03 | Newsletter di footer | Pesan sukses; email tersimpan |
| F-GEN-04 | Notifikasi toast untuk aksi (ditambahkan ke keranjang, tersimpan, error) | Hilang otomatis setelah 3 detik |
| F-GEN-05 | Status loading (skeleton) dan error | Simulasi jeda 300–600 ms saat memuat data |

## 6. Simulasi Alur

### 6.1 Order dalam satu kotak konsinyasi

Saat pembayaran berhasil, satu order (`order`) dibuat dengan satu paket (`parcel`) dari gudang Zand & Zon yang berisi semua item (tiap item menyimpan `brandId` untuk pelacakan brand/settlement). Status order diturunkan dari status paketnya:

- Paket Delivered → **Delivered**
- Paket sudah Shipped / In transit / Out for delivery → **Shipped**
- Selain itu → **Processing**

### 6.2 Ongkir (aturan dummy dari file data)

| Aturan | Nilai awal |
| --- | --- |
| Ongkir flat per order, Belanda | € 4,95 |
| Ongkir flat per order, Belgia | € 6,95 |
| Gratis ongkir jika total keranjang ≥ | € 75,00 |
| Perkiraan tiba | 1–2 hari kerja dari gudang Zand & Zon |

### 6.3 Status paket

Status paket dijadwalkan saat order dibuat, memakai **jam demo** yang dipercepat: 1 hari di dunia nyata = 1 menit di mockup.

| Status | Arti | Muncul setelah (jam demo) |
| --- | --- | --- |
| Awaiting shipment | Diterima di gudang Zand & Zon, sedang dikemas | Langsung setelah bayar |
| Shipped | Zand & Zon sudah mengirim; resi dan kurir tampil (PostNL, DHL, DPD, bpost) | ± 1 menit |
| In transit | Paket di jaringan kurir | ± 2 menit |
| Out for delivery | Paket di kurir terakhir | ± 3 menit |
| Delivered | Paket diterima; masa retur 14 hari mulai | ± 3–4 menit |

Retur memakai jam demo yang sama: Requested → Approved (± 1 menit) → Received (± 2 menit) → Refunded (± 3 menit). Masa retur 14 hari dihitung dengan jam sungguhan.

Setiap perubahan status menambah satu baris di timeline paket (waktu, status, lokasi dummy seperti "Sorting centre Utrecht") dan memunculkan notifikasi di dalam aplikasi (ikon lonceng) sebagai pengganti email dan push.

### 6.4 Pembayaran tiruan

Setelah "Place order", pengguna dibawa ke halaman yang meniru layar pembayaran dengan logo metode yang dipilih (label jelas: "Demo payment, no money is charged"). Tiga tombol: **Pay** (sukses), **Fail** (gagal, kembali ke checkout), **Cancel** (batal). Tidak ada kolom nomor kartu atau data bank.

### 6.5 Fasilitas demo (tetap dari sisi pembeli)

Tidak ada panel admin atau brand. Untuk memudahkan demo, hanya ada fasilitas berikut, dan semuanya tampil sebagai bagian webshop:

| Fasilitas | Letak | Fungsi |
| --- | --- | --- |
| Tombol "Use demo account" | Halaman login | Langsung masuk sebagai Emma |
| Data awal akun Emma | Riwayat order | Satu order Delivered (bisa langsung diretur), satu order sedang dalam perjalanan (In transit), satu order lama yang masa returnya sudah lewat |
| Jam demo yang dipercepat | Otomatis | Status paket dan retur bergerak sendiri (6.3) |
| Notifikasi dalam aplikasi | Ikon lonceng di header | Menggantikan email dan push saat status berubah |
| Link "Reset demo" | Footer | Menghapus semua key mockup di localStorage dan memuat ulang data awal (dengan konfirmasi) |

## 7. Model Data Dummy

Data awal disimpan sebagai file JSON di folder `/data` dan dimuat saat aplikasi pertama dibuka. Semua nama brand dan orang adalah fiktif. Teks yang tampil ke pengguna disimpan dalam dua bahasa (`{ "en": "...", "nl": "..." }`).

**Jumlah data awal:**

| Data | Jumlah | Contoh |
| --- | --- | --- |
| Brand | 8 | Linnenhuis (NL), Atelier Wol (BE), Hennep & Co (NL), Seda Lisboa (PT), Kasjmier Noord (NL), Boomwol Studio (BE), Ramie Atelier (FR), Alpaca Andes (NL) |
| Produk | 60 (30 wanita, 30 pria) | Kemeja, celana, gaun, rajutan, kaos, jaket, piyama |
| Serat | 12 | 9 diizinkan, 3 review manual (lyocell, viskosa, modal); tidak ada produk dengan serat terblokir |
| Kategori | 14 | Shirts, Trousers, Dresses, Knitwear, T-shirts, Outerwear, Loungewear, dll. |
| Sertifikasi | 5 | GOTS, OEKO-TEX Standard 100, RWS, European Flax, Fair Wear |
| Kode diskon | 3 | `WELCOME10` (10%), `LINEN15` (15% untuk produk linen), `FREESHIP` (gratis ongkir) |
| Pengguna | 1 | Emma de Vries, dengan 2 alamat dan 2 order lama |

**Entitas dan field utama:**

| Entitas | Field |
| --- | --- |
| `brand` | id, slug, name, country, logo, heroImage, story{en,nl}, production{en,nl}, certifications\[\], mainFibres\[\], shippingDays, verifiedSince |
| `product` | id, slug, brandId, gender, categoryId, name{en,nl}, description{en,nl}, price, compareAtPrice, images\[\], colours\[\], variants\[\], fibres\[\], care{en,nl}, certifications\[\], madeIn, isNew, createdAt |
| `variant` | sku, colour, size, stock |
| `fibre` (di produk) | fibreId, percentage, origin |
| `fibre` (referensi) | id, name{en,nl}, type (plant / animal / regenerated), rule (allowed / blocked / manual\_review), description{en,nl} |
| `user` | id, email, password, firstName, lastName, phone, language, newsletter, addresses\[\], createdAt |
| `address` | id, name, street, houseNumber, postcode, city, country (NL / BE), isDefault |
| `cart` | items\[{sku, productId, qty}\], discountCode |
| `order` | id, number, userId atau guestEmail, createdAt, shippingAddress, paymentMethod, parcels\[\], discount, total, vatIncluded |
| `parcel` | id, items\[\] (tiap item memiliki `brandId`), shippingCost, status, carrier, trackingNumber, events\[{at, status, location}\], deliveredAt |
| `return` | id, orderId, parcelId, items\[\], reason, note, status, refundAmount, createdAt |

**Aturan data:**

- Total persentase serat setiap produk selalu 100%.
- Klaim seperti "100% linen" dan "polyester-free" dihitung dari `fibres[]`, tidak disimpan.
- Harga disimpan dalam sen (8900 = € 89,00) agar perhitungan tidak meleset.
- Foto memakai gambar bebas lisensi (misalnya Unsplash) yang disimpan lokal di folder `/assets`, tanpa wajah orang terkenal dan tanpa logo merek sungguhan.

**Contoh satu produk:**

```json
{
  "id": "p-001",
  "slug": "relaxed-linen-shirt-sand",
  "brandId": "b-linnenhuis",
  "gender": "women",
  "categoryId": "shirts",
  "name": { "en": "Relaxed linen shirt", "nl": "Relaxed linnen blouse" },
  "price": 8900,
  "compareAtPrice": null,
  "images": ["/assets/p-001-1.jpg", "/assets/p-001-2.jpg", "/assets/p-001-3.jpg"],
  "colours": ["sand", "white"],
  "variants": [
    { "sku": "p-001-sand-s", "colour": "sand", "size": "S", "stock": 4 },
    { "sku": "p-001-sand-m", "colour": "sand", "size": "M", "stock": 0 }
  ],
  "fibres": [{ "fibreId": "linen", "percentage": 100, "origin": "Belgium" }],
  "certifications": ["european-flax", "oeko-tex-100"],
  "madeIn": "Portugal",
  "isNew": true
}
```

## 8. Penyimpanan localStorage

Semua key diberi awalan `zz:` dan versi skema, supaya tidak bentrok dengan situs lain dan data lama bisa dibuang saat struktur berubah.

| Key | Isi | Kapan diubah |
| --- | --- | --- |
| `zz:version` | Versi skema data, misalnya `1` | Saat aplikasi dimuat; jika berbeda, data di-reset |
| `zz:catalog` | Brand, produk (termasuk stok), serat, kategori | Saat seed dan saat stok berkurang setelah order |
| `zz:users` | Daftar pengguna terdaftar | Daftar, ubah profil, alamat |
| `zz:session` | id pengguna yang sedang login | Login dan logout |
| `zz:cart` | Keranjang aktif (tamu atau pengguna) | Setiap perubahan keranjang |
| `zz:wishlist:<userId atau guest>` | id produk | Simpan dan hapus |
| `zz:orders` | Semua order dan paket | Checkout dan jadwal status otomatis |
| `zz:returns` | Semua retur | Ajukan retur dan jadwal status otomatis |
| `zz:notifications` | Notifikasi dalam aplikasi | Perubahan status |
| `zz:prefs` | Bahasa, negara, persetujuan cookie, pencarian terakhir, baru dilihat | Saat pengguna memilih |
| `zz:settings` | Aturan ongkir dan kode diskon (hanya dibaca, dari file data) | Tidak diubah (dibaca saat seed) |

**Aturan teknis:**

- **Seed:** saat `zz:version` tidak ada, muat semua JSON dari `/data` dan tulis ke localStorage.
- **Satu lapisan akses data** (misalnya `store.ts`) yang membungkus semua baca dan tulis dengan `try/catch`. Jika localStorage tidak tersedia (mode privat atau diblokir), aplikasi tetap berjalan dengan data di memori dan menampilkan pesan bahwa data tidak tersimpan.
- **Sinkron antar-tab:** dengarkan event `storage`, sehingga keranjang yang diubah di satu tab ikut berubah di tab lain.
- **Ukuran:** foto tidak disimpan di localStorage, hanya path-nya, agar tetap di bawah batas sekitar 5 MB.
- **Reset:** hapus semua key berawalan `zz:` lalu seed ulang.
- Lapisan akses data dibuat dengan antarmuka yang sama seperti API nanti (misalnya `getProducts(filters)`, `createOrder(cart)`), sehingga saat backend sungguhan siap, cukup implementasinya yang diganti.

**Mode terhubung dengan mockup dashboard (opsional):** jika webshop dan mockup dashboard brand/admin di-host di domain yang sama, keduanya membaca key `zz:` yang sama. Dalam kondisi ini dashboard menyimpan `zz:connected = true`. Saat flag ini aktif, webshop **tidak menjadwalkan status Shipped secara otomatis**: paket tetap Awaiting shipment sampai brand memasukkan resi di dashboard, lalu status berikutnya (In transit, Out for delivery, Delivered) berjalan otomatis seperti di bagian 6.3. Status retur juga menunggu keputusan brand. Tanpa flag ini, webshop berjalan mandiri seperti yang dijelaskan di dokumen ini.

## 9. Desain & UX

**Identitas visual** (tenang, natural, dan premium, seperti butik pakaian linen Eropa: latar linen hangat, teks hijau hutan tua, aksen emas, judul serif, foto besar dengan cahaya alami dan tekstur kain yang terlihat):

| Elemen | Ketentuan |
| --- | --- |
| Warna utama | Forest `#1F2A24`, linen `#F4F0E8`, gold `#C9A46A`; aksen sage, sand, terracotta |
| Tipografi | Serif elegan untuk judul (misalnya Crimson Text atau Cormorant), sans-serif bersih untuk teks (misalnya DM Sans) |
| Foto | Besar, cahaya alami, tekstur kain terlihat; latar netral |
| Nuansa | Tenang, natural, premium; banyak ruang kosong; tanpa pop-up promosi yang agresif |
| Acuan struktur | Zalando untuk navigasi, filter, keranjang, dan checkout |

**Responsif:** dirancang mobile-first dengan breakpoint 375, 768, 1024, dan 1440 px. Di ponsel: grid 2 kolom, filter di drawer bawah, tombol "Add to bag" menempel di bawah layar pada halaman produk.

**Bahasa:** semua teks antarmuka di file terjemahan (`en.json`, `nl.json`). Format angka dan tanggal mengikuti Belanda (€ 1.234,50 · 6 dec. 2026), juga di versi Inggris karena pasarnya NL/BE.

**Aksesibilitas dasar:** kontras teks minimal WCAG AA, semua fungsi bisa dipakai dengan keyboard, label pada setiap kolom form, teks alternatif pada foto produk, fokus terlihat jelas.

**Komponen yang dipakai ulang:** header, footer, mega menu, kartu produk, grid produk, panel filter, chip filter, pilihan ukuran dan warna, blok komposisi serat, badge sertifikat, mini cart, ringkasan order, kartu paket dengan timeline, form alamat, toast, modal, skeleton, empty state.

## 10. Kebutuhan Non-Fungsional & Teknis

| Aspek | Ketentuan |
| --- | --- |
| Stack | Next.js (static export) atau Vite + React, TypeScript, Tailwind CSS; dipilih agar komponen bisa dipakai lagi saat aplikasi produksi dibangun dengan Next.js |
| Hosting | Statis (Vercel, Netlify, atau Cloudflare Pages), satu link untuk dibagikan ke klien |
| Performa | Halaman utama tampil di bawah 2 detik di 4G; foto dikompres (WebP) dan lazy-load |
| Browser | Chrome, Safari, Firefox, Edge versi terbaru; Safari iOS dan Chrome Android |
| Data | Tidak ada data yang dikirim ke server mana pun; tidak memakai analytics atau cookie pihak ketiga |
| Penanda demo | Strip kecil di atas halaman: "Interactive prototype · demo data only" |
| Kode | Komponen terpisah dari data; lapisan akses data tunggal (bagian 8); state global sederhana (misalnya Zustand atau React Context) |
| Pengujian | Uji manual memakai skrip demo (bagian 11) di desktop dan ponsel; uji unit untuk perhitungan keranjang, ongkir, diskon, dan pemecahan order |

## 11. Skrip Demo & Definisi Selesai

### 11.1 Skrip demo untuk klien (± 10 menit)

| Langkah | Yang dilakukan | Pesan untuk klien |
| --- | --- | --- |
| 1 | Buka homepage, ganti bahasa ke NL lalu kembali ke EN | Siap untuk dua bahasa sejak awal |
| 2 | Klik "Shop by fibre: Linen", lalu filter "100% linen" dan ukuran M | Serat adalah cara utama berbelanja |
| 3 | Buka produk, tunjukkan blok komposisi serat dan sertifikat | Klaim dibuat dari data serat, bukan diketik |
| 4 | Tambah produk dari tiga brand ke keranjang | Satu keranjang, satu kotak, gratis ongkir gabungan |
| 5 | Login dengan "Use demo account", masukkan `WELCOME10`, checkout, bayar dengan iDEAL tiruan | Alur checkout lengkap |
| 6 | Buka halaman sukses dan detail order | Semua item dari beberapa brand dikirim dalam satu kotak |
| 7 | Sambil menunggu, buka order lama Emma yang berstatus Delivered dan ajukan retur | Retur dari akun ke Zand & Zon, status retur bergerak sendiri |
| 8 | Kembali ke order baru: paket sudah Shipped dengan satu resi tunggal; tunjukkan notifikasi di ikon lonceng | Tracking langsung di Zand & Zon |
| 9 | Ulangi langkah singkat di ponsel | Mobile-first |
| 10 | Klik "Reset demo" di footer | Siap untuk demo berikutnya |

### 11.2 Definisi selesai

- Semua kebutuhan dengan kode `F-` di bagian 5 lolos kriteria penerimaannya.
- Skrip demo 11.1 berjalan tanpa error di desktop dan ponsel, termasuk setelah refresh di setiap langkah.
- Angka konsisten di keranjang, checkout, halaman sukses, dan detail order.
- Tidak ada teks yang belum diterjemahkan di versi NL.
- Reset demo mengembalikan semua data ke kondisi awal.
- Link demo bisa dibuka klien tanpa login atau instalasi.

### 11.3 Urutan pengerjaan yang disarankan

1. Fondasi: routing, i18n, lapisan data localStorage, seed data, layout header dan footer.
2. Katalog: homepage, PLP dengan filter, pencarian, PDP, halaman brand dan serat.
3. Keranjang dan wishlist.
4. Akun: login, daftar, profil, alamat.
5. Checkout, pembayaran tiruan, pembuatan order terpecah.
6. Detail order dengan tracking, jam demo otomatis, retur, notifikasi.
7. Halaman informasi, banner cookie, polesan responsif, pengujian dengan skrip demo.
