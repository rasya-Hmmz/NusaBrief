export default function Loading() {
  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#141311]">
      <div className="h-14 bg-[#141311]" />
      <div className="h-12 bg-[#1F1E1B]" />
      <div className="mx-auto max-w-[1320px] space-y-6 px-4 py-8 sm:px-6">
        <div className="h-6 w-64 animate-pulse rounded bg-[#E5E0D6]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-[420px] animate-pulse rounded-2xl bg-white ring-1 ring-[#E5E0D6] lg:col-span-8" />
          <div className="h-[420px] animate-pulse rounded-2xl bg-[#171614]/90 lg:col-span-4" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl bg-white ring-1 ring-[#E5E0D6]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
