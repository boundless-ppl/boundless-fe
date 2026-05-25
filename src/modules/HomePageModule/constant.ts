import { GraduationCap, Sparkles, Target, Zap } from "lucide-react";

export type FeatureStatus = 'in-development' | 'coming-soon' | 'live';

export const FEATURE_FLAGS = {
  SHOW_PRICING: true,
};

export const FEATURES = [
    {
      title: "Scholarship Hub",
      description: "Lihat, saring, dan akses daftar lengkap beasiswa S2 dari satu sumber yang terpercaya.",
      icon: GraduationCap
    },
    {
      title: "Globalmatch AI", 
      description: "Dapatkan rekomendasi universitas dan bidang studi yang dipersonalisasi berdasarkan profil akademik Anda dengan dukungan AI.",
      icon: Sparkles
    },
    {
      title: "Dreamtracker",
      description: "Kelola seluruh pendaftaran beasiswa, tenggat waktu, dan progres Anda dalam satu dashboard yang terorganisir.",
      icon: Target
    },
    {
      title: "Auto-Fill",
      description: "Hemat waktu dengan mengisi formulir pendaftaran secara otomatis menggunakan data profil yang telah tersimpan.",
      icon: Zap
    }
  ];

export const FEATURE_STEPS = [
  {
    title: "Scholarship Hub",
    description: "View, filter, and access a complete list of Master's degree scholarships from a single, trustworthy source. Say goodbye to 50 open tabs.",
    bgColor: "bg-blue-600",
    accentColor: "border-blue-500",
    illustration: "/SCHOLARSHIP_HUB.jpg",
    status: "coming-soon" as FeatureStatus
  },
  {
    title: "Globalmatch AI",
    description: "Upload your CV and academic records to get AI-powered personalized recommendations of universities and topics tailored to your profile.",
    bgColor: "bg-violet-600",
    accentColor: "border-violet-500",
    illustration: "/SCHOLARSHIP_MATCHER.jpg",
    status: "live" as FeatureStatus
  },
  {
    title: "Dreamtracker",
    description: "Track all your scholarship applications, deadlines, and progress in one organized dashboard. Never miss a deadline again.",
    bgColor: "bg-emerald-600",
    accentColor: "border-emerald-500",
    illustration: "/DREAMTRACKER.jpg",
    status: "live" as FeatureStatus
  },
  {
    title: "Auto-Fill",
    description: "Save time by automatically populating application forms with your stored profile data. Apply to multiple scholarships faster.",
    bgColor: "bg-orange-600",
    accentColor: "border-orange-500",
    illustration: "/BONBON_AI.jpg",
    status: "coming-soon" as FeatureStatus
  }
];

export const FEATURES_NEW = [
  {
    title: "Akses GlobalMatch AI Tanpa Batas",
    description: "Dapatkan rekomendasi universitas yang dipersonalisasi berdasarkan profilmu, tanpa batasan penggunaan.",
    status: "live" as FeatureStatus,
    featureKey: "globalmatch-ai"
  },
  {
    title: "Dashboard Verifikasi Dokumen",
    description: "Unggah dan verifikasi semua dokumen pentingmu di satu tempat yang aman.",
    status: "live" as FeatureStatus,
    featureKey: "dreamtracker"
  },
  {
    title: "Pengisian Formulir Universitas Massal",
    description: "Isi formulir aplikasi ke banyak universitas sekaligus. Hemat waktu berjam-jam.",
    status: "coming-soon" as FeatureStatus,
    featureKey: "auto-fill"
  },
];

export const PLAN_FEATURES = [
  "GlobalMatch AI tanpa batas",
  "Dashboard verifikasi dokumen",
  "Pengisian formulir universitas massal",
  "Akses semua fitur baru",
];

export const FAQ_ITEMS = [
  {
    question: "Apa perbedaan paket langganan yang tersedia?",
    answer:
      "Setiap paket memberikan akses penuh ke semua fitur aktif Boundless, termasuk Globalmatch AI tanpa batas, Dashboard Dreamtracker, dan Scholarship Hub. Perbedaannya hanya pada durasi langganan: semakin panjang durasinya, semakin hemat biaya per bulannya.",
  },
  {
    question: "Apakah ada uji coba gratis sebelum berlangganan?",
    answer:
      "Saat ini Boundless masih dalam fase awal, dan beberapa fitur dasar dapat dicoba tanpa langganan. Untuk akses penuh ke semua fitur premium seperti Dreamtracker, kamu perlu berlangganan.",
  },
  {
    question: "Bagaimana cara membatalkan atau mengubah langganan?",
    answer:
      "Untuk pertanyaan terkait pembatalan atau perubahan paket langganan, kamu bisa menghubungi tim dukungan kami melalui WhatsApp di +62 878-7414-4135. Tim kami akan membantu prosesnya dalam waktu 1×24 jam.",
  },
  {
    question: "Apakah data pribadi dan dokumen saya aman?",
    answer:
      "Keamanan data adalah prioritas utama kami. Semua dokumen yang kamu unggah (CV, transkrip) dienkripsi dan hanya digunakan untuk keperluan analisis Globalmatch AI. Kami tidak menjual atau membagikan data pribadimu kepada pihak ketiga.",
  }
];
