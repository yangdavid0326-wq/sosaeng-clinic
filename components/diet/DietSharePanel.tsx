'use client';

import { useState } from 'react';
import { Check, Copy, Download, Link2, Share2 } from 'lucide-react';
import { DIET_MODE_MAP } from '@/lib/diet/modes';
import { downloadDietShareCard } from '@/lib/diet/share-card';
import { DietAnalysisResult } from '@/lib/diet/types';

interface DietSharePanelProps {
    result: DietAnalysisResult;
    emphasize?: boolean;
}

export function DietSharePanel({ result, emphasize = false }: DietSharePanelProps) {
    const [copiedType, setCopiedType] = useState<'link' | 'text' | 'image' | null>(null);
    const modeMeta = DIET_MODE_MAP[result.mode];

    const getShareUrl = () => {
        if (typeof window === 'undefined') return '';
        const url = new URL('/diet-diagnosis', window.location.origin);
        url.searchParams.set('mode', result.mode);
        url.searchParams.set('r', result.primary.key);
        url.searchParams.set('s', result.secondary.key);
        return url.toString();
    };

    const getShareText = () => {
        const shareUrl = getShareUrl();
        return [
            `[소생한의원 ${modeMeta.shortTitle}]`,
            `내 결과: ${result.primary.label}`,
            `"${result.primary.shareHook}"`,
            result.yoyoRisk ? `요요 위험도: ${result.yoyoRisk.score}점 (${result.yoyoRisk.level})` : '',
            result.primary.hashtags.join(' '),
            `나도 진단하기 👉 ${shareUrl}`,
        ]
            .filter(Boolean)
            .join('\n');
    };

    const markCopied = (type: 'link' | 'text' | 'image') => {
        setCopiedType(type);
        setTimeout(() => setCopiedType(null), 2200);
    };

    const handleDownloadImage = () => {
        const ok = downloadDietShareCard(result);
        if (ok) markCopied('image');
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(getShareUrl());
            markCopied('link');
        } catch {
            alert('링크 복사에 실패했습니다. 주소창의 링크를 직접 복사해 주세요.');
        }
    };

    const handleCopyText = async () => {
        try {
            await navigator.clipboard.writeText(getShareText());
            markCopied('text');
        } catch {
            alert('요약 복사에 실패했습니다.');
        }
    };

    const handleNativeShare = async () => {
        const shareUrl = getShareUrl();
        const text = `${result.primary.shareHook}\n${result.primary.hashtags.join(' ')}`;

        if (typeof navigator !== 'undefined' && navigator.share) {
            try {
                await navigator.share({
                    title: `[소생한의원] ${result.primary.label}`,
                    text,
                    url: shareUrl,
                });
                return;
            } catch {
                // 사용자가 공유 창을 닫은 경우 무시
                return;
            }
        }
        await handleCopyText();
    };

    return (
        <div
            className={`rounded-3xl border p-5 md:p-6 ${
                emphasize
                    ? 'bg-gradient-to-br from-purple-50 via-white to-pink-50 border-purple-200 shadow-sm'
                    : 'bg-gray-50/70 border-gray-200'
            }`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                    <h3 className="text-base md:text-lg font-black text-foreground flex items-center gap-2">
                        <Share2 className="w-4 h-4 text-purple-600" />
                        SNS 공유 & 결과 카드 저장
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        인스타그램·카카오톡·스레드에 내 다이어트 진단 결과를 바로 공유해보세요
                    </p>
                </div>
                {emphasize && (
                    <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white text-[11px] font-bold">
                        인스타 4:5 카드
                    </span>
                )}
            </div>

            {/* SNS 카드 미니 미리보기 */}
            <div className="rounded-2xl bg-white border border-gray-100 p-4 mb-4 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white"
                        style={{ backgroundColor: result.primary.color }}
                    >
                        {result.primary.hanjaOrCode || modeMeta.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                        소생한의원 진단 카드
                    </span>
                </div>
                <p className="text-lg font-black text-foreground">{result.primary.label}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    “{result.primary.shareHook}”
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    {result.primary.hashtags.map((tag) => (
                        <span
                            key={tag}
                            className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* 액션 버튼 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                    type="button"
                    onClick={handleDownloadImage}
                    className="h-11 px-3 rounded-xl bg-foreground text-white text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5"
                >
                    {copiedType === 'image' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                        <Download className="w-4 h-4" />
                    )}
                    {copiedType === 'image' ? '저장 완료!' : '카드 이미지 저장'}
                </button>

                <button
                    type="button"
                    onClick={handleNativeShare}
                    className="h-11 px-3 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                    <Share2 className="w-4 h-4" />
                    SNS 바로 공유
                </button>

                <button
                    type="button"
                    onClick={handleCopyLink}
                    className="h-11 px-3 rounded-xl bg-white border border-gray-200 text-foreground text-xs font-bold hover:bg-gray-50 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                    {copiedType === 'link' ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                        <Link2 className="w-4 h-4" />
                    )}
                    {copiedType === 'link' ? '링크 복사됨' : '결과 링크 복사'}
                </button>

                <button
                    type="button"
                    onClick={handleCopyText}
                    className="h-11 px-3 rounded-xl bg-white border border-gray-200 text-foreground text-xs font-bold hover:bg-gray-50 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                    {copiedType === 'text' ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                        <Copy className="w-4 h-4" />
                    )}
                    {copiedType === 'text' ? '요약 복사됨' : '요약 문구 복사'}
                </button>
            </div>
        </div>
    );
}
