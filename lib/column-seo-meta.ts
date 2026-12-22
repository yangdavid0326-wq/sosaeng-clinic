export interface ColumnFaqItem {
    question: string;
    answer: string;
}

export interface ColumnSeoMeta {
    summary: string;
    keywords: string[];
    faqs: ColumnFaqItem[];
}

const META_MARKER_REGEX = /<!--\s*SOSAENG_SEO_META:([\s\S]*?)\s*-->/i;

export function emptyColumnSeoMeta(): ColumnSeoMeta {
    return {
        summary: "",
        keywords: [],
        faqs: [],
    };
}

export function stripHtmlToPlainText(raw: string | null | undefined): string {
    if (!raw) return "";
    return raw
        .replace(META_MARKER_REGEX, " ")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        .replace(/\s+/g, " ")
        .trim();
}

export function extractColumnSeoMeta(rawContent: string | null | undefined): {
    body: string;
    meta: ColumnSeoMeta;
} {
    if (!rawContent) {
        return { body: "", meta: emptyColumnSeoMeta() };
    }

    const match = rawContent.match(META_MARKER_REGEX);
    if (!match) {
        return { body: rawContent, meta: emptyColumnSeoMeta() };
    }

    const body = rawContent.replace(META_MARKER_REGEX, "").trim();

    try {
        const parsed = JSON.parse(match[1]);
        const summary = typeof parsed.summary === "string" ? parsed.summary.trim() : "";
        const keywords = Array.isArray(parsed.keywords)
            ? parsed.keywords.map((k: unknown) => String(k).trim()).filter(Boolean)
            : [];
        const faqs: ColumnFaqItem[] = Array.isArray(parsed.faqs)
            ? parsed.faqs
                  .filter(
                      (item: any) =>
                          item &&
                          typeof item.question === "string" &&
                          typeof item.answer === "string" &&
                          item.question.trim() &&
                          item.answer.trim()
                  )
                  .map((item: any) => ({
                      question: item.question.trim(),
                      answer: item.answer.trim(),
                  }))
            : [];

        return {
            body,
            meta: { summary, keywords, faqs },
        };
    } catch {
        return { body, meta: emptyColumnSeoMeta() };
    }
}

export function embedColumnSeoMeta(body: string, meta: ColumnSeoMeta): string {
    const cleanSummary = meta.summary.trim();
    const cleanKeywords = meta.keywords.map((k) => k.trim()).filter(Boolean);
    const cleanFaqs = meta.faqs
        .filter((f) => f.question.trim() && f.answer.trim())
        .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }));

    const cleanBody = body.replace(META_MARKER_REGEX, "").trim();

    if (!cleanSummary && cleanKeywords.length === 0 && cleanFaqs.length === 0) {
        return cleanBody;
    }

    const payload = JSON.stringify({
        summary: cleanSummary,
        keywords: cleanKeywords,
        faqs: cleanFaqs,
    }).replace(/-->/g, "--&gt;");

    return `<!-- SOSAENG_SEO_META:${payload} -->\n${cleanBody}`;
}
