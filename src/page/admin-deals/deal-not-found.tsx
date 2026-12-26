import Link from "next/link";
import { AdminEmptyState } from "@/shared/admin";

export const DealNotFound = () => (
    <AdminEmptyState
        title="Сделка недоступна"
        description="Её удалили или она закреплена за другим менеджером."
        action={
            <Link
                href="/admin/deals"
                className="text-[13px] font-medium text-accent hover:underline"
            >
                Ко всем сделкам
            </Link>
        }
    />
);
