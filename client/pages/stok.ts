import { cariStok, formatRupiah, ringkasPenjualan, NAMA_KEDELAI, NAMA_PRODUK } from "../../shared/logic";
import { Balasan, kirimBahan, kirimStok } from "../api";
import { angka, h, hariIni, tanggalIndo } from "../dom";
import { chip, field, Halaman, kosong, Konteks, panelForm, pesan, pilihan, ringkasan, seksi, tombolTambah, tombolUtama } from "../ui";

const JENIS = {
  bahan: { teks: "Bahan baku", warna: "merah" as const },
  produk: { teks: "Produk jadi", warna: "kuning" as const },
};

// State form disimpan di luar fungsi supaya isian tidak hilang saat halaman digambar ulang
const s = {
  bahan: NAMA_KEDELAI,
  tambahBaru: false,
  namaBaru: "",
  tanggal: hariIni(),
  jumlah: "",
  pesan: null as Balasan | null,
};

export function halamanStok(k: Konteks): Halaman {
  const { data } = k;
  const daftarBahan = data.stok.filter((i) => i.jenis === "bahan");
  if (!daftarBahan.some((b) => b.nama === s.bahan)) s.bahan = daftarBahan[0]?.nama ?? "";
  const terpilih = daftarBahan.find((b) => b.nama === s.bahan);

  const kedelai = cariStok(data, NAMA_KEDELAI);
  const produk = cariStok(data, NAMA_PRODUK);
  const uang = ringkasPenjualan(data.penjualan).totalUang;

  async function terima(r: Balasan) {
    s.pesan = r;
    if (r.state) k.perbarui(r.state);
    else k.gambarUlang();
  }

  async function simpanStok() {
    const r = await kirimStok(s.bahan, s.tanggal, s.jumlah);
    if (r.ok) s.jumlah = "";
    await terima(r);
  }

  async function simpanNamaBaru() {
    const nama = s.namaBaru.trim().toLowerCase();
    const r = await kirimBahan(s.namaBaru);
    if (r.ok) {
      s.bahan = nama; // langsung terpilih di list
      s.namaBaru = "";
      s.tambahBaru = false;
    }
    await terima(r);
  }

  // ----- Kolom kiri: ringkasan, daftar stok, riwayat -----
  const daftar = data.stok.length === 0
    ? kosong("Belum ada stok. Tambahkan bahan baku lewat panel di samping.")
    : h("ul", { class: "daftar" },
        ...data.stok.map((i) => {
          const j = JENIS[i.jenis];
          return h("li", { class: "baris" },
            h("div", { class: "baris-isi" },
              h("p", { class: "baris-judul" }, i.nama),
              h("div", { class: "baris-meta" }, chip(j.teks, j.warna))
            ),
            h("p", { class: "baris-nilai" }, `${angka(i.jumlah)} ${i.satuan}`)
          );
        })
      );

  const riwayat = [...(data.riwayatStok ?? [])].reverse().slice(0, 8);
  const daftarRiwayat = riwayat.length === 0
    ? kosong("Belum ada penambahan stok yang dicatat.")
    : h("ul", { class: "daftar" },
        ...riwayat.map((r) =>
          h("li", { class: "baris" },
            h("div", { class: "baris-isi" },
              h("p", { class: "baris-judul" }, r.nama),
              h("div", { class: "baris-meta" }, tanggalIndo(r.tanggal))
            ),
            h("p", { class: "baris-nilai tambah" }, `+${angka(r.jumlah)} ${r.satuan}`)
          )
        )
      );

  // ----- Panel kanan: form -----
  const inputNama = h<HTMLInputElement>("input", {
    type: "text",
    value: s.namaBaru,
    placeholder: "mis. tepung, garam",
    "aria-label": "Nama bahan baru",
    oninput: () => { s.namaBaru = inputNama.value; },
    onkeydown: (e) => {
      const key = (e as KeyboardEvent).key;
      if (key === "Enter") { e.preventDefault(); void simpanNamaBaru(); }
      if (key === "Escape") { s.tambahBaru = false; s.namaBaru = ""; k.gambarUlang(); }
    },
  });

  const barisNamaBaru = h("div", { class: "nama-baru" },
    h("span", { class: "kotak-input" }, inputNama),
    h("button", { class: "tombol-kecil", type: "button", onclick: () => void simpanNamaBaru() }, "Tambah"),
    h("button", {
      class: "tombol-kecil polos", type: "button",
      onclick: () => { s.tambahBaru = false; s.namaBaru = ""; k.gambarUlang(); },
    }, "Batal")
  );
  if (s.tambahBaru) setTimeout(() => inputNama.focus());

  const listBahan = daftarBahan.length > 0
    ? pilihan("Bahan", s.bahan, daftarBahan.map((b) => ({ nilai: b.nama, teks: b.nama })), (v) => { s.bahan = v; k.gambarUlang(); })
    : h("p", { class: "kosong" }, "Belum ada bahan. Tambahkan nama bahan dulu.");

  const form = panelForm("Tambah stok",
    listBahan,
    s.tambahBaru ? barisNamaBaru : tombolTambah("Tambah bahan baru", () => { s.tambahBaru = true; k.gambarUlang(); }),
    field({ label: "Tanggal", value: s.tanggal, type: "date", onInput: (v) => { s.tanggal = v; } }),
    field({ label: "Jumlah", value: s.jumlah, type: "number", inputMode: "decimal", placeholder: "mis. 100", satuan: terpilih?.satuan ?? "kg", onInput: (v) => { s.jumlah = v; } }),
    pesan(s.pesan),
    h("div", { class: "aksi" }, tombolUtama("Simpan stok", () => void simpanStok()))
  );

  return {
    judul: "Stok",
    deskripsi: "Persediaan bahan baku dan keripik tempe.",
    badge: data.stok.length,
    tengah: [
      ringkasan([
        { label: "Stok kedelai", nilai: `${angka(kedelai?.jumlah ?? 0)} kg` },
        { label: "Stok keripik tempe", nilai: `${angka(produk?.jumlah ?? 0)} pack` },
        { label: "Total pendapatan", nilai: formatRupiah(uang) },
      ]),
      seksi("Daftar stok", daftar),
      seksi("Riwayat penambahan stok", daftarRiwayat),
    ],
    form: [form],
  };
}
