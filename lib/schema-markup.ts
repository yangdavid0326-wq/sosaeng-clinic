import type { ColumnFaqItem } from "./column-seo-meta";

const DEFAULT_SITE_URL = "https://sosaeng-clinic.vercel.app";

export function getSiteUrl(): string {
    const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (!envUrl) return DEFAULT_SITE_URL;
    return envUrl.replace(/\/+$/, "");
}

/**
 * Schema.org MedicalClinic / TraditionalChineseMedicineClinic 마크업 생성
 * SEO / GEO(AI 검색) 최적화를 위한 구조화된 데이터
 */
export function getSchemaMarkup() {
    const siteUrl = getSiteUrl();

    return {
        "@context": "https://schema.org",
        "@type": "MedicalClinic",
        "additionalType": "TraditionalChineseMedicineClinic",
        "name": "소생한의원",
        "description": "전북특별자치도 군산시 수송동에 위치한 소생한의원입니다. 미국 초음파사(APCA RMSK) 자격을 보유한 양경욱 원장이 정밀한 진단과 맞춤 치료를 제공합니다.",
        "url": siteUrl,
        "telephone": "063-467-7510",
        "logo": `${siteUrl}/images/gold_logo.png`,
        "image": `${siteUrl}/images/lobby_main.jpg`,
        "address": {
            "@type": "PostalAddress",
            "addressCountry": "KR",
            "addressLocality": "군산시",
            "addressRegion": "전북특별자치도",
            "postalCode": "54091",
            "streetAddress": "수송북로 7, 기업은행 건물 4층"
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": "35.9671289",
            "longitude": "126.7152123"
        },
        "openingHoursSpecification": [
            {
                "@type": "OpeningHoursSpecification",
                "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                "opens": "09:30",
                "closes": "19:00"
            },
            {
                "@type": "OpeningHoursSpecification",
                "dayOfWeek": "Saturday",
                "opens": "09:30",
                "closes": "13:00"
            }
        ],
        "employee": {
            "@type": "Physician",
            "name": "양경욱",
            "url": `${siteUrl}/doctors`,
            "description": "원광대학교 한의과대학 졸업. 미국 초음파사 APCA RMSK 자격증 보유. 추나의학 전문가.",
            "award": "미국 초음파사 APCA RMSK (Registered in Musculoskeletal sonography) 자격 취득"
        },
        "medicalSpecialty": ["TraditionalChineseMedicine", "Acupuncture", "ChunaManualMedicine"],
        "priceRange": "₩₩"
    };
}

export function getBlogPostingSchema(post: {
    title: string;
    slug: string;
    description?: string;
    imageUrl?: string;
    keywords?: string[];
    datePublished: string;
    dateModified?: string;
}) {
    const siteUrl = getSiteUrl();

    return {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.description,
        "image": post.imageUrl,
        ...(post.keywords && post.keywords.length > 0 ? { "keywords": post.keywords.join(", ") } : {}),
        "datePublished": post.datePublished,
        "dateModified": post.dateModified || post.datePublished,
        "inLanguage": "ko-KR",
        "author": {
            "@type": "Physician",
            "name": "양경욱",
            "jobTitle": "원장 / 한의사",
            "description": "원광대학교 한의과대학 졸업, 미국 초음파사 APCA RMSK 자격증 보유",
            "url": `${siteUrl}/doctors`
        },
        "publisher": {
            "@type": "MedicalOrganization",
            "name": "소생한의원",
            "telephone": "063-467-7510",
            "address": {
                "@type": "PostalAddress",
                "addressCountry": "KR",
                "addressLocality": "군산시",
                "addressRegion": "전북특별자치도",
                "streetAddress": "수송북로 7, 기업은행 건물 4층"
            },
            "logo": {
                "@type": "ImageObject",
                "url": `${siteUrl}/images/gold_logo.png`
            }
        },
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `${siteUrl}/post/${encodeURIComponent(post.slug)}`
        }
    };
}

export function getFaqPageSchema(faqs: ColumnFaqItem[]) {
    if (!faqs || faqs.length === 0) return null;

    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map((faq) => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer,
            },
        })),
    };
}
