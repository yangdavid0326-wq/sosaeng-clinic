import type {
    AxisScore,
    BmiResult,
    GrowthAnalysisResult,
    GrowthChartPoint,
    GrowthFormData,
    GrowthStageId,
} from './types';

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function round1(value: number): number {
    return Math.round(value * 10) / 10;
}

/**
 * 만 나이·성별을 반영한 소아청소년 간이 BMI 판정 기준
 * (정밀 백분위 판정은 내원 계측 필요 안내 병기)
 */
export function calculatePediatricBMI(
    gender: 'boy' | 'girl',
    ageInput: number,
    heightCm: number,
    weightKg: number
): BmiResult {
    const heightM = heightCm / 100;
    if (!heightM || heightM <= 0 || !weightKg || weightKg <= 0) {
        return {
            bmi: 0,
            status: 'normal',
            label: '-',
            color: '#6b7280',
            bgColor: '#f9fafb',
            borderColor: '#e5e7eb',
            note: '키와 몸무게를 입력하면 체질량 상태를 확인할 수 있습니다.',
        };
    }

    const bmi = round1(weightKg / (heightM * heightM));
    const age = clamp(Number.isFinite(ageInput) ? ageInput : 10, 3, 18);

    // 연령대별 간이 컷오프 (질병관리청 소아청소년 성장도표 경향 반영 근사치)
    let lowCut = 14.0;
    let overCut = 19.0;
    let obeseCut = 21.5;

    if (age <= 5) {
        lowCut = 13.5;
        overCut = gender === 'boy' ? 17.5 : 17.3;
        obeseCut = gender === 'boy' ? 19.2 : 19.0;
    } else if (age <= 8) {
        lowCut = 13.8;
        overCut = gender === 'boy' ? 18.8 : 18.3;
        obeseCut = gender === 'boy' ? 21.2 : 20.5;
    } else if (age <= 11) {
        lowCut = 14.5;
        overCut = gender === 'boy' ? 20.8 : 20.2;
        obeseCut = gender === 'boy' ? 23.5 : 22.8;
    } else if (age <= 14) {
        lowCut = 15.8;
        overCut = gender === 'boy' ? 22.3 : 21.8;
        obeseCut = gender === 'boy' ? 25.0 : 24.5;
    } else {
        lowCut = 17.0;
        overCut = gender === 'boy' ? 23.0 : 22.5;
        obeseCut = gender === 'boy' ? 25.5 : 25.0;
    }

    if (bmi < lowCut) {
        return {
            bmi,
            status: 'underweight',
            label: '저체중',
            color: '#2563eb',
            bgColor: '#eff6ff',
            borderColor: '#93c5fd',
            note: '체중이 낮은 경우 성장판 세포분열에 필요한 기초 에너지와 단백질·미량영양 공급이 부족해질 수 있습니다.',
        };
    }

    if (bmi >= obeseCut) {
        return {
            bmi,
            status: 'obese',
            label: '비만 관리',
            color: '#dc2626',
            bgColor: '#fef2f2',
            borderColor: '#fca5a5',
            note: '체지방 축적은 성호르몬 전환과 만성 염증을 자극해 연골세포의 조기 골화 속도를 앞당길 위험이 높습니다.',
        };
    }

    if (bmi >= overCut) {
        return {
            bmi,
            status: 'overweight',
            label: '과체중 주의',
            color: '#d97706',
            bgColor: '#fffbeb',
            borderColor: '#fcd34d',
            note: '현재 연령 대비 체지방 경향이 있는 구간입니다. 체성분 균형을 조절해야 줄기세포 고갈 속도를 늦추는 데 유리합니다.',
        };
    }

    return {
        bmi,
        status: 'normal',
        label: '적정',
        color: '#059669',
        bgColor: '#ecfdf5',
        borderColor: '#6ee7b7',
        note: '현재 연령대 기준 적정 체질량 범위입니다. 이 균형을 유지하면서 IGF-1 생성과 세포분열 환경을 높이는 것이 유리합니다.',
    };
}

function getScoreLevel(score: number): AxisScore['level'] {
    if (score >= 80) return '우수';
    if (score >= 65) return '보통';
    if (score >= 50) return '관리 필요';
    return '집중 관리';
}

function getScoreColor(score: number): string {
    if (score >= 80) return '#059669';
    if (score >= 65) return '#0284c7';
    if (score >= 50) return '#d97706';
    return '#dc2626';
}

