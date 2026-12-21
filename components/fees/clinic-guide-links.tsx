import Link from "next/link";
import { ChevronRight, FileText, Receipt } from "lucide-react";

export function ClinicGuideLinks() {
    return (
        <section className="bg-white pt-10 pb-2 md:pt-12 md:pb-4">
            <div className="container max-w-7xl mx-auto px-6 md:px-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
                    <Link
                        href="/fees"
                        className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white px-6 py-4 shadow-sm transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.99]"
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-base md:text-lg font-bold text-foreground">
                                    진료비 안내
                                </p>
                                <p className="text-xs md:text-sm text-muted-foreground">
                                    진료비 및 검진비 확인하기
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                    </Link>

                    <Link
                        href="/certificates"
                        className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white px-6 py-4 shadow-sm transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.99]"
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-medical-wood transition-colors group-hover:bg-medical-wood group-hover:text-white">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-base md:text-lg font-bold text-foreground">
                                    제증명 안내
                                </p>
                                <p className="text-xs md:text-sm text-muted-foreground">
                                    제증명 비용 및 구비서류 확인
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-medical-wood" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
