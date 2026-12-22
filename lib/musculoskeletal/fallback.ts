import {
    DiagnosisInput,
    DiagnosisResult,
    DifferentialCandidate,
    TreatmentPhase,
    UltrasoundTarget,
    UrgencyLevel,
} from './types';

function getDefaultUltrasoundTargets(part: string): UltrasoundTarget[] {
    const map: Record<string, UltrasoundTarget[]> = {
        어깨: [
            { structure: '극상근 건 · 견봉하 점액낭', purpose: '힘줄 미세 파열, 석회 침착, 충돌 및 점액낭 비후 여부 확인' },
            { structure: '이두근 장두 건초', purpose: '건초염 및 삼출액 저류 여부 확인' },
            { structure: '견봉쇄골관절 · 관절낭', purpose: '관절 퇴행 변화 및 유착성 염증 소견 확인' },
        ],
        허리: [
            { structure: '요추 다열근 · 척추기립근 근막', purpose: '근육 비대칭, 근막 유착 및 급성 긴장 부위 확인' },
            { structure: '후관절(Facet joint) 주변 조직', purpose: '관절 주변 염증 반응 및 압통점 정확 위치 파악' },
            { structure: '천장관절 · 이상근 부위', purpose: '골반 정렬 불균형 및 좌골신경 주변 포착 소견 확인' },
        ],
        무릎: [
            { structure: '슬개상낭 · 관절 내 활액막', purpose: '삼출물(물 참) 및 활액막 증식·염증 정도 확인' },
            { structure: '내측/외측 측부인대 · 반월상연골 주변부', purpose: '인대 이완·부분 손상 및 연골 주변 돌출 여부 확인' },
            { structure: '슬개건 · 대퇴사두근 건', purpose: '건병증 및 반복 사용에 따른 미세 손상 확인' },
        ],
        '목/거북목': [
            { structure: '경추 후관절 · 상부 승모근/견갑거근', purpose: '근막 압통점(TP)과 비대칭 긴장 상태 확인' },
            { structure: '판상근 · 후두하근 근막층', purpose: '두통을 유발하는 긴장 부위 및 근막 유착 확인' },
            { structure: '신경근 주변 연부조직', purpose: '염증성 부종 여부 확인 및 안전한 치료 깊이 설정' },
        ],
        '손목/발목': [
            { structure: '굴곡근/신전근 건초 및 인대', purpose: '건초염, 인대 부분 손상 및 두께 변화 확인' },
            { structure: '수근관 내 정중신경 / 아킬레스건', purpose: '신경 압박·부종 또는 힘줄 미세 파열 여부 확인' },
            { structure: '관절 주변 점액낭 · 활액막', purpose: '국소 염증 반응 및 삼출물 동반 여부 확인' },
        ],
    };
    return map[part] || [
        { structure: '통증 부위 힘줄 · 인대층', purpose: '구조적 손상 및 염증 반응 실시간 확인' },
        { structure: '주변 근막 · 관절낭', purpose: '유착 및 삼출물 여부 확인' },
    ];
}

function getDefaultRoadmap(part: string): TreatmentPhase[] {
    return [
        {
            phase: '급성기',
            goal: '통증 및 급성 염증 반응 완화',
            methods: [
                'RMSK 초음파 기반 정밀 평가로 손상 범위 확인이 권장됩니다',
                '침·부항 치료 및 초음파 가이드 하의 정밀 약침 치료가 도움이 될 수 있습니다',
            ],
        },
        {
            phase: '회복기',
            goal: '관절 가동 범위 회복 및 구조 정렬 교정',
            methods: [
                `${part} 주변 역학 개선을 위한 추나 요법이 도움이 될 수 있습니다`,
                '조직 회복과 염증 관리를 위한 맞춤 한약 처방을 고려할 수 있습니다',
            ],
        },
        {
            phase: '유지기',
            goal: '재발 방지 및 생활 습관 안정화',
            methods: [
                '악화 동작 교정 및 단계별 자가 스트레칭 가이드가 권장됩니다',
                '정기 경과 관찰을 통해 통증 재발을 예방하는 것이 도움이 될 수 있습니다',
            ],
        },
    ];
}

