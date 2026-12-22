'use client';

import { useState } from 'react';
import {
    Activity,
    AlertTriangle,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    FileText,
    MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
    BODY_PART_OPTIONS,
    DURATION_OPTIONS,
    RED_FLAG_OPTIONS,
    TRIGGER_OPTIONS,
    getBodyPartConfig,
    getPainScoreLabel,
} from '@/lib/musculoskeletal/questions';
import { DiagnosisInput } from '@/lib/musculoskeletal/types';

interface DiagnosisFormProps {
    answers: DiagnosisInput;
    onChange: (next: DiagnosisInput) => void;
    onSubmit: (finalAnswers: DiagnosisInput) => void;
    isAnalyzing: boolean;
}

const TOTAL_STEPS = 6;

export function DiagnosisForm({
    answers,
    onChange,
    onSubmit,
    isAnalyzing,
}: DiagnosisFormProps) {
    const [step, setStep] = useState(0);
    const partConfig = getBodyPartConfig(answers.part);

    const toggleSymptom = (symptom: string) => {
        const exists = answers.symptoms.includes(symptom);
        const nextSymptoms = exists
            ? answers.symptoms.filter((item) => item !== symptom)
            : [...answers.symptoms, symptom];
        onChange({ ...answers, symptoms: nextSymptoms });
    };

    const toggleRedFlag = (flag: string) => {
        if (flag === '해당 없음') {
            onChange({ ...answers, redFlags: ['해당 없음'] });
            return;
        }
        const withoutNone = answers.redFlags.filter((item) => item !== '해당 없음');
        const exists = withoutNone.includes(flag);
        const nextFlags = exists
            ? withoutNone.filter((item) => item !== flag)
            : [...withoutNone, flag];
        onChange({ ...answers, redFlags: nextFlags });
    };

    const canProceed = (): boolean => {
        if (step === 0) return Boolean(answers.part);
        if (step === 1) return answers.symptoms.length > 0;
        if (step === 2) return Boolean(answers.timing);
        if (step === 3) return Boolean(answers.duration && answers.trigger);
        if (step === 4) return answers.redFlags.length > 0;
        return true;
    };

    const handleNext = () => {
        if (!canProceed()) return;
        if (step < TOTAL_STEPS - 1) {
            setStep(step + 1);
        } else {
            onSubmit(answers);
        }
    };

    const handlePrev = () => {
        if (step > 0) setStep(step - 1);
    };

    if (isAnalyzing) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="h-1.5 bg-primary w-full animate-pulse" />
                <div className="py-20 px-6 text-center space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                        <Activity className="w-8 h-8 text-primary animate-spin" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">
                        임상 예진 리포트를 생성하고 있습니다
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                        입력하신 부위·증상·통증 강도·위험 신호를 종합해 감별 소견과
                        초음파 확인 구조물, 단계별 치료 방향을 정리 중입니다.
                    </p>
                </div>
            </div>
        );
    }

    const stepMeta = [
        { label: 'Step 1 · 통증 부위', icon: <MapPin className="w-4 h-4" /> },
        { label: 'Step 2 · 증상 양상', icon: <Activity className="w-4 h-4" /> },
        { label: 'Step 3 · 악화 조건', icon: <Calendar className="w-4 h-4" /> },
        { label: 'Step 4 · 기간 · 강도 · 원인', icon: <Clock className="w-4 h-4" /> },
        { label: 'Step 5 · 위험 신호 확인', icon: <AlertTriangle className="w-4 h-4" /> },
        { label: 'Step 6 · 추가 메모 (선택)', icon: <FileText className="w-4 h-4" /> },
    ][step];

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* 진행 바 */}
            <div className="h-1.5 bg-gray-100">
                <div
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                />
            </div>

            <div className="p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm">
                        {stepMeta.icon}
                        <span>{stepMeta.label}</span>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                        {step + 1} / {TOTAL_STEPS}
                    </span>
                </div>

                {/* Step 0: 부위 및 세부 위치 */}
                {step === 0 && (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-foreground mb-1">
                                가장 불편한 부위는 어디인가요?
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                주 통증 부위와 세부 위치를 선택해주시면 분석이 더 정확해집니다.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            {BODY_PART_OPTIONS.map((option) => {
                                const isSelected = answers.part === option.label;
                                return (
                                    <button
                                        key={option.label}
                                        type="button"
                                        onClick={() =>
                                            onChange({
                                                ...answers,
                                                part: option.label,
                                                subPart: '',
                                                symptoms: [],
                                                timing: '',
                                            })
                                        }
                                        className={`w-full flex items-center justify-between p-4 border rounded-xl text-left transition-all ${
                                            isSelected
                                                ? 'border-primary bg-primary/10 shadow-sm'
                                                : 'border-gray-200 hover:border-primary/60 hover:bg-primary/5'
                                        }`}
                                    >
                                        <div>
                                            <p
                                                className={`font-bold ${
                                                    isSelected ? 'text-primary' : 'text-foreground'
                                                }`}
                                            >
                                                {option.label}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {option.description}
                                            </p>
                                        </div>
                                        {isSelected ? (
                                            <span className="text-primary font-bold">✓</span>
                                        ) : (
                                            <ChevronRight className="w-5 h-5 text-muted-foreground" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {partConfig && (
                            <div className="pt-4 border-t border-gray-100 space-y-3">
                                <p className="text-sm font-semibold text-foreground">
                                    세부 위치도 선택해 주세요 (선택 사항)
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {partConfig.subParts.map((sub) => {
                                        const active = answers.subPart === sub;
                                        return (
                                            <button
                                                key={sub}
                                                type="button"
                                                onClick={() => onChange({ ...answers, subPart: sub })}
                                                className={`px-3.5 py-2 rounded-full text-sm border transition-all ${
                                                    active
                                                        ? 'border-primary bg-primary text-white font-semibold'
                                                        : 'border-gray-200 text-foreground hover:border-primary/60'
                                                }`}
                                            >
                                                {sub}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Step 1: 증상 복수 선택 */}
                {step === 1 && (
                    <div className="space-y-5">
                        <div>
                            <h2 className="text-2xl font-bold text-foreground mb-1">
                                어떤 증상이 있나요?
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                해당하는 증상을 모두 선택해주세요. ({answers.symptoms.length}개 선택됨)
                            </p>
                        </div>
                        <div className="space-y-2.5">
                            {(partConfig?.symptoms || []).map((symptom) => {
                                const isSelected = answers.symptoms.includes(symptom);
                                return (
                                    <button
                                        key={symptom}
                                        type="button"
                                        onClick={() => toggleSymptom(symptom)}
                                        className={`w-full flex items-center justify-between p-4 border rounded-xl text-left transition-all ${
                                            isSelected
                                                ? 'border-primary bg-primary/10 shadow-sm'
                                                : 'border-gray-200 hover:border-primary/60 hover:bg-primary/5'
                                        }`}
                                    >
                                        <span
                                            className={`font-medium ${
                                                isSelected ? 'text-primary' : 'text-foreground'
                                            }`}
                                        >
                                            {symptom}
                                        </span>
                                        <span
                                            className={`w-5 h-5 rounded border flex items-center justify-center text-xs ${
                                                isSelected
                                                    ? 'bg-primary border-primary text-white'
                                                    : 'border-gray-300'
                                            }`}
                                        >
                                            {isSelected ? '✓' : ''}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Step 2: 악화 조건 */}
                {step === 2 && (
                    <div className="space-y-5">
                        <div>
                            <h2 className="text-2xl font-bold text-foreground mb-1">
                                언제 가장 통증이 심해지나요?
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                가장 불편함이 두드러지는 상황을 하나 선택해주세요.
                            </p>
                        </div>
                        <div className="space-y-2.5">
                            {(partConfig?.timings || []).map((timing) => {
                                const isSelected = answers.timing === timing;
                                return (
                                    <button
                                        key={timing}
                                        type="button"
                                        onClick={() => onChange({ ...answers, timing })}
                                        className={`w-full flex items-center justify-between p-4 border rounded-xl text-left transition-all ${
                                            isSelected
                                                ? 'border-primary bg-primary/10 shadow-sm'
                                                : 'border-gray-200 hover:border-primary/60 hover:bg-primary/5'
                                        }`}
                                    >
                                        <span
                                            className={`font-medium ${
                                                isSelected ? 'text-primary' : 'text-foreground'
                                            }`}
                                        >
                                            {timing}
                                        </span>
                                        {isSelected ? (
                                            <span className="text-primary font-bold">✓</span>
                                        ) : (
                                            <ChevronRight className="w-5 h-5 text-muted-foreground" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Step 3: 기간 · 통증 강도 · 유발 요인 */}
                {step === 3 && (
                    <div className="space-y-7">
                        <div className="space-y-3">
                            <h2 className="text-2xl font-bold text-foreground">
                                증상 기간과 강도를 알려주세요
                            </h2>
                            <p className="text-sm font-semibold text-foreground pt-1">
                                ① 증상이 시작된 지 얼마나 되었나요?
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {DURATION_OPTIONS.map((item) => {
                                    const active = answers.duration === item.value;
                                    return (
                                        <button
                                            key={item.value}
                                            type="button"
                                            onClick={() => onChange({ ...answers, duration: item.value })}
                                            className={`p-3.5 rounded-xl border text-sm font-medium transition-all ${
                                                active
                                                    ? 'border-primary bg-primary/10 text-primary'
                                                    : 'border-gray-200 text-foreground hover:border-primary/60'
                                            }`}
                                        >
                                            {item.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-foreground">
                                    ② 통증 강도 (NRS 0~10점)
                                </p>
                                <span className="text-sm font-bold text-primary">
                                    {answers.painScore}점 · {getPainScoreLabel(answers.painScore)}
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={10}
                                value={answers.painScore}
                                onChange={(e) =>
                                    onChange({ ...answers, painScore: Number(e.target.value) })
                                }
                                className="w-full accent-primary cursor-pointer"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground">
                                <span>0 (통증 없음)</span>
                                <span>5 (중등도)</span>
                                <span>10 (매우 심함)</span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-foreground">
                                ③ 예상되는 유발 요인
                            </p>
                            <div className="space-y-2">
                                {TRIGGER_OPTIONS.map((trigger) => {
                                    const active = answers.trigger === trigger;
                                    return (
                                        <button
                                            key={trigger}
                                            type="button"
                                            onClick={() => onChange({ ...answers, trigger })}
                                            className={`w-full p-3.5 rounded-xl border text-left text-sm transition-all ${
                                                active
                                                    ? 'border-primary bg-primary/10 text-primary font-semibold'
                                                    : 'border-gray-200 text-foreground hover:border-primary/60'
                                            }`}
                                        >
                                            {trigger}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 4: 위험 신호 (Red Flag) */}
                {step === 4 && (
                    <div className="space-y-5">
                        <div>
                            <h2 className="text-2xl font-bold text-foreground mb-1">
                                아래 위험 신호에 해당하시나요?
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                복수 선택 가능하며, 정확한 긴급도 판단을 위해 중요합니다.
                            </p>
                        </div>
                        <div className="space-y-2.5">
                            {RED_FLAG_OPTIONS.map((flag) => {
                                const isSelected = answers.redFlags.includes(flag);
                                const isDanger =
                                    flag.includes('배뇨') ||
                                    flag.includes('힘이 빠') ||
                                    flag.includes('감각');
                                return (
                                    <button
                                        key={flag}
                                        type="button"
                                        onClick={() => toggleRedFlag(flag)}
                                        className={`w-full flex items-center justify-between p-4 border rounded-xl text-left transition-all ${
                                            isSelected
                                                ? isDanger
                                                    ? 'border-red-500 bg-red-50 text-red-700'
                                                    : 'border-primary bg-primary/10 text-primary'
                                                : 'border-gray-200 hover:border-primary/60'
                                        }`}
                                    >
                                        <span className="font-medium text-sm">{flag}</span>
                                        <span
                                            className={`w-5 h-5 rounded border flex items-center justify-center text-xs ${
                                                isSelected
                                                    ? isDanger
                                                        ? 'bg-red-500 border-red-500 text-white'
                                                        : 'bg-primary border-primary text-white'
                                                    : 'border-gray-300'
                                            }`}
                                        >
                                            {isSelected ? '✓' : ''}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Step 5: 추가 메모 */}
                {step === 5 && (
                    <div className="space-y-5">
                        <div>
                            <h2 className="text-2xl font-bold text-foreground mb-1">
                                추가로 알려주실 내용이 있나요?
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                예전에 들은 진단명, 받아본 검사(X-ray/MRI), 복용 중인 약 등이 있다면 적어주세요. (건너뛰기 가능)
                            </p>
                        </div>
                        <Textarea
                            value={answers.memo}
                            onChange={(e) => onChange({ ...answers, memo: e.target.value })}
                            placeholder="예: 2주 전 배드민턴 후 어깨가 아팠고, 밤에 옆으로 눕기 어렵습니다."
                            className="min-h-[120px] rounded-xl border-gray-200"
                            maxLength={400}
                        />
                        <div className="bg-gray-50 rounded-xl p-4 text-xs text-muted-foreground space-y-1">
                            <p className="font-semibold text-foreground">입력 정보 요약</p>
                            <p>
                                • 부위: {answers.part}
                                {answers.subPart ? ` (${answers.subPart})` : ''}
                            </p>
                            <p>• 증상: {answers.symptoms.join(', ')}</p>
                            <p>
                                • 기간/강도: {answers.duration} / NRS {answers.painScore}점
                            </p>
                        </div>
                    </div>
                )}

                {/* 하단 네비게이션 */}
                <div className="flex items-center gap-3 pt-2">
                    {step > 0 && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handlePrev}
                            className="py-6 px-5 rounded-xl border-gray-200"
                        >
                            <ChevronLeft className="w-4 h-4 mr-1" />
                            이전
                        </Button>
                    )}
                    <Button
                        type="button"
                        onClick={handleNext}
                        disabled={!canProceed()}
                        className="flex-1 py-6 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 disabled:opacity-50"
                    >
                        {step === TOTAL_STEPS - 1 ? '정밀 분석 리포트 보기' : '다음 단계로'}
                        {step < TOTAL_STEPS - 1 && <ChevronRight className="w-4 h-4 ml-1" />}
                    </Button>
                </div>
            </div>
        </div>
    );
}
