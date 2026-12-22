import { extractColumnSeoMeta } from '@/lib/column-seo-meta';
import { RelatedColumn } from './types';

interface RawColumn {
    title: string;
    slug: string;
    category: string | null;
    meta_description: string | null;
    content: string | null;
}

const PART_KEYWORDS: Record<string, string[]> = {
    어깨: ['어깨', '회전근개', '오십견', '석회', '충돌', '초음파'],
    허리: ['허리', '요추', '디스크', '협착', '좌골', '추나', '골반'],
    무릎: ['무릎', '연골', '관절염', '인대', '활액', '초음파'],
    '목/거북목': ['목', '경추', '거북목', '일자목', '두통', '추나', '디스크'],
    '손목/발목': ['손목', '발목', '터널', '건초염', '족저', '아킬레스', '염좌', '인대'],
};

export async function findRelatedColumns(
    part: string,
    diagnosis: string
): Promise<RelatedColumn[]> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        return [];
    }

    try {
        const endpoint =
            `${supabaseUrl}/rest/v1/health_columns` +
            `?select=title,slug,category,meta_description,content` +
            `&order=created_at.desc&limit=40`;

        const res = await fetch(endpoint, {
            headers: {
                apikey: supabaseAnonKey,
                Authorization: `Bearer ${supabaseAnonKey}`,
            },
            cache: 'no-store',
        });

        if (!res.ok) {
            return [];
        }

        const rows: RawColumn[] = await res.json();
        if (!Array.isArray(rows) || rows.length === 0) {
            return [];
        }

        const keywords = new Set<string>(PART_KEYWORDS[part] || [part]);
        diagnosis
            .replace(/[^가-힣a-zA-Z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((word) => word.length >= 2)
            .forEach((word) => keywords.add(word.toLowerCase()));

        const scored = rows.map((row) => {
            const { meta } = extractColumnSeoMeta(row.content);
            const title = (row.title || '').toLowerCase();
            const category = (row.category || '').toLowerCase();
            const summary = (meta.summary || row.meta_description || '').toLowerCase();

            let score = 0;
            keywords.forEach((kw) => {
                const lower = kw.toLowerCase();
                if (title.includes(lower)) score += 4;
                if (category.includes(lower)) score += 2;
                if (summary.includes(lower)) score += 1;
            });

            return {
                score,
                column: {
                    title: row.title,
                    slug: row.slug,
                    category: row.category,
                    summary: meta.summary || row.meta_description || '',
                } as RelatedColumn,
            };
        });

        return scored
            .filter((item) => item.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map((item) => item.column);
    } catch (error) {
        console.warn('관련 건강칼럼 조회 실패:', error);
        return [];
    }
}
