import { Data } from "../shared/types";
import { ambilData, resetData } from "./api";
import { h, ikon, NamaIkon } from "./dom";
import { halamanStok } from "./pages/stok";
import { halamanProduksi } from "./pages/produksi";
import { halamanPenjualan } from "./pages/penjualan";
import { Halaman, Konteks } from "./ui";

type Id = "stok" | "produksi" | "penjualan";
const MENU: { id: Id; label: string; ikon: NamaIkon }[] = [
  { id: "stok", label: "Stok", ikon: "stok" },
  { id: "produksi", label: "Produksi", ikon: "produksi" },
  { id: "penjualan", label: "Penjualan", ikon: "penjualan" },
];

let data: Data | null = null;
let galat = "";
let aktif: Id = "stok";

const akar = document.getElementById("app")!;

function jumlahCatatan(id: Id): number | null {
  if (!data) return null;
  return id === "stok" ? data.stok.length : id === "produksi" ? data.produksi.length : data.penjualan.length;
}

async function hapusSemua() {
  if (!confirm("Hapus semua data stok, produksi, dan penjualan?")) return;
  const r = await resetData();
  if (r.state) { data = r.state; gambar(); }
}

function pilihHalaman(id: Id) {
  aktif = id;
  gambar();
  window.scrollTo({ top: 0 });
}

function tombolMenu(m: (typeof MENU)[number], bawah: boolean): HTMLElement {
  const n = jumlahCatatan(m.id);
  return h("button", {
    class: bawah ? "menu-bawah" : "menu-item",
    type: "button",
    "aria-current": aktif === m.id ? "page" : undefined,
    onclick: () => pilihHalaman(m.id),
  },
    ikon(m.ikon),
    h("span", { class: "menu-label" }, m.label),
    !bawah && n !== null ? h("span", { class: "menu-jumlah" }, String(n)) : null
  );
}

function buatSidebar(): HTMLElement {
  return h("aside", { class: "sidebar" },
    h("div", { class: "merek" },
      h("p", { class: "merek-nama" }, "Keripik Tempe Sanan"),
      h("p", { class: "merek-desk" }, "Catatan stok, produksi, dan penjualan")
    ),
    h("p", { class: "sidebar-judul" }, "Catatan"),
    h("nav", { "aria-label": "Halaman", class: "menu" }, ...MENU.map((m) => tombolMenu(m, false))),
    h("div", { class: "sidebar-bawah" },
      h("button", { class: "menu-item bahaya", type: "button", onclick: () => void hapusSemua() },
        ikon("hapus"), h("span", { class: "menu-label" }, "Hapus semua data")),
      h("p", { class: "kredit" }, "Kelompok 5 R1A, D4 TRPL", h("br"), "Universitas Brawijaya")
    )
  );
}

function bangunHalaman(): Halaman | null {
  if (!data) return null;
  const k: Konteks = {
    data,
    perbarui: (d) => { data = d; gambar(); },
    gambarUlang: gambar,
  };
  return aktif === "stok" ? halamanStok(k) : aktif === "produksi" ? halamanProduksi(k) : halamanPenjualan(k);
}

function gambar() {
  const hal = bangunHalaman();

  const utama = h("main", { class: "utama" },
    h("p", { class: "merek-mobil" }, "Keripik Tempe Sanan"),
    hal
      ? h("div", { class: "ruang-kerja" },
          h("div", { class: "kolom-tengah" },
            h("header", { class: "judul-halaman" },
              h("div", { class: "judul-baris" },
                h("h1", {}, hal.judul),
                h("span", { class: "badge", "aria-label": `${hal.badge} catatan` }, String(hal.badge))
              ),
              h("p", {}, hal.deskripsi)
            ),
            ...hal.tengah
          ),
          h("aside", { class: "kolom-kanan" }, ...hal.form)
        )
      : galat
        ? h("p", { class: "pesan galat", role: "alert" }, galat)
        : h("p", { class: "kosong" }, "Memuat data..."),
    h("button", { class: "hapus-mobil", type: "button", onclick: () => void hapusSemua() }, "Hapus semua data")
  );

  akar.replaceChildren(
    h("div", { class: "jendela" }, buatSidebar(), utama),
    h("nav", { class: "nav-bawah", "aria-label": "Halaman" }, ...MENU.map((m) => tombolMenu(m, true)))
  );
}

gambar();
ambilData()
  .then((d) => { data = d; gambar(); })
  .catch(() => { galat = "Server tidak dapat dihubungi. Pastikan backend berjalan."; gambar(); });
