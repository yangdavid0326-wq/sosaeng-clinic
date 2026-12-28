export type BlockTag = "H2" | "H3" | "P";

const BLOCK_TAG_NAMES = new Set(["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE"]);

export function captureEditorRange(editor: HTMLElement | null): Range | null {
    if (!editor) return null;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    const range = selection.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) return null;
    return range.cloneRange();
}

export function restoreEditorRange(editor: HTMLElement | null, savedRange: Range | null): boolean {
    if (!editor) return false;
    editor.focus();

    const selection = window.getSelection();
    if (!selection) return false;

    if (
        savedRange &&
        savedRange.startContainer.isConnected &&
        savedRange.endContainer.isConnected &&
        editor.contains(savedRange.commonAncestorContainer)
    ) {
        selection.removeAllRanges();
        selection.addRange(savedRange);
        return true;
    }

    if (selection.rangeCount > 0) {
        const current = selection.getRangeAt(0);
        if (editor.contains(current.commonAncestorContainer)) {
            return true;
        }
    }

    return false;
}

export function getActiveBlockTag(editor: HTMLElement | null): BlockTag {
    if (!editor) return "P";
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return "P";

    let node: Node | null = selection.anchorNode;
    if (!node || !editor.contains(node)) return "P";

    while (node && node !== editor) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const tag = (node as HTMLElement).tagName.toUpperCase();
            if (tag === "H2") return "H2";
            if (tag === "H3") return "H3";
            if (tag === "P" || tag === "DIV" || tag === "LI") return "P";
        }
        node = node.parentNode;
    }

    return "P";
}

function findDirectBlockAncestor(editor: HTMLElement, node: Node | null): HTMLElement | null {
    let curr: Node | null = node;
    while (curr && curr !== editor) {
        if (curr.nodeType === Node.ELEMENT_NODE) {
            const el = curr as HTMLElement;
            if (BLOCK_TAG_NAMES.has(el.tagName.toUpperCase())) {
                return el;
            }
        }
        curr = curr.parentNode;
    }
    return null;
}

function cleanHeadingConflictingStyles(headingEl: HTMLElement) {
    headingEl.style.removeProperty("font-size");
    headingEl.style.removeProperty("font-weight");
    headingEl.style.removeProperty("line-height");

    const styledDescendants = headingEl.querySelectorAll<HTMLElement>("[style], font");
    styledDescendants.forEach((el) => {
        el.style.removeProperty("font-size");
        el.style.removeProperty("font-weight");
        el.style.removeProperty("line-height");
        if (el.tagName.toUpperCase() === "FONT") {
            el.removeAttribute("size");
        }
        if (el.getAttribute("style")?.trim() === "") {
            el.removeAttribute("style");
        }
    });
}

function placeCaretInside(el: HTMLElement, atEnd = true) {
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(!atEnd);
    selection.removeAllRanges();
    selection.addRange(range);
}

