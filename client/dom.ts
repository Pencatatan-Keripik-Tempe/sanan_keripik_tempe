// Pembantu kecil untuk membuat elemen DOM tanpa framework.

type Nilai = string | number | boolean | undefined | ((e: Event) => void);
export type Atribut = Record<string, Nilai>;
export type Anak = Node | string | null | undefined | false;

// h("div", { class: "kotak", onclick: () => ... }, anak1, anak2)
export function h<T extends HTMLElement = HTMLElement>(tag: string, atribut: Atribut = {}, ...anak: Anak[]): T {
  const el = document.createElement(tag) as T;
  let nilai: string | undefined;
  for (const [k, v] of Object.entries(atribut)) {
    if (v === undefined || v === false) continue;
    if (typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "class") el.className = String(v);
    else if (k === "value") nilai = String(v); // diisi setelah anak (option) terpasang
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, String(v));
  }
  for (const a of anak) {
    if (a === null || a === undefined || a === false) continue;
    el.append(typeof a === "string" ? document.createTextNode(a) : a);
  }
  if (nilai !== undefined) (el as unknown as HTMLInputElement).value = nilai;
  return el;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const IKON = {
  stok: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  produksi: '<path d="M3 21V9l6 4V9l6 4V5h6v16z"/>',
  penjualan: '<path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  tambah: '<path d="M12 5v14M5 12h14"/>',
  hapus: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
} as const;
export type NamaIkon = keyof typeof IKON;

// Ikon garis sederhana (konten tetap di atas, bukan dari input pengguna)
export function ikon(nama: NamaIkon): SVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "ikon");
  svg.innerHTML = IKON[nama];
  return svg;
}

// ---------- Format ----------
export const hariIni = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const angka = (n: number): string => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });

export const tanggalIndo = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
};
