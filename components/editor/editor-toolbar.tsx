'use client'

import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    Eraser,
    Highlighter,
    ImagePlus,
    Italic,
    List,
    ListOrdered,
    Loader2,
    RemoveFormatting,
    Strikethrough,
    Underline,
} from "lucide-react";
import { useRef, useState } from "react";
import type { BlockTag } from "@/lib/editor-format";

export const FONT_FAMILY_OPTIONS = [
    { label: "기본 고딕", value: "inherit" },
    { label: "나눔명조 (명조체)", value: "'Nanum Myeongjo', 'Batang', Georgia, serif" },
    { label: "맑은 고딕", value: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif" },
    { label: "돋움체", value: "'Dotum', 'Apple SD Gothic Neo', sans-serif" },
    { label: "굴림체", value: "'Gulim', 'Apple SD Gothic Neo', sans-serif" },
];

export const FONT_SIZE_OPTIONS = [
    { label: "14px (작게)", value: "14px" },
    { label: "16px (보통)", value: "16px" },
    { label: "18px (조금 크게)", value: "18px" },
    { label: "20px (크게)", value: "20px" },
    { label: "24px (소제목)", value: "24px" },
    { label: "28px (중제목)", value: "28px" },
    { label: "32px (큰 제목)", value: "32px" },
];

export const PRESET_COLORS = [
    { label: "기본 검정", value: "#1f2937" },
    { label: "소생 그린", value: "#154334" },
    { label: "골드 브라운", value: "#9a6f1a" },
    { label: "진한 파랑", value: "#1d4ed8" },
    { label: "강조 빨강", value: "#dc2626" },
    { label: "회색", value: "#6b7280" },
];

interface EditorToolbarProps {
    activeBlock: BlockTag;
    onFormatBlock: (tag: BlockTag) => void;
    onCommand: (command: string, value?: string) => void;
    onApplyStyle: (styleProp: "fontSize" | "fontFamily", value: string) => void;
    onTextColor: (color: string) => void;
    onHighlight: (color: string) => void;
    onSaveSelection: () => void;
    onImageSelect: (file: File) => void;
    isUploadingImage?: boolean;
}

export function EditorToolbar({
    activeBlock,
    onFormatBlock,
    onCommand,
    onApplyStyle,
    onTextColor,
    onHighlight,
    onSaveSelection,
    onImageSelect,
    isUploadingImage = false,
}: EditorToolbarProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [customTextColor, setCustomTextColor] = useState("#154334");
    const [highlightColor, setHighlightColor] = useState("#fef08a");

    const preventFocusLoss = (e: React.MouseEvent) => {
        e.preventDefault();
    };

    const btnClass =
        "h-8 w-8 inline-flex items-center justify-center rounded-md text-gray-700 hover:bg-gray-200 active:bg-gray-300 transition-colors";

    const blockBtnClass = (tag: BlockTag, isBold: boolean) =>
        `h-7 px-2 text-xs rounded transition-colors ${isBold ? "font-bold" : ""} ${
            activeBlock === tag
                ? "bg-gray-900 text-white shadow-sm"
                : "text-gray-700 hover:bg-gray-200"
        }`;

    return (
        <div className="flex flex-wrap items-center gap-1.5 p-2.5 border-b bg-gray-50 rounded-t-lg">
            {/* 문단 구조 (AI 검색용 소제목) */}
            <div
                className="flex items-center gap-0.5 rounded-md border border-gray-300 bg-white p-0.5"
                title="AI 검색 친화 소제목 구조 (다시 누르면 본문으로 해제)"
            >
                <button
                    type="button"
                    title="소제목 (H2) - 다시 누르면 본문으로 해제"
                    aria-pressed={activeBlock === "H2"}
                    onMouseDown={preventFocusLoss}
                    onClick={() => onFormatBlock("H2")}
                    className={blockBtnClass("H2", true)}
                >
                    H2
                </button>
                <button
                    type="button"
                    title="중소제목 (H3) - 다시 누르면 본문으로 해제"
                    aria-pressed={activeBlock === "H3"}
                    onMouseDown={preventFocusLoss}
                    onClick={() => onFormatBlock("H3")}
                    className={blockBtnClass("H3", true)}
                >
                    H3
                </button>
                <button
                    type="button"
                    title="일반 본문 (P)"
                    aria-pressed={activeBlock === "P"}
                    onMouseDown={preventFocusLoss}
                    onClick={() => onFormatBlock("P")}
                    className={blockBtnClass("P", false)}
                >
                    본문
                </button>
            </div>

            {/* 글자체 */}
            <select
                aria-label="글자체 선택"
                defaultValue="inherit"
                onMouseDown={onSaveSelection}
                onChange={(e) => {
                    onApplyStyle("fontFamily", e.target.value);
                }}
                className="h-8 px-2 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
                {FONT_FAMILY_OPTIONS.map((font) => (
                    <option key={font.label} value={font.value}>
                        {font.label}
                    </option>
                ))}
            </select>

            {/* 글자 크기 */}
            <select
                aria-label="글자 크기 선택"
                defaultValue="16px"
                onMouseDown={onSaveSelection}
                onChange={(e) => {
                    onApplyStyle("fontSize", e.target.value);
                }}
                className="h-8 px-2 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
                {FONT_SIZE_OPTIONS.map((size) => (
                    <option key={size.value} value={size.value}>
                        {size.label}
                    </option>
                ))}
            </select>

            <div className="w-px h-5 bg-gray-300 mx-0.5" />

            {/* 굵게 / 기울임 / 밑줄 / 취소선 */}
            <button
                type="button"
                title="굵게"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("bold")}
                className={btnClass}
            >
                <Bold className="h-4 w-4" />
            </button>
            <button
                type="button"
                title="기울임"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("italic")}
                className={btnClass}
            >
                <Italic className="h-4 w-4" />
            </button>
            <button
                type="button"
                title="밑줄"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("underline")}
                className={btnClass}
            >
                <Underline className="h-4 w-4" />
            </button>
            <button
                type="button"
                title="취소선"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("strikeThrough")}
                className={btnClass}
            >
                <Strikethrough className="h-4 w-4" />
            </button>

            <div className="w-px h-5 bg-gray-300 mx-0.5" />

            {/* 추천 글자색 + 직접 글자색 */}
            <div className="flex items-center gap-1" title="자주 쓰는 글자색">
                {PRESET_COLORS.map((color) => (
                    <button
                        key={color.value}
                        type="button"
                        title={`글자색: ${color.label}`}
                        onMouseDown={preventFocusLoss}
                        onClick={() => onTextColor(color.value)}
                        className="h-5 w-5 rounded-full border border-gray-300 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color.value }}
                    />
                ))}
                <div className="inline-flex items-center rounded-md border border-gray-300 bg-white px-1 h-8 gap-0.5">
                    <button
                        type="button"
                        title="선택한 글자색 바로 적용"
                        onMouseDown={preventFocusLoss}
                        onClick={() => onTextColor(customTextColor)}
                        className="h-6 px-1 inline-flex items-center justify-center rounded text-xs font-bold text-gray-800 hover:bg-gray-100"
                    >
                        <span
                            className="underline decoration-2"
                            style={{ textDecorationColor: customTextColor }}
                        >
                            A
                        </span>
                    </button>
                    <input
                        type="color"
                        aria-label="직접 글자색 선택"
                        title="글자색 변경"
                        value={customTextColor}
                        onMouseDown={onSaveSelection}
                        onFocus={onSaveSelection}
                        onChange={(e) => {
                            const nextColor = e.target.value;
                            setCustomTextColor(nextColor);
                            onTextColor(nextColor);
                        }}
                        className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                    />
                </div>
            </div>

            {/* 형광펜 배경색 (클릭 시 즉시 적용 + 색상 변경 + 지우기) */}
            <div className="inline-flex items-center rounded-md border border-gray-300 bg-white px-1 h-8 gap-0.5">
                <button
                    type="button"
                    title="형광펜 바로 칠하기 (드래그 후 클릭)"
                    onMouseDown={preventFocusLoss}
                    onClick={() => onHighlight(highlightColor)}
                    className="h-6 px-1.5 inline-flex items-center gap-1 rounded text-xs text-gray-800 hover:bg-gray-100 transition-colors"
                >
                    <Highlighter className="h-3.5 w-3.5" />
                    <span
                        className="h-2.5 w-2.5 rounded-sm border border-gray-300"
                        style={{ backgroundColor: highlightColor }}
                    />
                </button>
                <input
                    type="color"
                    aria-label="형광펜 색상 변경"
                    title="형광펜 색상 변경"
                    value={highlightColor}
                    onMouseDown={onSaveSelection}
                    onFocus={onSaveSelection}
                    onChange={(e) => {
                        const nextColor = e.target.value;
                        setHighlightColor(nextColor);
                        onHighlight(nextColor);
                    }}
                    className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                />
                <button
                    type="button"
                    title="형광펜 지우기 (드래그 후 클릭)"
                    onMouseDown={preventFocusLoss}
                    onClick={() => onHighlight("transparent")}
                    className="h-6 w-6 inline-flex items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
                >
                    <Eraser className="h-3.5 w-3.5" />
                </button>
            </div>

            <div className="w-px h-5 bg-gray-300 mx-0.5" />

            {/* 정렬 */}
            <button
                type="button"
                title="왼쪽 정렬"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("justifyLeft")}
                className={btnClass}
            >
                <AlignLeft className="h-4 w-4" />
            </button>
            <button
                type="button"
                title="가운데 정렬"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("justifyCenter")}
                className={btnClass}
            >
                <AlignCenter className="h-4 w-4" />
            </button>
            <button
                type="button"
                title="오른쪽 정렬"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("justifyRight")}
                className={btnClass}
            >
                <AlignRight className="h-4 w-4" />
            </button>

            <div className="w-px h-5 bg-gray-300 mx-0.5" />

            {/* 목록 */}
            <button
                type="button"
                title="글머리 기호"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("insertUnorderedList")}
                className={btnClass}
            >
                <List className="h-4 w-4" />
            </button>
            <button
                type="button"
                title="번호 목록"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("insertOrderedList")}
                className={btnClass}
            >
                <ListOrdered className="h-4 w-4" />
            </button>

            {/* 서식 지우기 */}
            <button
                type="button"
                title="서식 지우기"
                onMouseDown={preventFocusLoss}
                onClick={() => onCommand("removeFormat")}
                className={btnClass}
            >
                <RemoveFormatting className="h-4 w-4" />
            </button>

            <div className="w-px h-5 bg-gray-300 mx-0.5" />

            {/* 본문 이미지 삽입 */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        onImageSelect(file);
                    }
                    e.target.value = "";
                }}
            />
            <button
                type="button"
                title="본문 이미지 삽입"
                disabled={isUploadingImage}
                onMouseDown={preventFocusLoss}
                onClick={() => {
                    onSaveSelection();
                    fileInputRef.current?.click();
                }}
                className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-white text-xs font-semibold text-primary hover:bg-primary/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                {isUploadingImage ? (
                    <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>업로드 중...</span>
                    </>
                ) : (
                    <>
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>이미지 삽입</span>
                    </>
                )}
            </button>
        </div>
    );
}
