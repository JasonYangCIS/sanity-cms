import type { Locale } from "@/i18n/config";
import type { BlogCategory, BlogListing } from "@/types/blog.types";

export interface BlogListingViewProps {
  listing: BlogListing;
  categories: BlogCategory[];
  tags: string[];
  pathname: string;
  activeCategory?: string | null;
  activeTag?: string | null;
  locale: Locale;
  heading: string;
  description?: string | null;
}
