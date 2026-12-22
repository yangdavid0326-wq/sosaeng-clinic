import type { ConstitutionGuide, ConstitutionType } from './types';

export const GROWTH_SPEED_OPTIONS = [
    { value: 'under4', label: '연 4cm 미만', desc: '또래보다 성장 속도가 느린 편이에요' },
    { value: '4to6', label: '연 4~6cm', desc: '평균적인 속도로 자라고 있어요' },
    { value: '6to8', label: '연 6~8cm', desc: '성장 속도가 활발한 편이에요' },
    { value: 'over8', label: '연 8cm 이상', desc: '최근 갑자기 확 큰 느낌이 있어요' },
    { value: 'unknown', label: '잘 모름', desc: '정확한 최근 성장 폭을 기억하기 어려워요' },
] as const;

export const PUBERTY_SIGN_OPTIONS = [
    { value: 'none', label: '뚜렷한 변화 없음', desc: '아직 2차 성징 신호가 보이지 않아요' },
    { value: 'early', label: '초기 신호 시작', desc: '가슴 몽우리, 체취, 잔털 등 초기 변화가 있어요' },
    { value: 'progressing', label: '사춘기 진행 중', desc: '눈에 띄는 신체 변화와 체격 변화가 있어요' },
    { value: 'late', label: '사춘기 후반부', desc: '초기 급성장을 지나 성장 속도가 줄어드는 중이에요' },
] as const;

export const MENARCHE_OPTIONS = [
    { value: 'none', label: '아직 시작 전', desc: '초경 전 단계입니다' },
    { value: 'within6m', label: '6개월 이내 시작', desc: '최근에 초경을 시작했어요' },
    { value: '6mto1y', label: '6개월~1년 경과', desc: '초경 이후 1년 안팎이 지났어요' },
    { value: 'over1y', label: '1년 이상 경과', desc: '초경 후 1년 이상 지났지만 더 크고 싶어요' },
] as const;

export const VOICE_CHANGE_OPTIONS = [
    { value: 'none', label: '아직 변성기 전', desc: '목소리 변화가 아직 없어요' },
    { value: 'starting', label: '변성기 시작', desc: '최근 목소리가 조금씩 달라지는 중이에요' },
    { value: 'progressing', label: '변성기 진행 중', desc: '확실히 굵어졌고 체격 변화가 커요' },
    { value: 'completed', label: '변성기 거의 완료', desc: '성인에 가까운 목소리예요' },
] as const;

export const DIGESTION_OPTIONS = [
    { value: 'good', label: '잘 먹고 소화 양호' },
    { value: 'poor_appetite', label: '식욕 저하 · 소식' },
    { value: 'poor_digestion', label: '배탈 · 더부룩함 잦음' },
    { value: 'picky', label: '편식이 심함' },
] as const;

export const SLEEP_OPTIONS = [
    { value: 'good', label: '일찍 자고 숙면' },
    { value: 'late', label: '늦은 취침 (11시 이후)' },
    { value: 'shallow', label: '자주 깸 · 코골이 · 뒤척임' },
] as const;

export const FAT_RISK_OPTIONS = [
    { value: 'low', label: '마른 편 · 단 음식 적음' },
    { value: 'normal', label: '보통 체형 · 무난한 식습관' },
    { value: 'high', label: '살이 잘 찜 · 당분/야식 잦음' },
] as const;

export const VITALITY_OPTIONS = [
    { value: 'none', label: '무난한 체력' },
    { value: 'growth_pain', label: '성장통 · 무릎/다리 뻐근함' },
    { value: 'fatigue', label: '쉽게 피곤해하고 쳐짐' },
] as const;

