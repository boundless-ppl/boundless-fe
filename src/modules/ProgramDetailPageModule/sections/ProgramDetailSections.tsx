import { CalendarDays, CheckCircle2, Gift, Globe2, Link2, ListChecks } from "lucide-react";
import type { ProgramDetail } from "@/lib/api-types";
import { LoginToUnlockOverlay } from "@/components/LoginToUnlockOverlay";

type Props = {
  program: ProgramDetail;
  isLocked?: boolean;
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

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

function uniq(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

export const ProgramDetailSections = ({ program, isLocked = false }: Props) => {
  const requirements = uniq(program.funding.flatMap((funding) => funding.persyaratan ?? []));
  const benefits = uniq(program.funding.flatMap((funding) => funding.benefit ?? []));
  const universityUrl = normalizeExternalUrl(program.universitas.website);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50">
            <CalendarDays className="h-4 w-4 text-[#f58a1f]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Timeline & Deadline</p>
        </div>

        {program.admission_paths.length === 0 ? (
          <p className="text-sm text-slate-600">Timeline belum tersedia.</p>
        ) : (
          <div className="space-y-3">
            {program.admission_paths.map((admission) => {
              const registrationUrl = normalizeExternalUrl(admission.website_url);

              return (
                <div
                  key={admission.admission_id}
                  className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                >
                  <p className="text-sm font-semibold text-gray-900">{admission.nama}</p>
                  <p className="mt-1 text-sm text-gray-600">
                    Intake: {admission.intake} | Deadline: {formatDate(admission.deadline)}
                  </p>
                  {admission.requires_supervisor && (
                    <p className="mt-1 text-xs font-medium text-amber-700">Membutuhkan supervisor</p>
                  )}
                  <div className="mt-2">
                    {registrationUrl ? (
                      <a
                        href={registrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f58a1f] hover:text-[#dd7611]"
                      >
                        <Link2 className="h-4 w-4" />
                        Link pendaftaran
                      </a>
                    ) : (
                      <p className="text-xs text-gray-400">Link pendaftaran belum tersedia.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        {isLocked && <LoginToUnlockOverlay />}
        <div className={isLocked ? "pointer-events-none select-none blur-[6px]" : ""}>
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50">
              <ListChecks className="h-4 w-4 text-blue-500" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Requirements</p>
          </div>

          {requirements.length === 0 ? (
            <p className="text-sm text-slate-600">Persyaratan belum tersedia.</p>
          ) : (
            <ul className="space-y-2.5">
              {requirements.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-500">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-6 text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        {isLocked && <LoginToUnlockOverlay />}
        <div className={isLocked ? "pointer-events-none select-none blur-[6px]" : ""}>
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-50">
              <Gift className="h-4 w-4 text-green-500" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Benefits</p>
          </div>

          {benefits.length === 0 ? (
            <p className="text-sm text-slate-600">Benefit belum tersedia.</p>
          ) : (
            <ul className="space-y-2.5">
              {benefits.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                  <span className="text-sm leading-6 text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50">
            <Globe2 className="h-4 w-4 text-[#f58a1f]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">University</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-900">{program.universitas.nama}</p>
          <p className="mt-1 text-sm text-gray-600">
            {program.universitas.kota}, {program.universitas.negara}
          </p>
          {program.universitas.ranking !== null && (
            <p className="mt-1 text-sm text-gray-600">Ranking: #{program.universitas.ranking}</p>
          )}

          {universityUrl && (
            <a
              href={universityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#f58a1f] hover:text-[#dd7611]"
            >
              <Link2 className="h-4 w-4" />
              Website universitas
            </a>
          )}
        </div>
      </section>
    </div>
  );
};
