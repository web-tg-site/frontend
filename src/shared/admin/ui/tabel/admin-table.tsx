"use client";

import { cn } from "@/shared/utils";
import type { AdminTableProps } from "../../types/admin-table.props";

/**
 * RU: Универсальный шаблон таблицы для админки.
 * RU: Используется как контейнер: передаёте columns, gridClassName, children (строки).
 * RU: При isLoading показывает скелетон, при пустом списке — emptyMessage/emptySearchMessage.
 * EN: Universal admin table template.
 * EN: Used as a container: pass columns, gridClassName, and children (rows).
 * EN: Shows skeletons on isLoading and empty state messages when there are no items.
 */
export const AdminTable = ({
    columns,
    gridClassName,
    isLoading,
    itemsCount,
    children,
    searchTerm = "",
    emptyMessage = "Список пуст",
    emptySearchMessage = "Ничего не найдено",
    minWidth = "700px",
    skeletonCount = 5,
}: AdminTableProps) => {
    const isEmpty = !isLoading && itemsCount === 0;
    const emptyText = searchTerm ? emptySearchMessage : emptyMessage;

    return (
        <div className="custom-scrollbar w-full overflow-x-auto rounded-card bg-card shadow-card">
            <div style={{ minWidth }}>
                {/* Заголовки (как project-table в OVEL CRM) */}
                <div
                    className={cn(
                        gridClassName,
                        "border-b border-line-soft px-5 py-3.5 text-[11px] font-medium tracking-[0.08em] text-muted uppercase",
                    )}
                >
                    {columns.map((col) => (
                        <div
                            key={col.header}
                            className={
                                col.align === "right" ? "text-right pr-2" : ""
                            }
                        >
                            {col.header}
                        </div>
                    ))}
                </div>

                <div className="flex flex-col divide-y divide-line-soft">
                    {isLoading
                        ? [...Array(skeletonCount)].map((_, index) => (
                              <div
                                  key={index}
                                  className={cn(
                                      gridClassName,
                                      "animate-pulse px-5 py-4",
                                  )}
                              >
                                  {columns.map((col) => (
                                      <div
                                          key={col.header}
                                          className={cn(
                                              "h-4 rounded-md bg-surface-2",
                                              col.align === "right" &&
                                                  "w-8 ml-auto",
                                          )}
                                      />
                                  ))}
                              </div>
                          ))
                        : children}
                </div>

                {isEmpty && (
                    <div className="py-12 text-center text-sm text-muted">
                        {emptyText}
                    </div>
                )}
            </div>
        </div>
    );
};
