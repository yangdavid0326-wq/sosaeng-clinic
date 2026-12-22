'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw, AlertCircle } from "lucide-react";
import { ChatStatsSection } from "@/components/admin/chat-stats-section";
import {
    buildChatStatsSummary,
    type ChatLogRow,
    type ChatStatsSummary,
} from "@/lib/chat/chat-stats";

const EMPTY_SUMMARY: ChatStatsSummary = {
    today: { questionCount: 0, uniqueUsers: 0 },
    thisWeek: { questionCount: 0, uniqueUsers: 0 },
    thisMonth: { questionCount: 0, uniqueUsers: 0 },
    total: { questionCount: 0, uniqueUsers: 0 },
    topQuestions: [],
};

export default function ChatStatsPage() {
    const [logs, setLogs] = useState<ChatLogRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        setErrorMessage(null);

        const { data, error } = await supabase
            .from("chat_logs")
            .select("id, session_id, question, answer_summary, source, created_at")
            .order("created_at", { ascending: false })
            .limit(1000);

        if (error) {
            setErrorMessage(
                "질문 통계를 불러오지 못했습니다. Supabase에 create_chat_logs.sql 마이그레이션이 적용되었는지 확인해 주세요."
            );
            setLogs([]);
        } else {
            setLogs((data as ChatLogRow[]) || []);
        }
        setLoading(false);
    }, [supabase]);

    useEffect(() => {
        async function init() {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push("/sosaeng-manager-77/login");
                return;
            }
            await fetchLogs();
        }
        init();
    }, [router, supabase, fetchLogs]);

    const summary = useMemo(() => {
        if (logs.length === 0) return EMPTY_SUMMARY;
        return buildChatStatsSummary(logs, 10);
    }, [logs]);

    const recentLogs = useMemo(() => logs.slice(0, 50), [logs]);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* 헤더 */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link href="/sosaeng-manager-77">
                            <Button variant="outline" size="sm" className="gap-1.5">
                                <ArrowLeft className="h-4 w-4" /> 대시보드
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                온라인 진료 도우미 통계
                            </h1>
                            <p className="text-xs text-gray-500 mt-0.5">
                                익명 세션 기준 집계 (같은 탭 내 중복 질문은 1명으로 계산 · 개인정보 미저장)
                            </p>
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchLogs}
                        disabled={loading}
                        className="gap-1.5"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        새로고침
                    </Button>
                </div>

                {errorMessage && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-start gap-2.5">
                        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                <ChatStatsSection
                    summary={summary}
                    recentLogs={recentLogs}
                    loading={loading}
                />
            </div>
        </div>
    );
}
