export interface AdminFileUploadProps {
    className?: string;
    /** RU: Текст-плейсхолдер (например: "Загрузить аватарку"). EN: Placeholder text (e.g. "Upload avatar"). */
    placeholder?: string;
    /** RU: Типы файлов (по умолчанию "image/*"). EN: Accepted file types (default "image/*"). */
    accept?: string;
    /** RU: Вариант дизайна (как в AdminInput). EN: Visual variant (same as AdminInput). */
    variant?: "standard" | "alternative";
    /** RU: Текст ошибки. EN: Error text. */
    error?: string;
    /** RU: Текущий выбранный файл (для управляемого компонента). EN: Current selected file (for controlled mode). */
    value?: File | string | null;
    /** RU: Колбек при изменении файла. EN: Callback fired on file change. */
    onChange?: (file: File | null) => void;
    name?: string;
    disabled?: boolean;
}
