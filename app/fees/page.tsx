import type { Metadata } from "next";
import Link from "next/link";
import { MobileHeader } from "@/components/layout/mobile-header";
import { BottomTabBar } from "@/components/layout/bottom-tab-bar";
import { Footer } from "@/components/layout/footer";
import { FeeTable } from "@/components/fees/fee-table";
import { MEDICAL_FEE_CATEGORIES } from "@/lib/data/clinic-fees";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
    title: "진료비 안내 | 소생한의원",
    description: "소생한의원 진료비 및 검진비 안내 페이지입니다.",
};

export default function FeesPage() {
    return (
        <div className="min-h-screen pb-24 bg-white">
            <MobileHeader />

            <main className="container max-w-screen-md mx-auto px-5 py-10 md:py-14 space-y-12">
                <div className="text-center space-y-3">
                    <h1 className="text-3xl md:text-4xl font-black text-foreground">
                        진료비 안내
                    </h1>
                    <p className="text-sm md:text-base text-muted-foreground">
                        소생한의원의 진료비 및 검진비 항목을 안내해 드립니다.
                    </p>
                </div>

                {MEDICAL_FEE_CATEGORIES.map((category) => (
                    <FeeTable key={category.id} category={category} />
                ))}

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-base font-bold text-foreground">
                            제증명 비용 및 발급 구비서류가 필요하신가요?
                        </p>
                        <p className="text-sm text-muted-foreground">
                            진단서, 소견서, 확인서 수수료와 수령자별 구비서류를 확인하실 수 있습니다.
                        </p>
                    </div>
                    <Link
                        href="/certificates"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-primary/90 shrink-0"
                    >
                        제증명 안내 보기
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </main>

            <Footer />
            <BottomTabBar />
        </div>
    );
}
