'use client'

import Link from "next/link";
import { BookOpen, ChevronRight, FileText, Receipt } from "lucide-react";

export function ClinicGuideLinks() {
    const handleScrollToColumns = (e: React.MouseEvent<HTMLAnchorElement>) => {
        const section = document.getElementById("health-columns");
        if (section) {
            e.preventDefault();
            section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <section className="bg-white pt-10 pb-2 md:pt-12 md:pb-4">
            <div className="container max-w-7xl mx-auto px-6 md:px-12">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-5xl mx-auto">
                    <a
                        href="#health-columns"
                        onClick={handleScrollToColumns}
                        className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm transition-all hover:border-medical-blue/30 hover:shadow-md active:scale-[0.99]"
                    >
                        <div className="flex items-center gap-3.5 min-w-0">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-medical-blue/10 text-medical-blue transition-colors group-hover:bg-medical-blue group-hover:text-white">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-base md:text-[17px] font-bold text-foreground truncate">
                                    원장님의 건강칼럼
                                </p>
                                <p className="text-xs md:text-sm text-muted-foreground truncate">
                                    건강 정보 바로 보기
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-medical-blue" />
                    </a>

                    <Link
                        href="/fees"
                        className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.99]"
                    >
                        <div className="flex items-center gap-3.5 min-w-0">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-base md:text-[17px] font-bold text-foreground truncate">
                                    진료비 안내
                                </p>
                                <p className="text-xs md:text-sm text-muted-foreground truncate">
                                    진료비 및 검진비 확인하기
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                    </Link>

                    <Link
                        href="/certificates"
                        className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.99]"
                    >
                        <div className="flex items-center gap-3.5 min-w-0">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-medical-wood transition-colors group-hover:bg-medical-wood group-hover:text-white">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-base md:text-[17px] font-bold text-foreground truncate">
                                    제증명 안내
                                </p>
                                <p className="text-xs md:text-sm text-muted-foreground truncate">
                                    제증명 비용 및 구비서류 확인
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-medical-wood" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
