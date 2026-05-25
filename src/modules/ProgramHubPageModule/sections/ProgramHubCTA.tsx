"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const PHRASES = [
  "Temukan program S2 yang paling cocok",
  "Bandingkan universitas dan deadline dengan cepat",
  "Mulai strategi aplikasi kamu bersama Globalmatch AI",
];
const TYPING_SPEED = 60;
const DELETING_SPEED = 32;
const PAUSE_AFTER_TYPE = 2200;
const PAUSE_AFTER_DELETE = 420;

export const ProgramHubCTA = () => {
  const [displayed, setDisplayed] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = PHRASES[phraseIndex % PHRASES.length];

    if (!isDeleting && displayed === current) {
      const timeout = setTimeout(() => setIsDeleting(true), PAUSE_AFTER_TYPE);
      return () => clearTimeout(timeout);
    }

    if (isDeleting && displayed === "") {
      const timeout = setTimeout(() => {
        setPhraseIndex((index) => (index + 1) % PHRASES.length);
        setIsDeleting(false);
      }, PAUSE_AFTER_DELETE);
      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(() => {
      setDisplayed(
        isDeleting ? current.slice(0, displayed.length - 1) : current.slice(0, displayed.length + 1),
      );
    }, isDeleting ? DELETING_SPEED : TYPING_SPEED);

    return () => clearTimeout(timeout);
  }, [displayed, isDeleting, phraseIndex]);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="relative min-h-[280px] overflow-hidden rounded-[32px] px-6 py-16 sm:px-8">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/dunia.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FA8613]/80 via-[#fcae61]/70 to-[#FA8613]/90" />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <h1 className="mt-3 min-h-[1.5em] text-3xl font-bold tracking-tight text-white md:text-5xl">
            {displayed}
            <span aria-hidden="true" className="animate-pulse">|</span>
          </h1>

          <p className="mt-4 text-base leading-7 text-white/90 sm:text-xl">
            Analisis profilmu untuk menemukan program yang paling relevan, lengkap dengan peluang
            masuk dan rekomendasi langkah berikutnya.
          </p>

          <div className="mt-8">
            <Link
              href="/globalmatch"
              className="inline-block rounded-xl border border-white/30 bg-white/20 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/30 sm:text-base"
            >
              Coba Globalmatch AI
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
