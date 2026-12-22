import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export type ChatSource = 'widget' | 'mobile';

export interface ChatLogPayload {
    sessionId: string;
    question: string;
    answerSummary?: string | null;
    source: ChatSource;
}

const SESSION_STORAGE_KEY = 'sosaeng_chat_session_id';
const MAX_QUESTION_LENGTH = 500;
const MAX_ANSWER_SUMMARY_LENGTH = 220;

/**
 * 브라우저 탭(sessionStorage) 단위의 익명 세션 ID를 반환합니다.
 * 같은 탭에서 여러 번 질문해도 동일인으로 집계되며, 개인정보는 포함하지 않습니다.
 */
export function getOrCreateChatSessionId(): string {
    if (typeof window === 'undefined') return 'server';

    try {
        const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (existing && existing.length >= 8) {
            return existing;
        }

        const randomId =
            typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                ? crypto.randomUUID()
                : `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

        window.sessionStorage.setItem(SESSION_STORAGE_KEY, randomId);
        return randomId;
    } catch {
        return `temp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    }
}

/**
 * AI 답변에서 마크다운 장식을 제거하고 핵심 앞부분(기본 220자 이내)만 추출합니다.
 */
export function summarizeAnswer(rawAnswer: string, maxLength = MAX_ANSWER_SUMMARY_LENGTH): string {
    const cleaned = rawAnswer
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/\*\*|__|\*|_|`/g, '')
        .replace(/^\s*[-*+•]\s+/gm, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (!cleaned) return '';
    if (cleaned.length <= maxLength) return cleaned;

    // 문장 경계(. ? ! 다.) 기준으로 최대한 자연스럽게 자름
    const sentences = cleaned.match(/[^.!?]+[.!?]?\s*/g) || [cleaned];
    let summary = '';
    for (const sentence of sentences) {
        const next = (summary + sentence).trim();
        if (next.length > maxLength) break;
        summary = next;
    }

    if (summary.length >= 40) {
        return summary.length < cleaned.length ? `${summary}…` : summary;
    }

    return `${cleaned.slice(0, maxLength - 1).trim()}…`;
}

/**
 * 서버(Edge Runtime 포함)에서 익명 질문 로그를 Supabase에 저장합니다.
 * 저장에 실패해도 사용자의 AI 상담 흐름에는 영향을 주지 않습니다.
 */
export async function saveChatLog(payload: ChatLogPayload): Promise<void> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        console.warn('Supabase env vars missing; skipping chat log.');
        return;
    }

    const question = payload.question.trim().slice(0, MAX_QUESTION_LENGTH);
    if (!question) return;

    const sessionId = payload.sessionId.trim().slice(0, 128) || 'unknown';
    const source: ChatSource = payload.source === 'mobile' ? 'mobile' : 'widget';
    const answerSummary = payload.answerSummary
        ? summarizeAnswer(payload.answerSummary)
        : null;

    try {
        const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
            auth: { persistSession: false },
        });

        const { error } = await supabase.from('chat_logs').insert({
            session_id: sessionId,
            question,
            answer_summary: answerSummary || null,
            source,
        });

        if (error) {
            console.error('Failed to insert chat log:', error.message);
        }
    } catch (error) {
        console.error('Unexpected error while saving chat log:', error);
    }
}
