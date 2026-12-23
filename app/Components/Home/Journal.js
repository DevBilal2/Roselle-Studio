import Image from "next/image";
import Link from "next/link";
import { fetchShopifyBlogArticles } from "../../lib/shopify";
import { BLOG_HANDLE } from "../../lib/storeConfig";
import SectionHeading from "./SectionHeading";

const CHIP = ["bg-blush-200", "bg-sage-100"];

// The two newest blog posts
export default async function Journal() {
  const posts = (await fetchShopifyBlogArticles(BLOG_HANDLE, 2).catch(() => [])).slice(0, 2);
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="journal" className="bg-shell px-5 py-14 sm:px-8 md:py-20 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <SectionHeading id="journal" kicker="Latest articles" title="From the journal" linkHref="/blogpage" linkText="All articles" />
        <div className="grid gap-10 md:grid-cols-2 md:gap-8">
          {posts.map((post, i) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-4 focus-visible:ring-offset-shell">
              <span className={`relative block aspect-[16/10] overflow-hidden rounded-2xl ${CHIP[i % 2]}`}>
                {post.image && (
                  <Image
                    src={post.image}
                    alt={post.imageAlt || ""}
                    fill
                    sizes="(min-width: 768px) 45vw, 90vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                )}
              </span>
              {post.category && (
                <span className={`mt-4 inline-block rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-forest-900 ${CHIP[i % 2]}`}>
                  {post.category}
                </span>
              )}
              <h3 className="mt-3 font-serif text-2xl leading-snug text-forest-800 text-balance">{post.title}</h3>
              <p className="mt-2 text-xs text-stone-500">{post.readTime}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
