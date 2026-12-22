import type { ChatSource } from './chat-logger';

export interface ChatLogRow {
    id: string;
    session_id: string;
    question: string;
    answer_summary: string | null;
    source: ChatSource;
    created_at: string;
}

export interface PeriodMetrics {
    questionCount: number;
    uniqueUsers: number;
}

export interface TopQuestionItem {
    question: string;
    count: number;
    uniqueUsers: number;
}

export interface ChatStatsSummary {
    today: PeriodMetrics;
    thisWeek: PeriodMetrics;
    thisMonth: PeriodMetrics;
    total: PeriodMetrics;
    topQuestions: TopQuestionItem[];
}

export interface PeriodBoundaries {
    todayStart: Date;
    weekStart: Date;
    monthStart: Date;
}

export function getPeriodBoundaries(now = new Date()): PeriodBoundaries {
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const weekStart = new Date(now);
    const day = weekStart.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    weekStart.setDate(weekStart.getDate() + diff);
    weekStart.setHours(0, 0, 0, 0);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    return { todayStart, weekStart, monthStart };
}

function normalizeQuestion(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function computePeriodMetrics(rows: ChatLogRow[]): PeriodMetrics {
    const uniqueSessions = new Set<string>();
    for (const row of rows) {
        uniqueSessions.add(row.session_id);
    }
    return {
        questionCount: rows.length,
        uniqueUsers: uniqueSessions.size,
    };
}

/**
 * chat_logs 목록을 바탕으로 기간별 건수/인원수 및 자주 나온 질문 TOP 목록을 계산합니다.
 */
export function buildChatStatsSummary(
    rows: ChatLogRow[],
    topLimit = 10,
    now = new Date()
): ChatStatsSummary {
    const { todayStart, weekStart, monthStart } = getPeriodBoundaries(now);
    const todayMs = todayStart.getTime();
    const weekMs = weekStart.getTime();
    const monthMs = monthStart.getTime();

    const todayRows: ChatLogRow[] = [];
    const weekRows: ChatLogRow[] = [];
    const monthRows: ChatLogRow[] = [];

    const questionMap = new Map<
        string,
        { label: string; count: number; sessions: Set<string> }
    >();

    for (const row of rows) {
        const ts = new Date(row.created_at).getTime();
        if (ts >= todayMs) todayRows.push(row);
        if (ts >= weekMs) weekRows.push(row);
        if (ts >= monthMs) monthRows.push(row);

        const key = normalizeQuestion(row.question);
        if (!key) continue;

        const existing = questionMap.get(key);
        if (existing) {
            existing.count += 1;
            existing.sessions.add(row.session_id);
        } else {
            questionMap.set(key, {
                label: row.question.trim(),
                count: 1,
                sessions: new Set([row.session_id]),
            });
        }
    }

    const topQuestions: TopQuestionItem[] = Array.from(questionMap.values())
        .sort((a, b) => b.count - a.count || b.sessions.size - a.sessions.size)
        .slice(0, topLimit)
        .map((item) => ({
            question: item.label,
            count: item.count,
            uniqueUsers: item.sessions.size,
        }));

    return {
        today: computePeriodMetrics(todayRows),
        thisWeek: computePeriodMetrics(weekRows),
        thisMonth: computePeriodMetrics(monthRows),
        total: computePeriodMetrics(rows),
        topQuestions,
    };
}
