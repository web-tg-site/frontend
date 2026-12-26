export interface AdminPaginationProps {
    /** RU: Текущая страница (1-based). EN: Current page (1-based). */
    currentPage: number;
    /** RU: Общее количество страниц. EN: Total number of pages. */
    totalPages: number;
    /** RU: Обработчик смены страницы. EN: Page change handler. */
    onPageChange: (page: number) => void;
    /** RU: Дополнительные классы. EN: Additional CSS classes. */
    className?: string;
}
