// app/Components/CompactBlogSection.jsx
import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import BlogCard from "./BlogCard";
import { fetchShopifyBlogArticles, fetchShopifyBlogs } from "../lib/shopify";
import { BLOG_HANDLE } from "../lib/storeConfig";

const CompactBlogSection = async ({ showTitle = true, limit = 3, blogHandle = BLOG_HANDLE }) => {
  // Fetch blog posts on the server (non-blocking with timeout)
  let blogPosts = [];
  
  try {
    blogPosts = await Promise.race([
      fetchShopifyBlogArticles(blogHandle, limit),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), 5000)
      )
    ]).catch(async () => {
      // If no posts found with default handle, try to find any blog
      try {
        const blogs = await fetchShopifyBlogs(10);
        if (blogs.length > 0) {
          return await fetchShopifyBlogArticles(blogs[0].handle, limit);
        }
      } catch (err) {
        console.error("Error loading blog posts:", err);
      }
      return [];
    });
  } catch (error) {
    console.error("Error loading blog posts:", error);
  }

  const latestPosts = blogPosts.slice(0, limit);

  return (
    <section id="blog" className="py-6 px-4 sm:px-5 md:py-12 bg-white">
      <div className="max-w-7xl mx-auto">
        {showTitle && (
          <div className="flex items-center justify-between mb-3 md:mb-8">
            <div>
              <div className="hidden md:inline-flex items-center gap-2 mb-2">
                <BookOpen size={18} className="text-amber-600" />
                <span className="text-sm font-medium text-amber-600 uppercase tracking-wider">
                  Latest Articles
                </span>
              </div>
              <h2 className="text-lg md:text-3xl font-bold text-stone-800">
                From Our Blog
              </h2>
            </div>
            <Link
              href="/blogpage"
              className="inline-flex min-h-10 items-center gap-1 md:gap-2 text-emerald-800 md:text-stone-600 hover:text-stone-800 text-sm font-medium"
            >
              <span className="md:hidden">See all</span>
              <span className="hidden md:inline">View all</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {latestPosts.length > 0 ? (
          // Phones: posts in one row you swipe sideways; bigger screens: the grid
          <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-5 sm:px-5 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <div key={post.id} className="w-[82%] shrink-0 snap-start md:w-auto">
                <BlogCard post={post} compact={false} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-stone-600">
            <p>No blog posts available at the moment.</p>
          </div>
        )}

        {showTitle && (
          <div className="hidden md:block text-center mt-8">
            <Link
              href="/blogpage"
              className="inline-flex items-center gap-2 px-6 py-2.5 border border-stone-300 text-stone-700 rounded-full hover:bg-stone-50 transition-colors font-medium"
            >
              Browse All Articles
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default CompactBlogSection;
