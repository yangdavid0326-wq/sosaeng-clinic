export type UrgencyLevel =
    | '일반 진료'
    | '정밀 진단 권고'
    | '정밀 진단 강력 권고'
    | '조기 정밀 평가 필요';

export type LikelihoodLevel = '높음' | '중간' | '낮음';

export interface DiagnosisInput {
    part: string;
    subPart: string;
    symptoms: string[];
    timing: string;
    duration: string;
    painScore: number; // NRS 0~10
    trigger: string;
    redFlags: string[];
    memo: string;
}

export interface DifferentialCandidate {
    name: string;
    likelihood: LikelihoodLevel;
    reason: string;
    checkPoint: string;
}

export interface UltrasoundTarget {
    structure: string;
    purpose: string;
}

export interface TreatmentPhase {
    phase: '급성기' | '회복기' | '유지기';
    goal: string;
    methods: string[];
}

export interface RelatedColumn {
    title: string;
    slug: string;
    category: string | null;
    summary: string;
}

export interface DiagnosisResult {
    diagnosis: string;
    severity: string;
    urgency: UrgencyLevel;
    urgencyReason: string;
    analysis: string;
    differentials: DifferentialCandidate[];
    ultrasoundTargets: UltrasoundTarget[];
    treatmentRoadmap: TreatmentPhase[];
    selfCareDo: string[];
    selfCareAvoid: string[];
    treatments: string[]; // 하위 호환 및 핵심 요약
    reservationMessage: string;
    clinicChecklist: string[];
    relatedColumns?: RelatedColumn[];
    provider?: string;
}
