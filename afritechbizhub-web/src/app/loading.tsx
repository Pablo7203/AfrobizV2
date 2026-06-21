export default function Loading() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-3 w-24 rounded-full bg-[#FF6B00]" />
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.5fr_0.8fr]">
          <div className="h-80 animate-pulse rounded-md border border-neutral-200 bg-neutral-100" />
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-md border border-neutral-200 bg-neutral-100" />
            <div className="h-24 animate-pulse rounded-md border border-neutral-200 bg-neutral-100" />
            <div className="h-24 animate-pulse rounded-md border border-neutral-200 bg-neutral-100" />
          </div>
        </div>
      </div>
    </main>
  );
}
