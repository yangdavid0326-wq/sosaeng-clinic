import { DIET_QUESTIONS } from './questions';
import { DIET_TYPE_PROFILES } from './results';
import {
    BmiSummary,
    BodyInfoInput,
    DietAnalysisResult,
    DietDiagnosisModeId,
    RankedScoreItem,
    YoyoRiskSummary,
} from './types';

function calculateBmiSummary(bodyInfo?: BodyInfoInput): BmiSummary | undefined {
    if (!bodyInfo) return undefined;
    const height = parseFloat(bodyInfo.heightCm);
    const weight = parseFloat(bodyInfo.weightKg);
    const targetLoss = parseFloat(bodyInfo.targetLossKg);

    if (!Number.isFinite(height) || !Number.isFinite(weight) || height < 100 || weight < 25) {
        return undefined;
    }

    const heightM = height / 100;
    const bmi = Math.round((weight / (heightM * heightM)) * 10) / 10;

    let label = '정상';
    let advice = '체중 숫자보다 체지방률·붓기·탄력 균형에 집중하는 관리가 좋습니다.';
    if (bmi < 18.5) {
        label = '저체중';
        advice = '무리한 감량보다 근육량과 대사 균형을 지키는 체형 관리가 권장됩니다.';
    } else if (bmi >= 23 && bmi < 25) {
        label = '과체중';
        advice = '주간 0.3~0.5kg 수준의 완만한 감량으로 요요 위험을 크게 낮출 수 있습니다.';
    } else if (bmi >= 25 && bmi < 30) {
        label = '비만 (1단계)';
        advice = '내장지방·부종·식욕 원인을 동시에 잡는 3~6개월 단계적 감량이 효과적입니다.';
    } else if (bmi >= 30) {
        label = '고도비만';
        advice = '관절 부담을 줄이는 식습관 개선과 전문가 상담을 통한 안전한 감량을 권합니다.';
    }

    return {
        bmi,
        label,
        advice,
        targetLossKg: Number.isFinite(targetLoss) && targetLoss > 0 ? targetLoss : undefined,
    };
}

function buildYoyoRisk(rawRisk: number, maxRisk: number): YoyoRiskSummary {
    const normalized = maxRisk > 0 ? Math.min(100, Math.round((rawRisk / maxRisk) * 100)) : 40;
    if (normalized < 35) {
        return {
            score: normalized,
            level: '낮음',
            description: '극단적 식욕 폭발이나 급격한 체중 변동 이력이 비교적 적은 편입니다.',
            strategy: '현재의 안정적인 생활 리듬을 유지하며 주 1회 둘레·체중 체크로 관리하세요.',
        };
    }
    if (normalized < 58) {
        return {
            score: normalized,
            level: '주의',
            description: '스트레스·외식·수분 정체가 겹치면 서서히 체중이 되돌아올 수 있습니다.',
            strategy: '목표 체중 도달 후 4~8주간 식사량을 천천히 늘리는 안정기를 꼭 두세요.',
        };
    }
    if (normalized < 78) {
        return {
            score: normalized,
            level: '높음',
            description: '과거 감량 후 보상 식욕·절식 반동이 반복될 가능성이 높은 신호가 보입니다.',
            strategy: '단기 감량 속도를 낮추고 수면·자율신경·단백질 비율을 함께 관리해야 합니다.',
        };
    }
    return {
        score: normalized,
        level: '매우 높음',
        description: '큰 폭의 요요 이력이나 스트레스성 폭식 성향이 강해 단독 절식은 위험합니다.',
        strategy: '식욕 억제보다 기운·자율신경 안정과 3개월 이상의 유지기 설계를 병행하세요.',
    };
}

