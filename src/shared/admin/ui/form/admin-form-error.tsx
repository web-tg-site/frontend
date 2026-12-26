import { AdminFormErrorProps } from "../../types/admin-form-error.props";

/**
 * RU: Компонент вывода ошибки формы в админ-панели.
 * EN: Form error display component for admin UI.
 */
export const AdminFormError = ({ error }: AdminFormErrorProps) => {
    return (
        <div className="rounded-xl bg-danger-soft px-4 py-2.5 text-sm font-medium text-danger">
            {error}
        </div>
    );
};
