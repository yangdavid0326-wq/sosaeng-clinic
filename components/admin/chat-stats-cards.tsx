'use client';

import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, CalendarDays, Calendar, BarChart2, Users } from "lucide-react";
import type { ChatStatsSummary } from "@/lib/chat/chat-stats";

interface ChatStatsCardsProps {
    summary: ChatStatsSummary;
    loading: boolean;
}

export function ChatStatsCards({ summary, loading }: ChatStatsCardsProps) {
    const cards = [
        {
            label: "오늘 질문",
            metrics: summary.today,
            icon: <MessageSquare className="h-5 w-5 text-blue-500" />,
            bg: "bg-blue-50",
            text: "text-blue-600",
        },
        {
            label: "이번 주 질문",
            metrics: summary.thisWeek,
            icon: <CalendarDays className="h-5 w-5 text-emerald-500" />,
            bg: "bg-emerald-50",
            text: "text-emerald-600",
        },
        {
            label: "이번 달 질문",
            metrics: summary.thisMonth,
            icon: <Calendar className="h-5 w-5 text-violet-500" />,
            bg: "bg-violet-50",
            text: "text-violet-600",
        },
        {
            label: "누적 질문",
            metrics: summary.total,
            icon: <BarChart2 className="h-5 w-5 text-amber-500" />,
            bg: "bg-amber-50",
            text: "text-amber-600",
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {cards.map((card) => (
                <Card key={card.label} className="border-0 shadow-sm bg-white">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`p-2 rounded-xl ${card.bg}`}>
                                {card.icon}
                            </div>
                            <p className="text-xs text-gray-500 font-medium">{card.label}</p>
                        </div>
                        {loading ? (
                            <div className="space-y-2">
                                <div className="h-7 w-16 bg-gray-100 rounded animate-pulse" />
                                <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                            </div>
                        ) : (
                            <>
                                <p className={`text-2xl font-bold ${card.text}`}>
                                    {card.metrics.questionCount.toLocaleString()}
                                    <span className="text-sm font-medium text-gray-400 ml-1">건</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
                                    <Users className="h-3.5 w-3.5 text-gray-400" />
                                    질문한 인원: <span className="font-semibold text-gray-700">{card.metrics.uniqueUsers.toLocaleString()}명</span>
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
