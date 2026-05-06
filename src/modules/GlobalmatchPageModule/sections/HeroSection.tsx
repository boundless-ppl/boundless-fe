"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Globe2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { UploadModal } from "../components/UploadModal/index";
import { ExampleOutputSection } from "./ExampleOutputSection";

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

      <section className="px-4 md:px-6">
        <ExampleOutputSection onOpenModal={() => setIsModalOpen(true)} />
      </section>

      <UploadModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </section>
  );
};
