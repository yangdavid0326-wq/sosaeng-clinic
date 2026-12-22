'use client';

import Link from 'next/link';
import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Dna,
    Layers,
    Sparkles,
    TrendingUp,
} from 'lucide-react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import {
    APPROACH_COMPARISON,
    CLINIC_CHECK_ITEMS,
    CONSTITUTION_GUIDES,
    MECHANISM_PIPELINE,
} from '@/lib/growth/content';
import type { GrowthAnalysisResult } from '@/lib/growth/types';

interface GrowthResultViewProps {
    result: GrowthAnalysisResult;
    onReservation: () => void;
    onReset: () => void;
}

export function GrowthResultView({
    result,
    onReservation,
    onReset,
}: GrowthResultViewProps) {
    const guide = CONSTITUTION_GUIDES[result.constitution];

    const stageTheme =
        result.stageId === 'late_spine'
            ? {
                  badgeBg: 'bg-indigo-100',
                  badgeText: 'text-indigo-700',
                  boxBg: 'bg-indigo-50',
                  border: 'border-indigo-500',
                  text: 'text-indigo-900',
              }
            : result.stageId === 'precocious_risk'
            ? {
                  badgeBg: 'bg-red-100',
                  badgeText: 'text-red-700',
                  boxBg: 'bg-red-50',
                  border: 'border-red-500',
                  text: 'text-red-900',
              }
            : result.stageId === 'golden_time'
            ? {
                  badgeBg: 'bg-amber-100',
                  badgeText: 'text-amber-800',
                  boxBg: 'bg-amber-50',
                  border: 'border-amber-500',
                  text: 'text-amber-900',
              }
            : {
                  badgeBg: 'bg-emerald-100',
                  badgeText: 'text-emerald-700',
                  boxBg: 'bg-emerald-50',
                  border: 'border-emerald-500',
                  text: 'text-emerald-900',
              };

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden animate-in zoom-in duration-500">
            {/* 헤더 */}
            <div className="text-center p-6 sm:p-8 border-b border-gray-100 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-4 bg-white border border-gray-200 text-foreground">
                    <span className={`px-2 py-0.5 rounded-full ${stageTheme.badgeBg} ${stageTheme.badgeText}`}>
                        {result.stageBadge}
                    </span>
                    <span>{result.yearsLeftLabel}</span>
                </div>
                <div className="flex justify-center mb-3">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-amber-50 rounded-full border border-amber-100">
                        <TrendingUp className="text-amber-600 w-7 h-7" />
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                    우리 아이 성장 기전 분석 리포트
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    유전적 예측치뿐만 아니라 IGF-1 생성 환경, 성장판 세포분열 재료,
                    골화 속도 및 잔여 성장 가능성을 종합 분석했습니다.
                </p>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
                {/* 핵심 수치 카드 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 bg-gray-50 rounded-xl text-center border border-gray-100">
                        <span className="text-xs font-medium text-muted-foreground block mb-1">
                            유전적 예상 키 (MPH)
                        </span>
                        <span className="text-3xl sm:text-4xl font-black text-foreground">
                            {result.mphBase}
                        </span>
                        <span className="text-base text-muted-foreground"> cm</span>
                    </div>
                    <div className="p-5 bg-primary/10 rounded-xl text-center border border-primary/20">
                        <span className="text-xs font-semibold text-primary block mb-1">
                            통합 관리 시 목표 잠재 구간
                        </span>
                        <span className="text-2xl sm:text-3xl font-black text-primary">
                            {result.optimalMin}~{result.optimalMax}
                        </span>
                        <span className="text-base text-primary/70"> cm</span>
                    </div>
                </div>

                {/* 현재 성장 단계 요약 */}
                <div className={`p-5 rounded-xl border-l-4 ${stageTheme.boxBg} ${stageTheme.border}`}>
                    <div className="flex items-start gap-3">
                        <Clock className={`w-5 h-5 shrink-0 mt-0.5 ${stageTheme.badgeText}`} />
                        <div>
                            <h3 className={`font-bold text-base mb-1.5 ${stageTheme.text}`}>
                                {result.stageTitle}
                            </h3>
                            <p className="text-sm text-foreground/80 leading-relaxed">
                                {result.stageDescription}
                            </p>
                        </div>
                    </div>
                </div>

                {/* 조건부 핵심 강조: 초경 후 / 후반부 척추 잔여 성장 */}
                {result.showSpineHighlight && (
                    <div className="p-5 sm:p-6 rounded-xl bg-indigo-50 border-2 border-indigo-200">
                        <div className="flex items-start gap-3">
                            <Sparkles className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
                            <div className="space-y-2">
                                <h3 className="font-bold text-indigo-950 text-base">
                                    초경 이후 · 후반부에도 척추 성장 여지는 남아 있습니다
                                </h3>
                                <p className="text-sm text-indigo-900/90 leading-relaxed">
                                    {result.spineHighlightReason}
                                </p>
                                <p className="text-sm text-indigo-900/90 leading-relaxed">
                                    대퇴골·정강이 같은 <strong>사지의 긴 뼈(장골) 성장판</strong>은
                                    비교적 먼저 닫히지만, <strong>척추 성장판</strong>은 성장호르몬과
                                    성장 신호에 더 천천히 반응하며 늦게 닫히는 생리적 특성이 있습니다.
                                    “이미 끝났다”고 단정하기보다 현재 남아 있는 척추 성장 여력을
                                    먼저 확인하는 것이 중요합니다.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* 조건부 핵심 강조: 성조숙 · 조기 골화 주의 */}
                {result.showPrecociousHighlight && (
                    <div className="p-5 sm:p-6 rounded-xl bg-red-50 border-2 border-red-200">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                            <div className="space-y-2">
                                <h3 className="font-bold text-red-950 text-base">
                                    조기 골화 · 줄기세포 고갈 주의 신호
                                </h3>
                                <p className="text-sm text-red-900/90 leading-relaxed">
                                    성조숙증의 핵심 문제는 단순히 2차 성징이 빠르다는 데 있지
                                    않습니다. 성장판 연골세포의{' '}
                                    <strong>증식 → 비대 → 골화</strong> 과정이 폭발적으로 가속되면
                                    성장의 원천인 <strong>줄기세포가 조기에 고갈</strong>되면서 최종
                                    키가 손실을 볼 수 있습니다. 성장은 촉진하되 골화 속도는
                                    안정화하는 양방향 조절 접근이 필요합니다.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* 소아청소년 보정 BMI */}
                <div
                    className="p-5 rounded-xl border-2"
                    style={{
                        borderColor: result.bmi.borderColor,
                        backgroundColor: result.bmi.bgColor,
                    }}
                >
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h3 className="font-bold text-foreground mb-1">
                                연령·성별 보정 체질량(BMI) 평가
                            </h3>
                            <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed">
                                {result.bmi.note}
                            </p>
                        </div>
                        <div className="text-center shrink-0">
                            <div
                                className="w-20 h-20 rounded-full flex items-center justify-center mb-1.5"
                                style={{ backgroundColor: result.bmi.color }}
                            >
                                <span
                                    className={`${
                                        result.bmi.label.length >= 4 ? 'text-sm' : 'text-base'
                                    } font-black text-white text-center leading-tight px-1`}
                                >
                                    {result.bmi.label}
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                BMI {result.bmi.bmi}
                            </p>
                        </div>
                    </div>
                </div>

                {/* 3대 성장 축 프로파일 */}
                <div className="p-5 sm:p-6 rounded-xl bg-gray-50 border border-gray-100 space-y-5">
                    <div>
                        <div className="flex items-center gap-2 text-foreground font-bold text-base mb-1">
                            <Dna className="w-5 h-5 text-primary" />
                            <span>아이의 3대 성장 축 상태 분석</span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            최우선 관리 포인트:{' '}
                            <strong className="text-foreground">{result.priorityFocus}</strong>
                        </p>
                    </div>

                    <div className="space-y-4">
                        {result.axes.map((axis) => (
                            <div key={axis.id} className="bg-white p-4 rounded-xl border border-gray-100">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div>
                                        <p className="font-bold text-sm text-foreground">
                                            {axis.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {axis.subtitle}
                                        </p>
                                    </div>
                                    <span
                                        className="text-xs font-bold px-2.5 py-1 rounded-full text-white shrink-0"
                                        style={{ backgroundColor: axis.color }}
                                    >
                                        {axis.level} ({axis.score}점)
                                    </span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                                    <div
                                        className="h-full rounded-full transition-all duration-700"
                                        style={{
                                            width: `${axis.score}%`,
                                            backgroundColor: axis.color,
                                        }}
                                    />
                                </div>
                                <p className="text-xs text-foreground/80 leading-relaxed">
                                    {axis.summary}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 성장 기전 3단계 파이프라인 */}
                <div className="p-5 sm:p-6 rounded-xl border border-gray-200 bg-white space-y-4">
                    <div>
                        <h3 className="font-bold text-base text-foreground mb-1">
                            왜 성장호르몬만으로 키가 충분히 크지 않을까요?
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            실제 키 성장은 아래 3단계 기전이 모두 원활하게 연결되어야 완성됩니다.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {MECHANISM_PIPELINE.map((item) => (
                            <div
                                key={item.step}
                                className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-1.5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-primary">
                                        STEP {item.step}
                                    </span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-gray-200 text-muted-foreground">
                                        {item.role}
                                    </span>
                                </div>
                                <p className="font-bold text-sm text-foreground">{item.title}</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    {item.detail}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 성장 예측 그래프 */}
                <div className="space-y-3">
                    <h3 className="font-bold text-base text-foreground">
                        성장 궤적 비교 시뮬레이션
                    </h3>
                    <div className="h-60 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                            <LineChart data={result.chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis hide domain={['dataMin - 8', 'dataMax + 8']} />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '12px',
                                        border: 'none',
                                        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                                    }}
                                    formatter={(value: number | undefined) =>
                                        value !== undefined ? [`${value} cm`] : ['-']
                                    }
                                />
                                <Line
                                    type="monotone"
                                    dataKey="genetic"
                                    stroke="#6b7280"
                                    strokeWidth={3}
                                    dot={{ r: 5, fill: '#6b7280' }}
                                    name="유전적 예상 키"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="optimal"
                                    stroke="hsl(var(--primary))"
                                    strokeWidth={4}
                                    dot={{ r: 6, fill: 'hsl(var(--primary))' }}
                                    activeDot={{ r: 8 }}
                                    name="통합 관리 목표선"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-6 text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-0.5 bg-gray-500" />
                            <span className="text-muted-foreground">유전적 예상 키</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-0.5 bg-primary" />
                            <span className="text-primary font-medium">통합 관리 잠재력</span>
                        </div>
                    </div>
                </div>

                {/* 접근 방식 비교: 일반 접근 vs 소생한의원 양방향 조절 */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 overflow-hidden">
                    <div className="p-5 border-b border-amber-200/70">
                        <div className="flex items-center gap-2 font-bold text-foreground text-base mb-1">
                            <Layers className="w-5 h-5 text-amber-600" />
                            <span>성장 치료 접근법 비교</span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            단순 호르몬 보충과 담즙산·줄기세포 활성 기반의 양방향 조절은 작동
                            범위가 다릅니다.
                        </p>
                    </div>
                    <div className="divide-y divide-amber-200/60">
                        {APPROACH_COMPARISON.map((row) => (
                            <div key={row.aspect} className="p-4 sm:p-5 space-y-2.5">
                                <p className="text-xs font-bold text-amber-800">{row.aspect}</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                                    <div className="p-3 rounded-lg bg-white/80 border border-gray-200">
                                        <span className="block font-bold text-gray-600 mb-1">
                                            일반적 접근 (호르몬 중심)
                                        </span>
                                        <p className="text-gray-600">{row.conventional}</p>
                                    </div>
                                    <div className="p-3 rounded-lg bg-white border border-primary/30">
                                        <span className="block font-bold text-primary mb-1">
                                            소생한의원 양방향 조절
                                        </span>
                                        <p className="text-foreground/90">{row.sosaeng}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 체질별 상세 가이드 */}
                <div className="bg-gray-50 p-5 sm:p-6 rounded-xl border-l-4 border-primary space-y-3">
                    <h4 className="font-bold text-foreground text-base">{guide.title}</h4>
                    <p className="text-sm text-foreground/80 leading-relaxed">{guide.summary}</p>
                    <p className="text-xs font-semibold text-primary bg-primary/10 inline-block px-3 py-1 rounded-full">
                        핵심 방향: {guide.mechanismFocus}
                    </p>
                    <ul className="space-y-2 pt-1">
                        {guide.carePoints.map((point) => (
                            <li
                                key={point}
                                className="flex items-start gap-2 text-xs sm:text-sm text-foreground/80 leading-relaxed"
                            >
                                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* 내원 시 정밀 확인 항목 + CTA */}
                <div className="p-5 sm:p-6 rounded-xl bg-foreground text-white space-y-4">
                    <div>
                        <h4 className="font-bold text-lg mb-1">
                            소생한의원 정밀 성장 상담에서 확인하는 항목
                        </h4>
                        <p className="text-xs sm:text-sm text-white/75">
                            간이 진단 결과를 바탕으로 아이의 실제 성장 축과 잔여 여력을 1:1로
                            점검합니다.
                        </p>
                    </div>
                    <ul className="space-y-2">
                        {CLINIC_CHECK_ITEMS.map((item) => (
                            <li
                                key={item}
                                className="flex items-start gap-2 text-xs sm:text-sm text-white/90"
                            >
                                <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="pt-2 flex flex-col gap-2.5">
                        <Button
                            onClick={onReservation}
                            className="w-full py-6 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all"
                        >
                            소아 성장 정밀 상담 예약하기
                        </Button>
                        <div className="grid grid-cols-2 gap-2">
                            <Link
                                href="/fees"
                                className="w-full py-3 text-center text-xs sm:text-sm rounded-xl border border-white/25 text-white/90 hover:bg-white/10 transition-colors"
                            >
                                진료·비용 안내 보기
                            </Link>
                            <button
                                type="button"
                                onClick={onReset}
                                className="w-full py-3 text-xs sm:text-sm rounded-xl border border-white/25 text-white/90 hover:bg-white/10 transition-colors"
                            >
                                다시 진단하기
                            </button>
                        </div>
                    </div>
                </div>

                <p className="text-center text-xs text-muted-foreground/70 pt-2 border-t border-gray-100 leading-relaxed">
                    * 본 결과는 입력된 정보와 성장 생리학 지표를 바탕으로 한 예비 분석 가이드입니다.
                    정확한 성장판 상태, IGF-1·대사 환경, 체질 및 잔여 성장 가능성은 내원 진찰과
                    정밀 평가를 통해 확인해야 합니다.
                </p>
            </div>
        </div>
    );
}
