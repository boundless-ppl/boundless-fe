import Link from "next/link";

export const PremiumGate = () => {
  return (
    <main className="min-h-screen bg-[#faf8f4] px-4 py-10 md:px-8 lg:px-16">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#eadfce] bg-white p-8 text-center shadow-[0_18px_40px_rgba(31,31,31,0.06)]">
        <h1 className="text-2xl font-semibold text-[#1f2937]">
          Dreamtracker hanya untuk pengguna premium
        </h1>
        <p className="mt-3 text-sm leading-7 text-[#6b7280]">
          Upgrade ke premium untuk membuka fitur Dreamtracker dan memantau progress
          aplikasi Anda secara lengkap.
        </p>
        <Link
          href="/payment"
          className="mt-6 inline-flex rounded-2xl bg-[#f58a1f] px-6 py-3 text-sm font-semibold text-white hover:bg-[#dd7611]"
        >
          Subscribe Now
        </Link>
      </div>
    </main>
  );
};
