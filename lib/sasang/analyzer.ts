import { CONSTITUTIONS, CONSTITUTION_GUIDES } from './constitutions';
import { DOMAIN_META, SASANG_QUESTIONS } from './questions';
import {
    ConfidenceLevel,
    Constitution,
    ConstitutionScores,
    DomainBreakdown,
    QuestionDomain,
    SasangAnalysisResult,
} from './types';

function createEmptyScores(): ConstitutionScores {
    return { 태양인: 0, 소양인: 0, 태음인: 0, 소음인: 0 };
}

function getDomainWeight(domain: QuestionDomain): number {
    return DOMAIN_META.find((d) => d.id === domain)?.weight ?? 1.0;
}

/**
 * 각 체질별로 전체 20문항에서 얻을 수 있는 이론상 최대 가중 점수를 계산합니다.
 * 이를 기준으로 정규화하여 특정 체질이 구조적으로 유리하거나 불리하지 않도록 보정합니다.
 */
function getMaxWeightedScores(): ConstitutionScores {
    const maxScores = createEmptyScores();

    for (const q of SASANG_QUESTIONS) {
        const weight = getDomainWeight(q.domain);
        for (const c of CONSTITUTIONS) {
            const best = Math.max(...q.options.map((opt) => opt.scores[c]));
            maxScores[c] += best * weight;
        }
    }

    return maxScores;
}

function getConfidence(gap: number): { level: ConfidenceLevel; description: string } {
    if (gap >= 10) {
        return {
            level: '명확형',
            description: '상위 체질이 뚜렷하게 두드러집니다. 일상 식이·생활 관리 기준으로 참고하기 적합합니다.',
        };
    }
    if (gap >= 4) {
        return {
            level: '우세형',
            description: '1순위 체질 경향이 우세하지만, 2순위 체질 특성도 일부 함께 보입니다.',
        };
    }
    return {
        level: '복합·경계형',
        description:
            '상위 두 체질의 점수가 매우 비슷합니다. 후천적 생활습관이나 현재 증상이 반영됐을 수 있어 한의사 맥진·복진으로 확인하는 것을 권장합니다.',
    };
}

export function analyzeSasang(answers: Record<number, number>): SasangAnalysisResult {
    const rawWeighted = createEmptyScores();
    const maxWeighted = getMaxWeightedScores();

    const domainTotals: Record<QuestionDomain, ConstitutionScores> = {
        '체형·용모': createEmptyScores(),
        '소화·식욕·배변': createEmptyScores(),
        '한열·발한·수분': createEmptyScores(),
        '성정·스트레스': createEmptyScores(),
        '수면·피부·체력': createEmptyScores(),
    };

    let answeredCount = 0;

    for (const q of SASANG_QUESTIONS) {
        const selectedIndex = answers[q.id];
        if (selectedIndex === undefined || !q.options[selectedIndex]) continue;

        answeredCount += 1;
        const weight = getDomainWeight(q.domain);
        const optScores = q.options[selectedIndex].scores;

        for (const c of CONSTITUTIONS) {
            const weighted = optScores[c] * weight;
            rawWeighted[c] += weighted;
            domainTotals[q.domain][c] += optScores[c];
        }
    }

    // 체질별 최대 가능 가중 점수 대비 정규화 달성률 (0~100)
    const normalizedRates: ConstitutionScores = createEmptyScores();
    for (const c of CONSTITUTIONS) {
        normalizedRates[c] = maxWeighted[c] > 0 ? (rawWeighted[c] / maxWeighted[c]) * 100 : 0;
    }

    const totalRate = CONSTITUTIONS.reduce((sum, c) => sum + normalizedRates[c], 0);

    // 전체 합이 100%가 되는 적합도 비중 산출
    const ranked = CONSTITUTIONS.map((constitution) => {
        const percentage = totalRate > 0 ? (normalizedRates[constitution] / totalRate) * 100 : 25;
        return {
            constitution,
            weightedScore: Number(rawWeighted[constitution].toFixed(1)),
            normalizedRate: Number(normalizedRates[constitution].toFixed(1)),
            percentage: Number(percentage.toFixed(1)),
        };
    }).sort((a, b) => {
        if (b.normalizedRate !== a.normalizedRate) return b.normalizedRate - a.normalizedRate;
        return b.weightedScore - a.weightedScore;
    });

    // 반올림 오차 보정 (총합 100.0% 유지)
    const sumRounded = ranked.reduce((s, item) => s + item.percentage, 0);
    if (ranked.length > 0 && sumRounded !== 100) {
        ranked[0].percentage = Number((ranked[0].percentage + (100 - sumRounded)).toFixed(1));
    }

    const primary = ranked[0].constitution;
    const secondary = ranked[1].constitution;
    const gap = Number((ranked[0].percentage - ranked[1].percentage).toFixed(1));
    const { level: confidence, description: confidenceDescription } = getConfidence(gap);

    // 5대 영역별 우세 체질 및 분포 계산
    const domainBreakdown: DomainBreakdown[] = DOMAIN_META.map((meta) => {
        const scores = domainTotals[meta.id];
        const domainSum = CONSTITUTIONS.reduce((s, c) => s + scores[c], 0);
        const percentages = createEmptyScores();

        for (const c of CONSTITUTIONS) {
            percentages[c] = domainSum > 0 ? Math.round((scores[c] / domainSum) * 100) : 25;
        }

        const dominant = [...CONSTITUTIONS].sort((a, b) => scores[b] - scores[a])[0];

        return {
            domain: meta.id,
            shortLabel: meta.shortLabel,
            weight: meta.weight,
            dominant,
            percentages,
        };
    });

    const primaryGuide = CONSTITUTION_GUIDES[primary];
    const summaryText = [
        `[소생한의원 사상체질 자가진단 결과]`,
        `• 추정 1순위 체질: ${primary} (${primaryGuide.hanja}) - 적합도 ${ranked[0].percentage}%`,
        `• 장부 특성: ${primaryGuide.organBalance}`,
        `• 2순위 경향: ${secondary} (${ranked[1].percentage}%) / 판정 구분: ${confidence}`,
        `• 핵심 관리 축: ${primaryGuide.coreAxis}`,
        `• 권장 음식: ${primaryGuide.recommendedFoods.slice(0, 4).join(', ')}`,
        `• 주의 음식: ${primaryGuide.cautionFoods.slice(0, 3).join(', ')}`,
        `※ 자가진단 결과는 참고용이며, 내원 시 맥진·복진·소증 문진을 통해 정확히 감별합니다.`,
    ].join('\n');

    return {
        primary,
        secondary,
        ranked,
        gap,
        confidence,
        confidenceDescription,
        domainBreakdown,
        summaryText,
        answeredCount,
        totalQuestions: SASANG_QUESTIONS.length,
    };
}
