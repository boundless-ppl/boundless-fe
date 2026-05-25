"use client";

import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import type { ScholarshipFilters, SortOption } from "../types";
import { NEGARA_OPTIONS, TIPE_PEMBIAYAAN_OPTIONS, SORT_OPTIONS, QUICK_CHIPS } from "../types";

type Props = {
  filters: ScholarshipFilters;
  sort: SortOption;
  onFilterChange: (filters: ScholarshipFilters) => void;
  onSortChange: (sort: SortOption) => void;
  totalResults: number;
  isLoading: boolean;
};

export const SearchFilterSection = ({ filters, sort, onFilterChange, onSortChange, totalResults, isLoading }: Props) => {
  const hasActiveFilters =
    filters.search !== "" || filters.tipe_pembiayaan !== "" || filters.negara !== "";

  function handleClearAll() {
    onFilterChange({ search: "", tipe_pembiayaan: "", negara: "" });
  }

  function handleQuickChip(chip: typeof QUICK_CHIPS[number]) {
    if (chip.type === "negara") {
      const isActive = filters.negara === chip.value;
      onFilterChange({ ...filters, negara: isActive ? "" : chip.value });
    } else if (chip.type === "tipe") {
      const isActive = filters.tipe_pembiayaan === chip.value;
      onFilterChange({ ...filters, tipe_pembiayaan: isActive ? "" : chip.value });
    } else if (chip.type === "sort") {
      const isActive = sort === chip.value;
      onSortChange(isActive ? "default" : (chip.value as SortOption));
    }
  }

  function isChipActive(chip: typeof QUICK_CHIPS[number]) {
    if (chip.type === "negara") return filters.negara === chip.value;
    if (chip.type === "tipe") return filters.tipe_pembiayaan === chip.value;
    if (chip.type === "sort") return sort === chip.value;
    return false;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Cari beasiswa atau penyelenggara..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-gray-400" />

          {/* Filter tipe pembiayaan */}
          <div className="relative">
            <select
              value={filters.tipe_pembiayaan}
              onChange={(e) => onFilterChange({ ...filters, tipe_pembiayaan: e.target.value })}
              className="appearance-none rounded-xl border border-gray-200 bg-white pl-3 pr-8 py-2.5 text-sm text-gray-700 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
            >
              <option value="">Semua Tipe</option>
              {TIPE_PEMBIAYAAN_OPTIONS.map((tipe) => (
                <option key={tipe.value} value={tipe.value}>
                  {tipe.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>

          {/* Filter negara */}
          <div className="relative">
            <select
              value={filters.negara}
              onChange={(e) => onFilterChange({ ...filters, negara: e.target.value })}
              className="appearance-none rounded-xl border border-gray-200 bg-white pl-3 pr-8 py-2.5 text-sm text-gray-700 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
            >
              <option value="">Semua Negara</option>
              {NEGARA_OPTIONS.map((negara) => (
                <option key={negara} value={negara}>
                  {negara}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="appearance-none rounded-xl border border-gray-200 bg-white pl-3 pr-8 py-2.5 text-sm text-gray-700 focus:border-[#f58a1f] focus:outline-none focus:ring-2 focus:ring-orange-100"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Quick chips */}
      <div className="flex flex-wrap gap-2">
        {QUICK_CHIPS.map((chip) => {
          const active = isChipActive(chip);
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => handleQuickChip(chip)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#f58a1f] text-white border border-[#f58a1f]"
                  : "border border-orange-200 bg-white text-orange-600 hover:bg-orange-50"
              }`}
            >
              <span>{chip.emoji}</span>
              {chip.label}
              {active && (
                <X className="h-3 w-3 ml-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Result count + clear */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">
          {isLoading ? (
            <span className="inline-block h-4 w-32 animate-pulse rounded bg-gray-100" />
          ) : (
            <>
              Menampilkan{" "}
              <span className="font-semibold text-gray-700">{totalResults}</span> beasiswa aktif
            </>
          )}
        </p>
        {hasActiveFilters && (
          <button
            onClick={handleClearAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#f58a1f] hover:text-[#dd7611] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Reset Filter
          </button>
        )}
      </div>
    </div>
  );
};