export const CONSTITUTION_OPTIONS: Array<{
    type: ConstitutionType;
    label: string;
    desc: string;
}> = [
    { type: '태음인', label: '태음인', desc: '식욕·흡수력이 좋고 체격이 탄탄한 편' },
    { type: '소양인', label: '소양인', desc: '몸에 열이 많고 성격이 활발·급한 편' },
    { type: '소음인', label: '소음인', desc: '소식이 많고 소화기·추위에 민감한 편' },
    { type: '태양인', label: '태양인', desc: '에너지 소모가 크고 상체 기운이 강한 편' },
    { type: 'unknown', label: '잘 모름', desc: '아이의 체질을 아직 정확히 몰라요 (진단 후 안내)' },
];

export const MECHANISM_PIPELINE = [
    {
        step: '01',
        title: '성장호르몬(GH) 분비',
        role: '출발 신호',
        detail: '성장호르몬 주사나 분비 자극은 성장 과정의 시작 신호에 해당합니다.',
    },
    {
        step: '02',
        title: '간에서 IGF-1 생성',
        role: '실질 전달 인자',
        detail: 'GH가 간으로 전달되어 IGF-1이 충분히 만들어져야 뼈 성장으로 이어지는 신호가 완성됩니다.',
    },
    {
        step: '03',
        title: '성장판 세포분열 · 골화 조절',
        role: '실제 키 성장 단계',
        detail: 'IGF-1이 성장판 연골세포에 작용할 때 필요한 영양 공급과 과도한 골화 억제 균형이 최종 키를 좌우합니다.',
    },
] as const;

export const APPROACH_COMPARISON = [
    {
        aspect: '핵심 작용 범위',
        conventional: '성장호르몬(GH) 외부 주입 중심 — 이후 IGF-1 생성과 성장판 세포분열은 체내 환경에 맡김',
        sosaeng: '간 IGF-1 생성 환경 + 성장판 세포분열 영양 공급 + 골화 속도 조절까지 통합 접근',
    },
    {
        aspect: '성조숙증 · 골화 속도',
        conventional: '성호르몬 억제 중심으로 접근하여, 성장판 줄기세포의 보존 및 활성 기반을 키우는 데 한계',
        sosaeng: '담즙산 · 줄기세포 활성 원리를 활용해 세포분열은 돕고 과도한 조기 골화는 완화하는 양방향 조절 지향',
    },
    {
        aspect: '성장판 재료 · 대사',
        conventional: '호르몬 수치 보정에 집중되어 소화기 흡수력·체질별 대사 편차 개선이 별도로 필요',
        sosaeng: '소화·간 대사, 수면, 체성분, 체질별 불균형을 함께 교정해 성장 신호가 실제 키로 이어지도록 유도',
    },
    {
        aspect: '초경 후 · 후반부 관점',
        conventional: '사지 장골 성장판의 닫힘 속도를 기준으로 잔여 성장 가능성을 보수적으로 판단하는 경우가 많음',
        sosaeng: '늦게 닫히는 척추 성장판의 생리적 특성을 고려해 남아 있는 성장 여력을 세밀하게 점검',
    },
] as const;

