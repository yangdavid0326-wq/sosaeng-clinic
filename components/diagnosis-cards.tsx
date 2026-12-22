'use client';

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Scale, Activity, Baby, Flame, ShieldAlert, Share2, ArrowRight } from "lucide-react";
import { DIET_MODES } from "@/lib/diet/modes";
import { DietDiagnosisModeId } from "@/lib/diet/types";

const DIET_ICON_MAP: Record<DietDiagnosisModeId, typeof Flame> = {
    cause: Flame,
    plateau: ShieldAlert,
    'obesity-yoyo': Scale,
    'failure-report': Share2,
};

export function DiagnosisCards() {
    return (
        <div className="space-y-8">
            {/* 기본 자가진단 3종 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 사상체질 자가진단 */}
                <Link href="/sasang-diagnosis">
                    <Card className="cursor-pointer transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] rounded-3xl shadow-premium border-0 bg-white h-full group">
                        <CardHeader>
                            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 transition-colors group-hover:bg-primary/20">
                                <User className="h-7 w-7 text-primary" />
                            </div>
                            <CardTitle className="text-2xl font-black">사상체질 자가진단</CardTitle>
                            <CardDescription className="text-base text-muted-foreground/80">
                                나의 체질을 확인하고 맞춤 건강 정보를 받아보세요
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="w-full h-12 flex items-center justify-center bg-gray-50 text-foreground font-bold group-hover:bg-primary group-hover:text-white transition-all rounded-xl text-sm">
                                진단 시작하기
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* 근골격계 정밀 분석 */}
                <Link href="/musculoskeletal-diagnosis">
                    <Card className="cursor-pointer transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] rounded-3xl shadow-premium border-0 bg-white h-full group">
                        <CardHeader>
                            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 transition-colors group-hover:bg-blue-100">
                                <Activity className="h-7 w-7 text-blue-600" />
                            </div>
                            <CardTitle className="text-2xl font-black">근골격계 정밀 분석</CardTitle>
                            <CardDescription className="text-base text-muted-foreground/80">
                                통증의 원인을 정확히 파악하고 맞춤 치료를 받아보세요
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="w-full h-12 flex items-center justify-center bg-gray-50 text-foreground font-bold group-hover:bg-blue-600 group-hover:text-white transition-all rounded-xl text-sm">
                                진단 시작하기
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* 소아 성장 예측 */}
                <Link href="/growth-simulator">
                    <Card className="cursor-pointer transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] rounded-3xl shadow-premium border-0 bg-white h-full group">
                        <CardHeader>
                            <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mb-4 transition-colors group-hover:bg-amber-100">
                                <Baby className="h-7 w-7 text-amber-600" />
                            </div>
                            <CardTitle className="text-2xl font-black">소아 성장 예측</CardTitle>
                            <CardDescription className="text-base text-muted-foreground/80">
                                우리 아이의 성장 가능성을 확인해보세요
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="w-full h-12 flex items-center justify-center bg-gray-50 text-foreground font-bold group-hover:bg-amber-600 group-hover:text-white transition-all rounded-xl text-sm">
                                예측 시작하기
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            {/* 다이어트 정밀 진단 4종 카드 */}
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 px-1">
                    <div>
                        <span className="text-xs font-extrabold tracking-wider text-purple-600 uppercase">
                            Diet Diagnosis 4-in-1
                        </span>
                        <h3 className="text-xl md:text-2xl font-black text-foreground">
                            소생 다이어트 정밀 진단
                        </h3>
                    </div>
                    <Link
                        href="/diet-diagnosis"
                        className="text-xs md:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                        전체 보기
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                    {DIET_MODES.map((mode) => {
                        const Icon = DIET_ICON_MAP[mode.id];
                        return (
                            <Link key={mode.id} href={`/diet-diagnosis?mode=${mode.id}`}>
                                <Card className="cursor-pointer transition-all duration-500 hover:scale-[1.015] active:scale-[0.985] rounded-3xl shadow-premium border-0 bg-white h-full group flex flex-col justify-between">
                                    <CardHeader className="pb-3">
                                        <div className="flex items-start justify-between gap-2 mb-3">
                                            <div
                                                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${mode.accentBg} transition-transform group-hover:scale-105`}
                                            >
                                                <Icon className={`h-6 w-6 ${mode.accentText}`} />
                                            </div>
                                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                                                {mode.highlightTag && (
                                                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-600 text-white">
                                                        {mode.highlightTag}
                                                    </span>
                                                )}
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${mode.accentBg} ${mode.accentText} ${mode.accentBorder}`}
                                                >
                                                    {mode.badge}
                                                </span>
                                            </div>
                                        </div>
                                        <CardTitle className="text-lg md:text-xl font-black leading-snug">
                                            {mode.title}
                                        </CardTitle>
                                        <CardDescription className="text-sm text-muted-foreground/80 leading-relaxed">
                                            {mode.description}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-0">
                                        <div
                                            className={`w-full h-11 flex items-center justify-center bg-gray-50 text-foreground font-bold transition-all rounded-xl text-sm ${mode.buttonHover}`}
                                        >
                                            진단 시작하기
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
