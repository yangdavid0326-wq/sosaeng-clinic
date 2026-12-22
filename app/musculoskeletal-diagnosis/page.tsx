'use client';

import { useState } from 'react';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';
import { DiagnosisForm } from '@/components/musculoskeletal/DiagnosisForm';
import { DiagnosisReport } from '@/components/musculoskeletal/DiagnosisReport';
import { buildFallbackDiagnosis } from '@/lib/musculoskeletal/fallback';
import { DiagnosisInput, DiagnosisResult } from '@/lib/musculoskeletal/types';

const INITIAL_ANSWERS: DiagnosisInput = {
    part: '',
    subPart: '',
    symptoms: [],
    timing: '',
    duration: '',
    painScore: 5,
    trigger: '',
    redFlags: [],
    memo: '',
};

export default function MusculoskeletalDiagnosisPage() {
    const [answers, setAnswers] = useState<DiagnosisInput>(INITIAL_ANSWERS);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<DiagnosisResult | null>(null);

    const handleFinalSubmit = async (finalAnswers: DiagnosisInput) => {
        setIsAnalyzing(true);
        try {
            const response = await fetch('/api/musculoskeletal-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalAnswers),
            });

            if (!response.ok) {
                throw new Error(`API 호출 실패 (${response.status})`);
            }

            const data = (await response.json()) as DiagnosisResult & { error?: string };
            if (data.error || !data.diagnosis) {
                setResult(buildFallbackDiagnosis(finalAnswers));
            } else {
                setResult(data);
            }
        } catch (error) {
            console.warn('근골격계 분석 API 실패, 로컬 폴백 사용:', error);
            setResult(buildFallbackDiagnosis(finalAnswers));
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleReset = () => {
        setResult(null);
        setAnswers(INITIAL_ANSWERS);
    };

    const handleReservation = () => {
        window.open('https://booking.naver.com/booking/13/bizes/918828', '_blank');
    };

    return (
        <div className="min-h-screen pb-24 bg-white">
            <MobileHeader />

            <main className="container max-w-screen-md mx-auto px-4 py-6">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-4">
                        <span className="text-4xl">🦴</span>
                    </div>
                    <h1 className="text-3xl font-bold mb-2 text-foreground">
                        근골격계 정밀 분석
                    </h1>
                    <p className="text-muted-foreground text-sm md:text-base">
                        증상·기간·통증 강도·위험 신호를 바탕으로 임상 예진 리포트를 제공합니다
                    </p>
                </div>

                {result ? (
                    <DiagnosisReport
                        answers={answers}
                        result={result}
                        onReset={handleReset}
                        onReserve={handleReservation}
                    />
                ) : (
                    <DiagnosisForm
                        answers={answers}
                        onChange={setAnswers}
                        onSubmit={handleFinalSubmit}
                        isAnalyzing={isAnalyzing}
                    />
                )}
            </main>

            <BottomTabBar />
        </div>
    );
}
