import { Award, GraduationCap, ShieldCheck, Target } from "lucide-react";
import { type ComponentType } from "react";

export const REGIONS = [
  "Asia",
  "Europe",
  "North America",
  "South America",
  "Africa",
  "Oceania",
];

export const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Germany",
  "Singapore",
  "Japan",
  "Australia",
  "Malaysia",
  "Canada",
];

export const FIELDS_OF_STUDY = [
  "Computer Science",
  "Data Science",
  "Artificial Intelligence",
  "Business Administration",
  "Engineering",
  "Social Sciences",
  "Natural Sciences",
  "Arts & Humanities",
];

export const EDUCATION_LEVELS = [
  // { label: "S1/Bachelor", value: "bachelor" },
  { label: "S2/Master", value: "master" },
  // { label: "S3/PhD", value: "phd" },
];

export const LANGUAGES = [
  "English",
  "German",
  "French",
  "Spanish",
  "Dutch",
  "Swedish",
  "Korean",
  "Japanese",
];

export const BUDGET_PREFERENCES = [
  { label: "No preference", value: "none" },
  { label: "Free tuition", value: "free" },
  { label: "Under $5,000/year", value: "under-5k" },
  { label: "Under $10,000/year", value: "under-10k" },
  { label: "Under $20,000/year", value: "under-20k" },
];

export const SCHOLARSHIP_TYPES = [
  { label: "Fully-funded", value: "fully-funded" },
  { label: "Partial scholarship", value: "partial" },
  { label: "Merit-based", value: "merit-based" },
  { label: "Need-based", value: "need-based" },
  { label: "No scholarship needed", value: "no-scholarship" },
];

export const START_PERIODS = [
  "Fall 2026",
  "Spring 2027",
  "Fall 2027",
  "Spring 2028",
];

// untuk example output

export const MOCK_RECOMMENDATIONS = [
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
  },
];

export type ScoreBreakdownKey = keyof (typeof MOCK_RECOMMENDATIONS)[number]["score_breakdown"];

export const SCORE_LABELS: Record<ScoreBreakdownKey, string> = {
  academic_fit: "Kecocokan akademik",
  preference_match: "Sesuai preferensimu",
  curriculum_relevance: "Relevansi kurikulum",
  admission_chance: "Peluang diterima",
};

export const SUMMARY_STATS: {
  Icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}[] = [
  { Icon: Award, label: "Program ditemukan", value: "3 rekomendasi" },
  { Icon: Target, label: "Kecocokan terbaik", value: "94% cocok" },
  { Icon: ShieldCheck, label: "Peluang masuk", value: "76%" },
  { Icon: GraduationCap, label: "Spesialisasi kamu", value: "AI, Machine Learning" },
];