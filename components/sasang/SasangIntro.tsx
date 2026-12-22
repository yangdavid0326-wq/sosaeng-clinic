'use client';

import { ArrowRight, CheckCircle2, Clock, FileCheck2, ShieldAlert, Stethoscope } from 'lucide-react';
import { DOMAIN_META, SASANG_QUESTIONS } from '@/lib/sasang/questions';

interface SasangIntroProps {
    onStart: () => void;
}

export function SasangIntro({ onStart }: SasangIntroProps) {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* 히어로 카드 */}
            <section className="rounded-3xl border border-gray-100 bg-gradient-to-b from-primary/5 via-white to-white p-6 md:p-10 text-center shadow-sm">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary mb-5">
                    <Stethoscope className="h-3.5 w-3.5" />
                    한의학 소증(素證) 기반 5대 영역 분석
                </div>

                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground mb-3">
                    사상체질 정밀 자가진단
                </h1>
                <p className="text-sm md:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed mb-7">
                    동의수세보원의 장부대소와 핵심 소증(소화·배변·한열·발한)에 가중치를 둔
                    <span className="font-semibold text-foreground"> 20문항 분석</span>으로
                    나의 체질 적합도와 맞춤 식이·생활 관리 리포트를 제공합니다.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-foreground/80 mb-8">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3 py-1.5">
                        <FileCheck2 className="h-3.5 w-3.5 text-primary" />
                        총 {SASANG_QUESTIONS.length}문항
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3 py-1.5">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        약 2분 소요
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3 py-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                        적합도·영역별 차트 리포트
                    </span>
                </div>

                <button
                    onClick={onStart}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-base md:text-lg font-bold text-white shadow-md transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.99]"
                >
                    체질 진단 시작하기
                    <ArrowRight className="h-5 w-5" />
                </button>
            </section>

            {/* 5대 평가 영역 안내 */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-sm font-bold text-foreground mb-4">
                    평가하는 5대 영역
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DOMAIN_META.map((domain, idx) => {
                        const isCore = domain.weight >= 1.3;
                        return (
                            <div
                                key={domain.id}
                                className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5"
                            >
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-gray-200 text-xs font-bold text-primary">
                                    {idx + 1}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-foreground">
                                            {domain.label}
                                        </span>
                                        {isCore && (
                                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                                핵심 지표
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                                        {domain.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 안내 문구 */}
            <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/60 p-4 text-xs text-amber-900 leading-relaxed">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <p>
                    <strong className="font-semibold">안내:</strong> 본 자가진단은 최근 일시적 증상이 아닌{' '}
                    <strong className="font-semibold">평소의 타고난 몸 반응</strong>을 기준으로 응답할수록 정확합니다.
                    결과는 참고용이며, 정확한 체질 감별 및 처방은 한의원 방문 후 한의사의 맥진·복진 진료를 통해 이루어집니다.
                </p>
            </div>
        </div>
    );
}
