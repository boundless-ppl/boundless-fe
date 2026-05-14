import Image from "next/image";
import { Globe, Plane } from "lucide-react";

export const HeroSection = () => {
  return (
    <section className="relative overflow-hidden px-4 py-8 md:py-10">
      {/* Background — soft warm wash */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(120deg, #fff3e6 0%, #ffe0b8 60%, #ffd4a0 100%)",
        }}
      />

      {/* World map overlay */}
      <div className="absolute inset-0 flex items-center justify-end opacity-[0.07]">
        <Image
          src="/dunia.png"
          alt=""
          width={900}
          height={450}
          quality={80}
          className="w-2/3 object-cover"
          aria-hidden="true"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        {/* Badge */}
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#f58a1f]/30 bg-[#f58a1f]/10 px-3 py-1">
          <Globe className="h-3 w-3 text-[#f58a1f]" />
          <span className="text-xs font-semibold uppercase tracking-widest text-[#f58a1f]">
            Scholarship Hub
          </span>
        </div>

        {/* Main heading */}
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#1f2937] sm:text-4xl md:text-5xl">
          Fly High with{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: "linear-gradient(90deg, #e07800 0%, #f58a1f 100%)",
            }}
          >
            Boundless
          </span>
        </h1>

        {/* Subheading */}
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base">
          We provide scholarships to help you{" "}
          <span className="font-medium text-gray-700">fly</span> beyond borders and{" "}
          <span className="inline-flex items-center gap-1 font-medium text-[#f58a1f]">
            go global
            <Plane className="h-3.5 w-3.5 -rotate-12" />
          </span>
          . Your dream of studying abroad starts here.
        </p>
      </div>
    </section>
  );
};
