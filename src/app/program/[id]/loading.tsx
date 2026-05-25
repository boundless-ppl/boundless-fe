export default function Loading() {
  return (
    <main className="min-h-screen bg-[#faf8f4]">
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
        <div className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6">
          <div className="h-5 w-28 rounded bg-gray-100" />
          <div className="mt-3 h-7 w-2/3 rounded bg-gray-100" />
          <div className="mt-2 h-4 w-1/2 rounded bg-gray-100" />
          <div className="mt-5 h-10 w-56 rounded-xl bg-gray-100" />
        </div>
        {[1, 2, 3, 4].map((value) => (
          <div key={value} className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6">
            <div className="mb-4 h-4 w-32 rounded bg-gray-100" />
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-gray-100" />
              <div className="h-3 w-5/6 rounded bg-gray-100" />
              <div className="h-3 w-4/6 rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
