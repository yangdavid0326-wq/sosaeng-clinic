'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DiagnosisInput, DiagnosisResult } from '@/lib/musculoskeletal/types';

interface SummaryCopyCardProps {
    answers: DiagnosisInput;
    result: DiagnosisResult;
}

export function SummaryCopyCard({ answers, result }: SummaryCopyCardProps) {
    const [copied, setCopied] = useState(false);

    const summaryText = [
        '[소생한의원 근골격계 예진 요약]',
        `• 부위: ${answers.part}${answers.subPart ? ` (${answers.subPart})` : ''}`,
        `• 주요 증상: ${answers.symptoms.join(', ')}`,
        `• 악화 조건: ${answers.timing}`,
        `• 유병 기간: ${answers.duration || '미지정'}`,
        `• 통증 강도: NRS ${answers.painScore} / 10점`,
        `• 유발 요인: ${answers.trigger || '미지정'}`,
        `• 위험 신호: ${answers.redFlags.join(', ') || '해당 없음'}`,
        answers.memo.trim() ? `• 추가 메모: ${answers.memo.trim()}` : null,
        `• AI 참고 소견: ${result.diagnosis} (${result.urgency})`,
    ]
        .filter(Boolean)
        .join('\n');

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(summaryText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h4 className="font-bold text-sm text-foreground">
                        원장님 전달용 예진 요약 카드
                    </h4>
                    <p className="text-xs text-muted-foreground">
                        복사해 예약 메모나 접수 시 보여주시면 진료에 도움이 됩니다.
                    </p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopy}
                    className="shrink-0 h-9 px-3 rounded-lg text-xs font-semibold bg-white"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                            복사됨
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5 mr-1" />
                            요약 복사
                        </>
                    )}
                </Button>
            </div>
            <pre className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed bg-white rounded-lg p-3 border border-gray-100 font-sans">
                {summaryText}
            </pre>
        </div>
    );
}
