import { extractColumnSeoMeta, stripHtmlToPlainText } from "@/lib/column-seo-meta";
import { getCachedColumnSeoMeta, mergeColumnSeoMeta } from "@/lib/column-seo-cache";

export interface HealthColumnRecord {
    title: string;
    slug: string;
    category: string | null;
    meta_description: string | null;
    content: string | null;
    created_at: string;
}

const STOPWORDS = new Set([
    "있나요", "있어요", "인가요", "알려줘", "알려주세요", "어떻게", "무엇", "뭐예요",
    "뭔가요", "대해", "대한", "관련", "내용", "질문", "궁금", "궁금합니다", "해요",
    "하나요", "되나요", "좋나요", "한의원", "소생한의원", "칼럼", "글에", "블로그",
    "여기", "혹시", "정말", "너무", "그냥", "제가", "우리", "좀", "어떤",
]);

function stripHtml(raw: string | null | undefined): string {
    if (!raw) return "";
    return raw
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/\s+/g, " ")
        .trim();
}

function extractKeywords(query: string): string[] {
    const cleaned = query
        .toLowerCase()
        .replace(/[^가-힣a-z0-9\s]/g, " ");

    const tokens = cleaned
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

    // 한국어 조사 단순 제거 보조 (예: "추나요법은" -> "추나요법")
    const expanded = new Set<string>();
    for (const token of tokens) {
        expanded.add(token);
        const trimmed = token.replace(/(은|는|이|가|을|를|의|에|에서|으로|로|와|과|도|만|까지|부터)$/, "");
        if (trimmed.length >= 2 && !STOPWORDS.has(trimmed)) {
            expanded.add(trimmed);
        }
    }

    return Array.from(expanded).slice(0, 10);
}

function buildExcerpt(plainContent: string, keywords: string[], maxLen = 700): string {
    if (!plainContent) return "";
    if (plainContent.length <= maxLen) return plainContent;

    const lower = plainContent.toLowerCase();
    let bestIdx = 0;

    for (const kw of keywords) {
        const idx = lower.indexOf(kw);
        if (idx !== -1) {
            bestIdx = Math.max(0, idx - 120);
            break;
        }
    }

    const slice = plainContent.slice(bestIdx, bestIdx + maxLen);
    const prefix = bestIdx > 0 ? "..." : "";
    const suffix = bestIdx + maxLen < plainContent.length ? "..." : "";
    return `${prefix}${slice.trim()}${suffix}`;
}

async function fetchHealthColumns(): Promise<HealthColumnRecord[]> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        return [];
    }

    try {
        const endpoint =
            `${supabaseUrl}/rest/v1/health_columns` +
            `?select=title,slug,category,meta_description,content,created_at` +
            `&order=created_at.desc&limit=50`;

        const res = await fetch(endpoint, {
            headers: {
                apikey: supabaseAnonKey,
                Authorization: `Bearer ${supabaseAnonKey}`,
            },
            cache: "no-store",
        });

        if (!res.ok) {
            console.error("Failed to fetch health_columns:", res.status);
            return [];
        }

        const data = await res.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Error fetching health_columns:", error);
        return [];
    }
}

export async function getRelevantColumnContext(userQuery: string): Promise<string> {
    const columns = await fetchHealthColumns();
    if (columns.length === 0) {
        return "";
    }

    const keywords = extractKeywords(userQuery);
    const asksRecentColumns = /칼럼|글|포스팅|최근|목록|올라온/.test(userQuery);

    const scored = columns.map((col) => {
        const { body, meta: manualMeta } = extractColumnSeoMeta(col.content);
        const meta = mergeColumnSeoMeta(manualMeta, getCachedColumnSeoMeta(col.slug));
        const titleLower = (col.title || "").toLowerCase();
        const categoryLower = (col.category || "").toLowerCase();
        const descLower = `${col.meta_description || ""} ${meta.summary} ${meta.keywords.join(" ")}`.toLowerCase();
        const plainContent = stripHtmlToPlainText(body);
        const faqText = meta.faqs.map((f) => `Q: ${f.question} A: ${f.answer}`).join(" ");
        const contentLower = `${plainContent} ${faqText}`.toLowerCase();

        let score = 0;
        for (const kw of keywords) {
            if (titleLower.includes(kw)) score += 5;
            if (categoryLower.includes(kw)) score += 3;
            if (descLower.includes(kw)) score += 2;
            if (contentLower.includes(kw)) {
                score += 1;
            }
        }

        return { col, plainContent, meta, score };
    });

    const topMatches = scored
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    const sections: string[] = [];

    if (topMatches.length > 0) {
        const matchBlocks = topMatches.map(({ col, plainContent, meta }) => {
            const excerpt = buildExcerpt(plainContent, keywords);
            const category = col.category ? `[${col.category}] ` : "";
            const url = `/post/${col.slug}`;
            const summaryText = meta.summary || col.meta_description || "";
            const descLine = summaryText ? `핵심 요약: ${summaryText}\n  ` : "";
            const faqLine =
                meta.faqs.length > 0
                    ? `FAQ: ${meta.faqs.map((f) => `Q.${f.question} → ${f.answer}`).join(" | ")}\n  `
                    : "";
            return `- ${category}${col.title}\n  링크: ${url}\n  ${descLine}${faqLine}본문 발췌: ${excerpt}`;
        });
        sections.push(`### 질문과 관련된 홈페이지 건강 칼럼\n${matchBlocks.join("\n\n")}`);
    }

    if (asksRecentColumns || topMatches.length === 0) {
        const recentList = columns.slice(0, 5).map((col) => {
            const category = col.category ? `[${col.category}] ` : "";
            return `- ${category}${col.title} (링크: /post/${col.slug})`;
        });
        sections.push(`### 최근 올라온 홈페이지 건강 칼럼 목록\n${recentList.join("\n")}`);
    }

    return sections.join("\n\n");
}