function buildResultFromScores(
    mode: DietDiagnosisModeId,
    scores: Record<string, number>,
    yoyoRisk?: YoyoRiskSummary,
    bmiSummary?: BmiSummary
): DietAnalysisResult {
    const profiles = DIET_TYPE_PROFILES[mode];
    const keys = Object.keys(profiles);
    const total = keys.reduce((sum, key) => sum + (scores[key] || 0), 0) || 1;

    const ranked: RankedScoreItem[] = keys
        .map((key) => {
            const profile = profiles[key];
            const rawScore = scores[key] || 0;
            return {
                key,
                label: profile.label,
                shortLabel: profile.axisLabel,
                rawScore,
                percentage: Math.round((rawScore / total) * 100),
                color: profile.color,
            };
        })
        .sort((a, b) => b.rawScore - a.rawScore);

    const primary = profiles[ranked[0].key];
    const secondary = profiles[ranked[1].key];
    const gap = ranked[0].percentage - ranked[1].percentage;

    let confidenceLabel: '명확형' | '우세형' | '복합형' = '복합형';
    let compositeLabel = `${primary.axisLabel} + ${secondary.axisLabel} 복합형`;

    if (gap >= 14) {
        confidenceLabel = '명확형';
        compositeLabel = `${primary.label} (뚜렷한 단일 우세)`;
    } else if (gap >= 6) {
        confidenceLabel = '우세형';
        compositeLabel = `${primary.label} 중심 · ${secondary.axisLabel} 동반`;
    }

    return {
        mode,
        primary,
        secondary,
        ranked,
        compositeLabel,
        confidenceLabel,
        yoyoRisk,
        bmiSummary,
        shareCode: `${mode}:${primary.key}:${secondary.key}`,
    };
}

export function analyzeDietDiagnosis(
    mode: DietDiagnosisModeId,
    answers: Record<string, number>,
    bodyInfo?: BodyInfoInput
): DietAnalysisResult {
    const questions = DIET_QUESTIONS[mode];
    const profiles = DIET_TYPE_PROFILES[mode];
    const scores: Record<string, number> = {};

    Object.keys(profiles).forEach((key) => {
        scores[key] = 0;
    });

    let rawYoyoRisk = 0;
    let maxYoyoRisk = 0;

    questions.forEach((question) => {
        const optionIndex = answers[question.id];
        if (optionIndex === undefined) return;
        const selectedOption = question.options[optionIndex];
        if (!selectedOption) return;

        Object.entries(selectedOption.weights).forEach(([typeKey, value]) => {
            scores[typeKey] = (scores[typeKey] || 0) + value;
        });

        if (mode === 'obesity-yoyo') {
            rawYoyoRisk += selectedOption.yoyoRisk ?? 0;
            const optionMax = Math.max(...question.options.map((o) => o.yoyoRisk ?? 0));
            maxYoyoRisk += optionMax;
        }
    });

    const yoyoRisk =
        mode === 'obesity-yoyo' ? buildYoyoRisk(rawYoyoRisk, maxYoyoRisk) : undefined;
    const bmiSummary = mode === 'plateau' ? calculateBmiSummary(bodyInfo) : undefined;

    return buildResultFromScores(mode, scores, yoyoRisk, bmiSummary);
}

/**
 * SNS 공유 링크(?mode=...&r=primaryKey)로 들어왔을 때 미리보기 리포트를 복원합니다.
 */
export function buildSharedResultPreview(
    mode: DietDiagnosisModeId,
    primaryKey: string,
    secondaryKey?: string | null
): DietAnalysisResult | null {
    const profiles = DIET_TYPE_PROFILES[mode];
    if (!profiles[primaryKey]) return null;

    const fallbackSecondary = Object.keys(profiles).find((k) => k !== primaryKey) || primaryKey;
    const secKey = secondaryKey && profiles[secondaryKey] && secondaryKey !== primaryKey
        ? secondaryKey
        : fallbackSecondary;

    const scores: Record<string, number> = {};
    Object.keys(profiles).forEach((key, idx) => {
        if (key === primaryKey) scores[key] = 36;
        else if (key === secKey) scores[key] = 24;
        else scores[key] = Math.max(6, 14 - idx * 2);
    });

    const yoyoRisk =
        mode === 'obesity-yoyo' ? buildYoyoRisk(22, 34) : undefined;

    return buildResultFromScores(mode, scores, yoyoRisk);
}
