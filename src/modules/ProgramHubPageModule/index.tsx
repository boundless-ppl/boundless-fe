"use client";

import { AlertCircle, BookOpen } from "lucide-react";
import { useProgramHubQuery } from "./hooks/useProgramHubQuery";
import { ProgramHubCTA } from "./sections/ProgramHubCTA";
import { ProgramCard } from "./sections/ProgramCard";
import { ProgramSearchFilterSection } from "./sections/ProgramSearchFilterSection";
import { PaginationControls } from "@/modules/ScholarshipHubPageModule/sections/PaginationControls";

export const ProgramHubPageModule = () => {
  const {
    filters,
    programs,
    total,
    totalPages,
    page,
    isLoading,
    error,
    countryOptions,
    setPage,
    updateFilters,
    resetFilters,
  } = useProgramHubQuery();

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="min-h-screen bg-[#faf8f4]">
      <ProgramHubCTA />

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <ProgramSearchFilterSection
            filters={filters}
            onFilterChange={updateFilters}
            onClearAll={resetFilters}
            totalResults={total}
            isLoading={isLoading}
            countryOptions={countryOptions}
          />
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span className="inline-flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4" />
              {error}
            </span>
          </div>
        )}

        <div className="mt-6">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5">
                  <div className="mb-2 h-3 w-20 rounded bg-gray-100" />
                  <div className="h-5 w-3/4 rounded bg-gray-100" />
                  <div className="mt-1 h-3 w-1/2 rounded bg-gray-100" />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <div className="h-6 w-20 rounded-full bg-gray-100" />
                    <div className="h-6 w-24 rounded-full bg-gray-100" />
                    <div className="h-6 w-20 rounded-full bg-gray-100" />
                  </div>
                  <div className="mt-4 flex justify-between border-t border-gray-50 pt-4">
                    <div className="h-7 w-24 rounded-full bg-gray-100" />
                    <div className="h-7 w-24 rounded-xl bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : programs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-20 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-gray-200" />
              <p className="mt-4 text-base font-medium text-gray-500">Data tidak ditemukan</p>
              <p className="mt-1 text-sm text-gray-400">
                Coba ubah kata kunci atau atur ulang filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map((program) => (
                <ProgramCard key={program.program_id} program={program} />
              ))}
            </div>
          )}
        </div>

        {!isLoading && totalPages > 1 && (
          <div className="mt-8">
            <PaginationControls page={page} totalPages={totalPages} onPageChange={handlePageChange} />
          </div>
        )}
      </section>
    </main>
  );
};
