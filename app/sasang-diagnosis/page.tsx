'use client';

import { useMemo, useState } from 'react';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';
import { SasangIntro } from '@/components/sasang/SasangIntro';
import { SasangQuiz } from '@/components/sasang/SasangQuiz';
import { SasangResultReport } from '@/components/sasang/SasangResultReport';
import { analyzeSasang } from '@/lib/sasang/analyzer';
import { SASANG_QUESTIONS } from '@/lib/sasang/questions';

type Screen = 'start' | 'quiz' | 'result';

const NAVER_BOOKING_URL = 'https://booking.naver.com/booking/13/bizes/918828';

export default function SasangDiagnosisPage() {
    const [screen, setScreen] = useState<Screen>('start');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});

    const analysisResult = useMemo(() => {
        if (screen !== 'result') return null;
        return analyzeSasang(answers);
    }, [screen, answers]);

    const handleStart = () => {
        setScreen('quiz');
        setCurrentIndex(0);
        setAnswers({});
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSelect = (questionId: number, optionIndex: number) => {
        setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex((prev) => prev - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleNext = () => {
        if (currentIndex < SASANG_QUESTIONS.length - 1) {
            setCurrentIndex((prev) => prev + 1);
        } else {
            setScreen('result');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleRestart = () => {
        setScreen('start');
        setCurrentIndex(0);
        setAnswers({});
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReserve = () => {
        window.location.href = NAVER_BOOKING_URL;
    };

    return (
        <div className="min-h-screen pb-24 bg-gray-50/40">
            <MobileHeader />

            <main className="container max-w-screen-md mx-auto px-4 py-6 md:py-10">
                {screen === 'start' && <SasangIntro onStart={handleStart} />}

                {screen === 'quiz' && (
                    <SasangQuiz
                        currentIndex={currentIndex}
                        answers={answers}
                        onSelect={handleSelect}
                        onPrev={handlePrev}
                        onNext={handleNext}
                    />
                )}

                {screen === 'result' && analysisResult && (
                    <SasangResultReport
                        result={analysisResult}
                        onRestart={handleRestart}
                        onReserve={handleReserve}
                    />
                )}
            </main>

            <BottomTabBar />
        </div>
    );
}
