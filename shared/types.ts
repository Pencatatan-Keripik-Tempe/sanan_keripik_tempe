// Definisi tipe data program pencatatan UMKM Keripik Tempe Sanan

export type JenisItem = "bahan" | "produk";
export type Saluran = "online" | "offline";

export interface ItemStok {
  nama: string;
  jenis: JenisItem;
  jumlah: number;
  satuan: string;
}

export interface Produksi {
  tanggal: string;       // format YYYY-MM-DD
  kedelaiKg: number;     // kedelai yang dipakai (kg)
  estimasiPack: number;  // perkiraan hasil
  hasilPack: number;     // hasil nyata
  selisih: number;       // hasil nyata - estimasi
  persenHasil: number;   // hasil nyata / estimasi * 100
}

export interface Penjualan {
  tanggal: string;
  saluran: Saluran;
  jumlahPack: number;
  hargaPerPack: number;
  total: number;
}

export interface RiwayatStok {
  tanggal: string;       // format YYYY-MM-DD
  nama: string;
  jumlah: number;
  satuan: string;
}

export interface Data {
  stok: ItemStok[];
  riwayatStok: RiwayatStok[];
  produksi: Produksi[];
  penjualan: Penjualan[];
}

export interface Hasil<T = unknown> {
  ok: boolean;
  pesan: string;
  data?: T;
}
