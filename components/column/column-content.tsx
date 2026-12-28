import { Fragment } from "react";
import { HelpCircle, Sparkles } from "lucide-react";
import { extractColumnSeoMeta, type ColumnSeoMeta } from "@/lib/column-seo-meta";
import {
    buildAutoKeywords,
    extractAutoFaqFromPlainText,
    parsePlainTextColumn,
} from "@/lib/column-auto-format";
import {
    applyHighlightsToHtml,
    shouldHighlightLabel,
    splitTextWithHighlights,
} from "@/lib/column-auto-highlight";

interface ColumnContentProps {
    content: string | null | undefined;
    meta?: ColumnSeoMeta;
    fallbackSummary?: string | null;
    category?: string | null;
    highlights?: string[];
}

function sanitizeColumnHtml(html: string): string {
    return html
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, "")
        .replace(/<object[^>]*>[\s\S]*?<\/object>/gi, "")
        .replace(/<embed[^>]*>/gi, "")
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/javascript\s*:/gi, "");
}

export function ColumnContent({
    content,
    meta: providedMeta,
    fallbackSummary,
    category,
    highlights = [],
}: ColumnContentProps) {
    if (!content) {
        return null;
    }

    const extracted = extractColumnSeoMeta(content);
    const body = extracted.body;
    const rawMeta = providedMeta || extracted.meta;
    const isHtml = /<[a-z][\s\S]*>/i.test(body);

    const displaySummary = rawMeta.summary || fallbackSummary?.trim() || "";
    const displayFaqs =
        rawMeta.faqs.length > 0
            ? rawMeta.faqs
            : isHtml
              ? []
              : extractAutoFaqFromPlainText(body);
    const displayKeywords = buildAutoKeywords(category, rawMeta.keywords);
    const plainBlocks = isHtml ? [] : parsePlainTextColumn(body);
    const renderedHtml = isHtml
        ? applyHighlightsToHtml(sanitizeColumnHtml(body), highlights)
        : "";
    const usedPlainHighlights = new Set<string>();

    const renderHighlightedText = (text: string) => {
        const segments = splitTextWithHighlights(text, highlights, usedPlainHighlights);
        if (segments.length === 1 && !segments[0].highlighted) {
            return text;
        }
        return segments.map((seg, idx) =>
            seg.highlighted ? (
                <mark
                    key={idx}
                    className="bg-[#fef08a] text-inherit rounded-[2px] px-0.5 box-decoration-clone"
                >
                    {seg.text}
                </mark>
            ) : (
                <Fragment key={idx}>{seg.text}</Fragment>
            )
        );
    };

    return (
        <div className="space-y-10">
            {/* 핵심 요약 (수동 입력값 우선, 없으면 기존 meta_description 자동 활용) */}
            {displaySummary && (
                <aside className="rounded-2xl border border-primary/20 bg-primary/5 p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm md:text-base">
                        <Sparkles className="h-4 w-4 shrink-0" />
                        <span>핵심 요약</span>
                    </div>
                    <p className="text-sm md:text-base text-gray-800 leading-relaxed whitespace-pre-line">
                        {displaySummary}
                    </p>
                </aside>
            )}

            {/* 본문 */}
            {isHtml ? (
                <div
                    className="max-w-none text-gray-800 text-base md:text-lg leading-relaxed break-words
                        [&_h2]:text-2xl [&_h2]:md:text-3xl [&_h2]:font-black [&_h2]:text-foreground [&_h2]:mt-8 [&_h2]:mb-4 [&_h2_*]:font-black
                        [&_h3]:text-xl [&_h3]:md:text-2xl [&_h3]:font-bold [&_h3]:text-foreground [&_h3]:mt-6 [&_h3]:mb-3 [&_h3_*]:font-bold
                        [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3
                        [&_li]:mb-1.5 [&_strong]:font-bold [&_b]:font-bold [&_em]:italic [&_i]:italic [&_u]:underline
                        [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-2xl [&_img]:my-6 [&_img]:mx-auto [&_img]:block [&_img]:shadow-md"
                    dangerouslySetInnerHTML={{ __html: renderedHtml }}
                />
            ) : (
                <div className="max-w-none text-gray-700 text-base md:text-lg leading-relaxed space-y-3 break-words">
                    {plainBlocks.map((block, i) => {
                        if (block.type === "spacer") {
                            return <div key={i} className="h-2" />;
                        }
                        if (block.type === "h2") {
                            return (
                                <h2
                                    key={i}
                                    className="text-xl md:text-2xl font-black text-foreground pt-6 pb-1 leading-snug"
                                >
                                    {block.text}
                                </h2>
                            );
                        }
                        if (block.type === "h3") {
                            return (
                                <h3
                                    key={i}
                                    className="text-lg md:text-xl font-bold text-primary pt-4 pb-1 leading-snug"
                                >
                                    {block.text}
                                </h3>
                            );
                        }
                        if (block.type === "labeled") {
                            const highlightLabel = shouldHighlightLabel(
                                block.label,
                                highlights,
                                usedPlainHighlights
                            );
                            return (
                                <p key={i}>
                                    <strong className="font-bold text-foreground">
                                        {highlightLabel ? (
                                            <mark className="bg-[#fef08a] text-inherit rounded-[2px] px-0.5 box-decoration-clone">
                                                {block.label}
                                            </mark>
                                        ) : (
                                            block.label
                                        )}
                                        :
                                    </strong>{" "}
                                    {renderHighlightedText(block.text)}
                                </p>
                            );
                        }
                        return <p key={i}>{renderHighlightedText(block.text)}</p>;
                    })}
                </div>
            )}

            {/* 자주 묻는 질문 (FAQ) */}
            {displayFaqs.length > 0 && (
                <section className="space-y-4 pt-8 border-t border-gray-100">
                    <h2 className="text-2xl font-black text-foreground flex items-center gap-2.5">
                        <HelpCircle className="h-6 w-6 text-primary" />
                        자주 묻는 질문
                    </h2>
                    <div className="space-y-3">
                        {displayFaqs.map((faq, idx) => (
                            <div
                                key={idx}
                                className="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 space-y-2"
                            >
                                <h3 className="text-base md:text-lg font-bold text-foreground">
                                    Q. {faq.question}
                                </h3>
                                <p className="text-sm md:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                                    {faq.answer}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* 지역/증상 키워드 태그 */}
            {displayKeywords.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                    {displayKeywords.map((keyword) => (
                        <span
                            key={keyword}
                            className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs md:text-sm font-medium"
                        >
                            #{keyword}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}
