import { Info } from "lucide-react";
import {
    REQUIRED_DOCUMENT_NOTICES,
    REQUIRED_DOCUMENT_ROWS,
} from "@/lib/data/clinic-fees";

export function RequiredDocsTable() {
    return (
        <section className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-black text-foreground flex items-center gap-3">
                <span className="w-1.5 h-7 bg-primary rounded-full"></span>
                발급 시 구비서류
            </h2>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b-2 border-foreground/80 bg-gray-50">
                            <th className="px-5 py-3.5 text-sm md:text-base font-bold text-foreground w-1/3 md:w-[30%] text-center md:text-left">
                                수령자
                            </th>
                            <th className="px-5 py-3.5 text-sm md:text-base font-bold text-foreground text-center md:text-left">
                                구비서류
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {REQUIRED_DOCUMENT_ROWS.map((row) => (
                            <tr
                                key={row.recipient.join("-")}
                                className="align-top transition-colors hover:bg-gray-50/70"
                            >
                                <td className="px-5 py-5 text-sm md:text-base font-semibold text-foreground">
                                    <div className="space-y-1 leading-relaxed">
                                        {row.recipient.map((line) => (
                                            <p key={line}>{line}</p>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-5 py-5 text-sm md:text-base text-foreground/90">
                                    <ul className="space-y-1.5 leading-relaxed">
                                        {row.documents.map((doc) => (
                                            <li key={doc} className="flex items-start gap-2">
                                                {row.documents.length > 1 && (
                                                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-foreground/60" />
                                                )}
                                                <span>{doc}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 md:p-5">
                <div className="flex items-start gap-2.5 text-xs md:text-sm text-muted-foreground leading-relaxed">
                    <Info className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground/80" />
                    <ul className="space-y-1">
                        {REQUIRED_DOCUMENT_NOTICES.map((notice) => (
                            <li key={notice}>· {notice}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
