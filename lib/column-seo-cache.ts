import rawCache from "@/lib/data/column-seo-cache.json";
import type { ColumnSeoMeta } from "./column-seo-meta";

const SEO_CACHE = rawCache as Record<string, Partial<ColumnSeoMeta>>;

export function getCachedColumnSeoMeta(slug: string | null | undefined): ColumnSeoMeta | null {
    if (!slug) return null;
    const entry = SEO_CACHE[slug] || SEO_CACHE[decodeURIComponent(slug)];
    if (!entry) return null;

    return {
        summary: typeof entry.summary === "string" ? entry.summary : "",
        keywords: Array.isArray(entry.keywords) ? entry.keywords : [],
        faqs: Array.isArray(entry.faqs) ? entry.faqs : [],
    };
}

export function mergeColumnSeoMeta(
    manual: ColumnSeoMeta,
    cached: ColumnSeoMeta | null
): ColumnSeoMeta {
    if (!cached) return manual;

    return {
        summary: manual.summary || cached.summary,
        keywords: manual.keywords.length > 0 ? manual.keywords : cached.keywords,
        faqs: manual.faqs.length > 0 ? manual.faqs : cached.faqs,
    };
}