export function applyBlockFormat(
    editor: HTMLElement | null,
    requestedTag: BlockTag,
    savedRange?: Range | null
): BlockTag {
    if (!editor) return "P";

    const restored = restoreEditorRange(editor, savedRange ?? null);
    const currentTag = getActiveBlockTag(editor);
    const effectiveTag: BlockTag =
        requestedTag !== "P" && currentTag === requestedTag ? "P" : requestedTag;
    const tagLower = effectiveTag.toLowerCase();

    // 에디터가 비어 있거나 선택 영역이 없으면 새 블록을 생성하고 커서 배치
    const isEmpty = editor.innerHTML.trim() === "" || editor.innerHTML.trim() === "<br>";
    if (isEmpty || !restored) {
        const block = document.createElement(tagLower);
        block.innerHTML = "<br>";
        if (isEmpty) {
            editor.innerHTML = "";
        }
        editor.appendChild(block);
        placeCaretInside(block, false);
        return effectiveTag;
    }

    // 1차: 브라우저 기본 formatBlock 실행 (꺾쇠 포함 형식이 크로스 브라우저 호환성이 높음)
    document.execCommand("formatBlock", false, `<${tagLower}>`);

    // 2차: 결과가 기대한 태그가 아니면 DOM 레벨에서 직접 블록 교체
    const selection = window.getSelection();
    const anchorNode = selection?.anchorNode ?? null;
    let activeBlock = findDirectBlockAncestor(editor, anchorNode);

    if (!activeBlock) {
        // 에디터 바로 아래 텍스트 노드 등 블록이 없는 경우 새 블록으로 감싸기
        const block = document.createElement(tagLower);
        if (anchorNode && editor.contains(anchorNode)) {
            let topNode: Node = anchorNode;
            while (topNode.parentNode && topNode.parentNode !== editor) {
                topNode = topNode.parentNode;
            }
            editor.insertBefore(block, topNode);
            block.appendChild(topNode);
        } else {
            block.innerHTML = "<br>";
            editor.appendChild(block);
        }
        activeBlock = block;
        placeCaretInside(activeBlock, true);
    } else if (activeBlock.tagName.toUpperCase() !== effectiveTag) {
        const replacement = document.createElement(tagLower);
        while (activeBlock.firstChild) {
            replacement.appendChild(activeBlock.firstChild);
        }
        if (!replacement.innerHTML.trim()) {
            replacement.innerHTML = "<br>";
        }
        activeBlock.replaceWith(replacement);
        activeBlock = replacement;
        placeCaretInside(activeBlock, true);
    }

    // H2 / H3 적용 시 내부 인라인 font-size, font-weight 충돌 제거
    if (effectiveTag === "H2" || effectiveTag === "H3") {
        if (activeBlock && activeBlock.tagName.toUpperCase() === effectiveTag) {
            cleanHeadingConflictingStyles(activeBlock);
        }
        // 여러 블록이 선택된 경우도 함께 정리
        editor.querySelectorAll<HTMLElement>("h2, h3").forEach((heading) => {
            if (selection && selection.containsNode(heading, true)) {
                cleanHeadingConflictingStyles(heading);
            }
        });
    }

    return effectiveTag;
}

export function applyInlineStyle(
    editor: HTMLElement | null,
    styleProp: "fontSize" | "fontFamily",
    styleValue: string,
    savedRange?: Range | null
): boolean {
    if (!editor) return false;
    if (!restoreEditorRange(editor, savedRange ?? null)) return false;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;

    const range = selection.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) return false;

    if (range.collapsed) {
        const span = document.createElement("span");
        span.style[styleProp] = styleValue;
        span.innerHTML = "\u200B";
        range.insertNode(span);
        range.setStart(span.firstChild!, 1);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
        return true;
    }

    document.execCommand("fontName", false, "__SOSAENG_TMP__");
    const fontTags = editor.querySelectorAll('font[face="__SOSAENG_TMP__"]');
    fontTags.forEach((tag) => {
        const span = document.createElement("span");
        span.style[styleProp] = styleValue;
        span.innerHTML = tag.innerHTML;
        tag.replaceWith(span);
    });
    return true;
}

export function applyTextColor(
    editor: HTMLElement | null,
    color: string,
    savedRange?: Range | null
): boolean {
    if (!editor) return false;
    if (!restoreEditorRange(editor, savedRange ?? null)) return false;

    document.execCommand("styleWithCSS", false, "true");
    document.execCommand("foreColor", false, color);
    return true;
}

export function applyHighlightColor(
    editor: HTMLElement | null,
    color: string,
    savedRange?: Range | null
): boolean {
    if (!editor) return false;
    if (!restoreEditorRange(editor, savedRange ?? null)) return false;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;

    const range = selection.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) return false;

    // 드래그 없이 커서만 있을 때 형광펜을 누르면 이후 입력 글씨에 형광펜 적용
    if (range.collapsed) {
        if (color === "transparent") return false;
        const span = document.createElement("span");
        span.style.backgroundColor = color;
        span.innerHTML = "\u200B";
        range.insertNode(span);
        range.setStart(span.firstChild!, 1);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
        return true;
    }

    document.execCommand("styleWithCSS", false, "true");
    const applied = document.execCommand("hiliteColor", false, color);
    if (!applied) {
        document.execCommand("backColor", false, color);
    }
    return true;
}
