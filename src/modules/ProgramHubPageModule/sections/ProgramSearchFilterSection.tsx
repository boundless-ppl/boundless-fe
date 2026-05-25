"use client";

import { CalendarRange, Search, SlidersHorizontal, X } from "lucide-react";
import type { ProgramHubFilters } from "../types";

type Props = {
  filters: ProgramHubFilters;
  onFilterChange: (next: Partial<ProgramHubFilters>) => void;
  onClearAll: () => void;
  totalResults: number;
  isLoading: boolean;
  countryOptions: string[];
};

export const ProgramSearchFilterSection = ({
  filters,
  onFilterChange,
  onClearAll,
  totalResults,
  isLoading,
  countryOptions,
}: Props) => {
  const today = new Date();
  const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const hasActiveFilters =
    filters.search !== "" ||
    filters.negara !== "" ||
    filters.sort !== "deadline_asc" ||
    filters.deadline_from !== todayText;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(event) => onFilterChange({ search: event.target.value })}
            placeholder="Cari program, universitas, atau negara..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-gray-400" />

          <select
            value={filters.negara}
            onChange={(event) => onFilterChange({ negara: event.target.value })}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
          >
            <option value="">Semua Negara</option>
            {countryOptions.map((negara) => (
              <option key={negara} value={negara}>
                {negara}
              </option>
            ))}
          </select>

          <div className="relative">
            <CalendarRange className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="date"
              value={filters.deadline_from}
              onChange={(event) => onFilterChange({ deadline_from: event.target.value })}
              className="rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-700 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
              aria-label="Filter deadline minimum"
            />
          </div>

          <select
            value={filters.sort}
            onChange={(event) => onFilterChange({ sort: event.target.value as ProgramHubFilters["sort"] })}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
          >
            <option value="deadline_asc">Deadline terdekat</option>
            <option value="nama_asc">Nama A-Z</option>
            <option value="nama_desc">Nama Z-A</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">
          {isLoading ? (
            <span className="inline-block h-4 w-36 animate-pulse rounded bg-gray-100" />
          ) : (
            <>
              Menampilkan <span className="font-semibold text-gray-700">{totalResults}</span>{" "}
              program aktif
            </>
          )}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-gray-400 transition-colors hover:text-gray-600"
          >
            <X className="h-3.5 w-3.5" />
            Hapus filter
          </button>
        )}
      </div>
    </div>
  );
};
