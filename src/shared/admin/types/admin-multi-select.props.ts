import { AdminSelectOption } from "./admin-select.props";

export interface AdminMultiSelectProps {
    value: string[];
    onChange: (value: string[]) => void;
    options: AdminSelectOption[];
    placeholder?: string;
    variant?: "standard" | "alternative";
    error?: string;
    className?: string;
    disabled?: boolean;
    isLoading?: boolean;
    isSearchable?: boolean;
}
