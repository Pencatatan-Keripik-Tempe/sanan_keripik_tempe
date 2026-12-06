import { Data } from "../shared/types";
import { Balasan } from "./api";
import { Anak, h, ikon } from "./dom";

// ---------- Kontrak antara main.ts dan tiap halaman ----------
export interface Konteks {
  data: Data;
  perbarui: (d: Data) => void; // ganti data lalu gambar ulang
  gambarUlang: () => void;     // gambar ulang tanpa mengganti data
}

export interface Halaman {
  judul: string;
  deskripsi: string;
  badge: number;       // angka kecil di samping judul
  tengah: HTMLElement[]; // kolom daftar/rekap
  form: HTMLElement[];   // panel input di kanan
}

// ---------- Komponen ----------
export function ringkasan(item: { label: string; nilai: string }[]): HTMLElement {
  return h("dl", { class: "ringkasan" },
    ...item.map((s) =>
      h("div", { class: "ringkasan-item" }, h("dt", {}, s.label), h("dd", {}, s.nilai))
    )
  );
}

export function seksi(judul: string, ...isi: Anak[]): HTMLElement {
  return h("section", { class: "seksi" }, h("h2", {}, judul), ...isi);
}

export function kosong(teks: string): HTMLElement {
  return h("p", { class: "kosong" }, teks);
}

export function chip(teks: string, warna: "merah" | "biru" | "kuning"): HTMLElement {
  return h("span", { class: "chip" }, h("i", { class: `kotak-warna ${warna}` }), teks);
}

interface OpsiField {
  label: string;
  value: string;
  onInput: (v: string) => void;
  type?: string;
  placeholder?: string;
  inputMode?: string;
  satuan?: string;
}

export function field(o: OpsiField): HTMLElement {
  const input = h<HTMLInputElement>("input", {
    type: o.type ?? "text",
    value: o.value,
    placeholder: o.placeholder,
    inputmode: o.inputMode,
    step: o.type === "number" ? "any" : undefined,
    oninput: () => o.onInput(input.value),
  });
  return h("label", { class: "field" },
    h("span", { class: "label" }, o.label),
    h("span", { class: "kotak-input" }, input, o.satuan ? h("span", { class: "satuan" }, o.satuan) : null)
  );
}

export function pilihan(label: string, value: string, opsi: { nilai: string; teks: string }[], onChange: (v: string) => void): HTMLElement {
  const sel = h<HTMLSelectElement>("select", { onchange: () => onChange(sel.value), value },
    ...opsi.map((o) => h("option", { value: o.nilai }, o.teks))
  );
  return h("label", { class: "field" },
    h("span", { class: "label" }, label),
    h("span", { class: "kotak-input" }, sel)
  );
}

export function tombolUtama(teks: string, onClick: () => void): HTMLElement {
  return h("button", { class: "tombol-utama", type: "button", onclick: onClick }, teks);
}

export function tombolTambah(teks: string, onClick: () => void): HTMLElement {
  return h("button", { class: "tombol-tambah", type: "button", onclick: onClick }, ikon("tambah"), teks);
}

export function pesan(p: Balasan | null): HTMLElement | null {
  if (!p) return null;
  return h("p", { class: `pesan ${p.ok ? "ok" : "galat"}`, role: "status" }, p.pesan);
}

export function panelForm(judul: string, ...isi: Anak[]): HTMLElement {
  return h("div", { class: "panel-form" }, h("h2", {}, judul), ...isi);
}

export function tabel(kolom: string[], baris: Anak[][], angkaKolom: number[], teksKosong: string): HTMLElement {
  if (baris.length === 0) return kosong(teksKosong);
  const rata = (i: number) => (angkaKolom.includes(i) ? "kanan" : "");
  return h("div", { class: "gulung" },
    h("table", {},
      h("thead", {}, h("tr", {}, ...kolom.map((k, i) => h("th", { class: rata(i) }, k)))),
      h("tbody", {}, ...baris.map((b) => h("tr", {}, ...b.map((c, j) => h("td", { class: rata(j) }, c)))))
    )
  );
}
