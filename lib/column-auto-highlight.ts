export interface HighlightSegment {
    text: string;
    highlighted: boolean;
}

const SKIP_HTML_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "table", "script", "style", "mark"]);

export function hasManualHighlight(html: string): boolean {
    return /background(?:-color)?\s*:/i.test(html) || /<mark[\s>]/i.test(html);
}

export function shouldHighlightLabel(
    label: string,
    phrases: string[],
    usedPhrases?: Set<string>
): boolean {
    if (!label || phrases.length === 0) return false;
    const normalizedLabel = label.trim();

    for (const phrase of phrases) {
        if (usedPhrases?.has(phrase)) continue;
        const cleanPhrase = phrase.replace(/:$/, "").trim();
        if (!cleanPhrase) continue;

        if (cleanPhrase === normalizedLabel) {
            usedPhrases?.add(phrase);
            return true;
        }
    }

    return false;
}

export function splitTextWithHighlights(
    text: string,
    phrases: string[],
    usedPhrases?: Set<string>
): HighlightSegment[] {
    if (!text || phrases.length === 0) {
        return [{ text, highlighted: false }];
    }

    const segments: HighlightSegment[] = [];
    let cursor = 0;

    while (cursor < text.length) {
        let bestIdx = -1;
        let bestPhrase = "";

        for (const phrase of phrases) {
            if (!phrase || usedPhrases?.has(phrase)) continue;
            const idx = text.indexOf(phrase, cursor);
            if (idx === -1) continue;

            if (bestIdx === -1 || idx < bestIdx || (idx === bestIdx && phrase.length > bestPhrase.length)) {
                bestIdx = idx;
                bestPhrase = phrase;
            }
        }

        if (bestIdx === -1) {
            segments.push({ text: text.slice(cursor), highlighted: false });
            break;
        }

        if (bestIdx > cursor) {
            segments.push({ text: text.slice(cursor, bestIdx), highlighted: false });
        }

        segments.push({ text: bestPhrase, highlighted: true });
        usedPhrases?.add(bestPhrase);
        cursor = bestIdx + bestPhrase.length;
    }

    return segments.length > 0 ? segments : [{ text, highlighted: false }];
}

export function applyHighlightsToHtml(html: string, phrases: string[]): string {
    if (!html || phrases.length === 0 || hasManualHighlight(html)) {
        return html;
    }

    const usedPhrases = new Set<string>();
    const tokens = html.split(/(<[^>]+>)/g);
    let skipDepth = 0;

    const processed = tokens.map((token) => {
        if (!token) return token;

        if (token.startsWith("<") && token.endsWith(">")) {
            const closeMatch = token.match(/^<\/([a-z0-9]+)/i);
            if (closeMatch && SKIP_HTML_TAGS.has(closeMatch[1].toLowerCase())) {
                skipDepth = Math.max(0, skipDepth - 1);
                return token;
            }

            const openMatch = token.match(/^<([a-z0-9]+)/i);
            if (openMatch && !token.endsWith("/>") && SKIP_HTML_TAGS.has(openMatch[1].toLowerCase())) {
                skipDepth += 1;
            }
            return token;
        }

        if (skipDepth > 0) {
            return token;
        }

        const segments = splitTextWithHighlights(token, phrases, usedPhrases);
        if (segments.length === 1 && !segments[0].highlighted) {
            return token;
        }

        return segments
            .map((seg) =>
                seg.highlighted
                    ? `<mark style="background-color:#fef08a;color:inherit;border-radius:2px;padding:0 2px;">${seg.text}</mark>`
                    : seg.text
            )
            .join("");
    });

    return processed.join("");
}
