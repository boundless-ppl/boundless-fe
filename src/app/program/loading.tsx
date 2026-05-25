export default function Loading() {
  return (
    <main className="min-h-screen bg-[#faf8f4]">
      <div className="h-[320px] animate-pulse bg-[radial-gradient(130%_120%_at_0%_0%,#2b2b2b_0%,#161616_46%,#0c0c0c_100%)]" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-10 w-80 animate-pulse rounded bg-gray-200" />
        <div className="mt-4 h-6 w-[520px] animate-pulse rounded bg-gray-200" />

        <div className="mt-8 animate-pulse rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex gap-3">
            <div className="h-10 flex-1 rounded-xl bg-gray-100" />
            <div className="h-10 w-36 rounded-xl bg-gray-100" />
            <div className="h-10 w-36 rounded-xl bg-gray-100" />
            <div className="h-10 w-36 rounded-xl bg-gray-100" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="animate-pulse rounded-[24px] border border-[#dddddd] bg-white p-6">
              <div className="h-8 w-3/4 rounded bg-gray-100" />
              <div className="mt-3 h-6 w-2/3 rounded bg-gray-100" />
              <div className="mt-5 space-y-2">
                <div className="h-4 w-full rounded bg-gray-100" />
                <div className="h-4 w-full rounded bg-gray-100" />
                <div className="h-4 w-full rounded bg-gray-100" />
                <div className="h-4 w-full rounded bg-gray-100" />
              </div>
              <div className="mt-6 h-12 rounded-xl bg-gray-100" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
