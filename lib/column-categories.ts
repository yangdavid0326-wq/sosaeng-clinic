export const COLUMN_CATEGORIES = [
    "줄기세포",
    "초음파 진단",
    "사상체질",
    "다이어트",
    "추나 요법",
    "교통사고",
    "한약",
] as const;

export type ColumnCategory = (typeof COLUMN_CATEGORIES)[number];
