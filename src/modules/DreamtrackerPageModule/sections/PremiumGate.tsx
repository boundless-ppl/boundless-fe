import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  Sparkles,
} from "lucide-react";

const MOCK_STATS = [
  { label: "Total Aplikasi", value: "4", icon: FileText, iconBg: "bg-blue-50", iconColor: "text-blue-500", valueColor: "text-blue-600", border: "border-blue-100" },
  { label: "Belum Lengkap", value: "2", icon: Clock, iconBg: "bg-orange-50", iconColor: "text-orange-400", valueColor: "text-orange-500", border: "border-orange-100" },
  { label: "Selesai", value: "1", icon: CheckCircle2, iconBg: "bg-green-50", iconColor: "text-green-500", valueColor: "text-green-600", border: "border-green-100" },
  { label: "Deadline Mendekat", value: "1", icon: AlertTriangle, iconBg: "bg-red-50", iconColor: "text-red-400", valueColor: "text-red-500", border: "border-red-100" },
];

const MOCK_UNIVERSITIES = [
  { name: "University of Melbourne", program: "Master of CS", pct: 80, active: true },
  { name: "NUS Singapore", program: "M.Sc. Computer Science", pct: 45, active: false },
  { name: "TU Delft", program: "MSc Data Science", pct: 20, active: false },
];

const MOCK_SCHOLARSHIPS = [
  { name: "Australia Awards", uni: "University of Melbourne", pct: 60 },
  { name: "LPDP", uni: "NUS Singapore", pct: 30 },
];

const MOCK_MILESTONES = [
  { label: "Research Program", done: true },
  { label: "Siapkan Dokumen", done: true },
  { label: "Submit Aplikasi", done: false },
  { label: "Interview", done: false },
];

const MOCK_REQS = [
  { label: "Transkrip Nilai", status: "UPLOADED" },
  { label: "Surat Rekomendasi", status: "MISSING" },
  { label: "Personal Statement", status: "UPLOADED" },
  { label: "IELTS / TOEFL", status: "MISSING" },
];

export const PremiumGate = () => {
  return (
    <main className="bg-[#faf8f4]">
      <div className="relative min-h-screen overflow-hidden">
        {/* Blur + lock overlay — covers stats + main panel */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-start pt-40 bg-white/60 backdrop-blur-[2px] px-4 py-8 sm:px-6">
          <div className="mx-4 w-full max-w-xl rounded-3xl border border-[#eadfce] bg-white p-6 sm:p-8 text-center shadow-[0_18px_40px_rgba(31,31,31,0.10)] pointer-events-auto" style={{ maxHeight: "calc(100vh - 2rem)", overflowY: "auto" }}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff5ea]">
              <Lock className="h-6 w-6 text-[#f58a1f]" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-[#1f2937]">
              Dreamtracker hanya untuk pengguna premium
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#6b7280]">
              Upgrade ke premium untuk melacak progress aplikasi, mengelola dokumen, dan memantau deadline — semua dalam satu tempat.
            </p>
            <ul className="mt-8 space-y-2 text-left">
              {[
                "Lacak kelengkapan dokumen per universitas",
                "Pantau milestone aplikasi secara real-time",
                "Kelola beasiswa & pendanaan dalam satu dashboard"
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-[#1f2937]">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#f58a1f]" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/payment"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#f58a1f] px-6 py-3 text-sm font-semibold text-white hover:bg-[#dd7611] transition-colors"
            >
              <Award className="h-4 w-4" />
              Subscribe Now
            </Link>
          </div>
        </div>

      {/* Stats bar preview */}
      <div className="bg-[#faf8f4] px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MOCK_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className={`flex items-center gap-4 rounded-2xl border bg-white px-5 py-4 shadow-sm ${stat.border}`}
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}>
                    <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      {stat.label}
                    </p>
                    <p className={`text-2xl font-bold leading-tight ${stat.valueColor}`}>
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main panel preview */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Blurred content beneath */}
        <div className="flex flex-col gap-6 lg:flex-row select-none" aria-hidden="true">
          {/* Sidebar mock */}
          <aside className="w-full lg:w-56 shrink-0">
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
                Universitas
              </p>
              <ul className="space-y-1 mb-3">
                {MOCK_UNIVERSITIES.map((u) => (
                  <li
                    key={u.name}
                    className={`rounded-lg px-3 py-2 ${u.active ? "bg-[#f58a1f] text-white" : "text-gray-500"}`}
                  >
                    <p className="text-sm font-semibold truncate">{u.name}</p>
                    <p className={`text-xs truncate ${u.active ? "text-orange-100" : "text-gray-400"}`}>
                      {u.program}
                    </p>
                    <p className={`text-[10px] ${u.active ? "text-orange-100" : "text-gray-400"}`}>
                      {u.pct}% selesai
                    </p>
                  </li>
                ))}
              </ul>
              <div className="my-3 border-t border-gray-100" />
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
                Beasiswa
              </p>
              <ul className="space-y-1">
                {MOCK_SCHOLARSHIPS.map((s) => (
                  <li key={s.name} className="rounded-lg px-3 py-2 text-gray-500">
                    <p className="text-sm font-semibold truncate">{s.name}</p>
                    <p className="text-xs truncate text-gray-400">{s.uni}</p>
                    <p className="text-[10px] text-gray-400">{s.pct}% selesai</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Main panel mock */}
          <div className="flex-1 min-w-0 space-y-4">
            {/* University header card */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">
                Universitas
              </p>
              <h3 className="text-xl font-bold text-[#1f2937]">University of Melbourne</h3>
              <p className="text-sm text-gray-500">Master of Computer Science · Australia</p>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-gray-400">
                  <span>Progress</span>
                  <span className="font-semibold text-[#f58a1f]">80%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-100">
                  <div className="h-2 rounded-full bg-[#f58a1f]" style={{ width: "80%" }} />
                </div>
              </div>

              {/* Milestones */}
              <div className="mt-5 flex items-center gap-2">
                {MOCK_MILESTONES.map((m, i) => (
                  <div key={m.label} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold ${
                        m.done
                          ? "border-[#f58a1f] bg-[#f58a1f] text-white"
                          : "border-gray-200 bg-white text-gray-400"
                      }`}
                    >
                      {i + 1}
                    </div>
                    <p className="text-center text-[10px] leading-tight text-gray-400">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents card */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <p className="mb-3 text-sm font-semibold text-[#1f2937]">Dokumen Aplikasi</p>
              <div className="space-y-2">
                {MOCK_REQS.map((r) => (
                  <div
                    key={r.label}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-[#fafafa] px-4 py-3"
                  >
                    <span className="text-sm text-gray-700">{r.label}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        r.status === "UPLOADED"
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-500"
                      }`}
                    >
                      {r.status === "UPLOADED" ? "Terunggah" : "Belum ada"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>{/* end relative wrapper */}
    </main>
  );
};
