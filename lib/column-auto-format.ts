import type { ColumnFaqItem } from "./column-seo-meta";

export type FormattedBlock =
    | { type: "h2"; text: string }
    | { type: "h3"; text: string }
    | { type: "labeled"; label: string; text: string }
    | { type: "p"; text: string }
    | { type: "spacer" };

function isQuestionHeading(text: string): boolean {
    return (
        text.length >= 6 &&
        text.length <= 90 &&
        /[?？]$/.test(text)
    );
}

export function parsePlainTextColumn(rawText: string): FormattedBlock[] {
    const lines = rawText.replace(/\r\n/g, "\n").split("\n");
    const blocks: FormattedBlock[] = [];

    for (const rawLine of lines) {
        const line = rawLine.trim();

        if (!line) {
            // 연속 빈 줄은 하나만 유지
            if (blocks.length > 0 && blocks[blocks.length - 1].type !== "spacer") {
                blocks.push({ type: "spacer" });
            }
            continue;
        }

        // * 제목 / ## 제목 / # 제목
        if (/^(\*|##|#)\s+/.test(line)) {
            const text = line.replace(/^(\*|##|#)\s+/, "").trim();
            if (text.length <= 100) {
                blocks.push({ type: "h2", text });
                continue;
            }
        }

        // ### 중소제목
        if (/^###\s+/.test(line)) {
            const text = line.replace(/^###\s+/, "").trim();
            if (text.length <= 100) {
                blocks.push({ type: "h3", text });
                continue;
            }
        }

        // [군산 소생한의원 예약 안내] 형태
        if (/^\[[^\]]{2,40}\]$/.test(line)) {
            blocks.push({ type: "h3", text: line.slice(1, -1).trim() });
            continue;
        }

        // 1. 제목 / 2. 제목 (짧은 번호 제목)
        if (/^\d+\.\s+/.test(line) && line.length <= 70 && !/[다요]\.$/.test(line)) {
            blocks.push({ type: "h2", text: line });
            continue;
        }

        // 짧은 레이블: 본문 (예: "관절원판(디스크)의 걸림: ...")
        const labeledMatch = line.match(/^([^:]{2,26}):\s+(.+)$/);
        if (labeledMatch && !/^https?$/.test(labeledMatch[1].trim())) {
            const label = labeledMatch[1].trim();
            const rest = labeledMatch[2].trim();
            if (!/[다요]$/.test(label)) {
                blocks.push({ type: "labeled", label, text: rest });
                continue;
            }
        }

        blocks.push({ type: "p", text: line });
    }

    return blocks;
}

export function extractAutoFaqFromPlainText(rawText: string, maxItems = 4): ColumnFaqItem[] {
    const blocks = parsePlainTextColumn(rawText);
    const faqs: ColumnFaqItem[] = [];

    for (let i = 0; i < blocks.length; i++) {
        const current = blocks[i];
        if (current.type === "h2" && isQuestionHeading(current.text)) {
            // 바로 다음의 일반 문단(spacer 건너뜀)을 답변으로 추출
            let answer = "";
            for (let j = i + 1; j < blocks.length; j++) {
                const next = blocks[j];
                if (next.type === "spacer") continue;
                if (next.type === "h2" || next.type === "h3") break;
                if (next.type === "p") {
                    answer = next.text;
                    break;
                }
                if (next.type === "labeled") {
                    answer = `${next.label}: ${next.text}`;
                    break;
                }
            }

            if (answer && answer.length >= 20) {
                faqs.push({
                    question: current.text,
                    answer,
                });
                if (faqs.length >= maxItems) break;
            }
        }
    }

    return faqs;
}

export function buildAutoKeywords(
    category: string | null | undefined,
    existingKeywords: string[]
): string[] {
    if (existingKeywords.length > 0) {
        return existingKeywords;
    }

    const keywords = ["군산 소생한의원", "군산 수송동 한의원"];
    const cat = category?.trim();
    if (cat) {
        keywords.push(`군산 ${cat}`);
        keywords.push(cat);
    }
    return keywords;
}
