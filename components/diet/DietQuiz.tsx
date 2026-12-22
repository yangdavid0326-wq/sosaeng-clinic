'use client';

import { ArrowLeft, ArrowRight, CheckCircle2, Ruler } from 'lucide-react';
import { DIET_MODE_MAP } from '@/lib/diet/modes';
import { DIET_QUESTIONS } from '@/lib/diet/questions';
import { BodyInfoInput, DietDiagnosisModeId } from '@/lib/diet/types';

interface DietQuizProps {
    mode: DietDiagnosisModeId;
    currentIndex: number;
    answers: Record<string, number>;
    bodyInfo: BodyInfoInput;
    onBodyInfoChange: (info: BodyInfoInput) => void;
    onSelectOption: (questionId: string, optionIndex: number) => void;
    onPrev: () => void;
    onNext: () => void;
    onExit: () => void;
}

export function DietQuiz({
    mode,
    currentIndex,
    answers,
    bodyInfo,
    onBodyInfoChange,
    onSelectOption,
    onPrev,
    onNext,
    onExit,
}: DietQuizProps) {
    const modeMeta = DIET_MODE_MAP[mode];
    const questions = DIET_QUESTIONS[mode];
    const question = questions[currentIndex];
    const total = questions.length;
    const progress = ((currentIndex + 1) / total) * 100;
    const selectedIndex = answers[question.id];
    const isLast = currentIndex === total - 1;

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 animate-in fade-in duration-300">
            {/* 상단 메타 및 나가기 */}
            <div className="flex items-center justify-between gap-2 mb-5">
                <button
                    type="button"
                    onClick={onExit}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    다른 진단 선택
                </button>
                <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${modeMeta.accentBg} ${modeMeta.accentText} ${modeMeta.accentBorder}`}
                >
                    {modeMeta.shortTitle}
                </span>
            </div>

            {/* 진행 바 */}
            <div className="mb-6">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground mb-2">
                    <span className="text-foreground">{question.category}</span>
                    <span>
                        {currentIndex + 1} / {total}
                    </span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-300 rounded-full"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* 선택적 신체 정보 입력 (정체기 진단 첫 문항) */}
            {modeMeta.supportsBodyInfo && currentIndex === 0 && (
                <div className="mb-6 rounded-2xl bg-amber-50/70 border border-amber-100 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800 mb-2">
                        <Ruler className="w-4 h-4" />
                        기본 신체 정보 (선택 입력 · 건너뛰어도 됩니다)
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <label className="block text-[11px] font-medium text-amber-900/80 mb-1">
                                키 (cm)
                            </label>
                            <input
                                type="number"
                                inputMode="decimal"
                                placeholder="예: 163"
                                value={bodyInfo.heightCm}
                                onChange={(e) =>
                                    onBodyInfoChange({ ...bodyInfo, heightCm: e.target.value })
                                }
                                className="w-full h-9 px-2.5 rounded-lg border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-medium text-amber-900/80 mb-1">
                                현재 체중 (kg)
                            </label>
                            <input
                                type="number"
                                inputMode="decimal"
                                placeholder="예: 62"
                                value={bodyInfo.weightKg}
                                onChange={(e) =>
                                    onBodyInfoChange({ ...bodyInfo, weightKg: e.target.value })
                                }
                                className="w-full h-9 px-2.5 rounded-lg border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-medium text-amber-900/80 mb-1">
                                목표 감량 (kg)
                            </label>
                            <input
                                type="number"
                                inputMode="decimal"
                                placeholder="예: 5"
                                value={bodyInfo.targetLossKg}
                                onChange={(e) =>
                                    onBodyInfoChange({ ...bodyInfo, targetLossKg: e.target.value })
                                }
                                className="w-full h-9 px-2.5 rounded-lg border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* 질문 */}
            <h2 className="text-xl md:text-2xl font-black text-foreground leading-snug mb-6">
                {question.title}
            </h2>

            {/* 선택지 */}
            <div className="space-y-3 mb-8">
                {question.options.map((option, index) => {
                    const isSelected = selectedIndex === index;
                    return (
                        <button
                            key={index}
                            type="button"
                            onClick={() => onSelectOption(question.id, index)}
                            className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                                isSelected
                                    ? 'border-primary bg-primary/5 text-foreground shadow-sm'
                                    : 'border-gray-100 bg-white text-foreground hover:border-primary/40 hover:bg-gray-50'
                            }`}
                        >
                            <span className="text-sm md:text-base font-semibold leading-relaxed">
                                {option.text}
                            </span>
                            <CheckCircle2
                                className={`w-5 h-5 shrink-0 transition-colors ${
                                    isSelected ? 'text-primary' : 'text-gray-200'
                                }`}
                            />
                        </button>
                    );
                })}
            </div>

            {/* 하단 네비게이션 */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-gray-100">
                <button
                    type="button"
                    onClick={onPrev}
                    disabled={currentIndex === 0}
                    className="px-4 py-3 rounded-xl border border-gray-200 text-sm font-bold text-foreground hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5"
                >
                    <ArrowLeft className="w-4 h-4" />
                    이전
                </button>

                <button
                    type="button"
                    onClick={onNext}
                    disabled={selectedIndex === undefined}
                    className="flex-1 md:flex-none md:min-w-[180px] px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-bold shadow-sm disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 transition-all"
                >
                    {isLast ? '결과 리포트 보기' : '다음 문항'}
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
