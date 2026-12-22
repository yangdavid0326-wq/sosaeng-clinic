'use client';

import {
    Activity,
    ArrowLeft,
    Baby,
    HeartPulse,
    Scale,
    Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    CONSTITUTION_OPTIONS,
    DIGESTION_OPTIONS,
    FAT_RISK_OPTIONS,
    GROWTH_SPEED_OPTIONS,
    MENARCHE_OPTIONS,
    PUBERTY_SIGN_OPTIONS,
    SLEEP_OPTIONS,
    VITALITY_OPTIONS,
    VOICE_CHANGE_OPTIONS,
} from '@/lib/growth/content';
import type { ConstitutionType, GrowthFormData } from '@/lib/growth/types';

interface GrowthFormProps {
    step: number;
    data: GrowthFormData;
    onChange: (patch: Partial<GrowthFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    onSelectConstitution: (constitution: ConstitutionType) => void;
}

const TOTAL_STEPS = 5;

export function GrowthForm({
    step,
    data,
    onChange,
    onNext,
    onBack,
    onSelectConstitution,
}: GrowthFormProps) {
    const canProceed =
        (step === 0 && Boolean(data.age && data.childHeight && data.childWeight)) ||
        (step === 1 && Boolean(data.dadHeight && data.momHeight)) ||
        step === 2 ||
        step === 3;

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Progress Bar */}
            <div className="h-1.5 bg-gray-100">
                <div
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                />
            </div>

            <div className="p-5 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-bold tracking-widest uppercase text-primary">
                        Step {step + 1} / {TOTAL_STEPS}
                    </span>
                    {step > 0 && (
                        <button
                            type="button"
                            onClick={onBack}
                            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            이전 단계
                        </button>
                    )}
                </div>

