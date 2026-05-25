"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { FAQ_ITEMS } from "../constant";

function FAQItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-[#ede8df] last:border-0">
      <button
        type="button"
        className="flex w-full items-center justify-between py-5 text-left"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="pr-6 text-base font-semibold text-[#2B2B2B]">{question}</span>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-[#FA8613] transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>
      {isOpen && (
        <div className="pb-5 text-sm leading-7 text-[#6B6B6B]">{answer}</div>
      )}
    </div>
  );
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  function toggle(index: number) {
    setOpenIndex((prev) => (prev === index ? null : index));
  }

  return (
    <section className="bg-[#faf8f5] py-16 md:py-20 px-4">
      <div className="max-w-263 mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-[#2B2B2B] text-3xl md:text-4xl font-bold leading-tight mb-4">
            Frequently Asked Questions{" "}
            <span className="text-[#FA8613]">(FAQ)</span>
          </h2>
          <p className="text-[#6B6B6B] text-base md:text-lg max-w-lg mx-auto">
            Temukan jawaban untuk pertanyaan umum tentang Boundless dan layanan kami.
          </p>
        </div>

        <div className="max-w-3xl mx-auto rounded-2xl border border-[#ede8df] bg-white px-6 md:px-10">
          {FAQ_ITEMS.map((item, index) => (
            <FAQItem
              key={item.question}
              question={item.question}
              answer={item.answer}
              isOpen={openIndex === index}
              onToggle={() => toggle(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
