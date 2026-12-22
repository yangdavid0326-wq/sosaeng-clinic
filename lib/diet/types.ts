export type DietDiagnosisModeId =
    | 'cause'
    | 'plateau'
    | 'obesity-yoyo'
    | 'failure-report';

export interface DietModeMeta {
    id: DietDiagnosisModeId;
    badge: string;
    title: string;
    shortTitle: string;
    description: string;
    durationLabel: string;
    questionCount: number;
    accentBg: string;
    accentText: string;
    accentBorder: string;
    buttonHover: string;
    highlightTag?: string;
    supportsBodyInfo?: boolean;
    supportsSnsShare?: boolean;
}

export interface DietAnswerOption {
    text: string;
    weights: Record<string, number>;
    yoyoRisk?: number;
}

export interface DietQuestion {
    id: string;
    category: string;
    title: string;
    hint?: string;
    options: DietAnswerOption[];
}

export interface BodyInfoInput {
    heightCm: string;
    weightKg: string;
    targetLossKg: string;
}

export interface BmiSummary {
    bmi: number;
    label: string;
    advice: string;
    targetLossKg?: number;
}

export interface DietTypeProfile {
    key: string;
    label: string;
    hanjaOrCode?: string;
    tagline: string;
    summary: string;
    color: string;
    softBg: string;
    borderColor: string;
    textColor: string;
    prescriptionTitle: string;
    prescriptionDesc: string;
    doList: string[];
    dontList: string[];
    lifestyleTips: string[];
    clinicFocus: string[];
    hashtags: string[];
    shareHook: string;
    axisLabel: string;
}

export interface RankedScoreItem {
    key: string;
    label: string;
    shortLabel: string;
    rawScore: number;
    percentage: number;
    color: string;
}

export interface YoyoRiskSummary {
    score: number;
    level: '낮음' | '주의' | '높음' | '매우 높음';
    description: string;
    strategy: string;
}

export interface DietAnalysisResult {
    mode: DietDiagnosisModeId;
    primary: DietTypeProfile;
    secondary: DietTypeProfile;
    ranked: RankedScoreItem[];
    compositeLabel: string;
    confidenceLabel: '명확형' | '우세형' | '복합형';
    yoyoRisk?: YoyoRiskSummary;
    bmiSummary?: BmiSummary;
    shareCode: string;
}
