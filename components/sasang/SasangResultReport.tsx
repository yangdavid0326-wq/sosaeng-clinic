'use client';

import { useState } from 'react';
import {
    Activity,
    AlertTriangle,
    Calendar,
    Check,
    CheckCircle2,
    ClipboardCopy,
    Dumbbell,
    HeartPulse,
    RotateCcw,
    Sparkles,
    Stethoscope,
    Utensils,
    XCircle,
} from 'lucide-react';
import { SasangResultCharts } from './SasangResultCharts';
import { CONSTITUTION_GUIDES } from '@/lib/sasang/constitutions';
import { SasangAnalysisResult } from '@/lib/sasang/types';

interface SasangResultReportProps {
    result: SasangAnalysisResult;
    onRestart: () => void;
    onReserve: () => void;
}

function getConfidenceStyle(confidence: SasangAnalysisResult['confidence']): string {
    if (confidence === '명확형') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (confidence === '우세형') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-amber-50 text-amber-800 border-amber-200';
}

const TRAIT_LABELS = [
    { key: '열성경향', left: '한성(冷)', right: '열성(熱)' },
    { key: '발산기운', left: '응축·수렴', right: '발산·상승' },
    { key: '소화흡수력', left: '예민·약함', right: '왕성·강함' },
    { key: '대사지구력', left: '쉽게 피로', right: '지구력 높음' },
] as const;

