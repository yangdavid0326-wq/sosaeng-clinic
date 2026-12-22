'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Scale } from 'lucide-react';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';
import { DietModeCards } from '@/components/diet/DietModeCards';
import { DietQuiz } from '@/components/diet/DietQuiz';
import { DietResultReport } from '@/components/diet/DietResultReport';
import { analyzeDietDiagnosis, buildSharedResultPreview } from '@/lib/diet/analyzer';
import { isValidDietMode } from '@/lib/diet/modes';
import { DIET_QUESTIONS } from '@/lib/diet/questions';
import {
    BodyInfoInput,
    DietAnalysisResult,
    DietDiagnosisModeId,
} from '@/lib/diet/types';

type Screen = 'hub' | 'quiz' | 'result';

const NAVER_BOOKING_URL = 'https://booking.naver.com/booking/13/bizes/918828';

const EMPTY_BODY_INFO: BodyInfoInput = {
    heightCm: '',
    weightKg: '',
    targetLossKg: '',
};

function DietDiagnosisContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [screen, setScreen] = useState<Screen>('hub');
    const [activeMode, setActiveMode] = useState<DietDiagnosisModeId>('cause');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [bodyInfo, setBodyInfo] = useState<BodyInfoInput>(EMPTY_BODY_INFO);
    const [sharedPreview, setSharedPreview] = useState<DietAnalysisResult | null>(null);

    // URL 쿼리(?mode=... 또는 ?mode=...&r=...&s=...)로 직접 진입 지원
    useEffect(() => {
        const modeParam = searchParams.get('mode');
        const resultParam = searchParams.get('r');
        const secondaryParam = searchParams.get('s');

        if (!isValidDietMode(modeParam)) return;

        setActiveMode(modeParam);
        if (resultParam) {
            const preview = buildSharedResultPreview(modeParam, resultParam, secondaryParam);
            if (preview) {
                setSharedPreview(preview);
                setScreen('result');
                return;
            }
        }

        setSharedPreview(null);
        setCurrentIndex(0);
        setAnswers({});
        setScreen('quiz');
    }, [searchParams]);

    const analysisResult = useMemo(() => {
        if (screen !== 'result') return null;
        if (sharedPreview) return sharedPreview;
        return analyzeDietDiagnosis(activeMode, answers, bodyInfo);
    }, [screen, sharedPreview, activeMode, answers, bodyInfo]);

    const scrollTop = () => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleSelectMode = (mode: DietDiagnosisModeId) => {
        setActiveMode(mode);
        setSharedPreview(null);
        setCurrentIndex(0);
        setAnswers({});
        setBodyInfo(EMPTY_BODY_INFO);
        setScreen('quiz');
        router.replace(`/diet-diagnosis?mode=${mode}`, { scroll: false });
        scrollTop();
    };

    const handleSelectOption = (questionId: string, optionIndex: number) => {
        setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex((prev) => prev - 1);
            scrollTop();
        }
    };

    const handleNext = () => {
        const questions = DIET_QUESTIONS[activeMode];
        if (currentIndex < questions.length - 1) {
            setCurrentIndex((prev) => prev + 1);
        } else {
            setSharedPreview(null);
            setScreen('result');
        }
        scrollTop();
    };

    const handleBackToHub = () => {
        setSharedPreview(null);
        setScreen('hub');
        setCurrentIndex(0);
        setAnswers({});
        router.replace('/diet-diagnosis', { scroll: false });
        scrollTop();
    };

    const handleRestart = () => {
        setSharedPreview(null);
        setCurrentIndex(0);
        setAnswers({});
        setBodyInfo(EMPTY_BODY_INFO);
        setScreen('quiz');
        router.replace(`/diet-diagnosis?mode=${activeMode}`, { scroll: false });
        scrollTop();
    };

    const handleReserve = () => {
        window.location.href = NAVER_BOOKING_URL;
    };

    return (
        <main className="container max-w-screen-lg mx-auto px-4 py-6 md:py-10">
            {screen === 'hub' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                    <div className="text-center max-w-2xl mx-auto">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-50 rounded-2xl mb-4">
                            <Scale className="w-8 h-8 text-purple-600" />
                        </div>
                        <span className="block text-xs font-extrabold tracking-wider text-purple-600 uppercase mb-2">
                            SOSAENG DIET LAB
                        </span>
                        <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tight mb-3">
                            소생 맞춤 다이어트 정밀 진단
                        </h1>
                        <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                            원하는 진단 카드를 선택해 보세요. 내가 살찌는 원인부터 정체기 돌파,
                            한방 비만 유형·요요 위험도, SNS 공유용 실패 패턴 리포트까지 모두 확인할 수 있습니다.
                        </p>
                    </div>

                    <DietModeCards onSelectMode={handleSelectMode} />

                    <div className="rounded-2xl bg-white border border-gray-100 p-4 text-center text-xs text-muted-foreground">
                        💡 4가지 진단 모두 무료 자가 점검 도구이며, 결과는 원장님 상담 시 바로 참고 자료로 활용할 수 있습니다.
                    </div>
                </div>
            )}

            {screen === 'quiz' && (
                <div className="max-w-screen-md mx-auto">
                    <DietQuiz
                        mode={activeMode}
                        currentIndex={currentIndex}
                        answers={answers}
                        bodyInfo={bodyInfo}
                        onBodyInfoChange={setBodyInfo}
                        onSelectOption={handleSelectOption}
                        onPrev={handlePrev}
                        onNext={handleNext}
                        onExit={handleBackToHub}
                    />
                </div>
            )}

            {screen === 'result' && analysisResult && (
                <div className="max-w-screen-md mx-auto">
                    <DietResultReport
                        result={analysisResult}
                        isSharedPreview={Boolean(sharedPreview)}
                        onRestart={handleRestart}
                        onSelectOtherMode={handleSelectMode}
                        onBackToHub={handleBackToHub}
                        onReserve={handleReserve}
                    />
                </div>
            )}
        </main>
    );
}

export default function DietDiagnosisPage() {
    return (
        <div className="min-h-screen pb-24 bg-gray-50/40">
            <MobileHeader />
            <Suspense
                fallback={
                    <main className="container max-w-screen-lg mx-auto px-4 py-16 text-center text-sm text-muted-foreground">
                        다이어트 진단을 불러오는 중입니다...
                    </main>
                }
            >
                <DietDiagnosisContent />
            </Suspense>
            <BottomTabBar />
        </div>
    );
}