export function analyzeGrowth(data: GrowthFormData): GrowthAnalysisResult {
    const age = parseFloat(data.age) || 10;
    const childHeight = parseFloat(data.childHeight) || 135;
    const childWeight = parseFloat(data.childWeight) || 32;
    const dadHeight = parseFloat(data.dadHeight) || 173;
    const momHeight = parseFloat(data.momHeight) || 161;

    // 1. MPH (유전적 중간 부모 키)
    const mphBase = round1(
        data.gender === 'boy'
            ? (dadHeight + momHeight + 13) / 2
            : (dadHeight + momHeight - 13) / 2
    );

    // 2. 소아청소년 BMI
    const bmi = calculatePediatricBMI(data.gender, age, childHeight, childWeight);

    // 3. 성장 단계 및 척추 성장 / 성조숙 플래그 판정
    const isGirlMenarcheStarted =
        data.gender === 'girl' && data.menarcheStatus !== 'none';
    const isBoyLatePuberty =
        data.gender === 'boy' &&
        (data.voiceChangeStatus === 'progressing' ||
            data.voiceChangeStatus === 'completed' ||
            data.pubertySign === 'late');

    const isEarlyPubertyGirl =
        data.gender === 'girl' &&
        age <= 9 &&
        (data.pubertySign !== 'none' || isGirlMenarcheStarted);
    const isEarlyPubertyBoy =
        data.gender === 'boy' &&
        age <= 10.5 &&
        (data.pubertySign !== 'none' || data.voiceChangeStatus !== 'none');
    const isRapidGainWithBodyFat =
        (bmi.status === 'overweight' || bmi.status === 'obese') &&
        data.growthSpeed === 'over8' &&
        age <= (data.gender === 'girl' ? 10 : 12);

    const showPrecociousHighlight =
        isEarlyPubertyGirl || isEarlyPubertyBoy || isRapidGainWithBodyFat;

    const showSpineHighlight =
        isGirlMenarcheStarted ||
        isBoyLatePuberty ||
        (data.gender === 'girl' && age >= 12) ||
        (data.gender === 'boy' && age >= 14.5);

    let stageId: GrowthStageId = 'pre_puberty';
    let stageTitle = '기초 성장기 (기반 구축 구간)';
    let stageBadge = '기초 축 구축';
    let stageDescription =
        '성장판 줄기세포가 비교적 여유 있게 남아 있는 시기입니다. 지금 간에서의 IGF-1 생성 기반과 영양 흡수 환경을 다져두면 사춘기 급성장 구간의 효율이 크게 높아집니다.';
    let urgency: 'high' | 'medium' | 'low' = 'low';

    const typicalPubertyAge = data.gender === 'boy' ? 12 : 10;
    const yearsToPuberty = Math.max(0, Math.round((typicalPubertyAge - age) * 10) / 10);
    let yearsLeftLabel =
        yearsToPuberty > 0 ? `급성장 진입 전 약 ${Math.ceil(yearsToPuberty)}년` : '급성장·후반 구간';

    if (showSpineHighlight && (isGirlMenarcheStarted || isBoyLatePuberty)) {
        stageId = 'late_spine';
        stageTitle = '후반부 · 척추 잔여 성장 구간';
        stageBadge = '척추 성장 여력';
        stageDescription =
            data.gender === 'girl' && isGirlMenarcheStarted
                ? '초경 시작 이후 사지의 긴 뼈(장골) 성장판은 닫히는 속도가 빨라지지만, 척추 성장판은 성장 신호에 더 천천히 반응하며 늦게 닫힙니다. 지금 남아 있는 척추 성장 여력을 정밀 점검해 마지막 성장을 끌어올릴 시기입니다.'
                : '변성기와 2차 성징이 진행된 후반부 구간이지만, 사지 장골과 달리 척추 성장판은 상대적으로 더 늦게 닫히는 특성이 있습니다. 남아 있는 골단 환경과 성장 축을 집중 관리해야 합니다.';
        urgency = 'high';
        yearsLeftLabel = '마무리 성장 집중 시기';
    } else if (showPrecociousHighlight) {
        stageId = 'precocious_risk';
        stageTitle = '성조숙 · 조기 골화 주의 구간';
        stageBadge = '골화 속도 조절';
        stageDescription =
            '현재 나이에 비해 2차 성징 또는 성장 속도가 빠른 편일 수 있습니다. 연골세포의 증식-비대-골화가 폭발적으로 빨라지면 성장판 줄기세포가 조기에 고갈되므로, 키는 키우되 골화 속도는 안정화하는 양방향 조절이 필요합니다.';
        urgency = 'high';
        yearsLeftLabel = '조기 골화 점검 필요';
    } else if (
        data.pubertySign === 'early' ||
        data.pubertySign === 'progressing' ||
        (data.gender === 'boy' && age >= 11) ||
        (data.gender === 'girl' && age >= 9.5)
    ) {
        stageId = 'golden_time';
        stageTitle = '사춘기 급성장 골든타임';
        stageBadge = '골든타임 진행';
        stageDescription =
            '성장과 성숙이 동시에 진행되는 핵심 시기입니다. 성장호르몬 자극을 실제 키로 연결하기 위해 간 IGF-1 생성과 성장판 세포분열 재료 공급, 과도한 골화 억제 균형이 가장 중요합니다.';
        urgency = 'high';
        yearsLeftLabel = '핵심 성장 골든타임';
    } else if (yearsToPuberty <= 2) {
        urgency = 'medium';
    }

    const spineHighlightReason =
        data.gender === 'girl' && isGirlMenarcheStarted
            ? data.menarcheStatus === 'within6m'
                ? '초경 시작 6개월 이내로, 사지 장골과 함께 척추 성장판이 아직 열려 있을 가능성이 높은 매우 중요한 시기입니다.'
                : data.menarcheStatus === '6mto1y'
                ? '초경 후 6개월~1년 구간으로, 긴 뼈 성장은 둔화되지만 척추 부위의 잔여 성장 여지는 여전히 확인해 볼 가치가 큽니다.'
                : '초경 후 1년 이상 경과했더라도 개인차에 따라 척추 성장판은 늦게 닫히므로, 포기하기 전에 실제 잔여 여력을 점검하는 것이 중요합니다.'
            : '사춘기 후반부에 접어들었더라도 사지 긴 뼈보다 늦게 닫히는 척추 성장판의 특성상, 남은 성장 신호를 효율적으로 전달할 여지가 남아 있습니다.';

    // 4. 3대 성장 축 점수 계산 (기전 중심 프로파일)
    // ① GH → IGF-1 전환 & 대사 축
    let igf1Raw = 74;
    if (data.sleepStatus === 'good') igf1Raw += 10;
    if (data.sleepStatus === 'late') igf1Raw -= 10;
    if (data.sleepStatus === 'shallow') igf1Raw -= 14;
    if (data.digestionStatus === 'poor_digestion') igf1Raw -= 10;
    if (data.digestionStatus === 'poor_appetite') igf1Raw -= 8;
    if (data.fatRiskStatus === 'high') igf1Raw -= 8;
    if (bmi.status === 'obese') igf1Raw -= 10;
    if (bmi.status === 'overweight') igf1Raw -= 5;
    if (data.vitalityStatus === 'fatigue') igf1Raw -= 8;
    if (data.growthSpeed === 'under4') igf1Raw -= 12;
    if (data.growthSpeed === '6to8' || data.growthSpeed === 'over8') igf1Raw += 6;
    const igf1Score = clamp(igf1Raw, 35, 95);

    // ② 성장판 세포분열 & 영양 공급 환경
    let cellRaw = 72;
    if (data.digestionStatus === 'good') cellRaw += 12;
    if (data.digestionStatus === 'poor_appetite') cellRaw -= 12;
    if (data.digestionStatus === 'poor_digestion') cellRaw -= 15;
    if (data.digestionStatus === 'picky') cellRaw -= 10;
    if (bmi.status === 'underweight') cellRaw -= 10;
    if (data.vitalityStatus === 'growth_pain') cellRaw -= 7;
    if (data.vitalityStatus === 'fatigue') cellRaw -= 8;
    if (data.growthSpeed === 'under4') cellRaw -= 10;
    if (data.constitution === '소음인') cellRaw -= 4;
    const cellScore = clamp(cellRaw, 35, 95);

    // ③ 줄기세포 보존도 & 골화 속도 안정성
    let stemRaw = 80;
    if (showPrecociousHighlight) stemRaw -= 24;
    else if (data.pubertySign === 'progressing') stemRaw -= 14;
    else if (data.pubertySign === 'early') stemRaw -= 8;
    else if (data.pubertySign === 'late') stemRaw -= 26;

    if (isGirlMenarcheStarted) {
        if (data.menarcheStatus === 'within6m') stemRaw -= 16;
        if (data.menarcheStatus === '6mto1y') stemRaw -= 22;
        if (data.menarcheStatus === 'over1y') stemRaw -= 28;
    }
    if (data.gender === 'boy') {
        if (data.voiceChangeStatus === 'starting') stemRaw -= 10;
        if (data.voiceChangeStatus === 'progressing') stemRaw -= 18;
        if (data.voiceChangeStatus === 'completed') stemRaw -= 26;
    }
    if (bmi.status === 'obese') stemRaw -= 14;
    if (bmi.status === 'overweight') stemRaw -= 8;
    if (data.fatRiskStatus === 'high') stemRaw -= 8;
    if (data.sleepStatus === 'late') stemRaw -= 4;
    const stemScore = clamp(stemRaw, 30, 95);

    const axes: AxisScore[] = [
        {
            id: 'igf1',
            title: '간 IGF-1 생성 · 대사 축',
            subtitle: '성장호르몬(GH) 신호의 실질 전환력',
            score: igf1Score,
            level: getScoreLevel(igf1Score),
            color: getScoreColor(igf1Score),
            summary:
                igf1Score >= 75
                    ? '수면·대사 리듬이 비교적 양호해 성장호르몬 신호가 IGF-1으로 이어지기 좋은 기반입니다.'
                    : '성장호르몬 자극만으로 부족할 수 있습니다. 간 대사와 수면 리듬을 정돈해 IGF-1 전환 효율을 끌어올릴 필요가 있습니다.',
        },
        {
            id: 'cellDivision',
            title: '성장판 세포분열 · 영양 환경',
            subtitle: 'IGF-1이 뼈 길이로 이어지는 재료 공급력',
            score: cellScore,
            level: getScoreLevel(cellScore),
            color: getScoreColor(cellScore),
            summary:
                cellScore >= 75
                    ? '영양 흡수와 기초 체력이 안정적이어서 성장판 연골세포 분열을 뒷받침하기 좋은 상태입니다.'
                    : '소화·흡수나 영양 불균형 신호가 확인됩니다. 성장판에 실제로 쓰이는 세포분열 재료를 채우는 관리가 우선됩니다.',
        },
        {
            id: 'stemCell',
            title: '줄기세포 보존도 · 골화 안정성',
            subtitle: '증식→비대→골화 속도 조절 여력',
            score: stemScore,
            level: getScoreLevel(stemScore),
            color: getScoreColor(stemScore),
            summary:
                stemScore >= 75
                    ? '골화 가속 신호가 두드러지지 않아 성장판 줄기세포를 비교적 안정적으로 보존하고 있는 구간입니다.'
                    : '2차 성징·체지방·성숙 신호로 연골세포의 골화 속도가 빨라질 수 있어, 줄기세포 고갈을 늦추는 양방향 조절이 중요합니다.',
        },
    ];

    const lowestAxis = [...axes].sort((a, b) => a.score - b.score)[0];
    const priorityFocus =
        lowestAxis.id === 'igf1'
            ? '간 IGF-1 생성 기반과 수면·대사 리듬 최적화'
            : lowestAxis.id === 'cellDivision'
            ? '성장판 세포분열에 필요한 소화·영양 흡수 환경 보강'
            : '골화 속도 안정화와 성장판 줄기세포 보존(양방향 조절)';

    // 5. 관리 잠재력 범위 계산 (단계별 현실화)
    let potentialGain = 5.5;
    if (stageId === 'pre_puberty') potentialGain = 6.0;
    if (stageId === 'golden_time') potentialGain = 5.0;
    if (stageId === 'precocious_risk') potentialGain = 4.5;
    if (stageId === 'late_spine') {
        if (data.gender === 'girl' && data.menarcheStatus === 'over1y') {
            potentialGain = 2.5;
        } else {
            potentialGain = 3.5;
        }
    }

    const optimalMax = round1(Math.max(childHeight + potentialGain, mphBase + potentialGain));
    const optimalMin = round1(Math.max(childHeight + 1.5, mphBase + 1.5));

    // 6. 그래프 데이터 생성
    const midLabel = stageId === 'late_spine' ? '집중 관리기' : '사춘기 성장기';
    const baseTarget = Math.max(childHeight + 1, mphBase);
    const chartData: GrowthChartPoint[] = [
        {
            name: '현재',
            genetic: round1(childHeight),
            optimal: round1(childHeight),
        },
        {
            name: midLabel,
            genetic: round1(childHeight + (baseTarget - childHeight) * 0.55),
            optimal: round1(childHeight + (optimalMax - childHeight) * 0.62),
        },
        {
            name: '최종 예측',
            genetic: round1(baseTarget),
            optimal: optimalMax,
        },
    ];

    return {
        mphBase,
        optimalMin,
        optimalMax,
        potentialGain,
        bmi,
        stageId,
        stageTitle,
        stageBadge,
        stageDescription,
        urgency,
        yearsLeftLabel,
        showSpineHighlight,
        spineHighlightReason,
        showPrecociousHighlight,
        axes,
        priorityFocus,
        chartData,
        constitution: data.constitution,
    };
}
