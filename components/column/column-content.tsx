interface ColumnContentProps {
    content: string | null | undefined;
}

function sanitizeColumnHtml(html: string): string {
    return html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, "")
        .replace(/<object[^>]*>[\s\S]*?<\/object>/gi, "")
        .replace(/<embed[^>]*>/gi, "")
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/javascript\s*:/gi, "");
}

export function ColumnContent({ content }: ColumnContentProps) {
    if (!content) {
        return null;
    }

    const isHtml = /<[a-z][\s\S]*>/i.test(content);

    if (isHtml) {
        const safeHtml = sanitizeColumnHtml(content);
        return (
            <div
                className="max-w-none text-gray-800 text-base md:text-lg leading-relaxed break-words
                    [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3
                    [&_li]:mb-1.5 [&_strong]:font-bold [&_b]:font-bold [&_em]:italic [&_i]:italic [&_u]:underline
                    [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-2xl [&_img]:my-6 [&_img]:mx-auto [&_img]:block [&_img]:shadow-md"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
            />
        );
    }

    return (
        <div className="max-w-none text-gray-700 text-base md:text-lg leading-relaxed space-y-5 break-words">
            {content.split("\n").map((line: string, i: number) => (
                <p key={i} className={line.trim() === "" ? "h-4" : ""}>
                    {line}
                </p>
            ))}
        </div>
    );
}
