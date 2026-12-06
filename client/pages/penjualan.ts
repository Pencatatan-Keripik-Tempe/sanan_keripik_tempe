
import { formatRupiah, ringkasPenjualan, cariStok, NAMA_PRODUK } from "../../shared/logic";
import { Balasan, kirimPenjualan } from "../api";
import { angka, h, hariIni, tanggalIndo } from "../dom";
import { field, Halaman, Konteks, panelForm, pesan, pilihan, ringkasan, seksi, tabel, tombolUtama } from "../ui";

const SALURAN: Record<string, string> = {
  offline: "Offline",
  online: "Online"
};

const s = {
  tanggal: hariIni(),
  saluran: "offline",
  jumlah: "",
  harga: "",
  pesan: null as Balasan | null
};

export function halamanPenjualan(k: Konteks): Halaman {
  const { data } = k;

  const ringkas = ringkasPenjualan(data.penjualan);

  // Mengambil stok produk jadi
  const stokProduk = cariStok(data, NAMA_PRODUK);
  const jumlahStok = stokProduk?.jumlah ?? 0;

  // Elemen informasi stok
  const nilaiStok = h(
    "p",
    { class: "stok-tersedia-angka" },
    `${angka(jumlahStok)} pack`
  );

  const nilaiKebutuhan = h(
    "p",
    { class: "stok-produksi-nilai" },
    "-"
  );

  const statusStok = h(
    "p",
    { class: "stok-produksi-status" },
    "Masukkan jumlah produk yang ingin dijual."
  );

  // Memperbarui informasi stok secara otomatis
  function perbaruiStok() {
    const jumlah = Number(s.jumlah);

    const valid =
      s.jumlah.trim() !== "" &&
      Number.isInteger(jumlah) &&
      jumlah > 0;

    nilaiKebutuhan.textContent = valid
      ? `${angka(jumlah)} pack`
      : "-";

    statusStok.className = "stok-produksi-status";

    if (!valid) {
      statusStok.textContent =
        "Masukkan jumlah produk yang ingin dijual.";
    } else if (jumlah > jumlahStok) {
      statusStok.classList.add("kurang");
      statusStok.textContent =
        `Stok kurang ${angka(jumlah - jumlahStok)} pack. Jumlah penjualan melebihi stok tersedia.`;
    } else {
      statusStok.classList.add("cukup");
      statusStok.textContent =
        `Stok cukup. Sisa setelah penjualan: ${angka(jumlahStok - jumlah)} pack.`;
    }
  }

  async function simpan() {
    const r = await kirimPenjualan(
      s.tanggal,
      s.saluran,
      s.jumlah,
      s.harga
    );

    s.pesan = r;

    if (r.ok) {
      s.jumlah = "";
    }

    if (r.state) k.perbarui(r.state);
    else k.gambarUlang();
  }

  const form = panelForm(
    "Catat penjualan",

    field({
      label: "Tanggal",
      value: s.tanggal,
      type: "date",
      onInput: (v) => {
        s.tanggal = v;
      }
    }),

    pilihan(
      "Saluran",
      s.saluran,
      [
        { nilai: "offline", teks: "Offline (toko atau langsung)" },
        { nilai: "online", teks: "Online (media sosial)" },
      ],
      (v) => {
        s.saluran = v;
      }
    ),

    // Informasi stok produk tersedia
    h(
      "div",
      { class: "stok-tersedia" },
      h(
        "div",
        {},
        h(
          "p",
          { class: "stok-tersedia-label" },
          "Stok produk tersedia"
        ),
        nilaiStok
      ),
      h(
        "p",
        { class: "stok-tersedia-catatan" },
        "Keripik tempe"
      )
    ),

    field({
      label: "Jumlah",
      value: s.jumlah,
      type: "number",
      inputMode: "numeric",
      placeholder: "mis. 100",
      satuan: "pack",
      onInput: (v) => {
        s.jumlah = v;
        perbaruiStok();
      }
    }),

    // Informasi sisa stok
    h(
      "div",
      { class: "stok-produksi" },
      h(
        "div",
        { class: "stok-produksi-baris" },
        h("span", {}, "Jumlah yang akan dijual"),
        nilaiKebutuhan
      ),
      statusStok
    ),

    field({
      label: "Harga per pack",
      value: s.harga,
      type: "number",
      inputMode: "numeric",
      placeholder: "sesuai harga jual",
      satuan: "Rp",
      onInput: (v) => {
        s.harga = v;
      }
    }),

    pesan(s.pesan),

    h(
      "div",
      { class: "aksi" },
      tombolUtama(
        "Simpan penjualan",
        () => void simpan()
      )
    )
  );

  perbaruiStok();

  return {
    judul: "Penjualan",
    deskripsi: "Catat penjualan online dan offline.",
    badge: data.penjualan.length,

    tengah: [
      ringkasan([
        {
          label: "Pack terjual",
          nilai: angka(ringkas.totalPack)
        },
        {
          label: "Pendapatan online",
          nilai: formatRupiah(ringkas.uangOnline)
        },
        {
          label: "Pendapatan offline",
          nilai: formatRupiah(ringkas.uangOffline)
        },
      ]),

      seksi(
        "Rekap penjualan",
        tabel(
          ["Tanggal", "Saluran", "Pack", "Harga", "Total"],

          [...data.penjualan].reverse().map((p) => [
            tanggalIndo(p.tanggal),
            SALURAN[p.saluran] ?? p.saluran,
            angka(p.jumlahPack),
            formatRupiah(p.hargaPerPack),
            formatRupiah(p.total),
          ]),

          [2, 3, 4],
          "Belum ada penjualan yang dicatat."
        )
      ),
    ],

    form: [form],
  };
}
