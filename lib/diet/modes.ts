import { DietDiagnosisModeId, DietModeMeta } from './types';

export const DIET_MODES: DietModeMeta[] = [
    {
        id: 'cause',
        badge: '5대 지표 분석',
        title: '내가 살찌는 진짜 원인 분석',
        shortTitle: '살찌는 원인 분석',
        description:
            '대사·순환·가짜식욕·탄수화물 의존·호르몬 리듬 5대 지표로 내 몸이 살을 붙잡는 진짜 이유를 찾습니다.',
        durationLabel: '약 2분',
        questionCount: 10,
        accentBg: 'bg-rose-50',
        accentText: 'text-rose-600',
        accentBorder: 'border-rose-200',
        buttonHover: 'group-hover:bg-rose-600 group-hover:text-white',
    },
    {
        id: 'plateau',
        badge: '정체기 돌파',
        title: '덜먹고 운동해도 안빠지는 이유를 2분만에 찾으세요',
        shortTitle: '안 빠지는 이유 진단',
        description:
            '감량을 가로막는 몸속 브레이크 요인을 찾아, 내게 독이 되는 방법과 돌파 전략을 알려드립니다.',
        durationLabel: '약 2분',
        questionCount: 8,
        accentBg: 'bg-amber-50',
        accentText: 'text-amber-600',
        accentBorder: 'border-amber-200',
        buttonHover: 'group-hover:bg-amber-600 group-hover:text-white',
        supportsBodyInfo: true,
    },
    {
        id: 'obesity-yoyo',
        badge: '한방 병기 진단',
        title: '비만유형 & 요요위험도 진단',
        shortTitle: '비만유형·요요진단',
        description:
            '담음·위열·간울·기허·어혈·신허 6가지 한방 비만 유형과 감량 후 요요 위험도를 함께 분석합니다.',
        durationLabel: '약 2분',
        questionCount: 10,
        accentBg: 'bg-emerald-50',
        accentText: 'text-emerald-700',
        accentBorder: 'border-emerald-200',
        buttonHover: 'group-hover:bg-emerald-600 group-hover:text-white',
    },
    {
        id: 'failure-report',
        badge: 'SNS 공유 리포트',
        title: '다이어트 실패 패턴 정밀 리포트',
        shortTitle: '실패 패턴 리포트',
        description:
            '매번 비슷한 이유로 무너지는 다이어트 실패 패턴을 리포트로 확인하고 이미지·링크로 SNS에 공유하세요.',
        durationLabel: '약 1분 30초',
        questionCount: 8,
        accentBg: 'bg-purple-50',
        accentText: 'text-purple-600',
        accentBorder: 'border-purple-200',
        buttonHover: 'group-hover:bg-purple-600 group-hover:text-white',
        highlightTag: 'SNS 공유 추천',
        supportsSnsShare: true,
    },
];

export const DIET_MODE_MAP: Record<DietDiagnosisModeId, DietModeMeta> =
    DIET_MODES.reduce((acc, mode) => {
        acc[mode.id] = mode;
        return acc;
    }, {} as Record<DietDiagnosisModeId, DietModeMeta>);

export function isValidDietMode(value: string | null | undefined): value is DietDiagnosisModeId {
    return (
        value === 'cause' ||
        value === 'plateau' ||
        value === 'obesity-yoyo' ||
        value === 'failure-report'
    );
}
