
import { hitungEstimasi, hitungRasio, cariStok, NAMA_KEDELAI } from "../../shared/logic";
import { Balasan, kirimProduksi } from "../api";
import { angka, h, hariIni, tanggalIndo } from "../dom";
import { field, Halaman, Konteks, panelForm, pesan, seksi, tabel, tombolUtama } from "../ui";

const s = {
  tanggal: hariIni(),
  kedelai: "",
  hasil: "",
  pesan: null as Balasan | null
};

export function halamanProduksi(k: Konteks): Halaman {
  const { data } = k;

  // Mengambil stok kedelai dari halaman Stok
  const stokKedelai = cariStok(data, NAMA_KEDELAI);
  const jumlahStok = stokKedelai?.jumlah ?? 0;

  // Menghitung estimasi hasil produksi
  const teksEstimasi = (): string => {
    const kg = Number(s.kedelai.replace(",", "."));

    return s.kedelai.trim() !== "" &&
      Number.isFinite(kg) && kg > 0
      ? `${angka(hitungEstimasi(kg, data.produksi))} pack`
      : "-";
  };

  // Informasi stok kedelai
  const nilaiStok = h(
    "p",
    { class: "estimasi-nilai" },
    `${angka(jumlahStok)} kg`
  );

  // Informasi kekurangan stok
  const statusStok = h(
    "p",
    { class: "estimasi-petunjuk" },
    "Masukkan jumlah kedelai yang akan digunakan."
  );

  // Memperbarui informasi stok secara otomatis
  const perbaruiStok = () => {
    const kebutuhan = Number(s.kedelai.replace(",", "."));

    if (
      s.kedelai.trim() === "" ||
      !Number.isFinite(kebutuhan) ||
      kebutuhan <= 0
    ) {
      statusStok.textContent =
        "Masukkan jumlah kedelai yang akan digunakan.";
      statusStok.className = "estimasi-petunjuk";
      return;
    }

    const kekurangan = kebutuhan - jumlahStok;

    if (kekurangan > 0) {
      statusStok.textContent =
        `Stok kurang ${angka(kekurangan)} kg. Tambahkan kedelai terlebih dahulu.`;
      statusStok.className = "estimasi-petunjuk rugi";
    } else {
      statusStok.textContent =
        `Stok cukup. Sisa kedelai ${angka(jumlahStok - kebutuhan)} kg.`;
      statusStok.className = "estimasi-petunjuk untung";
    }
  };

  const nilaiEstimasi = h(
    "p",
    { class: "estimasi-nilai" },
    teksEstimasi()
  );

  const petunjukEstimasi = h(
    "p",
    { class: "estimasi-petunjuk" },
    "Muncul setelah jumlah kedelai diisi."
  );

  const perbaruiEstimasi = () => {
    nilaiEstimasi.textContent = teksEstimasi();
    petunjukEstimasi.hidden = teksEstimasi() !== "-";
  };

  perbaruiEstimasi();

  async function simpan() {
    const r = await kirimProduksi(
      s.tanggal,
      s.kedelai,
      s.hasil
    );

    s.pesan = r;

    if (r.ok) {
      s.kedelai = "";
      s.hasil = "";
    }

    if (r.state) k.perbarui(r.state);
    else k.gambarUlang();
  }

  const form = panelForm(
    "Catat produksi harian",

    field({
      label: "Tanggal",
      value: s.tanggal,
      type: "date",
      onInput: (v) => {
        s.tanggal = v;
      }
    }),

    field({
      label: "Kedelai dipakai",
      value: s.kedelai,
      type: "number",
      inputMode: "decimal",
      placeholder: "mis. 80",
      satuan: "kg",
      onInput: (v) => {
        s.kedelai = v;
        perbaruiEstimasi();
        perbaruiStok();
      }
    }),

    // Tampilan stok kedelai
    h(
      "div",
      { class: "estimasi" },
      h("p", { class: "estimasi-label" }, "Stok kedelai tersedia"),
      nilaiStok,
      statusStok
    ),

    // Tampilan estimasi hasil
    h(
      "div",
      { class: "estimasi" },
      h("p", { class: "estimasi-label" }, "Estimasi hasil"),
      nilaiEstimasi,
      petunjukEstimasi
    ),

    field({
      label: "Hasil nyata",
      value: s.hasil,
      type: "number",
      inputMode: "numeric",
      placeholder: "mis. 940",
      satuan: "pack",
      onInput: (v) => {
        s.hasil = v;
      }
    }),

    pesan(s.pesan),

    h(
      "div",
      { class: "aksi" },
      tombolUtama("Simpan produksi", () => void simpan())
    )
  );

  const rekap = seksi(
    "Rekap produksi",
    tabel(
      ["Tanggal", "Kedelai", "Estimasi", "Hasil", "Selisih", "Capaian"],

      [...data.produksi].reverse().map((p) => [
        tanggalIndo(p.tanggal),
        `${angka(p.kedelaiKg)} kg`,
        angka(p.estimasiPack),
        angka(p.hasilPack),
        h(
          "span",
          { class: p.selisih < 0 ? "rugi" : "untung" },
          `${p.selisih > 0 ? "+" : ""}${angka(p.selisih)}`
        ),
        `${angka(Math.round(p.persenHasil * 10) / 10)}%`,
      ]),

      [1, 2, 3, 4, 5],
      "Belum ada produksi yang dicatat."
    ),

    h(
      "p",
      { class: "catatan" },
      data.produksi.length > 0
        ? `Rata-rata ${angka(hitungRasio(data.produksi))} pack per kg kedelai. Angka ini dipakai untuk estimasi berikutnya.`
        : "Estimasi awal memakai sekitar 1.000 pack per 85 kg kedelai, dari hasil wawancara."
    )
  );

  return {
    judul: "Produksi",
    deskripsi: "Catat hasil nyata dan bandingkan dengan estimasi.",
    badge: data.produksi.length,
    tengah: [rekap],
    form: [form],
  };
}
