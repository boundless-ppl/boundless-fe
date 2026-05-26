import Link from "next/link";
import { Plane, Sparkles } from "lucide-react";

export const HeroSection = () => {
  return (
    <section className="px-4 pt-16 pb-2 text-center md:px-6 md:pt-14 md:pb-2">
      <h1 className="text-4xl font-bold md:text-5xl">
        <span
          className="bg-gradient-to-r from-[#f58a1f] via-[#f9a84d] to-[#fbbf24] bg-clip-text text-transparent"
          style={{ WebkitTextStroke: "1px rgba(245,138,31,0.3)" }}
        >
          Temukan Beasiswa S2 Impianmu
        </span>
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-base text-[#6b7280]">
        Temukan beasiswa yang membantumu melampaui batas dan{" "}
        <span className="inline-flex items-center gap-1 font-medium text-[#f58a1f]">
          mendunia
          <Plane className="h-3.5 w-3.5 -rotate-12" />
        </span>
        . Wujudkan impianmu kuliah ke luar negeri dari sini.
      </p>
      <div className="mt-5">
        <Link
          href="/globalmatch"
          prefetch={false}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#f58a1f]/40 px-4 py-1.5 text-xs font-medium text-[#f58a1f] transition-colors hover:bg-[#f58a1f]/5"
        >
          <Sparkles className="h-3 w-3" />
          Coba Globalmatch AI
        </Link>
      </div>
    </section>
  );
};
