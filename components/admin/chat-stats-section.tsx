'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Trophy, Clock, Smartphone, Monitor } from "lucide-react";
import type { ChatLogRow, ChatStatsSummary } from "@/lib/chat/chat-stats";
import { ChatStatsCards } from "./chat-stats-cards";

interface ChatStatsSectionProps {
    summary: ChatStatsSummary;
    recentLogs: ChatLogRow[];
    loading: boolean;
}

function formatDateTime(iso: string): string {
    try {
        return new Intl.DateTimeFormat('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

export function ChatStatsSection({ summary, recentLogs, loading }: ChatStatsSectionProps) {
    return (
        <div className="space-y-6">
            <ChatStatsCards summary={summary} loading={loading} />

            {/* 자주 나온 질문 & 최근 질문 */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                {/* 자주 나온 질문 */}
                <Card className="border-0 shadow-sm bg-white lg:col-span-2">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900">
                            <Trophy className="h-4 w-4 text-amber-500" />
                            자주 나온 질문 TOP 10
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="space-y-2.5">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        ) : summary.topQuestions.length > 0 ? (
                            <ul className="space-y-2.5">
                                {summary.topQuestions.map((item, idx) => (
                                    <li
                                        key={`${item.question}-${idx}`}
                                        className="flex items-start justify-between gap-3 p-3 rounded-xl bg-gray-50"
                                    >
                                        <div className="flex items-start gap-2.5 min-w-0">
                                            <span className="shrink-0 w-5 h-5 rounded-full bg-white border border-gray-200 text-[11px] font-bold text-gray-600 flex items-center justify-center mt-0.5">
                                                {idx + 1}
                                            </span>
                                            <p className="text-sm text-gray-800 break-words leading-snug">
                                                {item.question}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <span className="inline-block text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                                {item.count}건
                                            </span>
                                            <p className="text-[11px] text-gray-400 mt-0.5">
                                                {item.uniqueUsers}명
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-400 text-center py-10">
                                아직 기록된 질문이 없습니다.
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* 최근 질문 목록 */}
                <Card className="border-0 shadow-sm bg-white lg:col-span-3">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900">
                            <MessageCircle className="h-4 w-4 text-blue-500" />
                            최근 질문 및 핵심 답변 목록
                            <span className="text-xs font-normal text-gray-400 ml-1">
                                (최근 {recentLogs.length}건)
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="space-y-3">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
                                ))}
                            </div>
                        ) : recentLogs.length > 0 ? (
                            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
                                {recentLogs.map((log) => (
                                    <div
                                        key={log.id}
                                        className="p-4 rounded-xl border border-gray-100 bg-gray-50/60 space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600 font-medium">
                                                    {log.source === 'mobile' ? (
                                                        <>
                                                            <Smartphone className="h-3 w-3" /> 모바일
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Monitor className="h-3 w-3" /> PC 위젯
                                                        </>
                                                    )}
                                                </span>
                                                <span className="font-mono text-gray-400">
                                                    #{log.session_id.slice(0, 6)}
                                                </span>
                                            </div>
                                            <span className="flex items-center gap-1 shrink-0">
                                                <Clock className="h-3 w-3" />
                                                {formatDateTime(log.created_at)}
                                            </span>
                                        </div>

                                        <p className="text-sm font-semibold text-gray-900 break-words leading-snug">
                                            Q. {log.question}
                                        </p>

                                        {log.answer_summary && (
                                            <p className="text-xs text-gray-600 bg-white border border-gray-100 rounded-lg px-3 py-2 leading-relaxed break-words">
                                                <span className="font-bold text-emerald-600 mr-1">핵심 답변:</span>
                                                {log.answer_summary}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 text-center py-10">
                                아직 기록된 질문이 없습니다.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
