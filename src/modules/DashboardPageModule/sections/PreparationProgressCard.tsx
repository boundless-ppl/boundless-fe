"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

const STEPS = [
  {
    label: "Upload CV di Globalmatch AI",
    description: "Dapatkan rekomendasi universitas yang dipersonalisasi",
    href: "/globalmatch",
    cta: "Mulai",
  },
  {
    label: "Temukan beasiswa yang cocok",
    description: "Jelajahi ratusan beasiswa S2 di Scholarship Hub",
    href: "/scholarship",
    cta: "Jelajahi",
  },
  {
    label: "Lengkapi dokumen di Dreamtracker",
    description: "Pantau dan verifikasi semua dokumen aplikasimu",
    href: "/dreamtracker",
    cta: "Buka",
  },
];

export const PreparationProgressCard = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="rounded-[28px] border border-[#eadfce] bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#6b7280]">Persiapan kamu</p>
          <h2 className="mt-0.5 text-lg font-semibold text-[#1f2937]">
            Mulai perjalanan studi abroadmu
          </h2>
        </div>
        <span className="text-xs font-medium text-[#f58a1f]">3 langkah</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <div
            key={step.label}
            className="flex items-start gap-3 rounded-2xl border border-[#f3ece0] bg-[#faf8f5] p-4"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#f58a1f] mt-0.5">
              <span className="text-[11px] font-bold text-[#f58a1f]">{index + 1}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1f2937]">{step.label}</p>
              <p className="mt-0.5 text-xs leading-5 text-[#6b7280]">{step.description}</p>
              <Link
                href={step.href}
                className="mt-2 inline-flex text-xs font-semibold text-[#f58a1f] hover:underline"
              >
                {step.cta} →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
