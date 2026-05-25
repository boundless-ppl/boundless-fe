import type { ProgramListItem } from "@/lib/api-types";

export type ProgramSortValue = "deadline_asc" | "nama_asc" | "nama_desc";

export interface ProgramHubFilters {
  search: string;
  negara: string;
  deadline_from: string;
  sort: ProgramSortValue;
}

export interface ProgramHubQueryState {
  programs: ProgramListItem[];
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  error: string | null;
}
