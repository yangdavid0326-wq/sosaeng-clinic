export type Gender = 'boy' | 'girl';

export type GrowthSpeed = 'under4' | '4to6' | '6to8' | 'over8' | 'unknown';

export type PubertySign = 'none' | 'early' | 'progressing' | 'late';

export type MenarcheStatus = 'none' | 'within6m' | '6mto1y' | 'over1y';

export type VoiceChangeStatus = 'none' | 'starting' | 'progressing' | 'completed';

export type DigestionStatus = 'good' | 'poor_appetite' | 'poor_digestion' | 'picky';

export type SleepStatus = 'good' | 'late' | 'shallow';

export type FatRiskStatus = 'low' | 'normal' | 'high';

export type VitalityStatus = 'none' | 'growth_pain' | 'fatigue';

export type ConstitutionType = '태음인' | '소양인' | '소음인' | '태양인' | 'unknown';

export type GrowthStageId =
    | 'pre_puberty'
    | 'golden_time'
    | 'precocious_risk'
    | 'late_spine';

export interface GrowthFormData {
    gender: Gender;
    age: string;
    childHeight: string;
    childWeight: string;
    dadHeight: string;
    momHeight: string;
    growthSpeed: GrowthSpeed;
    pubertySign: PubertySign;
    menarcheStatus: MenarcheStatus;
    voiceChangeStatus: VoiceChangeStatus;
    digestionStatus: DigestionStatus;
    sleepStatus: SleepStatus;
    fatRiskStatus: FatRiskStatus;
    vitalityStatus: VitalityStatus;
    constitution: ConstitutionType;
}

export interface BmiResult {
    bmi: number;
    status: 'underweight' | 'normal' | 'overweight' | 'obese';
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    note: string;
}

export interface AxisScore {
    id: 'igf1' | 'cellDivision' | 'stemCell';
    title: string;
    subtitle: string;
    score: number;
    level: '우수' | '보통' | '관리 필요' | '집중 관리';
    color: string;
    summary: string;
}

export interface GrowthChartPoint {
    name: string;
    genetic: number;
    optimal: number;
}

export interface GrowthAnalysisResult {
    mphBase: number;
    optimalMin: number;
    optimalMax: number;
    potentialGain: number;
    bmi: BmiResult;
    stageId: GrowthStageId;
    stageTitle: string;
    stageBadge: string;
    stageDescription: string;
    urgency: 'high' | 'medium' | 'low';
    yearsLeftLabel: string;
    showSpineHighlight: boolean;
    spineHighlightReason: string;
    showPrecociousHighlight: boolean;
    axes: AxisScore[];
    priorityFocus: string;
    chartData: GrowthChartPoint[];
    constitution: ConstitutionType;
}

export interface ConstitutionGuide {
    title: string;
    summary: string;
    mechanismFocus: string;
    carePoints: string[];
}
