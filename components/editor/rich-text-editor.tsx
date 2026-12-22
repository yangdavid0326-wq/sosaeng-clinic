'use client'

import { useEffect, useRef, useState } from "react";
import { EditorToolbar } from "./editor-toolbar";
import { uploadEditorImage } from "@/lib/editor-image-upload";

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
    const savedRangeRef = useRef<Range | null>(null);
    const [isUploadingImage, setIsUploadingImage] = useState(false);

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

    const saveSelection = () => {
        const el = editorRef.current;
        const selection = window.getSelection();
        if (!el || !selection || selection.rangeCount === 0) return;
        const range = selection.getRangeAt(0);
        if (el.contains(range.commonAncestorContainer)) {
            savedRangeRef.current = range.cloneRange();
        }
    };

    const insertImageHtml = (url: string, alt: string) => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();

        const selection = window.getSelection();
        if (savedRangeRef.current && selection) {
            selection.removeAllRanges();
            selection.addRange(savedRangeRef.current);
        }

        const safeAlt = alt.replace(/"/g, "&quot;");
        const imgBlock = `<p><img src="${url}" alt="${safeAlt}" style="max-width:100%;height:auto;border-radius:12px;margin:16px auto;display:block;" /></p><p><br></p>`;

        if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            if (el.contains(range.commonAncestorContainer)) {
                document.execCommand("insertHTML", false, imgBlock);
                savedRangeRef.current = null;
                emitChange();
                return;
            }
        }

        el.insertAdjacentHTML("beforeend", imgBlock);
        savedRangeRef.current = null;
        emitChange();
    };

    const handleImageUpload = async (file: File) => {
        if (!file.type.startsWith("image/")) {
            alert("이미지 파일만 삽입할 수 있습니다.");
            return;
        }

        setIsUploadingImage(true);
        try {
            const publicUrl = await uploadEditorImage(file);
            insertImageHtml(publicUrl, file.name.replace(/\.[^.]+$/, ""));
        } catch (error: any) {
            console.error("Editor image upload error:", error);
            alert("본문 이미지 업로드 중 오류가 발생했습니다: " + (error?.message || "알 수 없는 오류"));
        } finally {
            setIsUploadingImage(false);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.type.startsWith("image/")) {
                const file = item.getAsFile();
                if (file) {
                    e.preventDefault();
                    saveSelection();
                    void handleImageUpload(file);
                    return;
                }
            }
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        const file = e.dataTransfer?.files?.[0];
        if (file && file.type.startsWith("image/")) {
            e.preventDefault();
            void handleImageUpload(file);
        }
    };

    return (
        <div className="rounded-lg border border-input bg-white overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
            <EditorToolbar
                onCommand={handleCommand}
                onApplyStyle={handleApplyStyle}
                onBeforeImageOpen={saveSelection}
                onImageSelect={(file) => void handleImageUpload(file)}
                isUploadingImage={isUploadingImage}
            />
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={emitChange}
                onPaste={handlePaste}
                onDrop={handleDrop}
                data-placeholder={
                    placeholder ||
                    "본문 내용을 입력하세요. 상단 '이미지 삽입' 버튼 또는 이미지 붙여넣기/드래그로 본문 중간에 사진을 넣을 수 있습니다."
                }
                className="min-h-[380px] max-h-[700px] overflow-y-auto p-5 text-base leading-relaxed text-gray-800 outline-none
                    [&:empty]:before:content-[attr(data-placeholder)] [&:empty]:before:text-gray-400 [&:empty]:before:pointer-events-none
                    [&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-foreground [&_h2]:mt-6 [&_h2]:mb-3
                    [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-foreground [&_h3]:mt-5 [&_h3]:mb-2
                    [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-2
                    [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:my-4 [&_img]:mx-auto [&_img]:block"
            />
        </div>
    );
}
