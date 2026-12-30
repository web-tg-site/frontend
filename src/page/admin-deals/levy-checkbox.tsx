"use client";

import { CircleHelp } from "lucide-react";
import { AdminCheckbox, AdminTooltip } from "@/shared/admin";
import { cn } from "@/shared/utils";

const LEVY_HINT = `Обязательный сбор за интернет-рекламу для российской аудитории (закон «О рекламе», ст. 18.1). Платится раз в квартал через Роскомнадзор.

Ставьте галочку, если по этой РК сбор платим мы: CRM вычтет его из прибыли по ставке из настроек финансов.

С чего считается: при договоре услуг со всей оплаты клиента, при агентском только с нашего вознаграждения.

Снимите, если сбор платит площадка или клиент. Не уверены — оставьте и уточните у Миши.`;

interface LevyCheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    className?: string;
}

/** Галочка «рекламный сбор» с подсказкой, что это за сбор. */
export const LevyCheckbox = ({
    checked,
    onChange,
    className,
}: LevyCheckboxProps) => (
    <div className={cn("flex items-center gap-2", className)}>
        <AdminCheckbox
            label="С РК платим рекламный сбор"
            checked={checked}
            onChange={onChange}
        />
        <AdminTooltip text={LEVY_HINT} multiline>
            <button
                type="button"
                aria-label="Что такое рекламный сбор"
                className="flex h-7 w-7 cursor-help items-center justify-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/8"
            >
                <CircleHelp size={18} strokeWidth={2} />
            </button>
        </AdminTooltip>
    </div>
);
