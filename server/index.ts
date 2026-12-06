import express, { Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Data, Hasil } from "../shared/types";
import { buatDataAwal, tambahNamaBahan, tambahStokBahan, catatProduksi, catatPenjualan } from "../shared/logic";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE_DATA = path.join(__dirname, "..", "data.json");
const DIST = path.join(__dirname, "..", "dist", "client");
const PORT = Number(process.env.PORT) || 3001;

// ---------- Penyimpanan ----------
function muat(): Data {
  try {
    // Gabung dengan data awal agar data.json lama (tanpa riwayatStok) tetap terbaca
    if (fs.existsSync(FILE_DATA))
      return { ...buatDataAwal(), ...JSON.parse(fs.readFileSync(FILE_DATA, "utf-8")) } as Data;
  } catch {
    console.log("data.json rusak, memulai dengan data kosong.");
  }
  return buatDataAwal();
}

function simpan(d: Data): void {
  fs.writeFileSync(FILE_DATA, JSON.stringify(d, null, 2));
}

let data = muat();

// Ubah input dari JSON (string/angka) menjadi number; kosong/tidak valid => NaN
function angka(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string" && v.trim() !== "") return Number(v.replace(",", "."));
  return NaN;
}

// Kirim hasil: simpan bila sukses, selalu sertakan data terbaru
function balas(res: Response, r: Hasil): void {
  if (r.ok) simpan(data);
  res.status(r.ok ? 200 : 400).json({ ok: r.ok, pesan: r.pesan, state: data });
}

// ---------- Rute API ----------
const app = express();
app.use(express.json());

app.get("/api/data", (_req, res) => {
  res.json(data);
});

app.post("/api/bahan", (req, res) => {
  const { nama } = req.body ?? {};
  balas(res, tambahNamaBahan(data, String(nama ?? "")));
});

app.post("/api/stok", (req, res) => {
  const { nama, tanggal, jumlah } = req.body ?? {};
  balas(res, tambahStokBahan(data, String(nama ?? ""), angka(jumlah), String(tanggal ?? "")));
});

app.post("/api/produksi", (req, res) => {
  const { tanggal, kedelaiKg, hasilPack } = req.body ?? {};
  balas(res, catatProduksi(data, String(tanggal ?? ""), angka(kedelaiKg), angka(hasilPack)));
});

app.post("/api/penjualan", (req, res) => {
  const { tanggal, saluran, jumlahPack, hargaPerPack } = req.body ?? {};
  balas(
    res,
    catatPenjualan(data, String(tanggal ?? ""), saluran, angka(jumlahPack), angka(hargaPerPack))
  );
});

app.delete("/api/reset", (_req, res) => {
  data = buatDataAwal();
  simpan(data);
  res.json({ ok: true, pesan: "Semua data dihapus.", state: data });
});

// ---------- Sajikan frontend hasil build (mode produksi) ----------
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) res.sendFile(path.join(DIST, "index.html"));
    else next();
  });
}

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
