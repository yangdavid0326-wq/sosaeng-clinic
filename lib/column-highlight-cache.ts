import rawHighlightCache from "@/lib/data/column-highlight-cache.json";

const HIGHLIGHT_CACHE = rawHighlightCache as Record<string, string[]>;

function safeDecode(value: string): string {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}

export function getCachedColumnHighlights(
    slug?: string | null,
    id?: string | number | null
): string[] {
    if (slug) {
        const direct = HIGHLIGHT_CACHE[slug];
        if (Array.isArray(direct) && direct.length > 0) return direct;

        const decoded = HIGHLIGHT_CACHE[safeDecode(slug)];
        if (Array.isArray(decoded) && decoded.length > 0) return decoded;
    }

    if (id !== undefined && id !== null) {
        const byId = HIGHLIGHT_CACHE[String(id)];
        if (Array.isArray(byId) && byId.length > 0) return byId;
    }

    return [];
}
