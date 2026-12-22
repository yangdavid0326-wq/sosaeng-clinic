'use client';

import { useState } from 'react';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';
import { MobileHeader } from '@/components/layout/mobile-header';
import { GrowthForm } from '@/components/growth/GrowthForm';
import { GrowthResultView } from '@/components/growth/GrowthResultView';
import { analyzeGrowth } from '@/lib/growth/calculator';
import type {
    ConstitutionType,
    GrowthAnalysisResult,
    GrowthFormData,
} from '@/lib/growth/types';

const INITIAL_DATA: GrowthFormData = {
    gender: 'boy',
    age: '',
    childHeight: '',
    childWeight: '',
    dadHeight: '',
    momHeight: '',
    growthSpeed: '4to6',
    pubertySign: 'none',
    menarcheStatus: 'none',
    voiceChangeStatus: 'none',
    digestionStatus: 'good',
    sleepStatus: 'good',
    fatRiskStatus: 'normal',
    vitalityStatus: 'none',
    constitution: 'unknown',
};

export default function GrowthSimulatorPage() {
    const [step, setStep] = useState(0);
    const [data, setData] = useState<GrowthFormData>(INITIAL_DATA);
    const [result, setResult] = useState<GrowthAnalysisResult | null>(null);

    const handleChange = (patch: Partial<GrowthFormData>) => {
        setData((prev) => ({ ...prev, ...patch }));
    };

    const handleNext = () => {
        if (step < 4) {
            setStep((prev) => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleBack = () => {
        if (step > 0) {
            setStep((prev) => prev - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleSelectConstitution = (constitution: ConstitutionType) => {
        const nextData: GrowthFormData = { ...data, constitution };
        setData(nextData);
        setResult(analyzeGrowth(nextData));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReset = () => {
        setResult(null);
        setStep(0);
        setData(INITIAL_DATA);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReservation = () => {
        window.open('https://booking.naver.com/booking/13/bizes/918828', '_blank');
    };

    return (
        <div className="min-h-screen pb-24 bg-white">
            <MobileHeader />

            <main className="container max-w-screen-md mx-auto px-4 py-6">
                {result ? (
                    <GrowthResultView
                        result={result}
                        onReservation={handleReservation}
                        onReset={handleReset}
                    />
                ) : (
                    <>
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-50 rounded-full mb-4">
                                <span className="text-4xl">👶</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-foreground">
                                소아 성장 정밀 예측 진단
                            </h1>
                            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                IGF-1 생성 환경, 성장판 세포분열, 골화 속도와 척추 잔여 성장
                                여력까지 함께 확인해보세요.
                            </p>
                        </div>

                        <GrowthForm
                            step={step}
                            data={data}
                            onChange={handleChange}
                            onNext={handleNext}
                            onBack={handleBack}
                            onSelectConstitution={handleSelectConstitution}
                        />
                    </>
                )}
            </main>

            <BottomTabBar />
        </div>
    );
}
