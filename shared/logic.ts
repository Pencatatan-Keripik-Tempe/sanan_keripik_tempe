import { Data, Hasil, ItemStok, Penjualan, Produksi, Saluran } from "./types";

export const NAMA_KEDELAI = "kedelai";
export const NAMA_PRODUK = "keripik tempe";
// Asumsi awal dari wawancara: ±70-100 kg kedelai menghasilkan ±1.000 pack
// (rata-rata 85 kg => 1000 / 85 pack per kg). Setelah ada riwayat, rasio dihitung dari data nyata.
export const RASIO_DEFAULT = 1000 / 85;

// ---------- Fungsi bantu ----------

export function buatDataAwal(): Data {
  return {
    stok: [
      { nama: NAMA_KEDELAI, jenis: "bahan", jumlah: 0, satuan: "kg" },
      { nama: NAMA_PRODUK, jenis: "produk", jumlah: 0, satuan: "pack" },
    ],
    riwayatStok: [],
    produksi: [],
    penjualan: [],
  };
}

export function validTanggal(tanggal: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return false;
  const d = new Date(tanggal + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === tanggal;
}

export function validAngkaPositif(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}

export function formatRupiah(n: number): string {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

export function cariStok(data: Data, nama: string): ItemStok | undefined {
  return data.stok.find((s) => s.nama === nama.trim().toLowerCase());
}

// ---------- Stok bahan baku ----------

// Mendaftarkan nama bahan baru ke daftar (stok awal 0). Jumlah ditambah terpisah lewat tambahStokBahan.
export function tambahNamaBahan(data: Data, nama: string, satuan: string = "kg"): Hasil {
  const namaBersih = nama.trim().toLowerCase();
  if (namaBersih === "") return { ok: false, pesan: "Nama bahan tidak boleh kosong." };
  if (namaBersih === NAMA_PRODUK)
    return { ok: false, pesan: "Keripik tempe adalah produk jadi, bukan bahan baku." };
  if (cariStok(data, namaBersih)) return { ok: false, pesan: `Bahan ${namaBersih} sudah ada di daftar.` };

  data.stok.push({ nama: namaBersih, jenis: "bahan", jumlah: 0, satuan });
  return { ok: true, pesan: `Bahan ${namaBersih} ditambahkan ke daftar.` };
}

export function tambahStokBahan(
  data: Data,
  nama: string,
  jumlah: number,
  tanggal: string,
  satuan: string = "kg"
): Hasil {
  const namaBersih = nama.trim().toLowerCase();
  if (namaBersih === "") return { ok: false, pesan: "Pilih bahan terlebih dahulu." };
  if (namaBersih === NAMA_PRODUK)
    return { ok: false, pesan: "Stok produk jadi bertambah lewat pencatatan produksi." };
  if (!validTanggal(tanggal)) return { ok: false, pesan: "Format tanggal harus YYYY-MM-DD." };
  if (!validAngkaPositif(jumlah)) return { ok: false, pesan: "Jumlah harus angka lebih dari 0." };

  let item = cariStok(data, namaBersih);
  if (item) {
    item.jumlah += jumlah;
  } else {
    item = { nama: namaBersih, jenis: "bahan", jumlah, satuan };
    data.stok.push(item);
  }
  if (!data.riwayatStok) data.riwayatStok = [];
  data.riwayatStok.push({ tanggal, nama: namaBersih, jumlah, satuan: item.satuan });
  return { ok: true, pesan: `Stok ${namaBersih} bertambah ${jumlah} ${item.satuan}.` };
}

// ---------- Produksi ----------

// Rasio pack per kg dari riwayat produksi; jika belum ada riwayat pakai default.
export function hitungRasio(riwayat: Produksi[]): number {
  if (riwayat.length === 0) return RASIO_DEFAULT;
  let totalKedelai = 0;
  let totalHasil = 0;
  for (const p of riwayat) {
    totalKedelai += p.kedelaiKg;
    totalHasil += p.hasilPack;
  }
  return totalHasil / totalKedelai;
}

export function hitungEstimasi(kedelaiKg: number, riwayat: Produksi[]): number {
  return Math.round(kedelaiKg * hitungRasio(riwayat));
}

export function catatProduksi(
  data: Data,
  tanggal: string,
  kedelaiKg: number,
  hasilPack: number
): Hasil<Produksi> {
  if (!validTanggal(tanggal)) return { ok: false, pesan: "Format tanggal harus YYYY-MM-DD." };
  if (!validAngkaPositif(kedelaiKg)) return { ok: false, pesan: "Kedelai harus angka lebih dari 0." };
  if (!Number.isInteger(hasilPack) || hasilPack < 0)
    return { ok: false, pesan: "Hasil produksi harus bilangan bulat 0 atau lebih." };
  if (data.produksi.some((p) => p.tanggal === tanggal))
    return { ok: false, pesan: `Produksi tanggal ${tanggal} sudah dicatat (data duplikat ditolak).` };

  const kedelai = cariStok(data, NAMA_KEDELAI);
  const produk = cariStok(data, NAMA_PRODUK);
  if (!kedelai || !produk) return { ok: false, pesan: "Data stok dasar tidak ditemukan." };
  if (kedelai.jumlah < kedelaiKg)
    return {
      ok: false,
      pesan: `Stok kedelai tidak cukup (tersedia ${kedelai.jumlah} kg, dibutuhkan ${kedelaiKg} kg).`,
    };

  const estimasiPack = hitungEstimasi(kedelaiKg, data.produksi);
  const rekam: Produksi = {
    tanggal,
    kedelaiKg,
    estimasiPack,
    hasilPack,
    selisih: hasilPack - estimasiPack,
    persenHasil: estimasiPack === 0 ? 0 : (hasilPack / estimasiPack) * 100,
  };

  kedelai.jumlah -= kedelaiKg;
  produk.jumlah += hasilPack;
  data.produksi.push(rekam);
  return { ok: true, pesan: "Produksi tercatat.", data: rekam };
}

// ---------- Penjualan ----------

export function catatPenjualan(
  data: Data,
  tanggal: string,
  saluran: Saluran,
  jumlahPack: number,
  hargaPerPack: number
): Hasil<Penjualan> {
  if (!validTanggal(tanggal)) return { ok: false, pesan: "Format tanggal harus YYYY-MM-DD." };
  if (saluran !== "online" && saluran !== "offline")
    return { ok: false, pesan: "Saluran harus 'online' atau 'offline'." };
  if (!Number.isInteger(jumlahPack) || jumlahPack <= 0)
    return { ok: false, pesan: "Jumlah pack harus bilangan bulat lebih dari 0." };
  if (!validAngkaPositif(hargaPerPack)) return { ok: false, pesan: "Harga harus angka lebih dari 0." };

  const produk = cariStok(data, NAMA_PRODUK);
  if (!produk) return { ok: false, pesan: "Data stok produk tidak ditemukan." };
  if (produk.jumlah < jumlahPack)
    return {
      ok: false,
      pesan: `Stok produk tidak cukup (tersedia ${produk.jumlah} pack, diminta ${jumlahPack} pack).`,
    };

  const rekam: Penjualan = {
    tanggal,
    saluran,
    jumlahPack,
    hargaPerPack,
    total: jumlahPack * hargaPerPack,
  };
  produk.jumlah -= jumlahPack;
  data.penjualan.push(rekam);
  return { ok: true, pesan: "Penjualan tercatat.", data: rekam };
}

// ---------- Rekap / laporan ----------

export function rekapStok(data: Data): string {
  const baris = data.stok.map(
    (s, i) => `${i + 1}. ${s.nama.padEnd(16)} : ${s.jumlah} ${s.satuan} (${s.jenis})`
  );
  return ["=== REKAP STOK ===", ...baris].join("\n");
}

export function rekapProduksi(data: Data): string {
  if (data.produksi.length === 0) return "Belum ada data produksi.";
  const baris: string[] = ["=== REKAP PRODUKSI HARIAN ==="];
  let totalHasil = 0;
  let totalEstimasi = 0;
  for (const p of data.produksi) {
    const tanda = p.selisih >= 0 ? "+" : "";
    baris.push(
      `${p.tanggal} | kedelai ${p.kedelaiKg} kg | estimasi ${p.estimasiPack} | hasil ${p.hasilPack} | selisih ${tanda}${p.selisih} (${p.persenHasil.toFixed(1)}%)`
    );
    totalHasil += p.hasilPack;
    totalEstimasi += p.estimasiPack;
  }
  baris.push(`Total hasil ${totalHasil} pack dari estimasi ${totalEstimasi} pack`);
  baris.push(`Rasio rata-rata: ${hitungRasio(data.produksi).toFixed(2)} pack per kg kedelai`);
  return baris.join("\n");
}

export function rekapPenjualan(data: Data, tanggal?: string): string {
  const daftar = tanggal ? data.penjualan.filter((p) => p.tanggal === tanggal) : data.penjualan;
  if (daftar.length === 0) return "Belum ada data penjualan" + (tanggal ? ` pada ${tanggal}.` : ".");

  const baris: string[] = ["=== REKAP PENJUALAN" + (tanggal ? ` ${tanggal}` : "") + " ==="];
  let totalPack = 0;
  let totalUang = 0;
  let uangOnline = 0;
  let uangOffline = 0;
  for (const p of daftar) {
    baris.push(`${p.tanggal} | ${p.saluran} | ${p.jumlahPack} pack x ${formatRupiah(p.hargaPerPack)} = ${formatRupiah(p.total)}`);
    totalPack += p.jumlahPack;
    totalUang += p.total;
    if (p.saluran === "online") uangOnline += p.total;
    else uangOffline += p.total;
  }
  baris.push(`Total terjual: ${totalPack} pack, pendapatan ${formatRupiah(totalUang)}`);
  baris.push(`Online: ${formatRupiah(uangOnline)} | Offline: ${formatRupiah(uangOffline)}`);
  return baris.join("\n");
}

// ---------- Ringkasan (dipakai tampilan web) ----------

export interface RingkasanPenjualan {
  totalPack: number;
  totalUang: number;
  uangOnline: number;
  uangOffline: number;
}

export function ringkasPenjualan(daftar: Penjualan[]): RingkasanPenjualan {
  const r: RingkasanPenjualan = { totalPack: 0, totalUang: 0, uangOnline: 0, uangOffline: 0 };
  for (const p of daftar) {
    r.totalPack += p.jumlahPack;
    r.totalUang += p.total;
    if (p.saluran === "online") r.uangOnline += p.total;
    else r.uangOffline += p.total;
  }
  return r;
}
