import { NextRequest, NextResponse } from 'next/server';
import { findRelatedColumns } from '@/lib/musculoskeletal/column-matcher';
import {
    buildFallbackDiagnosis,
    normalizeDiagnosisResult,
} from '@/lib/musculoskeletal/fallback';
import {
    buildMusculoskeletalSystemPrompt,
    buildMusculoskeletalUserPrompt,
} from '@/lib/musculoskeletal/prompt';
import { DiagnosisInput, DiagnosisResult } from '@/lib/musculoskeletal/types';

interface ProviderConfig {
    name: string;
    apiKey: string | undefined;
    endpoint: string;
    model: string;
    extraHeaders?: Record<string, string>;
}

function getProviderConfigs(): ProviderConfig[] {
    return [
        {
            name: 'Groq (GPT-OSS 120B)',
            apiKey: process.env.GROQ_API_KEY,
            endpoint: 'https://api.groq.com/openai/v1/chat/completions',
            model: 'openai/gpt-oss-120b',
        },
        {
            name: 'OpenRouter (GPT-4o Mini)',
            apiKey: process.env.OPENROUTER_API_KEY,
            endpoint: 'https://openrouter.ai/api/v1/chat/completions',
            model: 'openai/gpt-4o-mini',
            extraHeaders: {
                'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
                'X-Title': 'Sosaeng Clinic Musculoskeletal Analysis',
            },
        },
        {
            name: 'OpenRouter (Gemini 2.5 Flash Lite)',
            apiKey: process.env.OPENROUTER_API_KEY,
            endpoint: 'https://openrouter.ai/api/v1/chat/completions',
            model: 'google/gemini-2.5-flash-lite',
            extraHeaders: {
                'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
                'X-Title': 'Sosaeng Clinic Musculoskeletal Analysis',
            },
        },
    ];
}

function sanitizeInput(body: Record<string, unknown>): DiagnosisInput | null {
    const part = typeof body.part === 'string' ? body.part.trim() : '';
    const symptoms = Array.isArray(body.symptoms)
        ? body.symptoms.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];
    const timing = typeof body.timing === 'string' ? body.timing.trim() : '';

    if (!part || symptoms.length === 0 || !timing) {
        return null;
    }

    const legacyRedFlag =
        typeof body.redFlag === 'string' && body.redFlag.trim() ? [body.redFlag.trim()] : [];
    const redFlags = Array.isArray(body.redFlags)
        ? body.redFlags.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : legacyRedFlag;

    const rawScore = Number(body.painScore);
    const painScore = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(10, Math.round(rawScore)))
        : 5;

    return {
        part,
        subPart: typeof body.subPart === 'string' ? body.subPart.trim() : '',
        symptoms: symptoms.slice(0, 8),
        timing,
        duration: typeof body.duration === 'string' ? body.duration.trim() : '',
        painScore,
        trigger: typeof body.trigger === 'string' ? body.trigger.trim() : '',
        redFlags: redFlags.slice(0, 6),
        memo: typeof body.memo === 'string' ? body.memo.trim().slice(0, 400) : '',
    };
}

function extractJsonObject(content: string): Partial<DiagnosisResult> | null {
    const cleaned = content.replace(/```json/gi, '').replace(/```/g, '').trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;

    try {
        return JSON.parse(match[0]) as Partial<DiagnosisResult>;
    } catch {
        return null;
    }
}

async function requestProvider(
    config: ProviderConfig,
    systemPrompt: string,
    userPrompt: string
): Promise<Partial<DiagnosisResult> | null> {
    if (!config.apiKey) return null;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
        const response = await fetch(config.endpoint, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${config.apiKey}`,
                'Content-Type': 'application/json',
                ...(config.extraHeaders || {}),
            },
            body: JSON.stringify({
                model: config.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                temperature: 0.4,
                max_tokens: 3200,
            }),
            signal: controller.signal,
        });

        if (!response.ok) {
            console.warn(`${config.name} 호출 실패 (status: ${response.status})`);
            return null;
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content !== 'string' || !content.trim()) {
            return null;
        }

        return extractJsonObject(content);
    } catch (error) {
        console.warn(`${config.name} 요청 오류:`, error);
        return null;
    } finally {
        clearTimeout(timeoutId);
    }
}

export async function POST(req: NextRequest) {
    try {
        const rawBody = await req.json();
        const input = sanitizeInput(rawBody);

        if (!input) {
            return NextResponse.json(
                { error: '부위, 주요 증상, 악화 조건은 필수 입력 항목입니다.' },
                { status: 400 }
            );
        }

        const systemPrompt = buildMusculoskeletalSystemPrompt();
        const userPrompt = buildMusculoskeletalUserPrompt(input);
        const providers = getProviderConfigs();

        let result: DiagnosisResult | null = null;

        for (const provider of providers) {
            const parsed = await requestProvider(provider, systemPrompt, userPrompt);
            if (parsed && parsed.diagnosis) {
                result = normalizeDiagnosisResult(parsed, input, provider.name);
                break;
            }
        }

        if (!result) {
            result = buildFallbackDiagnosis(input);
        }

        const relatedColumns = await findRelatedColumns(input.part, result.diagnosis);
        result.relatedColumns = relatedColumns;

        return NextResponse.json(result);
    } catch (error) {
        console.error('근골격계 분석 API 처리 오류:', error);
        return NextResponse.json(
            { error: '요청을 처리하는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' },
            { status: 500 }
        );
    }
}
