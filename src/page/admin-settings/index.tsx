import { AccountSettings } from "@/features/account";
import { AdminPageHeader } from "@/shared/admin";
import { SettingsTabs } from "@/widgets/settings-tabs";

export const AdminSettings = () => (
    <div>
        <AdminPageHeader title="Настройки" />
        <SettingsTabs />
        <AccountSettings />
    </div>
);
