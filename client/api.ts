import { Data } from "../shared/types";

export interface Balasan {
  ok: boolean;
  pesan: string;
  state?: Data;
}

async function kirim(url: string, method: string, body?: unknown): Promise<Balasan> {
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return (await res.json()) as Balasan;
  } catch {
    return { ok: false, pesan: "Tidak dapat terhubung ke server." };
  }
}

export async function ambilData(): Promise<Data> {
  const res = await fetch("/api/data");
  if (!res.ok) throw new Error("Gagal memuat data");
  return (await res.json()) as Data;
}

export const kirimBahan = (nama: string) => kirim("/api/bahan", "POST", { nama });

export const kirimStok = (nama: string, tanggal: string, jumlah: string) =>
  kirim("/api/stok", "POST", { nama, tanggal, jumlah });

export const kirimProduksi = (tanggal: string, kedelaiKg: string, hasilPack: string) =>
  kirim("/api/produksi", "POST", { tanggal, kedelaiKg, hasilPack });

export const kirimPenjualan = (tanggal: string, saluran: string, jumlahPack: string, hargaPerPack: string) =>
  kirim("/api/penjualan", "POST", { tanggal, saluran, jumlahPack, hargaPerPack });

export const resetData = () => kirim("/api/reset", "DELETE");
