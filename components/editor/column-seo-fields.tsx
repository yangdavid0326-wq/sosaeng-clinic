'use client'

import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { ColumnFaqItem, ColumnSeoMeta } from "@/lib/column-seo-meta";

interface ColumnSeoFieldsProps {
    meta: ColumnSeoMeta;
    onChange: (next: ColumnSeoMeta) => void;
}

export function ColumnSeoFields({ meta, onChange }: ColumnSeoFieldsProps) {
    const keywordsText = meta.keywords.join(", ");

    const handleKeywordsChange = (raw: string) => {
        const keywords = raw
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean);
        onChange({ ...meta, keywords });
    };

    const handleAddFaq = () => {
        onChange({
            ...meta,
            faqs: [...meta.faqs, { question: "", answer: "" }],
        });
    };

    const handleUpdateFaq = (index: number, field: keyof ColumnFaqItem, value: string) => {
        const nextFaqs = meta.faqs.map((item, i) =>
            i === index ? { ...item, [field]: value } : item
        );
        onChange({ ...meta, faqs: nextFaqs });
    };

    const handleRemoveFaq = (index: number) => {
        onChange({
            ...meta,
            faqs: meta.faqs.filter((_, i) => i !== index),
        });
    };

    return (
        <div className="space-y-5 p-4 border rounded-lg bg-emerald-50/40 border-emerald-200/70">
            <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-primary">AI 검색 최적화 (GEO / AEO)</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
                아래 항목을 채워두면 ChatGPT·Perplexity·구글 AI 검색에서 소생한의원 칼럼을 더 잘 찾아 인용합니다. (모두 선택 입력)
            </p>

            {/* 3줄 핵심 요약 */}
            <div className="space-y-2">
                <label className="text-sm font-medium">핵심 요약 (3줄 요약 / TL;DR)</label>
                <Textarea
                    rows={3}
                    value={meta.summary}
                    onChange={(e) => onChange({ ...meta, summary: e.target.value })}
                    placeholder="예: 1) 단기 웨딩 다이어트는 체수분만 빼지 않고 부종과 체지방을 함께 관리합니다.&#10;2) 개인 체질에 맞는 한약 처방으로 요요 부담을 줄이는 데 도움이 됩니다.&#10;3) 군산 소생한의원에서는 인바디 검사 후 맞춤 프로그램을 안내합니다."
                    className="bg-white"
                />
            </div>

            {/* 지역/증상 키워드 */}
            <div className="space-y-2">
                <label className="text-sm font-medium">지역 · 증상 키워드 태그 (쉼표로 구분)</label>
                <Input
                    value={keywordsText}
                    onChange={(e) => handleKeywordsChange(e.target.value)}
                    placeholder="예: 군산 수송동 한의원, 군산 다이어트, 웨딩 다이어트, 한방 다이어트"
                    className="bg-white"
                />
            </div>

            {/* 자주 묻는 질문 (FAQ) */}
            <div className="space-y-3 pt-2 border-t border-emerald-200/60">
                <div className="flex items-center justify-between">
                    <div>
                        <label className="text-sm font-medium block">자주 묻는 질문 (FAQ)</label>
                        <p className="text-[11px] text-muted-foreground">
                            자동으로 FAQPage 구조화 데이터(JSON-LD)가 생성되어 AI 검색 노출에 매우 유리합니다.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddFaq}
                        className="gap-1 bg-white shrink-0"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        질문 추가
                    </Button>
                </div>

                {meta.faqs.length > 0 && (
                    <div className="space-y-3">
                        {meta.faqs.map((faq, index) => (
                            <div
                                key={index}
                                className="p-3.5 rounded-lg bg-white border border-gray-200 space-y-2.5"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-primary">
                                        Q{index + 1}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveFaq(index)}
                                        className="text-xs text-red-500 hover:text-red-700 inline-flex items-center gap-1"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        삭제
                                    </button>
                                </div>
                                <Input
                                    value={faq.question}
                                    onChange={(e) =>
                                        handleUpdateFaq(index, "question", e.target.value)
                                    }
                                    placeholder="질문을 입력하세요 (예: 웨딩 다이어트는 언제부터 시작하나요?)"
                                />
                                <Textarea
                                    rows={2}
                                    value={faq.answer}
                                    onChange={(e) =>
                                        handleUpdateFaq(index, "answer", e.target.value)
                                    }
                                    placeholder="명확하고 간결한 답변을 2~3문장으로 입력하세요."
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
