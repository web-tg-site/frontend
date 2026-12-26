"use client";

import { cn } from "@/shared/utils";
import type { AdminPaginationProps } from "../types/admin-pagination.props";

const DEFAULT_PAGE_SIZE = 9;

/**
 * RU: Формирует массив номеров страниц: 1 2 3 ... 8 9 10 или 1 ... 4 5 6 ... 10
 * EN: Builds page number arrays like 1 2 3 ... 8 9 10 or 1 ... 4 5 6 ... 10.
 */
function getPageNumbers(
    currentPage: number,
    totalPages: number,
): (number | "ellipsis")[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "ellipsis")[] = [];
    const left = Math.max(2, currentPage - 1);
    const right = Math.min(totalPages - 1, currentPage + 1);

    pages.push(1);
    if (left > 2) pages.push("ellipsis");
    for (let i = left; i <= right; i++) {
        if (i !== 1 && i !== totalPages) pages.push(i);
    }
    if (right < totalPages - 1) pages.push("ellipsis");
    if (totalPages > 1) pages.push(totalPages);
    return pages;
}

/**
 * RU: Пагинация для админ-таблиц.
 * RU: Скрывается при totalPages <= 1.
 * EN: Pagination for admin tables.
 * EN: Hidden when totalPages <= 1.
 */
export const AdminPagination = ({
    currentPage,
    totalPages,
    onPageChange,
    className,
}: AdminPaginationProps) => {
    if (totalPages <= 1) return null;

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    return (
        <div
            className={cn(
                "flex items-center justify-center gap-1.5 pt-6 pb-2",
                className,
            )}
        >
            {pageNumbers.map((page, index) =>
                page === "ellipsis" ? (
                    <span
                        key={`ellipsis-${index}`}
                        className="px-2 text-muted select-none"
                    >
                        ...
                    </span>
                ) : (
                    <button
                        key={page}
                        type="button"
                        onClick={() => onPageChange(page)}
                        className={cn(
                            "h-9 min-w-9 cursor-pointer rounded-full px-2.5 text-[13px] font-medium transition duration-200 ease-press active:scale-95",
                            currentPage === page
                                ? "bg-ink text-on-ink shadow-press"
                                : "bg-card text-muted shadow-card hover:text-ink",
                        )}
                    >
                        {page}
                    </button>
                ),
            )}
        </div>
    );
};

export { DEFAULT_PAGE_SIZE as ADMIN_PAGINATION_PAGE_SIZE };
