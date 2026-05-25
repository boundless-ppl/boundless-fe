import Link from "next/link";
import { Calendar, Globe, GraduationCap, Languages } from "lucide-react";
import type { ProgramListItem } from "@/lib/api-types";

type Props = {
  program: ProgramListItem;
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function getDeadlineStatus(deadline: string): {
  label: string;
  bg: string;
  text: string;
  border: string;
} {
  const today = new Date();
  const deadlineDate = new Date(deadline);
  const daysLeft = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (daysLeft <= 14) {
    return {
      label: `${daysLeft} hari lagi`,
      bg: "bg-red-50",
      text: "text-red-600",
      border: "border-red-200",
    };
  }
  if (daysLeft <= 60) {
    return {
      label: `${daysLeft} hari lagi`,
      bg: "bg-amber-50",
      text: "text-amber-600",
      border: "border-amber-200",
    };
  }
  return {
    label: formatDate(deadline),
    bg: "bg-green-50",
    text: "text-green-600",
    border: "border-green-200",
  };
}

export const ProgramCard = ({ program }: Props) => {
  const deadlineStatus = getDeadlineStatus(program.earliest_deadline);
  const negara = program.universitas.negara?.trim();
  const jenjang = program.jenjang?.trim();
  const bahasa = program.bahasa?.trim();
  const universityName = program.universitas.nama?.trim();
  const combinedTitle = universityName ? `${program.nama} @ ${universityName}` : program.nama;
  const hasTags = Boolean(negara || jenjang || bahasa);

  return (
    <article className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:border-orange-200 hover:shadow-[0_8px_24px_rgba(245,138,31,0.08)]">
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-gray-900 transition-colors group-hover:text-[#f58a1f]">
          {combinedTitle}
        </h3>
      </div>

      {hasTags && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {negara && (
            <span className="inline-flex items-center gap-1 rounded-full border border-gray-100 bg-gray-50 px-2.5 py-1 text-xs text-gray-500">
              <Globe className="h-3 w-3" />
              {negara}
            </span>
          )}
          {jenjang && (
            <span className="inline-flex items-center gap-1 rounded-full border border-gray-100 bg-gray-50 px-2.5 py-1 text-xs text-gray-500">
              <GraduationCap className="h-3 w-3" />
              {jenjang}
            </span>
          )}
          {bahasa && (
            <span className="inline-flex items-center gap-1 rounded-full border border-gray-100 bg-gray-50 px-2.5 py-1 text-xs text-gray-500">
              <Languages className="h-3 w-3" />
              {bahasa}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-50 pt-4">
        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${deadlineStatus.bg} ${deadlineStatus.text} ${deadlineStatus.border}`}
        >
          <Calendar className="h-3 w-3" />
          {deadlineStatus.label}
        </div>

        <Link
          href={`/program/${program.program_id}`}
          className="shrink-0 rounded-xl bg-[#f58a1f] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#dd7611]"
        >
          Lihat Detail
        </Link>
      </div>
    </article>
  );
};
