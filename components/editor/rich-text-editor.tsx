'use client'

import { useEffect, useRef } from "react";
import { EditorToolbar } from "./editor-toolbar";

interface RichTextEditorProps {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
}

function normalizeInitialHtml(raw: string): string {
    if (!raw) return "";
    // 이미 HTML 태그가 포함된 서식 글은 그대로 사용
    if (/<[a-z][\s\S]*>/i.test(raw)) {
        return raw;
    }
    // 기존 일반 텍스트 글은 줄바꿈을 보존하여 HTML로 변환
    return raw
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .split("\n")
        .map((line) => (line.trim() === "" ? "<p><br></p>" : `<p>${line}</p>`))
        .join("");
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const lastHtmlRef = useRef<string>("");

    useEffect(() => {
        const el = editorRef.current;
        if (!el) return;
        // 외부에서 초기값이 로드되었거나 리셋되었을 때만 innerHTML 동기화
        if (value !== lastHtmlRef.current) {
            const normalized = normalizeInitialHtml(value);
            el.innerHTML = normalized;
            lastHtmlRef.current = normalized;
        }
    }, [value]);

    const emitChange = () => {
        const el = editorRef.current;
        if (!el) return;
        const html = el.innerHTML;
        lastHtmlRef.current = html;
        onChange(html);
    };

    const handleCommand = (command: string, commandValue?: string) => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();
        document.execCommand(command, false, commandValue);
        emitChange();
    };

    const handleApplyStyle = (styleProp: "fontSize" | "fontFamily", styleValue: string) => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();

        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;

        const range = selection.getRangeAt(0);
        if (!el.contains(range.commonAncestorContainer)) return;

        if (range.collapsed) {
            // 선택 영역이 없으면 임시 마커가 있는 span으로 이후 타이핑 스타일 적용
            const span = document.createElement("span");
            span.style[styleProp] = styleValue;
            span.innerHTML = "\u200B";
            range.insertNode(span);
            range.setStart(span.firstChild!, 1);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
            emitChange();
            return;
        }

        // 선택된 텍스트에 인라인 스타일 적용
        document.execCommand("fontName", false, "__SOSAENG_TMP__");
        const fontTags = el.querySelectorAll('font[face="__SOSAENG_TMP__"]');
        fontTags.forEach((tag) => {
            const span = document.createElement("span");
            span.style[styleProp] = styleValue;
            span.innerHTML = tag.innerHTML;
            tag.replaceWith(span);
        });
        emitChange();
    };

    return (
        <div className="rounded-lg border border-input bg-white overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
            <EditorToolbar onCommand={handleCommand} onApplyStyle={handleApplyStyle} />
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={emitChange}
                data-placeholder={placeholder || "본문 내용을 입력하세요. 글씨를 드래그한 뒤 상단 버튼으로 크기·굵기·색상·글자체를 바꿀 수 있습니다."}
                className="min-h-[380px] max-h-[700px] overflow-y-auto p-5 text-base leading-relaxed text-gray-800 outline-none
                    [&:empty]:before:content-[attr(data-placeholder)] [&:empty]:before:text-gray-400 [&:empty]:before:pointer-events-none
                    [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-2"
            />
        </div>
    );
}