export function buildFallbackDiagnosis(input: DiagnosisInput): DiagnosisResult {
    const { part, symptoms, timing, duration, painScore, redFlags } = input;
    const activeRedFlags = redFlags.filter((flag) => flag !== '해당 없음');
    const hasSevereRedFlag = activeRedFlags.some(
        (flag) => flag.includes('배뇨') || flag.includes('힘이 빠') || flag.includes('감각')
    );
    const hasRadiating = symptoms.some((s) => s.includes('방사통') || s.includes('저린'));
    const hasSharpAndSwelling =
        symptoms.some((s) => s.includes('날카롭게')) &&
        (symptoms.some((s) => s.includes('부종')) || activeRedFlags.some((f) => f.includes('부어')));

    let urgency: UrgencyLevel = '일반 진료';
    let severity = '경증-중등도';
    let urgencyReason = '현재 입력된 증상은 외래 진찰을 통해 원인을 파악하고 단계적으로 관리할 수 있는 수준으로 보입니다.';

    if (hasSevereRedFlag) {
        urgency = '조기 정밀 평가 필요';
        severity = '중등도-중증';
        urgencyReason = '신경 기능 저하를 시사하는 위험 신호가 포함되어 있어 가급적 빠른 시일 내 전문의 정밀 평가가 권장됩니다.';
    } else if (hasSharpAndSwelling || painScore >= 7 || hasRadiating) {
        urgency = '정밀 진단 강력 권고';
        severity = painScore >= 8 ? '중증' : '중등도-중증';
        urgencyReason = '통증 강도가 높거나 구조적 손상·신경 자극 가능성이 동반되어 초음파 등 정밀 확인이 권장됩니다.';
    } else if (duration.includes('만성') || duration.includes('재발') || painScore >= 5) {
        urgency = '정밀 진단 권고';
        severity = '중등도';
        urgencyReason = '증상이 지속되거나 반복되는 양상으로 근본 원인 파악을 위한 정밀 진찰이 도움이 될 수 있습니다.';
    }

    let diagnosis = `${part} 연부조직 통증 (정밀 감별 필요)`;
    let differentials: DifferentialCandidate[] = [
        {
            name: `${part} 근막통증 및 만성 과사용 증후군 의심`,
            likelihood: '높음',
            reason: `입력하신 ${timing} 패턴과 증상 조합은 주변 근육·힘줄의 반복 부하와 관련될 가능성이 있습니다.`,
            checkPoint: '압통점 위치와 능동/수동 가동 범위 차이를 확인합니다.',
        },
        {
            name: `${part} 건병증 또는 인대 미세 손상 의심`,
            likelihood: '중간',
            reason: '국소 통증이 지속될 경우 힘줄이나 인대의 미세 손상 여부를 감별할 필요가 있습니다.',
            checkPoint: '초음파를 통해 힘줄의 두께, 에코 변화 및 파열 여부를 확인합니다.',
        },
        {
            name: '신경 자극 또는 관절 내 병변 동반 가능성',
            likelihood: '낮음',
            reason: '유사한 통증이라도 척추 유래 연관통이나 관절 내 염증이 숨어 있을 수 있습니다.',
            checkPoint: '감각/근력 검사와 이학적 유발 검사를 통해 배제합니다.',
        },
    ];

    if (part === '허리' && hasRadiating) {
        diagnosis = '요추 추간판 탈출증 또는 신경근 자극 의심';
        differentials = [
            {
                name: '요추 추간판 탈출증(디스크) 의심',
                likelihood: '높음',
                reason: '다리로 뻗치는 방사통과 자세에 따른 악화 패턴은 신경근 압박 가능성을 시사합니다.',
                checkPoint: '하지직거상 검사(SLR) 및 신경근별 감각·근력 저하 여부를 확인합니다.',
            },
            {
                name: '요추 척추관 협착증 감별 필요',
                likelihood: '중간',
                reason: '오래 걷거나 서 있을 때 심해지는 양상은 신경 통로 협착과 유사할 수 있습니다.',
                checkPoint: '허리를 숙였을 때와 젖혔을 때 증상 변화를 비교합니다.',
            },
            {
                name: '이상근 증후군 또는 천장관절 기능부전 의심',
                likelihood: '낮음',
                reason: '골반 주변 근육 긴장이 좌골신경을 자극해 유사한 방사통을 유발할 수 있습니다.',
                checkPoint: '천장관절 압통과 고관절 회전 시 통증 재현 여부를 확인합니다.',
            },
        ];
    } else if (part === '어깨' && symptoms.some((s) => s.includes('야간통'))) {
        diagnosis = '회전근개 건병증 또는 유착성 관절낭염 의심';
        differentials = [
            {
                name: '회전근개 건병증 / 부분 파열 의심',
                likelihood: '높음',
                reason: '팔을 올릴 때의 통증과 야간통은 회전근개 손상에서 흔히 관찰되는 양상입니다.',
                checkPoint: '초음파로 극상근·극하근 건의 파열 유무와 범위를 확인합니다.',
            },
            {
                name: '유착성 관절낭염(오십견) 의심',
                likelihood: '중간',
                reason: '경직과 밤에 심해지는 통증이 함께 나타나면 관절낭 유착 가능성을 살펴야 합니다.',
                checkPoint: '능동적 움직임뿐 아니라 수동적 관절 가동 범위 제한 여부를 확인합니다.',
            },
            {
                name: '석회성 건염 감별 필요',
                likelihood: '낮음',
                reason: '갑작스럽고 날카로운 야간통은 힘줄 내 석회 침착과 관련될 수 있습니다.',
                checkPoint: '초음파에서 고에코 석회 침착 소견 유무를 확인합니다.',
            },
        ];
    } else if (part === '목/거북목' && hasRadiating) {
        diagnosis = '경추 추간판 탈출증 또는 신경근병증 의심';
        differentials = [
            {
                name: '경추 추간판 탈출증(목 디스크) 의심',
                likelihood: '높음',
                reason: '목에서 어깨·팔로 이어지는 방사통과 저림은 경추 신경근 자극 가능성이 있습니다.',
                checkPoint: '고개 신전·회전 시 팔 저림 재현 여부(Spurling 검사)를 확인합니다.',
            },
            {
                name: '흉곽출구 증후군 감별 필요',
                likelihood: '중간',
                reason: '목·어깨 주변 근육 긴장이 상완신경총을 압박하면 유사한 팔 저림이 생길 수 있습니다.',
                checkPoint: '사각근·소흉근 압통과 팔 거상 시 증상 변화를 확인합니다.',
            },
            {
                name: '근막통증 증후군(거북목 관련) 의심',
                likelihood: '낮음',
                reason: '장시간 잘못된 자세로 인한 연관통이 방사통처럼 느껴질 수 있습니다.',
                checkPoint: '상부 승모근·견갑거근의 압통점 유발 여부를 확인합니다.',
            },
        ];
    } else if (part === '무릎' && symptoms.some((s) => s.includes('부종') || s.includes('걸림'))) {
        diagnosis = '반월상 연골 손상 또는 활액막염 의심';
        differentials = [
            {
                name: '반월상 연골 손상 의심',
                likelihood: '높음',
                reason: '걸리는 느낌과 체중 부하 시 통증은 연골판 손상에서 흔히 동반됩니다.',
                checkPoint: '관절선 압통과 회전 자극 검사 시 통증·소리 여부를 확인합니다.',
            },
            {
                name: '무릎 관절 활액막염 / 삼출물 저류 의심',
                likelihood: '중간',
                reason: '부종과 압박감은 관절 내 염증 반응이 동반되었을 가능성을 시사합니다.',
                checkPoint: '초음파로 슬개상낭 내 삼출액 양과 활액막 두께를 확인합니다.',
            },
            {
                name: '슬개대퇴 통증 증후군 또는 퇴행성 관절염 감별 필요',
                likelihood: '낮음',
                reason: '계단 오르내릴 때 심해지는 통증은 연골 마모나 슬개골 정렬 문제일 수 있습니다.',
                checkPoint: '슬개골 압박 검사와 주변 대퇴사두근 근력 균형을 확인합니다.',
            },
        ];
    }

    const analysis = `입력하신 ${part}(${input.subPart || '세부 부위 미지정'}) 부위의 ${symptoms.join(', ')} 증상과 '${timing}'에 악화되는 양상(통증 강도 NRS ${painScore}점, ${duration || '기간 미지정'})을 종합하면, ${diagnosis} 소견을 우선 감별할 필요가 있습니다. 정확한 상태 파악을 위해서는 이학적 검사와 함께 초음파 정밀 확인이 도움이 될 수 있습니다.`;

    const treatmentRoadmap = getDefaultRoadmap(part);

    return {
        diagnosis,
        severity,
        urgency,
        urgencyReason,
        analysis,
        differentials,
        ultrasoundTargets: getDefaultUltrasoundTargets(part),
        treatmentRoadmap,
        selfCareDo: [
            '통증을 유발하지 않는 범위에서 충분한 휴식을 취하는 것이 도움이 될 수 있습니다.',
            '열감·부종이 있는 급성기에는 짧은 냉찜질, 만성 뻐근함에는 온찜질이 권장됩니다.',
            '증상이 변하는 시간대와 동작을 기록해 내원 시 말씀해주시면 진찰에 도움이 됩니다.',
        ],
        selfCareAvoid: [
            '통증이 심해지는 각도로 무리하게 스트레칭하거나 마사지기로 강하게 누르는 동작은 피하는 것이 좋습니다.',
            '장시간 같은 자세를 유지하거나 통증 부위에 반복 하중을 가하는 활동은 줄이는 것이 권장됩니다.',
            '근력 저하나 감각 이상이 진행될 경우 자가 치료로 방치하지 마시고 조기 진찰을 권장드립니다.',
        ],
        treatments: treatmentRoadmap.map((item) => `[${item.phase}] ${item.methods[0]}`),
        clinicChecklist: [
            '통증이 시작된 정확한 시점과 당시 상황(외상/무리한 동작 여부)',
            '기존에 촬영한 X-ray·MRI·초음파 결과 또는 복용 중인 약물',
            '밤에 깨는 통증, 저림·힘 빠짐의 진행 여부',
        ],
        reservationMessage:
            '본 결과는 진료 전 이해를 돕기 위한 예비 분석이며, 실제 원인은 직접 진찰을 통해 확인하는 것이 중요합니다. 미국 근골격계 초음파 자격(RMSK)을 보유한 양경욱 원장님의 정밀 진찰과 맞춤 한방 치료를 통해 통증의 근본 원인을 확인해보시길 권장드립니다.',
        provider: 'local-fallback',
    };
}

