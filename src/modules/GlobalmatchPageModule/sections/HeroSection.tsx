"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { UploadModal } from "../components/UploadModal/index";

const MOCK_RECOMMENDATIONS = [
  {
    rank: 1,
    program_name: "Master of Science in Artificial Intelligence",
    university_name: "National University of Singapore (NUS)",
    country: "Singapore",
    fit_score: 94,
    admission_chance_score: 76,
    overall_recommendation_score: 88,
    admission_difficulty: "high" as const,
    score_breakdown: {
      academic_fit: 95,
      preference_match: 92,
      curriculum_relevance: 94,
      admission_chance: 76,
    },
    match_evidence: [
      "IPK 3.7 kamu sesuai dengan standar rata-rata masuk NUS (min. 3.5)",
      "Pengalaman riset ML kamu cocok dengan fokus lab AI NUS",
      "Publikasi tugas akhir kamu memperkuat profil penelitianmu",
    ],
    scholarship: { name: "NUS Research Scholarship", coverage: "Full tuition + SGD 2.000/bln" },
  },
  {
    rank: 2,
    program_name: "MSc Computer Science – AI Track",
    university_name: "Technical University of Munich (TUM)",
    country: "Germany",
    fit_score: 88,
    admission_chance_score: 84,
    overall_recommendation_score: 85,
    admission_difficulty: "moderate" as const,
    score_breakdown: {
      academic_fit: 89,
      preference_match: 86,
      curriculum_relevance: 90,
      admission_chance: 84,
    },
    match_evidence: [
      "Kurikulum TUM sangat relevan dengan minat Deep Learning kamu",
      "IPK kamu memenuhi syarat minimum TUM dengan margin yang baik",
      "Biaya kuliah gratis (Studienbeitrag) cocok dengan preferensi budgetmu",
    ],
    scholarship: null,
  }
];

function getFitTone(score: number) {
  if (score >= 90) return { badge: "bg-emerald-600 text-white", bar: "bg-emerald-500" };
  if (score >= 80) return { badge: "bg-[#f58a1f] text-white", bar: "bg-[#f58a1f]" };
  return { badge: "bg-slate-700 text-white", bar: "bg-slate-600" };
}

function getDifficultyLabel(difficulty: "high" | "moderate" | "low") {
  if (difficulty === "low") return "Relatif mudah";
  if (difficulty === "high") return "Kompetitif";
  return "Menengah";
}

