'use client';

import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { DOMAIN_META, SASANG_QUESTIONS } from '@/lib/sasang/questions';

interface SasangQuizProps {
    currentIndex: number;
    answers: Record<number, number>;
    onSelect: (questionId: number, optionIndex: number) => void;
    onPrev: () => void;
    onNext: () => void;
}

export function SasangQuiz({
    currentIndex,
    answers,
    onSelect,
    onPrev,
    onNext,
}: SasangQuizProps) {
    const question = SASANG_QUESTIONS[currentIndex];
    const total = SASANG_QUESTIONS.length;
    const progress = ((currentIndex + 1) / total) * 100;
    const selectedIndex = answers[question.id];
    const isLast = currentIndex === total - 1;
    const domainMeta = DOMAIN_META.find((d) => d.id === question.domain);

    return (
        <div className="space-y-5 animate-in fade-in duration-300">
            {/* 상단 영역 스텝 & 진행률 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-primary">
                        {domainMeta?.label}
                        {domainMeta && domainMeta.weight >= 1.3 && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                <Sparkles className="h-2.5 w-2.5" />
                                핵심 소증
                            </span>
                        )}
                    </span>
                    <span className="font-semibold text-muted-foreground">
                        {currentIndex + 1} / {total} ({Math.round(progress)}%)
                    </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="grid grid-cols-5 gap-1.5 pt-0.5">
                    {DOMAIN_META.map((d) => {
                        const isActive = d.id === question.domain;
                        const domainQuestions = SASANG_QUESTIONS.filter((q) => q.domain === d.id);
                        const answeredAll = domainQuestions.every((q) => answers[q.id] !== undefined);
                        return (
                            <div
                                key={d.id}
                                className={`truncate rounded-md px-1.5 py-1 text-center text-[10px] font-semibold transition-colors ${
                                    isActive
                                        ? 'bg-primary text-white'
                                        : answeredAll
                                        ? 'bg-primary/10 text-primary'
                                        : 'bg-gray-50 text-muted-foreground'
                                }`}
                            >
                                {d.shortLabel}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 문항 카드 */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                    Question {String(currentIndex + 1).padStart(2, '0')}
                </p>
                <h2 className="text-xl md:text-2xl font-bold leading-snug text-foreground">
                    {question.title}
                </h2>
                {question.hint && (
                    <p className="mt-2 text-xs md:text-sm text-muted-foreground leading-relaxed">
                        {question.hint}
                    </p>
                )}

                <div className="mt-6 space-y-3">
                    {question.options.map((option, idx) => {
                        const isSelected = selectedIndex === idx;
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => onSelect(question.id, idx)}
                                className={`group w-full rounded-2xl border-2 p-4 md:p-5 text-left transition-all flex items-center gap-3.5 ${
                                    isSelected
                                        ? 'border-primary bg-primary/5 text-foreground shadow-sm'
                                        : 'border-gray-100 bg-white text-foreground/90 hover:border-primary/40 hover:bg-gray-50/70'
                                }`}
                            >
                                <span
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                                        isSelected
                                            ? 'border-primary bg-primary text-white'
                                            : 'border-gray-300 bg-white text-transparent group-hover:border-primary/50'
                                    }`}
                                >
                                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                </span>
                                <span className="text-sm md:text-base font-medium leading-relaxed">
                                    {option.text}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* 하단 버튼 */}
                <div className="mt-8 flex items-center justify-between gap-3 pt-4 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={onPrev}
                        disabled={currentIndex === 0}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        이전
                    </button>

                    <button
                        type="button"
                        onClick={onNext}
                        disabled={selectedIndex === undefined}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-primary/90 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
                    >
                        {isLast ? '진단 결과 보기' : '다음 문항'}
                        <ArrowRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