export function normalizeDiagnosisResult(
    raw: Partial<DiagnosisResult>,
    input: DiagnosisInput,
    provider: string
): DiagnosisResult {
    const fallback = buildFallbackDiagnosis(input);

    return {
        diagnosis: typeof raw.diagnosis === 'string' && raw.diagnosis.trim() ? raw.diagnosis : fallback.diagnosis,
        severity: typeof raw.severity === 'string' && raw.severity.trim() ? raw.severity : fallback.severity,
        urgency: (typeof raw.urgency === 'string' && raw.urgency.trim()
            ? raw.urgency
            : fallback.urgency) as UrgencyLevel,
        urgencyReason:
            typeof raw.urgencyReason === 'string' && raw.urgencyReason.trim()
                ? raw.urgencyReason
                : fallback.urgencyReason,
        analysis: typeof raw.analysis === 'string' && raw.analysis.trim() ? raw.analysis : fallback.analysis,
        differentials:
            Array.isArray(raw.differentials) && raw.differentials.length > 0
                ? raw.differentials.slice(0, 3)
                : fallback.differentials,
        ultrasoundTargets:
            Array.isArray(raw.ultrasoundTargets) && raw.ultrasoundTargets.length > 0
                ? raw.ultrasoundTargets.slice(0, 4)
                : fallback.ultrasoundTargets,
        treatmentRoadmap:
            Array.isArray(raw.treatmentRoadmap) && raw.treatmentRoadmap.length > 0
                ? raw.treatmentRoadmap.slice(0, 3)
                : fallback.treatmentRoadmap,
        selfCareDo:
            Array.isArray(raw.selfCareDo) && raw.selfCareDo.length > 0
                ? raw.selfCareDo.slice(0, 4)
                : fallback.selfCareDo,
        selfCareAvoid:
            Array.isArray(raw.selfCareAvoid) && raw.selfCareAvoid.length > 0
                ? raw.selfCareAvoid.slice(0, 4)
                : fallback.selfCareAvoid,
        treatments:
            Array.isArray(raw.treatments) && raw.treatments.length > 0
                ? raw.treatments.slice(0, 4)
                : fallback.treatments,
        clinicChecklist:
            Array.isArray(raw.clinicChecklist) && raw.clinicChecklist.length > 0
                ? raw.clinicChecklist.slice(0, 4)
                : fallback.clinicChecklist,
        reservationMessage:
            typeof raw.reservationMessage === 'string' && raw.reservationMessage.trim()
                ? raw.reservationMessage
                : fallback.reservationMessage,
        provider,
    };
}
