export type Constitution = '태양인' | '소양인' | '태음인' | '소음인';

export type QuestionDomain =
    | '체형·용모'
    | '소화·식욕·배변'
    | '한열·발한·수분'
    | '성정·스트레스'
    | '수면·피부·체력';

export type ConstitutionScores = Record<Constitution, number>;

export interface SasangAnswerOption {
    text: string;
    scores: ConstitutionScores;
}

export interface SasangQuestion {
    id: number;
    domain: QuestionDomain;
    title: string;
    hint?: string;
    options: SasangAnswerOption[];
}

export interface DomainMeta {
    id: QuestionDomain;
    label: string;
    shortLabel: string;
    weight: number;
    description: string;
}

export interface ConstitutionGuide {
    name: Constitution;
    hanja: string;
    organBalance: string;
    tagline: string;
    summary: string;
    coreAxis: string;
    /** 한열/발산/흡수 4대 성향 수치 (0~100, 참고 시각화용) */
    traitProfile: {
        열성경향: number;
        발산기운: number;
        소화흡수력: number;
        대사지구력: number;
    };
    characteristics: {
        body: string;
        physiology: string;
        temperament: string;
        weakness: string;
    };
    recommendedFoods: string[];
    cautionFoods: string[];
    lifestyleTips: string[];
    exerciseTip: string;
    clinicFocus: string[];
    color: string;
    softBg: string;
    borderColor: string;
    textColor: string;
}

export interface DomainBreakdown {
    domain: QuestionDomain;
    shortLabel: string;
    weight: number;
    dominant: Constitution;
    percentages: ConstitutionScores;
}

export type ConfidenceLevel = '명확형' | '우세형' | '복합·경계형';

export interface SasangAnalysisResult {
    primary: Constitution;
    secondary: Constitution;
    ranked: Array<{
        constitution: Constitution;
        weightedScore: number;
        normalizedRate: number;
        percentage: number;
    }>;
    gap: number;
    confidence: ConfidenceLevel;
    confidenceDescription: string;
    domainBreakdown: DomainBreakdown[];
    summaryText: string;
    answeredCount: number;
    totalQuestions: number;
}