                {/* Step 1: 기본 신체 정보 */}
                {step === 0 && (
                    <div className="animate-in slide-in-from-right-10 duration-500">
                        <div className="flex items-center gap-2 mb-3 text-primary">
                            <Baby className="w-5 h-5" />
                            <span className="text-sm font-bold">기본 신체 정보</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold mb-6 text-foreground">
                            아이의 현재 정보를 입력해 주세요
                        </h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => onChange({ gender: 'boy' })}
                                    className={`py-4 rounded-xl border-2 font-medium transition-all touch-manipulation ${
                                        data.gender === 'boy'
                                            ? 'border-primary bg-primary/10 text-primary'
                                            : 'border-gray-200 text-muted-foreground'
                                    }`}
                                >
                                    남아
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onChange({ gender: 'girl' })}
                                    className={`py-4 rounded-xl border-2 font-medium transition-all touch-manipulation ${
                                        data.gender === 'girl'
                                            ? 'border-pink-500 bg-pink-50 text-pink-700'
                                            : 'border-gray-200 text-muted-foreground'
                                    }`}
                                >
                                    여아
                                </button>
                            </div>
                            <input
                                type="number"
                                inputMode="decimal"
                                min="1"
                                max="20"
                                step="0.5"
                                placeholder="현재 나이 (만 나이, 예: 10)"
                                className="w-full min-w-0 p-4 text-base bg-gray-50 rounded-xl outline-none focus:ring-2 ring-primary border border-gray-200"
                                onChange={(e) => onChange({ age: e.target.value })}
                                value={data.age}
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="30"
                                    max="220"
                                    step="0.1"
                                    placeholder="현재 키 (cm)"
                                    className="w-full min-w-0 p-4 text-base bg-gray-50 rounded-xl outline-none focus:ring-2 ring-primary border border-gray-200"
                                    onChange={(e) => onChange({ childHeight: e.target.value })}
                                    value={data.childHeight}
                                />
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="3"
                                    max="150"
                                    step="0.1"
                                    placeholder="현재 몸무게 (kg)"
                                    className="w-full min-w-0 p-4 text-base bg-gray-50 rounded-xl outline-none focus:ring-2 ring-primary border border-gray-200"
                                    onChange={(e) => onChange({ childWeight: e.target.value })}
                                    value={data.childWeight}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: 부모 키 & 최근 성장 속도 */}
                {step === 1 && (
                    <div className="animate-in slide-in-from-right-10 duration-500">
                        <div className="flex items-center gap-2 mb-3 text-emerald-600">
                            <Users className="w-5 h-5" />
                            <span className="text-sm font-bold">유전 배경 · 성장 속도</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold mb-6 text-foreground">
                            부모님의 키와 최근 1년 성장 폭을 알려주세요
                        </h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="120"
                                    max="230"
                                    step="0.1"
                                    placeholder="아버지 키 (cm)"
                                    className="w-full min-w-0 p-4 text-base bg-gray-50 rounded-xl outline-none focus:ring-2 ring-primary border border-gray-200"
                                    onChange={(e) => onChange({ dadHeight: e.target.value })}
                                    value={data.dadHeight}
                                />
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="120"
                                    max="220"
                                    step="0.1"
                                    placeholder="어머니 키 (cm)"
                                    className="w-full min-w-0 p-4 text-base bg-gray-50 rounded-xl outline-none focus:ring-2 ring-primary border border-gray-200"
                                    onChange={(e) => onChange({ momHeight: e.target.value })}
                                    value={data.momHeight}
                                />
                            </div>

                            <div className="pt-2">
                                <p className="text-sm font-semibold text-foreground mb-3">
                                    최근 1년간 자란 키는 어느 정도인가요?
                                </p>
                                <div className="grid grid-cols-1 gap-2">
                                    {GROWTH_SPEED_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => onChange({ growthSpeed: opt.value })}
                                            className={`p-3.5 rounded-xl border-2 text-left transition-all touch-manipulation ${
                                                data.growthSpeed === opt.value
                                                    ? 'border-primary bg-primary/10 text-foreground'
                                                    : 'border-gray-100 bg-gray-50 text-foreground hover:border-gray-300'
                                            }`}
                                        >
                                            <span className="font-semibold text-sm">{opt.label}</span>
                                            <span className="text-xs text-muted-foreground ml-2">
                                                {opt.desc}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: 사춘기 · 성장판 성숙도 */}
                {step === 2 && (
                    <div className="animate-in slide-in-from-right-10 duration-500 space-y-6">
                        <div>
                            <div className="flex items-center gap-2 mb-3 text-rose-600">
                                <Activity className="w-5 h-5" />
                                <span className="text-sm font-bold">사춘기 · 골화 속도 체크</span>
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">
                                현재 아이의 성숙 신호를 선택해 주세요
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                성장판 줄기세포 보존도와 잔여 성장(특히 척추 성장) 여력을 가늠하는 핵심 정보입니다.
                            </p>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-foreground mb-3">
                                2차 성징 진행 상태
                            </p>
                            <div className="grid grid-cols-1 gap-2">
                                {PUBERTY_SIGN_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => onChange({ pubertySign: opt.value })}
                                        className={`p-3.5 rounded-xl border-2 text-left transition-all touch-manipulation ${
                                            data.pubertySign === opt.value
                                                ? 'border-primary bg-primary/10'
                                                : 'border-gray-100 bg-gray-50 hover:border-gray-300'
                                        }`}
                                    >
                                        <span className="font-semibold text-sm text-foreground">
                                            {opt.label}
                                        </span>
                                        <span className="block text-xs text-muted-foreground mt-0.5">
                                            {opt.desc}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {data.gender === 'girl' ? (
                            <div>
                                <p className="text-sm font-semibold text-foreground mb-3">
                                    초경 여부 및 시작 시기
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {MENARCHE_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => onChange({ menarcheStatus: opt.value })}
                                            className={`p-3.5 rounded-xl border-2 text-left transition-all touch-manipulation ${
                                                data.menarcheStatus === opt.value
                                                    ? 'border-pink-500 bg-pink-50'
                                                    : 'border-gray-100 bg-gray-50 hover:border-gray-300'
                                            }`}
                                        >
                                            <span className="font-semibold text-sm text-foreground">
                                                {opt.label}
                                            </span>
                                            <span className="block text-xs text-muted-foreground mt-0.5">
                                                {opt.desc}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <p className="text-sm font-semibold text-foreground mb-3">
                                    변성기 진행 여부
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {VOICE_CHANGE_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => onChange({ voiceChangeStatus: opt.value })}
                                            className={`p-3.5 rounded-xl border-2 text-left transition-all touch-manipulation ${
                                                data.voiceChangeStatus === opt.value
                                                    ? 'border-primary bg-primary/10'
                                                    : 'border-gray-100 bg-gray-50 hover:border-gray-300'
                                            }`}
                                        >
                                            <span className="font-semibold text-sm text-foreground">
                                                {opt.label}
                                            </span>
                                            <span className="block text-xs text-muted-foreground mt-0.5">
                                                {opt.desc}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Step 4: 대사 · 영양 · 수면 신호 */}
                {step === 3 && (
                    <div className="animate-in slide-in-from-right-10 duration-500 space-y-5">
                        <div>
                            <div className="flex items-center gap-2 mb-3 text-sky-600">
                                <HeartPulse className="w-5 h-5" />
                                <span className="text-sm font-bold">IGF-1 · 세포분열 환경 체크</span>
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">
                                평소 식사·수면·체력 상태를 골라주세요
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                성장호르몬 신호가 실제 뼈 성장으로 전환되는 대사·영양 환경을 점검합니다.
                            </p>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-foreground mb-2">
                                식욕 · 소화 흡수
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                {DIGESTION_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => onChange({ digestionStatus: opt.value })}
                                        className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                                            data.digestionStatus === opt.value
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-gray-100 bg-gray-50 text-muted-foreground hover:border-gray-300'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-foreground mb-2">수면의 질</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {SLEEP_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => onChange({ sleepStatus: opt.value })}
                                        className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                                            data.sleepStatus === opt.value
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-gray-100 bg-gray-50 text-muted-foreground hover:border-gray-300'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-foreground mb-2">
                                체지방 · 당분 섭취 경향
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {FAT_RISK_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => onChange({ fatRiskStatus: opt.value })}
                                        className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                                            data.fatRiskStatus === opt.value
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-gray-100 bg-gray-50 text-muted-foreground hover:border-gray-300'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-foreground mb-2">
                                성장통 · 체력 상태
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {VITALITY_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => onChange({ vitalityStatus: opt.value })}
                                        className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                                            data.vitalityStatus === opt.value
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-gray-100 bg-gray-50 text-muted-foreground hover:border-gray-300'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 5: 사상체질 선택 */}
                {step === 4 && (
                    <div className="animate-in slide-in-from-right-10 duration-500">
                        <div className="flex items-center gap-2 mb-3 text-purple-600">
                            <Scale className="w-5 h-5" />
                            <span className="text-sm font-bold">체질별 성장 유형</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">
                            아이의 평소 체질과 가장 가까운 항목을 골라주세요
                        </h2>
                        <p className="text-sm text-muted-foreground mb-6">
                            선택 즉시 소생한의원 성장 분석 리포트가 생성됩니다.
                        </p>
                        <div className="grid grid-cols-1 gap-3">
                            {CONSTITUTION_OPTIONS.map((item) => (
                                <button
                                    key={item.type}
                                    type="button"
                                    onClick={() => onSelectConstitution(item.type)}
                                    className="p-4 sm:p-5 bg-gray-50 rounded-xl text-left hover:bg-primary/5 hover:border-primary border-2 border-transparent transition-all touch-manipulation"
                                >
                                    <span className="font-bold text-foreground">{item.label}</span>
                                    <span className="block sm:inline text-sm text-muted-foreground sm:ml-2 mt-0.5 sm:mt-0">
                                        {item.desc}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step < TOTAL_STEPS - 1 && (
                    <div className="mt-8">
                        <Button
                            onClick={onNext}
                            disabled={!canProceed}
                            className="w-full py-6 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            다음 단계로
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
