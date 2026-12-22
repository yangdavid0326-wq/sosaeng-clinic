'use client';

import {
    Bar,
    BarChart,
    Cell,
    PolarAngleAxis,
    PolarGrid,
    Radar,
    RadarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { DietAnalysisResult } from '@/lib/diet/types';

interface DietResultChartsProps {
    result: DietAnalysisResult;
}

export function DietResultCharts({ result }: DietResultChartsProps) {
    const barData = result.ranked.map((item) => ({
        name: item.shortLabel,
        fullLabel: item.label,
        percentage: item.percentage,
        color: item.color,
    }));

    const radarData = result.ranked.map((item) => ({
        axis: item.shortLabel,
        value: item.percentage,
    }));

    const maxDomain = Math.max(40, ...barData.map((d) => d.percentage)) + 10;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 비율 막대 차트 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <div className="mb-3">
                    <h4 className="text-sm font-bold text-foreground">유형별 적합도 비교 (%)</h4>
                    <p className="text-xs text-muted-foreground">
                        응답 가중치를 정규화한 비중입니다
                    </p>
                </div>
                <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={barData}
                            layout="vertical"
                            margin={{ top: 4, right: 24, left: 4, bottom: 4 }}
                        >
                            <XAxis type="number" domain={[0, maxDomain]} hide />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={76}
                                tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                formatter={(value) => [`${value}%`, '비중']}
                                contentStyle={{
                                    borderRadius: 12,
                                    border: '1px solid #e2e8f0',
                                    fontSize: 12,
                                }}
                            />
                            <Bar dataKey="percentage" radius={[0, 8, 8, 0]} barSize={20}>
                                {barData.map((entry) => (
                                    <Cell key={entry.name} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 레이더 차트 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <div className="mb-3">
                    <h4 className="text-sm font-bold text-foreground">내 몸 밸런스 레이더</h4>
                    <p className="text-xs text-muted-foreground">
                        가장 크게 튀어나온 축이 우선 관리 대상입니다
                    </p>
                </div>
                <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis
                                dataKey="axis"
                                tick={{ fontSize: 11, fontWeight: 600, fill: '#475569' }}
                            />
                            <Radar
                                name="비중"
                                dataKey="value"
                                stroke={result.primary.color}
                                fill={result.primary.color}
                                fillOpacity={0.28}
                                strokeWidth={2}
                            />
                            <Tooltip
                                formatter={(value) => [`${value}%`, '비중']}
                                contentStyle={{
                                    borderRadius: 12,
                                    border: '1px solid #e2e8f0',
                                    fontSize: 12,
                                }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