export const CONSTITUTION_GUIDES: Record<ConstitutionType, ConstitutionGuide> = {
    태음인: {
        title: '태음인 성장 관리 가이드',
        summary:
            '영양 흡수력이 뛰어난 반면, 잉여 에너지가 체지방으로 전환되기 쉬워 간 대사 부담과 조기 골화 위험을 함께 살펴야 합니다.',
        mechanismFocus: '체지방·대사 균형 조절 + 담즙산 기반 골화 속도 안정화',
        carePoints: [
            '단순 고열량 보양보다 근육과 뼈 세포분열에 쓰이는 양질의 단백질·미량영양 비중을 높여주세요.',
            '저녁 늦은 당분·야식 섭취는 성호르몬 자극과 연골세포 조기 골화를 앞당길 수 있어 조절이 필요합니다.',
            '규칙적인 점프·유산소 운동으로 체성분을 관리하면 줄기세포 보존 기간을 늘리는 데 유리합니다.',
        ],
    },
    소양인: {
        title: '소양인 성장 관리 가이드',
        summary:
            '기운이 상체로 몰리고 열이 많아 수면의 질이 떨어지거나 에너지가 성장보다 흥분·발산으로 소모되기 쉬운 체질입니다.',
        mechanismFocus: '숙면 리듬 회복(GH→IGF-1 전환) + 상열 완화 및 진액 보강',
        carePoints: [
            '잠들기 2시간 전 디지털 화면과 매운·자극적인 음식을 줄여 깊은 숙면(성장호르몬 분비 핵심)을 지켜주세요.',
            '체내 열감이 심하면 성장판 환경이 건조·과열되기 쉬워 충분한 수분과 신선한 식재료가 도움됩니다.',
            '활동량이 많아 성장통이나 피로가 쌓이기 쉬우므로 과도한 야간 운동보다 규칙적 스트레칭이 유리합니다.',
        ],
    },
    소음인: {
        title: '소음인 성장 관리 가이드',
        summary:
            '소화기(비위) 기능이 약하고 식사량이 적은 편이라, 성장호르몬 신호가 와도 IGF-1 생성과 세포분열에 쓰일 영양 재료가 부족해지기 쉽습니다.',
        mechanismFocus: '소화·흡수력 보강 → 간 IGF-1 생성 및 세포분열 재료 공급',
        carePoints: [
            '찬 음식·생야채 위주 식단보다 따뜻하고 소화 흡수가 잘 되는 조리법으로 영양 이용률을 높여주세요.',
            '한 번에 많이 먹이기보다 소량씩 규칙적으로 양질의 단백질과 아연·칼슘 등 기초 영양을 채워주세요.',
            '아이가 쉽게 피곤해한다면 수면 시간을 넉넉히 확보해 성장에 배분될 기초 에너지를 보존해야 합니다.',
        ],
    },
    태양인: {
        title: '태양인 성장 관리 가이드',
        summary:
            '발산하는 에너지가 강하고 소모량이 많아, 하체·척추로 내려가야 할 성장 에너지가 분산되기 쉬운 체질입니다.',
        mechanismFocus: '상하 균형 조절 + 성장판 세포분열 에너지의 하체 집중',
        carePoints: [
            '에너지를 과도하게 소모하는 활동 후에는 충분한 휴식과 회복 식단을 반드시 병행해 주세요.',
            '담백하고 균형 잡힌 식사로 과열된 대사를 가라앉히면서 뼈 형성에 필요한 기초 재료를 공급해야 합니다.',
            '자세 불균형이 생기기 쉬우므로 척추 정렬과 하체 스트레칭 습관이 잔여 성장 관리에 도움됩니다.',
        ],
    },
    unknown: {
        title: '맞춤 체질 감별이 필요한 단계',
        summary:
            '같은 나이·같은 키라도 아이의 소화 대사, 열감, 체지방 경향, 골화 속도에 따라 성장 방해 요인과 최적 처방 방향은 완전히 달라집니다.',
        mechanismFocus: '정밀 체질·성장 축 진단을 통한 1:1 양방향 조절 설계',
        carePoints: [
            '내원 상담 시 현재 식욕·수면·대변·땀·2차 성징 신호를 종합해 체질적 성장 유형을 정확히 구분합니다.',
            '단순히 성장호르몬 자극만 볼 것이 아니라, IGF-1 생성 기반과 세포분열 영양 상태를 함께 점검합니다.',
            '성조숙 위험이나 척추 잔여 성장 여력까지 고려해 아이에게 꼭 맞는 시기별 관리 전략을 안내해 드립니다.',
        ],
    },
};

export const CLINIC_CHECK_ITEMS = [
    '유전적 예측치 대비 현재 성장 위치와 실제 성장 속도 점검',
    '간 IGF-1 생성 환경 및 소화·흡수 기반(세포분열 재료) 평가',
    '2차 성징·골화 속도와 줄기세포 고갈 위험도 확인',
    '초경·변성기 이후에도 남아 있는 척추 잔여 성장 여력 상담',
] as const;
