'use client';

import Link from 'next/link';
import {
    Activity,
    AlertCircle,
    BookOpen,
    CheckCircle2,
    ClipboardList,
    ShieldAlert,
    Stethoscope,
    XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SummaryCopyCard } from '@/components/musculoskeletal/SummaryCopyCard';
import { getSymptomMeaning } from '@/lib/musculoskeletal/questions';
import { DiagnosisInput, DiagnosisResult } from '@/lib/musculoskeletal/types';

interface DiagnosisReportProps {
    answers: DiagnosisInput;
    result: DiagnosisResult;
    onReset: () => void;
    onReserve: () => void;
}

function getUrgencyBadgeClass(urgency: string): string {
    if (urgency.includes('조기')) return 'bg-red-100 text-red-700 border-red-200';
    if (urgency.includes('강력')) return 'bg-orange-100 text-orange-700 border-orange-200';
    if (urgency.includes('권고')) return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-emerald-100 text-emerald-700 border-emerald-200';
}

function getLikelihoodBadgeClass(likelihood: string): string {
    if (likelihood === '높음') return 'bg-primary/15 text-primary';
    if (likelihood === '중간') return 'bg-blue-50 text-blue-700';
    return 'bg-gray-100 text-gray-600';
}

export function DiagnosisReport({
    answers,
    result,
    onReset,
    onReserve,
}: DiagnosisReportProps) {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
            {/* 상단 요약 헤더 */}
            <div className="p-6 md:p-8 border-b border-gray-100 bg-gradient-to-b from-primary/5 to-white text-center space-y-3">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/10 rounded-full">
                    <Activity className="w-7 h-7 text-primary" />
                </div>
                <div>
                    <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-2 ${getUrgencyBadgeClass(
                            result.urgency
                        )}`}
                    >
                        권고 등급: {result.urgency}
                    </span>
                    <h2 className="text-2xl font-bold text-foreground">
                        {result.diagnosis}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-2 max-w-xl mx-auto">
                        {result.urgencyReason}
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-foreground font-medium">
                        부위: {answers.part}
                        {answers.subPart ? ` · ${answers.subPart}` : ''}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-foreground font-medium">
                        중증도: {result.severity}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-foreground font-medium">
                        통증 강도: NRS {answers.painScore}/10
                    </span>
                </div>
            </div>

            <div className="p-6 md:p-8 space-y-8">
                {/* 종합 임상 소견 */}
                <section className="bg-primary/5 p-5 rounded-xl border-l-4 border-primary space-y-4">
                    <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-primary" />
                        종합 의심 소견
                    </h3>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                        {result.analysis}
                    </p>

                    {answers.symptoms.length > 0 && (
                        <div className="pt-3 border-t border-primary/15 space-y-2">
                            <p className="text-xs font-semibold text-foreground">
                                선택하신 증상의 임상적 의미
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {answers.symptoms.map((symptom) => {
                                    const meaning = getSymptomMeaning(symptom);
                                    if (!meaning) return null;
                                    return (
                                        <div
                                            key={symptom}
                                            className="bg-white rounded-lg p-3 border border-gray-100 text-xs"
                                        >
                                            <p className="font-semibold text-foreground">• {symptom}</p>
                                            <p className="text-muted-foreground mt-1">{meaning}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </section>

                {/* 감별 질환 1~3순위 */}
                <section className="space-y-3">
                    <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                        <Stethoscope className="w-5 h-5 text-primary" />
                        의심 질환 감별 후보
                    </h3>
                    <div className="space-y-3">
                        {result.differentials.map((item, idx) => (
                            <div
                                key={`${item.name}-${idx}`}
                                className="p-4 rounded-xl border border-gray-200 bg-white space-y-2"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-bold text-sm text-foreground">
                                        {idx + 1}순위. {item.name}
                                    </p>
                                    <span
                                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold ${getLikelihoodBadgeClass(
                                            item.likelihood
                                        )}`}
                                    >
                                        가능성 {item.likelihood}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    {item.reason}
                                </p>
                                <p className="text-xs text-foreground/80 bg-gray-50 rounded-lg px-3 py-2">
                                    <span className="font-semibold">감별 포인트:</span>{' '}
                                    {item.checkPoint}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* RMSK 초음파 확인 타깃 구조물 */}
                <section className="space-y-3">
                    <div>
                        <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-blue-600" />
                            RMSK 초음파 정밀 확인 예상 부위
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">
                            미국 근골격계 초음파 자격(RMSK) 기반 진료 시 아래 구조물의 상태를 실시간으로 확인합니다.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {result.ultrasoundTargets.map((target, idx) => (
                            <div
                                key={`${target.structure}-${idx}`}
                                className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1"
                            >
                                <p className="font-bold text-sm text-blue-900">
                                    {target.structure}
                                </p>
                                <p className="text-xs text-blue-800/80 leading-relaxed">
                                    {target.purpose}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 단계별 치료 로드맵 */}
                <section className="space-y-3">
                    <h3 className="font-bold text-lg text-foreground">
                        단계별 맞춤 한방 치료 로드맵
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {result.treatmentRoadmap.map((stepItem, idx) => (
                            <div
                                key={`${stepItem.phase}-${idx}`}
                                className="p-4 rounded-xl border border-gray-200 bg-white space-y-2"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                                        {idx + 1}
                                    </span>
                                    <p className="font-bold text-sm text-foreground">
                                        {stepItem.phase}
                                    </p>
                                </div>
                                <p className="text-xs font-medium text-primary">
                                    {stepItem.goal}
                                </p>
                                <ul className="space-y-1.5 pt-1">
                                    {stepItem.methods.map((method, mIdx) => (
                                        <li
                                            key={mIdx}
                                            className="text-xs text-muted-foreground leading-relaxed flex items-start gap-1.5"
                                        >
                                            <span className="text-primary font-bold mt-0.5">•</span>
                                            <span>{method}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 내원 전 자가 관리 (권장 / 주의) */}
                <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 space-y-2">
                        <h4 className="font-bold text-sm text-emerald-900 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            내원 전 권장 사항
                        </h4>
                        <ul className="space-y-1.5">
                            {result.selfCareDo.map((item, idx) => (
                                <li
                                    key={idx}
                                    className="text-xs text-emerald-900/90 leading-relaxed"
                                >
                                    • {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-100 space-y-2">
                        <h4 className="font-bold text-sm text-rose-900 flex items-center gap-1.5">
                            <XCircle className="w-4 h-4 text-rose-600" />
                            피해야 할 동작·습관
                        </h4>
                        <ul className="space-y-1.5">
                            {result.selfCareAvoid.map((item, idx) => (
                                <li
                                    key={idx}
                                    className="text-xs text-rose-900/90 leading-relaxed"
                                >
                                    • {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* 진료 체크리스트 */}
                <section className="p-4 rounded-xl border border-gray-200 bg-white space-y-2.5">
                    <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary" />
                        원장님 진료 시 말씀드리면 좋은 체크리스트
                    </h4>
                    <ul className="space-y-1.5">
                        {result.clinicChecklist.map((item, idx) => (
                            <li key={idx} className="text-xs text-muted-foreground leading-relaxed">
                                {idx + 1}. {item}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* 원장님 전달용 요약 복사 카드 */}
                <SummaryCopyCard answers={answers} result={result} />

                {/* 관련 건강칼럼 추천 */}
                {result.relatedColumns && result.relatedColumns.length > 0 && (
                    <section className="space-y-3">
                        <h4 className="font-bold text-base text-foreground flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-primary" />
                            관련 원장님 건강칼럼
                        </h4>
                        <div className="space-y-2.5">
                            {result.relatedColumns.map((col) => (
                                <Link
                                    key={col.slug}
                                    href={`/post/${col.slug}`}
                                    className="block p-4 rounded-xl border border-gray-200 hover:border-primary hover:bg-primary/5 transition-all"
                                >
                                    {col.category && (
                                        <span className="inline-block text-[11px] font-semibold text-primary mb-1">
                                            [{col.category}]
                                        </span>
                                    )}
                                    <p className="font-bold text-sm text-foreground">
                                        {col.title}
                                    </p>
                                    {col.summary && (
                                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                            {col.summary}
                                        </p>
                                    )}
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* 예약 권유 문구 */}
                <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-5 rounded-xl border border-primary/20">
                    <p className="text-sm text-foreground leading-relaxed">
                        {result.reservationMessage}
                    </p>
                </div>

                {/* 하단 버튼 */}
                <div className="flex flex-col space-y-3 pt-2">
                    <Button
                        type="button"
                        onClick={onReserve}
                        className="w-full py-6 bg-foreground text-white rounded-xl font-bold hover:bg-foreground/90"
                    >
                        원장님께 정밀 진단 예약하기
                    </Button>
                    <button
                        type="button"
                        onClick={onReset}
                        className="w-full py-3 text-sm text-muted-foreground font-medium hover:text-foreground transition-colors"
                    >
                        처음부터 다시 분석하기
                    </button>
                </div>

                <p className="text-center text-xs text-muted-foreground/70 pt-4 border-t border-gray-100 leading-relaxed">
                    * 본 결과는 진료 전 이해를 돕기 위한 예비 분석이며 의학적 확진이나 진단을 대신하지 않습니다.
                    정확한 상태 확인은 미국 근골격계 초음파 자격(RMSK)을 보유한 원장님의 직접 진찰이 필요합니다.
                </p>
            </div>
        </div>
    );
}
