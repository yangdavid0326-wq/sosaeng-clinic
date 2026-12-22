'use client';

import { Flame, Scale, Share2, ShieldAlert, ArrowRight, Clock } from 'lucide-react';
import { DIET_MODES } from '@/lib/diet/modes';
import { DietDiagnosisModeId } from '@/lib/diet/types';

interface DietModeCardsProps {
    onSelectMode: (mode: DietDiagnosisModeId) => void;
    compact?: boolean;
}

const MODE_ICON_MAP: Record<DietDiagnosisModeId, typeof Flame> = {
    cause: Flame,
    plateau: ShieldAlert,
    'obesity-yoyo': Scale,
    'failure-report': Share2,
};

export function DietModeCards({ onSelectMode, compact = false }: DietModeCardsProps) {
    return (
        <div className={`grid grid-cols-1 md:grid-cols-2 ${compact ? 'gap-4' : 'gap-6'}`}>
            {DIET_MODES.map((mode) => {
                const Icon = MODE_ICON_MAP[mode.id];
                return (
                    <button
                        key={mode.id}
                        type="button"
                        onClick={() => onSelectMode(mode.id)}
                        className="group text-left bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 p-6 flex flex-col justify-between h-full"
                    >
                        <div>
                            <div className="flex items-start justify-between gap-3 mb-4">
                                <div
                                    className={`w-13 h-13 w-12 h-12 rounded-2xl flex items-center justify-center ${mode.accentBg} transition-transform group-hover:scale-105`}
                                >
                                    <Icon className={`w-6 h-6 ${mode.accentText}`} />
                                </div>
                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                    {mode.highlightTag && (
                                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-600 text-white">
                                            {mode.highlightTag}
                                        </span>
                                    )}
                                    <span
                                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${mode.accentBg} ${mode.accentText} ${mode.accentBorder}`}
                                    >
                                        {mode.badge}
                                    </span>
                                </div>
                            </div>

                            <h2 className="text-xl font-black text-foreground leading-snug mb-2 group-hover:text-primary transition-colors">
                                {mode.title}
                            </h2>
                            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                                {mode.description}
                            </p>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                                <span className="inline-flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {mode.durationLabel}
                                </span>
                                <span>·</span>
                                <span>{mode.questionCount}문항</span>
                            </div>
                            <div
                                className={`w-full h-11 flex items-center justify-center gap-2 bg-gray-50 text-foreground font-bold rounded-xl text-sm transition-all ${mode.buttonHover}`}
                            >
                                진단 시작하기
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            </div>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
