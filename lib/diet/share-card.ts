import { DIET_MODE_MAP } from './modes';
import { DietAnalysisResult } from './types';

function wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number
): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(testLine).width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
}

function drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

/**
 * 인스타그램 피드(4:5, 1080x1350) 비율에 맞춘 고해상도 SNS 공유용 결과 카드 PNG를 생성합니다.
 */
export function generateDietShareCardDataUrl(result: DietAnalysisResult): string {
    const width = 1080;
    const height = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const modeMeta = DIET_MODE_MAP[result.mode];
    const primary = result.primary;
    const fontFamily = '"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

    // 배경 그라디언트
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#ffffff');
    bgGrad.addColorStop(0.55, '#f8fafc');
    bgGrad.addColorStop(1, '#f1f5f9');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 상단 포인트 바
    ctx.fillStyle = primary.color;
    ctx.fillRect(0, 0, width, 18);

    // 장식 원
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = primary.color;
    ctx.beginPath();
    ctx.arc(980, 140, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(80, 1250, 200, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 상단 브랜드 라벨
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 30px ${fontFamily}`;
    ctx.fillText('소생한의원 다이어트 진단', 80, 105);

    ctx.fillStyle = '#64748b';
    ctx.font = `600 24px ${fontFamily}`;
    ctx.fillText(modeMeta.shortTitle, 80, 145);

    // 배지
    const badgeText = primary.hanjaOrCode || modeMeta.badge;
    ctx.font = `800 26px ${fontFamily}`;
    const badgeWidth = ctx.measureText(badgeText).width + 52;
    drawRoundedRect(ctx, 80, 195, badgeWidth, 56, 28);
    ctx.fillStyle = primary.color;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(badgeText, 106, 233);

    // 메인 유형 제목
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 72px ${fontFamily}`;
    const titleLines = wrapText(ctx, primary.label, 920);
    let cursorY = 345;
    titleLines.forEach((line) => {
        ctx.fillText(line, 80, cursorY);
        cursorY += 86;
    });

    // 태그라인
    ctx.fillStyle = primary.color;
    ctx.font = `700 32px ${fontFamily}`;
    const tagLines = wrapText(ctx, primary.tagline, 920);
    tagLines.forEach((line) => {
        ctx.fillText(line, 80, cursorY + 8);
        cursorY += 44;
    });

    // 요약 박스
    const boxY = cursorY + 42;
    drawRoundedRect(ctx, 80, boxY, 920, 160, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = `600 28px ${fontFamily}`;
    const hookLines = wrapText(ctx, `"${primary.shareHook}"`, 840);
    let hookY = boxY + 66;
    hookLines.slice(0, 2).forEach((line) => {
        ctx.fillText(line, 120, hookY);
        hookY += 44;
    });

    // 상위 3개 비율 막대 차트
    let barY = boxY + 225;
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 30px ${fontFamily}`;
    ctx.fillText('내 진단 점수 TOP 3', 80, barY);
    barY += 40;

    result.ranked.slice(0, 3).forEach((item, index) => {
        ctx.fillStyle = index === 0 ? '#0f172a' : '#475569';
        ctx.font = `700 26px ${fontFamily}`;
        ctx.fillText(`${index + 1}. ${item.label}`, 80, barY + 28);
        ctx.textAlign = 'right';
        ctx.fillStyle = index === 0 ? primary.color : '#64748b';
        ctx.fillText(`${item.percentage}%`, 1000, barY + 28);
        ctx.textAlign = 'left';

        drawRoundedRect(ctx, 80, barY + 44, 920, 24, 12);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();

        const fillW = Math.max(24, (920 * Math.min(100, item.percentage)) / 100);
        drawRoundedRect(ctx, 80, barY + 44, fillW, 24, 12);
        ctx.fillStyle = index === 0 ? primary.color : '#94a3b8';
        ctx.fill();

        barY += 98;
    });

    // DO / DONT 요약 카드
    const cardY = barY + 24;
    const cardW = 445;
    const cardH = 190;

    // 추천 (DO)
    drawRoundedRect(ctx, 80, cardY, cardW, cardH, 24);
    ctx.fillStyle = '#ecfdf5';
    ctx.fill();
    ctx.fillStyle = '#047857';
    ctx.font = `800 26px ${fontFamily}`;
    ctx.fillText('⭕ 내게 맞는 전략', 110, cardY + 50);
    ctx.fillStyle = '#065f46';
    ctx.font = `600 22px ${fontFamily}`;
    wrapText(ctx, primary.doList[0], cardW - 60).slice(0, 2).forEach((line, i) => {
        ctx.fillText(line, 110, cardY + 98 + i * 34);
    });

    // 금기 (DONT)
    drawRoundedRect(ctx, 555, cardY, cardW, cardH, 24);
    ctx.fillStyle = '#fef2f2';
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.font = `800 26px ${fontFamily}`;
    ctx.fillText('❌ 피해야 할 방법', 585, cardY + 50);
    ctx.fillStyle = '#991b1b';
    ctx.font = `600 22px ${fontFamily}`;
    wrapText(ctx, primary.dontList[0], cardW - 60).slice(0, 2).forEach((line, i) => {
        ctx.fillText(line, 585, cardY + 98 + i * 34);
    });

    // 하단 해시태그 & 워터마크
    ctx.fillStyle = primary.color;
    ctx.font = `700 24px ${fontFamily}`;
    ctx.fillText(primary.hashtags.join('  '), 80, 1235);

    ctx.fillStyle = '#64748b';
    ctx.font = `600 22px ${fontFamily}`;
    ctx.fillText('나도 진단해보기 → 소생한의원 홈페이지', 80, 1285);

    return canvas.toDataURL('image/png');
}

export function downloadDietShareCard(result: DietAnalysisResult): boolean {
    const dataUrl = generateDietShareCardDataUrl(result);
    if (!dataUrl) return false;

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `소생한의원_${result.primary.label.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
}
