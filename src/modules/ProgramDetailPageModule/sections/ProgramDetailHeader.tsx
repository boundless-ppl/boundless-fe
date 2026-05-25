import Link from "next/link";
import { ArrowLeft, ExternalLink, GraduationCap } from "lucide-react";
import type { ProgramDetail } from "@/lib/api-types";

type Props = {
  program: ProgramDetail;
};

function normalizeExternalUrl(value?: string) {
  const raw = (value ?? "").trim();
  if (!raw) return null;

  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export const ProgramDetailHeader = ({ program }: Props) => {
  const programUrl = normalizeExternalUrl(program.program_url);
  const universityUrl = normalizeExternalUrl(program.universitas.website);

  return (
    <div className="space-y-4">
      <Link
        href="/program"
        className="inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-gray-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Program Hub
      </Link>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-500">
                {program.universitas.negara}
              </span>
              <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-700">
                {program.jenjang}
              </span>
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {program.bahasa}
              </span>
            </div>

            <h1 className="text-2xl font-bold leading-snug text-gray-900">{program.nama}</h1>
            <p className="mt-1 text-sm font-medium text-gray-500">{program.universitas.nama}</p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
            <GraduationCap className="h-7 w-7 text-[#f58a1f]" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-50 pt-5">
          {programUrl && (
            <a
              href={programUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#f58a1f] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#dd7611]"
            >
              <ExternalLink className="h-4 w-4" />
              Website Program
            </a>
          )}

          {universityUrl && (
            <a
              href={universityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:border-orange-200 hover:text-[#f58a1f]"
            >
              <ExternalLink className="h-4 w-4" />
              Website Universitas
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