function getDifficultyTone(difficulty: "high" | "moderate" | "low") {
  if (difficulty === "low") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (difficulty === "high") return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function MockRecommendationCard({
  rec,
  dimmed = false,
}: {
  rec: (typeof MOCK_RECOMMENDATIONS)[number];
  dimmed?: boolean;
}) {
  const fitTone = getFitTone(rec.fit_score);
  const scoreLabels: Record<string, string> = {
    academic_fit: "Kecocokan akademik",
    preference_match: "Sesuai preferensimu",
    curriculum_relevance: "Relevansi kurikulum",
    admission_chance: "Peluang diterima",
  };

  return (
    <article
      className={cn(
        "overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_12px_35px_-20px_rgba(15,23,42,0.2)] transition-all",
        dimmed && "opacity-50 pointer-events-none select-none blur-[1px]"
      )}
    >
      <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#fffaf5_0%,#ffffff_48%,#f8fafc_100%)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge className={`rounded-full border-none px-3 py-1 text-xs font-semibold ${fitTone.badge}`}>
                {rec.fit_score}% fit score
              </Badge>
              <Badge className={`rounded-full border px-3 py-1 text-xs font-medium ${getDifficultyTone(rec.admission_difficulty)}`}>
                {getDifficultyLabel(rec.admission_difficulty)}
              </Badge>
              <Badge className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                Pilihan #{rec.rank}
              </Badge>
            </div>
            <h3 className="text-xl font-semibold tracking-tight text-slate-950">{rec.program_name}</h3>
            <p className="mt-1 text-sm font-medium text-slate-700">{rec.university_name} • {rec.country}</p>
          </div>

          <div className="flex gap-3 lg:w-auto">
            <div className="rounded-xl border border-slate-200 bg-white p-3 min-w-[100px]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Skor total</p>
              <p className="mt-1 text-lg font-bold text-slate-950 flex items-center gap-2">
                <Target className="h-4 w-4 text-[#f58a1f]" /> {rec.overall_recommendation_score}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 min-w-[100px]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Peluang</p>
              <p className="mt-1 text-lg font-bold text-slate-950 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> {rec.admission_chance_score}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4">
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#f58a1f]" />
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
                  Kenapa ini cocok buat kamu
                </h4>
              </div>
              <ul className="space-y-2 text-sm leading-6 text-slate-600">
                {rec.match_evidence.map((evidence, idx) => (
                  <li key={idx} className="flex gap-3 items-start">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f58a1f]" />
                    <span>{evidence}</span>
                  </li>
                ))}
              </ul>
            </section>
            
            {rec.scholarship && (
              <section className="rounded-xl border border-orange-200 bg-orange-50/50 p-3 flex items-center justify-between">
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-orange-700">Opsi Beasiswa</h4>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">{rec.scholarship.name}</p>
                </div>
                <Badge variant="outline" className="bg-white text-orange-700 border-orange-200 text-xs">
                  {rec.scholarship.coverage}
                </Badge>
              </section>
            )}
          </div>

          <section className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">Rincian analisis AI</h4>
            <div className="space-y-3">
              {Object.entries(rec.score_breakdown).map(([key, value]) => (
                <div key={key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-600">{scoreLabels[key] ?? key}</span>
                    <span className="font-semibold text-slate-900">{value}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div className={`h-full rounded-full ${fitTone.bar}`} style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}

export const HeroSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBonbonHovered, setIsBonbonHovered] = useState(false);

  return (
    <section className="relative overflow-hidden px-4 pt-16 pb-10 font-sans md:px-6 md:py-14">
      <div className="relative mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold">
            <span
              className="bg-gradient-to-r from-[#f58a1f] via-[#f9a84d] to-[#fbbf24] bg-clip-text text-transparent"
              style={{ WebkitTextStroke: "1px rgba(245,138,31,0.3)" }}
            >
              Globalmatch AI
            </span>
          </h1>
          <p className="mt-2 text-base text-[#6b7280]">
            Unggah profilmu dan dapatkan rekomendasi universitas berdasarkan targetmu
          </p>
        </div>

        <Card className="relative overflow-visible rounded-[28px] border-[#eadfce] bg-white shadow-[0_20px_48px_rgba(31,41,55,0.08)]">
          <div
            className="absolute -top-8 -left-8 md:-top-[60px] md:-left-[60px] z-10 cursor-pointer"
            onMouseEnter={() => setIsBonbonHovered(true)}
            onMouseLeave={() => setIsBonbonHovered(false)}
          >
            <Image
              src={isBonbonHovered ? "/BONBON_MEREM.svg" : "/BONBON_HIHI.svg"}
              alt="Bonbon"
              width={120}
              height={120}
              className="w-32 h-20 md:w-[130px] md:h-[120px] transition-all duration-150"
            />
            {isBonbonHovered && (
              <div className="absolute left-[110px] top-4 md:left-[120px] md:top-8 whitespace-nowrap rounded-2xl rounded-bl-none bg-white border border-[#eadfce] shadow-md px-3 py-2 text-xs font-medium text-[#1f2937]">
                Yuk isi dokumen kamu!
              </div>
            )}
          </div>
          <CardContent className="p-7 md:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="mt-2 text-[26px] font-semibold text-[#1f2937] text-center">
                  Upload CV atau transkrip Anda
                </h2>
              </div>
            </div>

            <p className="text-[15px] leading-7 text-[#6b7280]">
              Anda bisa mulai dengan CV saja, transkrip saja, atau keduanya. Sistem akan memakai dokumen yang tersedia untuk menyusun rekomendasi program yang relevan.
            </p>

            <div className="mt-6 grid gap-3">
              <div className="flex items-start gap-4 rounded-[20px] border border-[#ece4d8] bg-[#fcfaf7] px-4 py-4">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white">
                  <Upload className="h-5 w-5 text-[#f58a1f]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1f2937]">Upload dokumen</h3>
                  <p className="mt-1 text-sm leading-6 text-[#6b7280]">
                    Pilih dokumen yang sudah tersedia sekarang. Anda tidak perlu menunggu CV dan transkrip lengkap dua-duanya.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 rounded-[20px] border border-[#ece4d8] bg-[#fcfaf7] px-4 py-4">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white">
                  <Globe2 className="h-5 w-5 text-[#f58a1f]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1f2937]">Tambahkan preferensi</h3>
                  <p className="mt-1 text-sm leading-6 text-[#6b7280]">
                    Semakin jelas preferensi Anda, semakin terarah shortlist yang dihasilkan.
                  </p>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              onClick={() => setIsModalOpen(true)}
              className={cn(
                "mt-7 h-auto w-full rounded-[22px] bg-[#f58a1f] px-6 py-4 text-left text-[15px] font-semibold text-white transition-all hover:bg-[#dd7611] hover:shadow-lg",
                "flex items-center justify-between gap-3"
              )}
            >
              <span className="flex items-center gap-3">
                <Upload className="h-5 w-5" />
                Mulai upload dokumen
              </span>
              <ArrowRight className="h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mx-auto mt-16 max-w-4xl px-0 md:px-2">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-600 shadow-sm">
            Intip Contoh Hasilnya
          </span>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Satu klik untuk temukan kampus idealmu
          </h2>
          <p className="mt-3 text-base text-slate-500">
            AI kami membedah profilmu dan mencocokkannya dengan ribuan program global.
          </p>
        </div>

        <div className="mb-8 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_60px_-35px_rgba(15,23,42,0.35)]">
          <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#fff8f1_0%,#ffffff_42%,#f8fafc_100%)] p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">Hasil Globalmatch</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Ini program yang paling pas buat kamu
            </h3>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              Berdasarkan CV dan transkrip yang kamu upload — dianalisis secara otomatis.
            </p>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-4 sm:p-8">
            {[
              { icon: <Award className="h-5 w-5" />, label: "Program ditemukan", value: "3 rekomendasi" },
              { icon: <Target className="h-5 w-5" />, label: "Kecocokan terbaik", value: "94% cocok" },
              { icon: <ShieldCheck className="h-5 w-5" />, label: "Peluang masuk", value: "76%" },
              { icon: <GraduationCap className="h-5 w-5" />, label: "Spesialisasi kamu", value: "AI, Machine Learning" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                  {item.icon}
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{item.label}</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative space-y-5">
          <MockRecommendationCard rec={MOCK_RECOMMENDATIONS[0]!} />

          <div className="relative">
            <MockRecommendationCard rec={MOCK_RECOMMENDATIONS[1]!} dimmed />
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[24px] bg-gradient-to-b from-white/10 via-white/80 to-white">
              <div className="flex flex-col items-center gap-4 text-center px-4 mt-8">
                <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center shadow-sm">
                  <Globe2 className="h-6 w-6 text-[#f58a1f]" />
                </div>
                <p className="text-lg font-semibold text-slate-800">
                  Lihat rekomendasi kampus versi kamu!
                </p>
                <Button
                  onClick={() => setIsModalOpen(true)}
                  className="rounded-full bg-[#f58a1f] px-6 py-5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:scale-105 hover:bg-[#dd7611]"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Dokumen Sekarang
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <UploadModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </section>
  );
};
