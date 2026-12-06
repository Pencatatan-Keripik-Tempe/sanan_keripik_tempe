# Website Pencatatan UMKM Keripik Tempe Sanan

Website ini merupakan proyek akhir semester mata kuliah Dasar Pemrograman, Program Studi D4 Teknologi Rekayasa Perangkat Lunak (TRPL), Fakultas Vokasi, Universitas Brawijaya.

## 1. Identitas Kelompok

**Kelompok 5 – Kelas R1A**

| No. | Nama Anggota              | NIM             |
| --- | ------------------------- | --------------- |
| 1   | Muhammad Putra Asa Andita | 264140807111033 |
| 2   | Muhammad Haikal Al Macca  | 264140807111003 |
| 3   | Jordan Javianshah         | 264140807111002 |

## 2. Profil Singkat Mitra

Mitra dalam proyek ini adalah **Bu Erna**, pelaku usaha UMKM Keripik Tempe yang berada di kawasan Sanan, Sentra Industri Tempe dan Keripik Tempe, Kota Malang, Jawa Timur.

Usaha ini bergerak di bidang produksi dan penjualan keripik tempe. Dalam kegiatan operasionalnya, terdapat beberapa aktivitas utama, yaitu pengelolaan persediaan bahan baku, proses produksi keripik tempe, serta penjualan produk kepada pelanggan melalui saluran offline maupun online.

## 3. Permasalahan Mitra

Berdasarkan hasil wawancara dan pengamatan terhadap kegiatan usaha mitra, ditemukan beberapa permasalahan, yaitu:

1. Pencatatan stok bahan baku dan produk jadi belum dikelola menggunakan sistem pencatatan digital.
2. Pencatatan hasil produksi harian masih perlu ditingkatkan agar hasil produksi aktual dapat dibandingkan dengan estimasi.
3. Belum tersedia sistem pencatatan penjualan yang menggabungkan transaksi online dan offline.
4. Pengelolaan data stok, produksi, dan penjualan belum terintegrasi dalam satu sistem.

Selain itu, berdasarkan hasil wawancara, estimasi produksi sekitar 1.000 pack belum selalu sesuai dengan hasil produksi sebenarnya yang dapat berkisar antara 900–950 pack.

## 4. Solusi yang Dikembangkan

Untuk membantu mengatasi permasalahan tersebut, kelompok mengembangkan sebuah **website pencatatan UMKM Keripik Tempe Sanan** menggunakan bahasa pemrograman TypeScript.

Website ini memiliki beberapa fitur utama:

### A. Manajemen Stok

- Menampilkan daftar stok bahan baku dan produk jadi.
- Menambahkan bahan baku baru.
- Mencatat penambahan stok berdasarkan tanggal dan jumlah.
- Menampilkan jumlah stok yang tersedia serta riwayat penambahan stok.

### B. Pencatatan Produksi

- Mencatat tanggal dan jumlah kedelai yang digunakan.
- Menghitung estimasi hasil produksi berdasarkan data produksi sebelumnya.
- Mencatat hasil produksi aktual dalam satuan pack.
- Membandingkan hasil produksi aktual dengan estimasi.
- Menampilkan informasi stok kedelai yang tersedia dan jumlah kekurangannya.

### C. Pencatatan Penjualan

- Mencatat transaksi penjualan berdasarkan tanggal.
- Mengelompokkan penjualan menjadi offline dan online.
- Mencatat jumlah produk yang terjual dan harga per pack.
- Menghitung total pendapatan penjualan.
- Menampilkan informasi stok produk yang tersedia sebelum penjualan.
- Memberikan informasi sisa stok setelah penjualan.

### D. Integrasi Data

Data stok, produksi, dan penjualan saling terhubung. Penggunaan kedelai dalam produksi akan mengurangi stok bahan baku, sedangkan hasil produksi akan menambah stok produk jadi. Selanjutnya, transaksi penjualan akan mengurangi stok produk jadi secara otomatis.

## 5. Teknologi yang Digunakan

| Teknologi  | Kegunaan                                                  |
| ---------- | --------------------------------------------------------- |
| TypeScript | Bahasa pemrograman frontend, backend, dan logika aplikasi |
| HTML       | Struktur halaman website                                  |
| CSS        | Mengatur tampilan dan desain website                      |
| Node.js    | Menjalankan aplikasi backend                              |
| Express.js | Mengelola REST API                                        |
| Vite       | Menjalankan server pengembangan dan build frontend        |

## 6. Struktur Folder

```text
keripik-tempe-web/
│
├── client/
│   ├── pages/
│   │   ├── stok.ts
│   │   ├── produksi.ts
│   │   └── penjualan.ts
│   ├── main.ts
│   ├── api.ts
│   ├── dom.ts
│   ├── ui.ts
│   ├── styles.css
│   └── index.html
│
├── server/
│   └── index.ts
│
├── shared/
│   ├── logic.ts
│   ├── types.ts
│   └── test.ts
│
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 7. Cara Menjalankan Program

### A. Persyaratan

Sebelum menjalankan program, pastikan perangkat sudah memiliki:

- Node.js versi 18 atau lebih baru.
- NPM (Node Package Manager).
- Visual Studio Code atau editor kode lainnya.
- Browser seperti Google Chrome.

### B. Instalasi

1. Download atau clone repository proyek.
2. Buka folder proyek menggunakan Visual Studio Code.
3. Buka terminal pada folder utama proyek.
4. Jalankan perintah berikut untuk menginstal seluruh dependensi:

```bash
npm install
```

### C. Menjalankan Program

Setelah proses instalasi selesai, jalankan perintah:

```bash
npm run dev
```

Perintah tersebut akan menjalankan server backend dan frontend secara bersamaan.

Buka browser, kemudian akses alamat:

```text
http://localhost:5173
```

Website sudah dapat digunakan untuk mengelola stok, mencatat produksi, dan mencatat penjualan.

### D. Menjalankan Mode Produksi

Apabila ingin menjalankan website menggunakan satu server, lakukan build terlebih dahulu:

```bash
npm run build
```

Kemudian jalankan:

```bash
npm start
```

Buka browser dan akses:

```text
http://localhost:3001
```

### E. Menjalankan Pengujian

Untuk menjalankan pengujian logika program, gunakan:

```bash
npm test
```

Untuk memeriksa tipe data TypeScript, gunakan:

```bash
npm run typecheck
```

## 8. Penyimpanan Data

Data aplikasi disimpan dalam file `data.json` pada direktori utama proyek.

File tersebut dibuat secara otomatis ketika terdapat data yang berhasil disimpan. Data yang dikelola meliputi:

- Data stok bahan baku.
- Data stok produk jadi.
- Riwayat produksi.
- Riwayat penjualan.

**Catatan:** Jangan menghapus file `data.json` apabila masih ingin menyimpan data operasional yang sudah dicatat.

---

**Kelompok 5 – R1A**  
D4 Teknologi Rekayasa Perangkat Lunak  
Fakultas Vokasi – Universitas Brawijaya
