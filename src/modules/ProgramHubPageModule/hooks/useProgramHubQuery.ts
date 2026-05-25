"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getPrograms } from "@/features/programhub/services/program.service";
import type { ProgramHubFilters, ProgramHubQueryState, ProgramSortValue } from "../types";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 350;

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSortParams(sort: ProgramSortValue) {
  if (sort === "nama_asc") return { sort_by: "nama" as const, sort_order: "asc" as const };
  if (sort === "nama_desc") return { sort_by: "nama" as const, sort_order: "desc" as const };
  return { sort_by: "deadline" as const, sort_order: "asc" as const };
}

export function useProgramHubQuery() {
  const [filters, setFilters] = useState<ProgramHubFilters>({
    search: "",
    negara: "",
    deadline_from: getTodayDateString(),
    sort: "deadline_asc",
  });
  const [page, setPage] = useState(1);
  const [queryState, setQueryState] = useState<ProgramHubQueryState>({
    programs: [],
    total: 0,
    totalPages: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    isLoading: true,
    error: null,
  });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [filters.search]);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const today = getTodayDateString();
    const activeDeadlineFloor =
      filters.deadline_from && filters.deadline_from > today ? filters.deadline_from : today;
    const sortParams = getSortParams(filters.sort);

    void getPrograms(
      {
        page,
        page_size: PAGE_SIZE,
        search: debouncedSearch || undefined,
        negara: filters.negara.trim() || undefined,
        deadline_from: activeDeadlineFloor,
        sort_by: sortParams.sort_by,
        sort_order: sortParams.sort_order,
      },
      { signal: controller.signal },
    )
      .then((result) => {
        const activePrograms = result.data.filter((item) => item.earliest_deadline >= today);
        setQueryState({
          programs: activePrograms,
          total: result.total,
          totalPages: result.total_pages,
          page: result.page,
          pageSize: result.page_size,
          isLoading: false,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : "Gagal memuat data program.";
        setQueryState({
          programs: [],
          total: 0,
          totalPages: 0,
          page,
          pageSize: PAGE_SIZE,
          isLoading: false,
          error: message,
        });
      });

    return () => controller.abort();
  }, [page, debouncedSearch, filters.negara, filters.deadline_from, filters.sort]);

  function updateFilters(next: Partial<ProgramHubFilters>) {
    setFilters((prev) => ({ ...prev, ...next }));
    setQueryState((prev) => ({ ...prev, isLoading: true, error: null }));
    setPage(1);
  }

  function resetFilters() {
    setFilters({
      search: "",
      negara: "",
      deadline_from: getTodayDateString(),
      sort: "deadline_asc",
    });
    setQueryState((prev) => ({ ...prev, isLoading: true, error: null }));
    setPage(1);
  }

  function changePage(nextPage: number) {
    setQueryState((prev) => ({ ...prev, isLoading: true, error: null }));
    setPage(nextPage);
  }

  const countryOptions = useMemo(() => {
    const all = queryState.programs
      .map((item) => item.universitas.negara.trim())
      .filter((negara) => negara.length > 0);
    const unique = Array.from(new Set(all)).sort((a, b) => a.localeCompare(b));
    if (filters.negara && !unique.includes(filters.negara)) {
      unique.unshift(filters.negara);
    }
    return unique;
  }, [queryState.programs, filters.negara]);

  return {
    filters,
    programs: queryState.programs,
    total: queryState.total,
    totalPages: queryState.totalPages,
    page: queryState.page,
    pageSize: queryState.pageSize,
    isLoading: queryState.isLoading,
    error: queryState.error,
    countryOptions,
    setPage: changePage,
    updateFilters,
    resetFilters,
  };
}
