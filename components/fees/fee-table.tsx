import { FeeCategory } from "@/lib/data/clinic-fees";

interface FeeTableProps {
    category: FeeCategory;
}

export function FeeTable({ category }: FeeTableProps) {
    return (
        <section className="space-y-4">
            <div className="space-y-1">
                <h2 className="text-2xl md:text-3xl font-black text-foreground flex items-center gap-3">
                    <span className="w-1.5 h-7 bg-primary rounded-full"></span>
                    {category.title}
                </h2>
                {category.description && (
                    <p className="text-sm md:text-base text-muted-foreground pl-4">
                        {category.description}
                    </p>
                )}
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b-2 border-foreground/80 bg-gray-50">
                            <th className="px-5 py-3.5 text-sm md:text-base font-bold text-foreground w-1/2 md:w-3/5">
                                항목
                            </th>
                            <th className="px-5 py-3.5 text-sm md:text-base font-bold text-foreground text-right">
                                비용
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {category.items.map((item) => (
                            <tr
                                key={item.name}
                                className="transition-colors hover:bg-gray-50/70"
                            >
                                <td className="px-5 py-4 text-sm md:text-base font-medium text-foreground">
                                    <span>{item.name}</span>
                                    {item.note && (
                                        <span className="ml-2 text-xs md:text-sm font-normal text-muted-foreground">
                                            ({item.note})
                                        </span>
                                    )}
                                </td>
                                <td className="px-5 py-4 text-sm md:text-base font-semibold text-foreground text-right whitespace-nowrap">
                                    {item.price}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
