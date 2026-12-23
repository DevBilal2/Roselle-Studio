import Link from "next/link";

// A section title on the left and an optional "see all" link on the right
export default function SectionHeading({ id, title, linkHref, linkText, kicker }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 md:mb-10">
      <div>
        {kicker && (
          <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-stone-500">{kicker}</p>
        )}
        <h2 id={id} className="font-serif text-3xl font-normal text-forest-800 md:text-[2.6rem]">
          {title}
        </h2>
      </div>
      {linkHref && (
        <Link
          href={linkHref}
          className="shrink-0 border-b border-forest-800/40 pb-1 text-[11px] uppercase tracking-[0.18em] text-forest-800 transition-colors hover:border-forest-800 sm:text-xs"
        >
          {linkText}
        </Link>
      )}
    </div>
  );
}
