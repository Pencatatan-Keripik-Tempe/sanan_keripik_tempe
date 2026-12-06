import {
  buatDataAwal, tambahNamaBahan, tambahStokBahan, catatProduksi, catatPenjualan, hitungEstimasi,
  hitungRasio, validTanggal, cariStok, ringkasPenjualan, NAMA_KEDELAI, NAMA_PRODUK,
} from "./logic";

let lulus = 0;
let gagal = 0;

function uji(nama: string, kondisi: boolean): void {
  if (kondisi) { lulus++; console.log(`PASS  ${nama}`); }
  else { gagal++; console.log(`FAIL  ${nama}`); }
}

// TC1: tambah stok normal
let d = buatDataAwal();
let r = tambahStokBahan(d, "Kedelai", 100, "2026-11-01");
uji("TC1 tambah stok kedelai 100 kg", r.ok && cariStok(d, NAMA_KEDELAI)?.jumlah === 100);

// TC2: jumlah tidak valid
r = tambahStokBahan(d, "kedelai", -5, "2026-11-01");
uji("TC2 tambah stok negatif ditolak", !r.ok && cariStok(d, NAMA_KEDELAI)?.jumlah === 100);

// TC3: bahan baru otomatis dibuat
r = tambahStokBahan(d, "tepung", 20, "2026-11-01");
uji("TC3 bahan baru (tepung) ditambahkan", r.ok && cariStok(d, "tepung")?.jumlah === 20);

// TC4: produksi normal, stok berubah
const p1 = catatProduksi(d, "2026-11-03", 80, 940);
uji("TC4 produksi normal: kedelai 20 kg, produk 940 pack",
  p1.ok && cariStok(d, NAMA_KEDELAI)?.jumlah === 20 && cariStok(d, NAMA_PRODUK)?.jumlah === 940);

// TC5: estimasi awal pakai rasio default (85 kg ≈ 1000 pack)
uji("TC5 estimasi default 85 kg = 1000 pack", hitungEstimasi(85, []) === 1000);

// TC6: selisih estimasi vs hasil dicatat
uji("TC6 selisih negatif tercatat", p1.data !== undefined && p1.data.selisih < 0);

// TC7: rasio berubah mengikuti riwayat
uji("TC7 rasio dari riwayat = 940/80", Math.abs(hitungRasio(d.produksi) - 11.75) < 1e-9);

// TC8: stok kedelai tidak cukup
r = catatProduksi(d, "2026-11-04", 50, 500);
uji("TC8 produksi ditolak jika stok kedelai kurang", !r.ok);

// TC9: data duplikat (tanggal sama)
tambahStokBahan(d, "kedelai", 100, "2026-11-02");
r = catatProduksi(d, "2026-11-03", 10, 100);
uji("TC9 produksi tanggal duplikat ditolak", !r.ok);

// TC10: tanggal tidak valid
uji("TC10 tanggal 2026-02-30 tidak valid", !validTanggal("2026-02-30") && validTanggal("2026-11-03"));

// TC11: penjualan normal
const j1 = catatPenjualan(d, "2026-11-03", "online", 100, 15000);
uji("TC11 penjualan normal: total 1.500.000, stok 840",
  j1.ok && j1.data?.total === 1500000 && cariStok(d, NAMA_PRODUK)?.jumlah === 840);

// TC12: penjualan melebihi stok (kondisi batas)
r = catatPenjualan(d, "2026-11-03", "offline", 841, 15000);
uji("TC12 penjualan 841 pack ditolak (stok 840)", !r.ok);
r = catatPenjualan(d, "2026-11-03", "offline", 840, 15000);
uji("TC12b penjualan tepat sebesar stok (840) diterima", r.ok && cariStok(d, NAMA_PRODUK)?.jumlah === 0);

// TC13: saluran tidak valid
r = catatPenjualan(d, "2026-11-03", "toko" as never, 1, 15000);
uji("TC13 saluran tidak valid ditolak", !r.ok);

// TC14: ringkasan penjualan per saluran
uji("TC14 ringkasan: online 1.500.000, offline 12.600.000",
  (() => { const x = ringkasPenjualan(d.penjualan); return x.uangOnline === 1500000 && x.uangOffline === 12600000 && x.totalPack === 940; })());

// TC15: nama bahan baru masuk daftar dengan stok 0
const d2 = buatDataAwal();
r = tambahNamaBahan(d2, "  Garam ");
uji("TC15 nama bahan baru (garam) masuk daftar dengan stok 0",
  r.ok && cariStok(d2, "garam")?.jumlah === 0 && cariStok(d2, "garam")?.jenis === "bahan");

// TC16: nama bahan kosong, duplikat, atau nama produk jadi ditolak
uji("TC16 nama bahan kosong, duplikat, dan 'keripik tempe' ditolak",
  !tambahNamaBahan(d2, "  ").ok && !tambahNamaBahan(d2, "GARAM").ok && !tambahNamaBahan(d2, "keripik tempe").ok
  && d2.stok.length === 3);

// TC17: tanggal stok tidak valid ditolak, tanggal valid tercatat di riwayat
r = tambahStokBahan(d2, "garam", 5, "2026-02-30");
const r2 = tambahStokBahan(d2, "garam", 5, "2026-11-05");
uji("TC17 stok dengan tanggal tidak valid ditolak; tanggal valid masuk riwayat",
  !r.ok && r2.ok && d2.riwayatStok.length === 1 && d2.riwayatStok[0].tanggal === "2026-11-05"
  && cariStok(d2, "garam")?.jumlah === 5);

console.log(`\nHasil: ${lulus} lulus, ${gagal} gagal`);
if (gagal > 0) process.exit(1);
