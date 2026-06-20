# Kasir Nexa

Kasir Nexa adalah aplikasi kasir modern, futuristik, dan mudah diakses yang dibuat menggunakan **HTML, CSS, dan JavaScript**. Aplikasi ini dapat dijalankan langsung dari browser tanpa server, tanpa database eksternal, dan tanpa instalasi tambahan.

Watermark aplikasi: **Edy Gunawan**.

---

## 1. Cara Menjalankan Aplikasi

Cara paling mudah:

1. Ekstrak file ZIP aplikasi.
2. Buka folder `KasirNexa`.
3. Klik dua kali file `index.html`.
4. Aplikasi akan terbuka di browser.
5. Login menggunakan PIN berikut:

```text
123456
```

Aplikasi dapat dijalankan di Google Chrome, Microsoft Edge, Firefox, Brave, Opera, atau browser modern lain.

---

## 2. Cara Alternatif Menjalankan Aplikasi

### Windows

Klik dua kali file:

```text
Buka-Aplikasi-Windows.bat
```

### macOS / Linux

Buka terminal di folder aplikasi, lalu jalankan:

```bash
chmod +x buka-aplikasi-mac-linux.sh
./buka-aplikasi-mac-linux.sh
```

---

## 3. Fitur Utama

- Login menggunakan PIN kasir.
- Dashboard ringkasan penjualan.
- Katalog produk dengan kategori.
- Pencarian produk.
- Keranjang transaksi.
- Perhitungan subtotal, diskon, pajak, total, uang diterima, dan kembalian.
- Metode pembayaran: Tunai, QRIS, Kartu Debit/Kredit, dan Transfer.
- Cetak struk transaksi.
- Riwayat transaksi.
- Export transaksi ke CSV.
- Tambah, edit, dan hapus produk.
- Export produk ke CSV.
- Backup data ke JSON.
- Restore data dari JSON.
- Reset data demo.
- Tampilan responsive untuk desktop, tablet, dan smartphone.
- Logo pada tab browser/favicon.
- Icon profile kasir di bagian header.
- Watermark nama: Edy Gunawan.

---

## 4. Struktur Folder

```text
KasirNexa/
├── index.html
├── manifest.webmanifest
├── README.md
├── README.txt
├── Buka-Aplikasi-Windows.bat
├── buka-aplikasi-mac-linux.sh
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── app.js
    └── img/
        ├── favicon.svg
        ├── logo.svg
        └── profile-icon.svg
```

---

## 5. Penjelasan File Penting

### `index.html`

File utama aplikasi. File ini memuat struktur halaman login, dashboard, halaman kasir, halaman produk, riwayat transaksi, pengaturan, dialog struk, favicon, logo, profile icon, dan watermark.

### `assets/css/style.css`

File untuk mengatur tampilan aplikasi, termasuk tema futuristik, glassmorphism, layout responsive, kartu produk, keranjang transaksi, tabel, dialog struk, profile icon, dan watermark.

### `assets/js/app.js`

File utama yang mengatur logika aplikasi, seperti login, penyimpanan data, transaksi, perhitungan total, cetak struk, backup, restore, export CSV, dan pengelolaan produk.

### `manifest.webmanifest`

File metadata aplikasi agar browser mengenali aplikasi sebagai web app. File ini juga memuat logo aplikasi.

### `assets/img/logo.svg`

Logo utama aplikasi yang juga digunakan pada tampilan login, sidebar, dan manifest.

### `assets/img/favicon.svg`

Logo kecil yang tampil pada tab browser.

### `assets/img/profile-icon.svg`

Icon profile kasir yang tampil di bagian header/topbar aplikasi.

---

## 6. Penyimpanan Data

Aplikasi ini menyimpan data menggunakan `localStorage` browser. Artinya, semua data transaksi, produk, dan pengaturan akan tersimpan pada browser yang sama.

Data dapat hilang apabila:

- Cache/data browser dihapus.
- Browser di-reset.
- Aplikasi dibuka dari browser berbeda.
- Mode incognito/private digunakan dan sesi ditutup.

Untuk menghindari kehilangan data, gunakan fitur:

```text
Pengaturan > Download Backup JSON
```

Untuk mengembalikan data, gunakan:

```text
Pengaturan > Import Backup JSON
```

---

## 7. PIN Login Default

PIN awal aplikasi adalah:

```text
123456
```

PIN dapat diganti melalui menu:

```text
Pengaturan > PIN Login
```

---

## 8. Cara Mengganti Nama Toko

1. Login ke aplikasi.
2. Masuk ke menu `Pengaturan`.
3. Ubah bagian `Nama Toko`.
4. Klik `Simpan Pengaturan`.

Nama toko akan otomatis berubah pada sidebar dan struk transaksi.

---

## 9. Cara Mengganti Watermark

Watermark saat ini adalah:

```text
Edy Gunawan
```

Untuk mengganti watermark, buka file berikut:

```text
index.html
assets/js/app.js
```

Cari teks:

```text
Edy Gunawan
```

Ganti dengan nama yang diinginkan.

---

## 10. Cara Mengganti Logo Tab/Favicon

Logo tab browser berada di file:

```text
assets/img/favicon.svg
```

Logo utama aplikasi berada di file:

```text
assets/img/logo.svg
```

Untuk mengganti logo, ubah file SVG tersebut atau ganti file dengan nama yang sama agar link pada `index.html` tetap berjalan.

---

## 11. Catatan Penggunaan

- Aplikasi dapat digunakan secara offline.
- Aplikasi tidak membutuhkan XAMPP, database, Node.js, Java, atau PHP.
- Aplikasi cocok untuk demo tugas, prototype, latihan pembuatan aplikasi kasir, dan penggunaan kasir sederhana.
- Untuk penggunaan produksi yang lebih serius, disarankan memakai backend dan database terpusat agar data tidak hanya tersimpan pada satu browser.

---

## 12. Troubleshooting

### Aplikasi tidak terbuka

Pastikan file `index.html` dibuka menggunakan browser modern seperti Chrome atau Edge.

### Data produk atau transaksi hilang

Kemungkinan data browser pernah dibersihkan. Gunakan file backup JSON apabila sebelumnya sudah melakukan backup.

### PIN salah

Gunakan PIN default `123456` jika belum pernah diganti. Jika PIN sudah diganti dan lupa, reset data browser untuk aplikasi ini atau gunakan backup lama yang masih memiliki PIN lama.

### Logo tab belum berubah

Browser kadang menyimpan favicon lama di cache. Tutup browser, buka kembali, atau lakukan hard refresh dengan kombinasi:

```text
Ctrl + F5
```

---

## 13. Identitas Project

Nama aplikasi: **Kasir Nexa**  
Jenis aplikasi: **Aplikasi Kasir Offline Berbasis Web**  
Teknologi: **HTML, CSS, JavaScript**  
Watermark: **Edy Gunawan**
