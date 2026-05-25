"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { getProgramById } from "@/features/programhub/services/program.service";
import type { ProgramDetail } from "@/lib/api-types";
import { useAuth } from "@/lib/auth-context";
import { ProgramDetailHeader } from "./sections/ProgramDetailHeader";
import { ProgramDetailSections } from "./sections/ProgramDetailSections";

type Props = {
  programId: string;
};

export const ProgramDetailPageModule = ({ programId }: Props) => {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [program, setProgram] = useState<ProgramDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProgramDetail() {
      setIsLoading(true);
      setIsNotFound(false);
      try {
        const data = await getProgramById(programId, { signal: controller.signal });
        setProgram(data);
      } catch {
        if (!controller.signal.aborted) {
          setIsNotFound(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchProgramDetail();

    return () => controller.abort();
  }, [programId]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#faf8f4]">
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
          <div className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6">
            <div className="h-5 w-28 rounded bg-gray-100" />
            <div className="mt-3 h-7 w-2/3 rounded bg-gray-100" />
            <div className="mt-2 h-4 w-1/2 rounded bg-gray-100" />
            <div className="mt-5 h-10 w-56 rounded-xl bg-gray-100" />
          </div>
          {[1, 2, 3].map((value) => (
            <div key={value} className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6">
              <div className="mb-4 h-4 w-32 rounded bg-gray-100" />
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-gray-100" />
                <div className="h-3 w-5/6 rounded bg-gray-100" />
                <div className="h-3 w-4/6 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-5 w-5 animate-spin text-[#f58a1f]" />
        </div>
      </main>
    );
  }

  if (isNotFound || !program) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f4]">
        <div className="mx-auto max-w-md rounded-3xl border border-[#eadfce] bg-white p-8 text-center shadow-[0_18px_40px_rgba(31,31,31,0.06)]">
          <h1 className="text-xl font-semibold text-gray-800">Program tidak ditemukan</h1>
          <p className="mt-2 text-sm text-gray-500">
            Program yang kamu cari tidak tersedia atau sudah tidak aktif.
          </p>
          <Link
            href="/program"
            className="mt-6 inline-flex rounded-xl bg-[#f58a1f] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#dd7611]"
          >
            Lihat Semua Program
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf8f4]">
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8 sm:px-6 lg:px-8">
        <ProgramDetailHeader program={program} />
        <ProgramDetailSections program={program} isLocked={isAuthLoading || !isAuthenticated} />
      </div>
    </main>
  );
};