export function SasangResultReport({
    result,
    onRestart,
    onReserve,
}: SasangResultReportProps) {
    const [copied, setCopied] = useState(false);

    const primaryGuide = CONSTITUTION_GUIDES[result.primary];
    const secondaryGuide = CONSTITUTION_GUIDES[result.secondary];
    const primaryScore = result.ranked[0];
    const secondaryScore = result.ranked[1];

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(result.summaryText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // 클립보드 권한이 없는 환경에서는 무시
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* 상단 메인 결과 헤더 */}
            <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
                <div
                    className="p-6 md:p-8 text-white"
                    style={{
                        background: `linear-gradient(135deg, ${primaryGuide.color} 0%, ${primaryGuide.color}dd 100%)`,
                    }}
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                            <Sparkles className="h-3.5 w-3.5" />
                            사상체질 자가진단 리포트
                        </span>
                        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                            {primaryGuide.organBalance}
                        </span>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-sm text-white/85 font-medium mb-1">
                                추정 1순위 체질
                            </p>
                            <div className="flex items-baseline gap-3">
                                <h2 className="text-4xl md:text-5xl font-black tracking-tight">
                                    {primaryGuide.name}
                                </h2>
                                <span className="text-xl md:text-2xl font-medium text-white/85">
                                    {primaryGuide.hanja}
                                </span>
                            </div>
                            <p className="mt-2 text-sm md:text-base text-white/95 font-medium">
                                {primaryGuide.tagline}
                            </p>
                        </div>

                        <div className="flex items-center gap-3 md:flex-col md:items-end">
                            <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-center backdrop-blur-sm">
                                <p className="text-[11px] font-medium text-white/85">적합도</p>
                                <p className="text-2xl md:text-3xl font-black">
                                    {primaryScore.percentage}%
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 요약 및 판정 확신도 */}
                <div className="p-6 md:p-7 space-y-5">
                    <p className="text-sm md:text-base text-foreground/90 leading-relaxed">
                        {primaryGuide.summary}
                    </p>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-gray-50/80 p-4">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getConfidenceStyle(
                                        result.confidence
                                    )}`}
                                >
                                    판정 구분: {result.confidence}
                                </span>
                                <span className="text-xs text-muted-foreground font-medium">
                                    2순위 {secondaryGuide.name}({secondaryScore.percentage}%)와{' '}
                                    {result.gap}%p 차이
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                {result.confidenceDescription}
                            </p>
                        </div>
                    </div>

                    {/* 4대 체질 점수 요약 스트립 */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {result.ranked.map((item, idx) => {
                            const g = CONSTITUTION_GUIDES[item.constitution];
                            const isTop = idx === 0;
                            return (
                                <div
                                    key={item.constitution}
                                    className="rounded-xl border p-3 text-center transition-colors"
                                    style={{
                                        borderColor: isTop ? g.borderColor : '#f1f5f9',
                                        backgroundColor: isTop ? g.softBg : '#f8fafc',
                                    }}
                                >
                                    <div className="text-[11px] font-semibold text-muted-foreground">
                                        {idx + 1}순위
                                    </div>
                                    <div
                                        className="text-sm font-bold mt-0.5"
                                        style={{ color: isTop ? g.textColor : '#0f172a' }}
                                    >
                                        {item.constitution}
                                    </div>
                                    <div className="text-lg font-black text-foreground mt-0.5">
                                        {item.percentage}%
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 시각화 차트 */}
            <SasangResultCharts result={result} />

            {/* 체질 고유 성향 밸런스 + 영역별 우세 체질 */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4">
                    <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-bold text-foreground">
                            {primaryGuide.name} 체질 성향 지표
                        </h3>
                    </div>
                    <div className="space-y-3.5">
                        {TRAIT_LABELS.map((trait) => {
                            const value = primaryGuide.traitProfile[trait.key];
                            return (
                                <div key={trait.key} className="space-y-1.5">
                                    <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                                        <span>{trait.left}</span>
                                        <span className="font-bold text-foreground">{trait.key}</span>
                                        <span>{trait.right}</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full transition-all duration-500"
                                            style={{
                                                width: `${value}%`,
                                                backgroundColor: primaryGuide.color,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3">
                    <div className="flex items-center gap-2">
                        <HeartPulse className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-bold text-foreground">
                            5대 영역별 우세 체질
                        </h3>
                    </div>
                    <div className="space-y-2.5">
                        {result.domainBreakdown.map((item) => {
                            const domGuide = CONSTITUTION_GUIDES[item.dominant];
                            return (
                                <div
                                    key={item.domain}
                                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/60 px-3.5 py-2.5"
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="text-xs font-semibold text-foreground truncate">
                                            {item.domain}
                                        </span>
                                        {item.weight >= 1.3 && (
                                            <span className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">
                                                핵심
                                            </span>
                                        )}
                                    </div>
                                    <span
                                        className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold"
                                        style={{
                                            backgroundColor: domGuide.softBg,
                                            color: domGuide.textColor,
                                        }}
                                    >
                                        {item.dominant}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 체질 상세 특징 2x2 */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4">
                <h3 className="text-base font-bold text-foreground">
                    {primaryGuide.name}의 주요 특징
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="rounded-xl bg-gray-50/80 p-4 border border-gray-100">
                        <p className="text-xs font-bold text-primary mb-1">체형 · 외형</p>
                        <p className="text-sm text-foreground/90 leading-relaxed">
                            {primaryGuide.characteristics.body}
                        </p>
                    </div>
                    <div className="rounded-xl bg-gray-50/80 p-4 border border-gray-100">
                        <p className="text-xs font-bold text-primary mb-1">생리 · 소증(素證)</p>
                        <p className="text-sm text-foreground/90 leading-relaxed">
                            {primaryGuide.characteristics.physiology}
                        </p>
                    </div>
                    <div className="rounded-xl bg-gray-50/80 p-4 border border-gray-100">
                        <p className="text-xs font-bold text-primary mb-1">성정 · 기질</p>
                        <p className="text-sm text-foreground/90 leading-relaxed">
                            {primaryGuide.characteristics.temperament}
                        </p>
                    </div>
                    <div className="rounded-xl bg-amber-50/60 p-4 border border-amber-100">
                        <p className="text-xs font-bold text-amber-800 mb-1 flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            주의할 증상 · 취약점
                        </p>
                        <p className="text-sm text-amber-950/90 leading-relaxed">
                            {primaryGuide.characteristics.weakness}
                        </p>
                    </div>
                </div>
            </section>

            {/* 식이 가이드 (권장 vs 주의) */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-primary" />
                    <h3 className="text-base font-bold text-foreground">맞춤 식이 가이드</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 space-y-2.5">
                        <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4" />
                            이로운 음식 (권장)
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {primaryGuide.recommendedFoods.map((food) => (
                                <span
                                    key={food}
                                    className="rounded-full bg-white border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-900"
                                >
                                    {food}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4 space-y-2.5">
                        <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                            <XCircle className="h-4 w-4" />
                            줄이면 좋은 음식 (주의)
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {primaryGuide.cautionFoods.map((food) => (
                                <span
                                    key={food}
                                    className="rounded-full bg-white border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-900"
                                >
                                    {food}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 생활 관리 · 운동 · 진료 포인트 */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3">
                    <div className="flex items-center gap-2">
                        <Dumbbell className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-bold text-foreground">생활 · 운동 관리</h3>
                    </div>
                    <ul className="space-y-2 text-sm text-foreground/90 leading-relaxed">
                        {primaryGuide.lifestyleTips.map((tip, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                <span>{tip}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="rounded-xl bg-gray-50 p-3 text-xs text-foreground/85 border border-gray-100 leading-relaxed">
                        <strong className="font-bold text-foreground">추천 운동:</strong>{' '}
                        {primaryGuide.exerciseTip}
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3">
                    <div className="flex items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-bold text-foreground">
                            한의원 상담 시 중점 포인트
                        </h3>
                    </div>
                    <div className="space-y-2">
                        {primaryGuide.clinicFocus.map((item, idx) => (
                            <div
                                key={idx}
                                className="flex items-center gap-2.5 rounded-xl bg-primary/5 px-3.5 py-2.5 text-sm font-medium text-foreground"
                            >
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                                    {idx + 1}
                                </span>
                                {item}
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed pt-1">
                        실제 처방·치료는 자가진단 결과뿐 아니라 맥진, 복진, 현재 증상을 종합해
                        맞춤으로 결정됩니다.
                    </p>
                </div>
            </section>

            {/* 진료 예약 시 활용 요약 복사 */}
            <section className="rounded-2xl border border-gray-200 bg-gray-50 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-foreground">
                            진료 상담용 결과 요약 복사
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            내원 또는 온라인 상담 시 아래 결과를 복사해 전달하실 수 있습니다.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-bold text-foreground hover:bg-gray-100 transition-colors"
                    >
                        {copied ? (
                            <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                복사 완료
                            </>
                        ) : (
                            <>
                                <ClipboardCopy className="h-3.5 w-3.5" />
                                결과 복사
                            </>
                        )}
                    </button>
                </div>
                <pre className="whitespace-pre-wrap rounded-xl bg-white border border-gray-200 p-3.5 text-xs text-foreground/85 leading-relaxed font-sans">
                    {result.summaryText}
                </pre>
            </section>

            {/* 하단 액션 버튼 */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
                <button
                    type="button"
                    onClick={onReserve}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-base font-bold text-white shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
                >
                    <Calendar className="h-5 w-5" />
                    체질 맞춤 상담 예약하기
                </button>
                <button
                    type="button"
                    onClick={onRestart}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-8 py-4 text-base font-semibold text-foreground transition-colors hover:bg-gray-50"
                >
                    <RotateCcw className="h-4 w-4" />
                    다시 진단하기
                </button>
            </div>
        </div>
    );
}
