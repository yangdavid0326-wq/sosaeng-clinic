-- 온라인 진료 도우미 익명 질문 통계 테이블 생성
-- 개인정보(이름, 연락처, IP 등)는 저장하지 않고 익명 session_id, 질문, 핵심 답변 요약만 저장합니다.
CREATE TABLE IF NOT EXISTS chat_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id TEXT NOT NULL,
    question TEXT NOT NULL,
    answer_summary TEXT,
    source TEXT NOT NULL DEFAULT 'widget' CHECK (source IN ('widget', 'mobile')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 인덱스 (기간 조회 및 인원수 집계 성능 향상)
CREATE INDEX IF NOT EXISTS idx_chat_logs_created_at ON chat_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_logs_session_id ON chat_logs(session_id);

-- RLS(Row Level Security) 활성화
ALTER TABLE chat_logs ENABLE ROW LEVEL SECURITY;

-- 아무나 INSERT 가능 (익명 질문 통계 기록)
CREATE POLICY "Anyone can insert chat logs"
    ON chat_logs
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- SELECT는 로그인한 사용자(관리자)만 가능
CREATE POLICY "Authenticated users can view chat logs"
    ON chat_logs
    FOR SELECT
    TO authenticated
    USING (true);
