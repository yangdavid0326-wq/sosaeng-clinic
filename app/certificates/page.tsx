import type { Metadata } from "next";
import Link from "next/link";
import { MobileHeader } from "@/components/layout/mobile-header";
import { BottomTabBar } from "@/components/layout/bottom-tab-bar";
import { Footer } from "@/components/layout/footer";
import { FeeTable } from "@/components/fees/fee-table";
import { RequiredDocsTable } from "@/components/certificates/required-docs-table";
import { CERTIFICATE_FEE_CATEGORY } from "@/lib/data/clinic-fees";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
    title: "제증명 안내 | 소생한의원",
    description: "소생한의원 제증명 발급 비용 및 발급 시 구비서류 안내 페이지입니다.",
};

export default function CertificatesPage() {
    return (
        <div className="min-h-screen pb-24 bg-white">
            <MobileHeader />

            <main className="container max-w-screen-md mx-auto px-5 py-10 md:py-14 space-y-14">
                <div className="text-center space-y-3">
                    <h1 className="text-3xl md:text-4xl font-black text-foreground">
                        제증명 안내
                    </h1>
                    <p className="text-sm md:text-base text-muted-foreground">
                        제증명 발급 비용과 수령자별 구비서류를 안내해 드립니다.
                    </p>
                </div>

                <FeeTable category={CERTIFICATE_FEE_CATEGORY} />

                <RequiredDocsTable />

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-base font-bold text-foreground">
                            진료비 및 검진비 안내가 필요하신가요?
                        </p>
                        <p className="text-sm text-muted-foreground">
                            약침술, 추나요법, 탕약 및 각종 검사 비용을 확인하실 수 있습니다.
                        </p>
                    </div>
                    <Link
                        href="/fees"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-primary/90 shrink-0"
                    >
                        진료비 안내 보기
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </main>

            <Footer />
            <BottomTabBar />
        </div>
    );
}
