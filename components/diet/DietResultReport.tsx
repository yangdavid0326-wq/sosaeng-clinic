'use client';

import Link from 'next/link';
import {
    AlertTriangle,
    ArrowLeft,
    CalendarCheck,
    CheckCircle2,
    RotateCcw,
    Sparkles,
    Stethoscope,
    XCircle,
} from 'lucide-react';
import { DIET_MODE_MAP } from '@/lib/diet/modes';
import { DietAnalysisResult, DietDiagnosisModeId } from '@/lib/diet/types';
import { DietResultCharts } from './DietResultCharts';
import { DietSharePanel } from './DietSharePanel';

interface DietResultReportProps {
    result: DietAnalysisResult;
    isSharedPreview?: boolean;
    onRestart: () => void;
    onSelectOtherMode: (mode: DietDiagnosisModeId) => void;
    onBackToHub: () => void;
    onReserve: () => void;
}

export function DietResultReport({
    result,
    isSharedPreview = false,
    onRestart,
    onSelectOtherMode,
    onBackToHub,
    onReserve,
}: DietResultReportProps) {
    const modeMeta = DIET_MODE_MAP[result.mode];
    const { primary, secondary, yoyoRisk, bmiSummary } = result;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* 공유 미리보기 안내 배너 */}
            {isSharedPreview && (
                <div className="rounded-2xl bg-purple-50 border border-purple-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs md:text-sm font-semibold text-purple-900">
                        친구가 공유한 진단 결과입니다. 내 몸에 맞는 결과도 직접 확인해보세요!
                    </p>
                    <button
                        type="button"
                        onClick={onRestart}
                        className="px-3.5 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700"
                    >
                        나도 직접 진단하기
                    </button>
                </div>
            )}

            {/* 상단 메인 결과 헤더 */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div
                    className="h-2 w-full"
                    style={{ backgroundColor: primary.color }}
                />
                <div className="p-6 md:p-8 text-center">
                    <div className="flex items-center justify-between gap-2 mb-5">
                        <button
                            type="button"
                            onClick={onBackToHub}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            전체 진단 보기
                        </button>
                        <span
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${modeMeta.accentBg} ${modeMeta.accentText} ${modeMeta.accentBorder}`}
                        >
                            {modeMeta.shortTitle} · {result.confidenceLabel}
                        </span>
                    </div>

                    {primary.hanjaOrCode && (
                        <span
                            className="inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white mb-3"
                            style={{ backgroundColor: primary.color }}
                        >
                            {primary.hanjaOrCode}
                        </span>
                    )}

                    <h2 className="text-3xl md:text-4xl font-black text-foreground tracking-tight">
                        {primary.label}
                    </h2>
                    <p className={`text-sm md:text-base font-bold mt-2 ${primary.textColor}`}>
                        {primary.tagline}
                    </p>
                    <p className="text-xs md:text-sm text-muted-foreground mt-1">
                        {result.compositeLabel}
                    </p>

                    <p className="text-sm md:text-base text-muted-foreground leading-relaxed mt-5 max-w-2xl mx-auto">
                        {primary.summary}
                    </p>

                    {/* TOP 3 점수 요약 */}
                    <div className="grid grid-cols-3 gap-3 mt-7 pt-6 border-t border-gray-100">
                        {result.ranked.slice(0, 3).map((item, idx) => (
                            <div
                                key={item.key}
                                className={`rounded-2xl p-3.5 border ${
                                    idx === 0
                                        ? `${primary.softBg} ${primary.borderColor}`
                                        : 'bg-gray-50 border-gray-100'
                                }`}
                            >
                                <div className="text-[11px] font-bold text-muted-foreground mb-1">
                                    {idx + 1}순위
                                </div>
                                <div className="text-xs md:text-sm font-bold text-foreground truncate">
                                    {item.shortLabel}
                                </div>
                                <div
                                    className="text-xl md:text-2xl font-black mt-1"
                                    style={{ color: idx === 0 ? primary.color : '#475569' }}
                                >
                                    {item.percentage}%
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* 실패 패턴 리포트는 SNS 공유 패널을 상단에 강조 배치 */}
            {result.mode === 'failure-report' && <DietSharePanel result={result} emphasize />}

            {/* 요요 위험도 게이지 (비만유형 & 요요위험도 진단 전용) */}
            {yoyoRisk && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                            <h3 className="text-lg font-black text-foreground">
                                요요 위험도 분석
                            </h3>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">
                            {yoyoRisk.score}점 / 100점 · {yoyoRisk.level}
                        </span>
                    </div>
                    <div className="w-full h-3.5 bg-gray-100 rounded-full overflow-hidden mb-3">
                        <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                                width: `${yoyoRisk.score}%`,
                                background:
                                    yoyoRisk.score >= 70
                                        ? 'linear-gradient(90deg, #f59e0b, #dc2626)'
                                        : yoyoRisk.score >= 45
                                            ? 'linear-gradient(90deg, #10b981, #f59e0b)'
                                            : '#10b981',
                            }}
                        />
                    </div>
                    <p className="text-sm text-foreground font-medium leading-relaxed">
                        {yoyoRisk.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                        💡 유지 전략: {yoyoRisk.strategy}
                    </p>
                </div>
            )}

            {/* 선택 입력 BMI 요약 (정체기 진단 전용) */}
            {bmiSummary && (
                <div className="bg-white rounded-3xl border border-amber-100 shadow-sm p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <h3 className="text-base font-black text-foreground">
                            입력 정보 기반 체질량지수(BMI) 참고
                        </h3>
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            BMI {bmiSummary.bmi} · {bmiSummary.label}
                        </span>
                    </div>
                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                        {bmiSummary.advice}
                        {bmiSummary.targetLossKg
                            ? ` (목표 감량 ${bmiSummary.targetLossKg}kg 기준, 약 ${Math.max(4, Math.ceil(bmiSummary.targetLossKg * 2))}~${Math.max(8, Math.ceil(bmiSummary.targetLossKg * 3))}주 완만한 감량 페이스를 권장합니다.)`
                            : ''}
                    </p>
                </div>
            )}

            {/* 차트 영역 */}
            <DietResultCharts result={result} />

            {/* DO / DONT 전략 카드 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-3xl bg-emerald-50/70 border border-emerald-200 p-6">
                    <h3 className="text-base font-black text-emerald-800 flex items-center gap-2 mb-4">
                        <CheckCircle2 className="w-5 h-5" />
                        내게 맞는 핵심 전략 (DO)
                    </h3>
                    <ul className="space-y-2.5">
                        {primary.doList.map((item, idx) => (
                            <li
                                key={idx}
                                className="text-sm text-emerald-950 leading-relaxed flex items-start gap-2"
                            >
                                <span className="font-black text-emerald-600 mt-0.5">•</span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="rounded-3xl bg-rose-50/70 border border-rose-200 p-6">
                    <h3 className="text-base font-black text-rose-800 flex items-center gap-2 mb-4">
                        <XCircle className="w-5 h-5" />
                        피해야 할 다이어트 (DON’T)
                    </h3>
                    <ul className="space-y-2.5">
                        {primary.dontList.map((item, idx) => (
                            <li
                                key={idx}
                                className="text-sm text-rose-950 leading-relaxed flex items-start gap-2"
                            >
                                <span className="font-black text-rose-600 mt-0.5">•</span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* 소생한의원 맞춤 처방 방향 */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-7">
                <div className="flex items-center gap-2 mb-3">
                    <Stethoscope className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-black text-foreground">
                        소생한의원 맞춤 감량 방향
                    </h3>
                </div>
                <div className={`rounded-2xl p-5 border mb-5 ${primary.softBg} ${primary.borderColor}`}>
                    <h4 className="text-base md:text-lg font-black text-foreground mb-1.5">
                        {primary.prescriptionTitle}
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        {primary.prescriptionDesc}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
                    {primary.clinicFocus.map((focus, idx) => (
                        <div
                            key={idx}
                            className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4 text-sm font-semibold text-foreground leading-relaxed"
                        >
                            <span className="text-xs font-black text-primary block mb-1">
                                POINT 0{idx + 1}
                            </span>
                            {focus}
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl bg-gray-50 border border-gray-100 p-4 space-y-1.5">
                    <p className="text-xs font-bold text-foreground">생활 루틴 팁</p>
                    {primary.lifestyleTips.map((tip, idx) => (
                        <p key={idx} className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                            - {tip}
                        </p>
                    ))}
                    <p className="text-[11px] text-muted-foreground pt-2">
                        ※ 본 진단은 자가 점검용 참고 자료이며, 개인별 체질·건강 상태에 따라 실제 처방은 달라질 수 있습니다.
                    </p>
                </div>
            </div>

            {/* 2순위 동반 요인 안내 */}
            <div className="rounded-2xl bg-white border border-gray-100 p-5 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                    <p className="text-xs font-bold text-primary mb-1">함께 점검하면 좋은 2순위 요인</p>
                    <p className="text-sm font-bold text-foreground">{secondary.label}</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {secondary.tagline} · {secondary.doList[0]}
                    </p>
                </div>
            </div>

            {/* 다른 3개 진단 모드에서도 SNS 공유 패널 제공 */}
            {result.mode !== 'failure-report' && <DietSharePanel result={result} />}

            {/* 다른 진단 이어서 해보기 & 사상체질 연계 */}
            <div className="rounded-3xl bg-white border border-gray-100 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h3 className="text-base font-black text-foreground">
                        다른 다이어트 진단도 이어서 해보세요
                    </h3>
                    <Link
                        href="/sasang-diagnosis"
                        className="text-xs font-bold text-primary hover:underline"
                    >
                        사상체질 진단도 해보기 →
                    </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(['cause', 'plateau', 'obesity-yoyo', 'failure-report'] as DietDiagnosisModeId[])
                        .filter((id) => id !== result.mode)
                        .map((id) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => onSelectOtherMode(id)}
                                className="p-3 rounded-xl border border-gray-200 hover:border-primary hover:bg-primary/5 text-left transition-all"
                            >
                                <span className="text-[11px] font-bold text-muted-foreground block">
                                    {DIET_MODE_MAP[id].badge}
                                </span>
                                <span className="text-xs font-bold text-foreground leading-snug mt-0.5 block">
                                    {DIET_MODE_MAP[id].shortTitle}
                                </span>
                            </button>
                        ))}
                </div>
            </div>

            {/* 하단 CTA 버튼 */}
            <div className="flex flex-col sm:flex-row gap-3">
                <button
                    type="button"
                    onClick={onReserve}
                    className="flex-1 h-14 px-6 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-base shadow-md hover:shadow-lg transition-all inline-flex items-center justify-center gap-2"
                >
                    <CalendarCheck className="w-5 h-5" />
                    네이버로 다이어트 상담 예약
                </button>
                <button
                    type="button"
                    onClick={onRestart}
                    className="h-14 px-6 rounded-2xl bg-white border-2 border-gray-200 hover:bg-gray-50 text-foreground font-bold text-sm transition-all inline-flex items-center justify-center gap-2"
                >
                    <RotateCcw className="w-4 h-4" />
                    다시 진단하기
                </button>
            </div>
        </div>
    );
}
