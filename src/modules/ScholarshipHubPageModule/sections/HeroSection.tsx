import { Plane } from "lucide-react";

export const HeroSection = () => {
  return (
    <section className="px-4 pt-16 pb-6 text-center md:px-6 md:pt-14 md:pb-8">
      <h1 className="text-4xl font-bold md:text-5xl">
        <span
          className="bg-gradient-to-r from-[#f58a1f] via-[#f9a84d] to-[#fbbf24] bg-clip-text text-transparent"
          style={{ WebkitTextStroke: "1px rgba(245,138,31,0.3)" }}
        >
          Fly High with Boundless
        </span>
      </h1>
      <p className="mx-auto mt-2 max-w-lg text-base text-[#6b7280]">
        We provide scholarships to help you fly beyond borders and{" "}
        <span className="inline-flex items-center gap-1 font-medium text-[#f58a1f]">
          go global
          <Plane className="h-3.5 w-3.5 -rotate-12" />
        </span>
        . Your dream of studying abroad starts here.
      </p>
    </section>
  );
};
