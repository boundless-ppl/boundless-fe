export interface ScholarshipFilters {
  search: string;
  tipe_pembiayaan: string;
  negara: string;
}

export type SortOption = "deadline_asc" | "name_asc" | "default";

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "default", label: "Urutkan" },
  { value: "deadline_asc", label: "Deadline Terdekat" },
  { value: "name_asc", label: "Nama A–Z" },
];

export const TIPE_PEMBIAYAAN_OPTIONS = [
  { label: "Fully Funded", value: "Penuh" },
  { label: "Partially Funded", value: "Parsial" },
] as const;

export const NEGARA_OPTIONS = [
  "Indonesia",
  "United Kingdom",
  "United States",
  "Germany",
  "Australia",
  "Japan",
  "Singapore",
  "Europe",
] as const;

export const QUICK_CHIPS: { label: string; emoji: string; type: "negara" | "tipe" | "sort"; value: string }[] = [
  { label: "United Kingdom", emoji: "🇬🇧", type: "negara", value: "United Kingdom" },
  { label: "Japan", emoji: "🇯🇵", type: "negara", value: "Japan" },
  { label: "United States", emoji: "🇺🇸", type: "negara", value: "United States" },
  { label: "Fully Funded", emoji: "✨", type: "tipe", value: "Penuh" },
  { label: "Deadline Terdekat", emoji: "⏰", type: "sort", value: "deadline_asc" },
];
