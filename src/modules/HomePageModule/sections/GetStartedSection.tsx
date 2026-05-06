"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const TYPING_SPEED_MS = 42;
const HOLD_MS = 1400;
const ERASE_SPEED_MS = 24;

export const GetStartedSection = () => {
  const concerns = useMemo(
    () => [
      "Universitas mana yang cocok untuk profilku?",
      "Bagaimana cara menyusun roadmap beasiswa dari sekarang?",
      "Dokumen apa saja yang perlu disiapkan dan kapan deadlinenya?",
      "Bagaimana shortlist kampus yang realistis dengan budgetku?",
    ],
    []
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [isErasing, setIsErasing] = useState(false);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const current = concerns[activeIndex] ?? "";

    if (!isErasing && typedText.length < current.length) {
      timeoutId = setTimeout(() => {
        setTypedText(current.slice(0, typedText.length + 1));
      }, TYPING_SPEED_MS);
    } else if (!isErasing && typedText.length === current.length) {
      timeoutId = setTimeout(() => {
        setIsErasing(true);
      }, HOLD_MS);
    } else if (isErasing && typedText.length > 0) {
      timeoutId = setTimeout(() => {
        setTypedText(current.slice(0, typedText.length - 1));
      }, ERASE_SPEED_MS);
    } else if (isErasing && typedText.length === 0) {
      timeoutId = setTimeout(() => {
        setIsErasing(false);
        setActiveIndex((prev) => (prev + 1) % concerns.length);
      }, 0);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [activeIndex, concerns, isErasing, typedText]);

  return (
    <section
      className="relative overflow-hidden px-4 py-12 md:py-16"
      style={{ background: "linear-gradient(180deg, #FFF 0%, #FFF3E6 100%)" }}
    >
      <Image
        src="/dunia.png"
        alt="World Map"
        width={800}
        height={400}
        quality={100}
        className="pointer-events-none absolute bottom-0 left-1/2 z-0 w-full max-w-3xl -translate-x-1/2 opacity-30 md:opacity-100"
      />

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Image
            src="/boundless.png"
            alt="Boundless Logo"
            width={449}
            height={128}
            quality={100}
            className="mb-6 w-56 md:w-72 h-auto"
          />
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-[#1f2937] leading-tight">
            Membuka Jalan untuk <span className="text-[#f58a1f]">Study Abroad</span>
          </h1>
          <div className="mt-7 flex items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center rounded-md bg-[linear-gradient(180deg,#4479B2_0%,#669DD9_100%)] px-6 py-3 text-sm font-bold text-white shadow-[0px_2px_4px_0px_#00000040] transition-all duration-200 hover:scale-105 hover:shadow-[0px_4px_12px_0px_#4479B280]"
            >
              Mulai
            </Link>
          </div>
        </div>

        <div className="flex justify-start md:justify-end">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#f2e6d9] bg-[#fff5ea] text-sm font-semibold text-[#f58a1f] shadow-[0_8px_18px_rgba(245,138,31,0.18)]">
              B
            </div>
            <div className="relative w-65 rounded-2xl border border-[#f2e6d9] bg-white/90 px-5 py-4 shadow-[0_16px_32px_rgba(31,31,31,0.08)] backdrop-blur sm:w-[320px] md:w-105">
              <span className="absolute -left-2 top-6 h-4 w-4 rotate-45 border-l border-b border-[#f2e6d9] bg-white/90" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f58a1f]">
                Questions we can answer
              </p>
              <p className="mt-3 min-h-14 text-lg md:text-xl font-medium text-[#1f2937]">
                “{typedText}”
                <span className="ml-0.5 inline-block w-2 translate-y-0.5 animate-pulse bg-[#f58a1f]">
                  &nbsp;
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
