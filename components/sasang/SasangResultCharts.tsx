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
import { CONSTITUTION_GUIDES } from '@/lib/sasang/constitutions';
import { SasangAnalysisResult } from '@/lib/sasang/types';

interface SasangResultChartsProps {
    result: SasangAnalysisResult;
}

export function SasangResultCharts({ result }: SasangResultChartsProps) {
    const primaryGuide = CONSTITUTION_GUIDES[result.primary];

    const barData = result.ranked.map((item) => ({
        name: item.constitution,
        percentage: item.percentage,
        color: CONSTITUTION_GUIDES[item.constitution].color,
    }));

    const radarData = result.domainBreakdown.map((d) => ({
        domain: d.shortLabel,
        [result.primary]: d.percentages[result.primary],
        [result.secondary]: d.percentages[result.secondary],
    }));

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 체질별 적합도 막대 차트 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <div className="mb-3">
                    <h4 className="text-sm font-bold text-foreground">체질별 상대 적합도 (%)</h4>
                    <p className="text-xs text-muted-foreground">
                        영역 가중치·정규화 반영 결과 (합계 100%)
                    </p>
                </div>
                <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={barData}
                            layout="vertical"
                            margin={{ top: 4, right: 24, left: 0, bottom: 4 }}
                        >
                            <XAxis type="number" domain={[0, 60]} hide />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={54}
                                tick={{ fontSize: 12, fontWeight: 700, fill: '#334155' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                formatter={(value) => [`${value}%`, '적합도']}
                                contentStyle={{
                                    borderRadius: 12,
                                    border: '1px solid #e2e8f0',
                                    fontSize: 12,
                                }}
                            />
                            <Bar dataKey="percentage" radius={[0, 8, 8, 0]} barSize={22}>
                                {barData.map((entry) => (
                                    <Cell key={entry.name} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 5대 영역 비교 레이더 차트 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                        <h4 className="text-sm font-bold text-foreground">5대 영역별 성향 비교</h4>
                        <p className="text-xs text-muted-foreground">
                            1순위({result.primary}) vs 2순위({result.secondary})
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1">
                            <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: primaryGuide.color }}
                            />
                            {result.primary}
                        </span>
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                            {result.secondary}
                        </span>
                    </div>
                </div>
                <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis
                                dataKey="domain"
                                tick={{ fontSize: 11, fontWeight: 600, fill: '#475569' }}
                            />
                            <Radar
                                name={result.secondary}
                                dataKey={result.secondary}
                                stroke="#94a3b8"
                                fill="#cbd5e1"
                                fillOpacity={0.25}
                                strokeWidth={1.5}
                            />
                            <Radar
                                name={result.primary}
                                dataKey={result.primary}
                                stroke={primaryGuide.color}
                                fill={primaryGuide.color}
                                fillOpacity={0.32}
                                strokeWidth={2.2}
                            />
                            <Tooltip
                                formatter={(value, name) => [`${value}%`, String(name)]}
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
