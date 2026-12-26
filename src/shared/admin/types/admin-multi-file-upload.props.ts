export interface AdminMultiFileUploadProps {
    className?: string;
    /** RU: Текст-плейсхолдер для кнопки добавления. EN: Placeholder text for the add button. */
    placeholder?: string;
    /** RU: Типы файлов (по умолчанию "image/*"). EN: Accepted file types (default "image/*"). */
    accept?: string;
    /** RU: Вариант дизайна. EN: Visual variant. */
    variant?: "standard" | "alternative";
    /** RU: Текст ошибки. EN: Error text. */
    error?: string;
    /** RU: Текущий список файлов/URL (File — новые, string — существующие URL). EN: Current files/URLs list (File for new, string for existing URL). */
    value?: (File | string)[];
    /** RU: Колбек при изменении списка. EN: Callback on list change. */
    onChange?: (files: (File | string)[]) => void;
    name?: string;
    disabled?: boolean;
    /** RU: Максимальное количество изображений (0 = без ограничений). EN: Maximum number of images (0 = unlimited). */
    maxFiles?: number;
}
