export interface FeeItem {
    name: string;
    note?: string;
    price: string;
}

export interface FeeCategory {
    id: string;
    title: string;
    description?: string;
    items: FeeItem[];
}

export interface RequiredDocumentRow {
    recipient: string[];
    documents: string[];
}

export const MEDICAL_FEE_CATEGORIES: FeeCategory[] = [
    {
        id: "treatment",
        title: "진료비",
        description: "비급여 및 급여 항목별 진료 비용 안내입니다.",
        items: [
            {
                name: "약침술",
                note: "약침 종류에 따라",
                price: "8,500원 ~ 75,000원",
            },
            {
                name: "추나요법 (급여)",
                price: "건강보험공단에서 정함",
            },
            {
                name: "추나요법 (비급여)",
                price: "27,650원 ~ 71,550원",
            },
            {
                name: "한방파스",
                price: "6,000원",
            },
            {
                name: "치료환약",
                note: "1포",
                price: "1,500원",
            },
            {
                name: "치료탕약",
                note: "1포",
                price: "5,925원 ~ 9,133원",
            },
            {
                name: "녹용탕약",
                note: "1포",
                price: "13,333원 ~ 15,555원",
            },
        ],
    },
    {
        id: "checkup",
        title: "검진비",
        description: "한의원 내 건강 상태 및 체성분 검사 비용 안내입니다.",
        items: [
            {
                name: "옴니핏검사",
                price: "20,000원",
            },
            {
                name: "인바디검사",
                price: "10,000원",
            },
        ],
    },
];

export const CERTIFICATE_FEE_CATEGORY: FeeCategory = {
    id: "certificates",
    title: "제증명 비용",
    description: "각종 진단서 및 확인서 발급 수수료 안내입니다.",
    items: [
        {
            name: "일반진단서",
            price: "20,000원",
        },
        {
            name: "소견서",
            price: "10,000원",
        },
        {
            name: "통원확인서",
            price: "3,000원",
        },
        {
            name: "진료확인서",
            price: "3,000원",
        },
        {
            name: "진료기록사본(1~5매)",
            price: "1,000원 ~ 5,000원",
        },
        {
            name: "제증명사본",
            price: "1,000원",
        },
    ],
};

export const REQUIRED_DOCUMENT_ROWS: RequiredDocumentRow[] = [
    {
        recipient: ["환자 본인"],
        documents: ["본인 신분증"],
    },
    {
        recipient: ["친족배우자", "직계존속비속", "배우자의 직계존속"],
        documents: [
            "신청인 신분증",
            "가족관계증명서 또는 그 외 관계 확인 가능 서류",
            "환자의 자필 동의서",
        ],
    },
    {
        recipient: ["지정대리인"],
        documents: [
            "신청인 신분증",
            "환자의 신분증 사본",
            "환자의 자필 동의서",
            "환자의 자필 위임장",
        ],
    },
    {
        recipient: ["환자사망", "의식불명", "행방불명", "의사무능력자"],
        documents: [
            "신청인 신분증",
            "가족관계증명서 또는 그 외 친족관계 확인 가능 서류",
            "사망사실 확인서류",
            "의식불명확인진단서",
            "행방불명확인서류",
            "의사무능력자 확인진단서",
        ],
    },
];

export const REQUIRED_DOCUMENT_NOTICES: string[] = [
    "관련 근거: 의료법 시행규칙 제13조의2 (기록 열람 등의 요건)",
    "만 14세 미만 환자의 경우 동의서 및 위임장 등 자필 작성 서류는 법정대리인이 작성하며, 가족관계 증명서의 첨부가 필요합니다.",
    "신분증의 경우 사진이 함께 있는 신분증만 가능합니다.",
];
