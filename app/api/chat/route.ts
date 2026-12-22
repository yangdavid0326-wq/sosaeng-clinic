import { OpenAIStream, StreamingTextResponse } from 'ai';
import OpenAI from 'openai';
import { buildClinicSystemPrompt } from '@/lib/chat/clinic-prompt';
import { getRelevantColumnContext } from '@/lib/chat/column-search';
import { saveChatLog, type ChatSource } from '@/lib/chat/chat-logger';

// API 설정 배열 (우선순위 순서 - 실제 작동 확인된 모델)
const API_CONFIGS = [
    {
        name: 'OpenRouter (GPT-4o Mini)',
        apiKey: process.env.OPENROUTER_API_KEY,
        baseURL: 'https://openrouter.ai/api/v1',
        model: 'openai/gpt-4o-mini',
    },
    {
        name: 'Groq (GPT-OSS 120B)',
        apiKey: process.env.GROQ_API_KEY,
        baseURL: 'https://api.groq.com/openai/v1',
        model: 'openai/gpt-oss-120b',
    },
    {
        name: 'OpenRouter (Gemini 2.5 Flash Lite)',
        apiKey: process.env.OPENROUTER_API_KEY,
        baseURL: 'https://openrouter.ai/api/v1',
        model: 'google/gemini-2.5-flash-lite',
    },
];

// Edge Runtime 설정
export const runtime = 'edge';

interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const rawMessages = body?.messages;
        const sessionId =
            typeof body?.sessionId === 'string' && body.sessionId.trim().length > 0
                ? body.sessionId.trim()
                : 'unknown';
        const source: ChatSource = body?.source === 'mobile' ? 'mobile' : 'widget';

        if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
            return new Response(
                JSON.stringify({ error: '질문 내용이 비어 있습니다.' }),
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        const sanitizedMessages: ChatMessage[] = rawMessages
            .filter(
                (msg: any): msg is ChatMessage =>
                    msg &&
                    (msg.role === 'user' || msg.role === 'assistant') &&
                    typeof msg.content === 'string' &&
                    msg.content.trim().length > 0
            )
            .slice(-12)
            .map((msg) => ({
                role: msg.role,
                content: msg.content.trim(),
            }));

        if (sanitizedMessages.length === 0) {
            return new Response(
                JSON.stringify({ error: '유효한 질문이 없습니다.' }),
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        const lastUserMessage = [...sanitizedMessages]
            .reverse()
            .find((msg) => msg.role === 'user');
        const columnContext = lastUserMessage
            ? await getRelevantColumnContext(lastUserMessage.content)
            : '';

        const systemPrompt = buildClinicSystemPrompt(columnContext);
        let lastError: Error | null = null;

        for (const config of API_CONFIGS) {
            if (!config.apiKey) {
                console.log(`${config.name} API key not found, skipping...`);
                continue;
            }

            try {
                console.log(`Trying ${config.name} API (${config.model})...`);

                const client = new OpenAI({
                    apiKey: config.apiKey,
                    baseURL: config.baseURL,
                });

                const response = await client.chat.completions.create({
                    model: config.model,
                    stream: true,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        ...sanitizedMessages,
                    ],
                    temperature: 0.5,
                    max_tokens: 800,
                });

                console.log(`${config.name} API succeeded`);
                const stream = OpenAIStream(response as any, {
                    onCompletion: async (completion: string) => {
                        if (lastUserMessage) {
                            await saveChatLog({
                                sessionId,
                                question: lastUserMessage.content,
                                answerSummary: completion,
                                source,
                            });
                        }
                    },
                });
                return new StreamingTextResponse(stream);
            } catch (error: any) {
                console.error(`${config.name} API failed:`, error?.status, error?.message);
                lastError = error;
                // 어떤 오류(모델 미지원, 인증 실패, 할당량 초과, 일시 장애 등)든 다음 제공자로 폴백
                continue;
            }
        }

        throw new Error(`All APIs failed. Last error: ${lastError?.message || 'Unknown error'}`);
    } catch (error) {
        console.error('Chat API Error:', error);
        return new Response(
            JSON.stringify({
                error: 'AI 상담 서비스에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도하거나 전화(063-467-7510)로 문의해 주세요.',
            }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    }
}
