export default function CompaniesSectionSkeleton() {
  return (
    <>
    {/* Phones: placeholder for the round category row */}
    <div className="bg-white px-4 pt-6 pb-5 md:hidden">
      <div className="mb-4 h-6 w-40 animate-pulse rounded bg-stone-200"></div>
      <div className="flex gap-4 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex shrink-0 flex-col items-center gap-2">
            <div className="h-[4.5rem] w-[4.5rem] animate-pulse rounded-full bg-stone-200"></div>
            <div className="h-3 w-12 animate-pulse rounded bg-stone-200"></div>
          </div>
        ))}
      </div>
    </div>
    <div className="hidden md:block py-20 bg-gradient-to-b from-stone-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="h-12 bg-stone-200 rounded-lg w-64 mx-auto mb-6 animate-pulse"></div>
          <div className="h-6 bg-stone-200 rounded w-96 mx-auto animate-pulse"></div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-[4/5] md:aspect-auto md:h-96 bg-stone-200 rounded-xl md:rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}

