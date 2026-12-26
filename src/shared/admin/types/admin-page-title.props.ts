import { ReactNode } from "react";

export interface AdminPageTitleProps {
    title: string;
    /** RU: Короткое пояснение под заголовком. */
    description?: ReactNode;
    className?: string;
}
