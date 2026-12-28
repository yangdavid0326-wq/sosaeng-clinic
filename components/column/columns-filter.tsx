'use client'

import { useRouter } from "next/navigation";
import { CategoryFilter } from "./category-filter";
import { COLUMN_CATEGORIES } from "@/lib/column-categories";

export function ColumnsFilter({ initialCategory }: { initialCategory: string }) {
    const router = useRouter();

    const handleCategorySelect = (category: string) => {
        if (category === "전체") {
            router.push("/columns");
        } else {
            router.push(`/columns?category=${encodeURIComponent(category)}`);
        }
    };

    return (
        <CategoryFilter
            categories={COLUMN_CATEGORIES}
            selectedCategory={initialCategory || "전체"}
            onSelectCategory={handleCategorySelect}
        />
    );
}
