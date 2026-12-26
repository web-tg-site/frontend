import type { Metadata } from "next";
import { Onest } from "next/font/google";
import "@/shared/styles/admin.css";
import { AdminProviders } from "@/shared/providers/admin-providers";
import { AdminShell } from "@/widgets/admin-shell";
import { THEME_BOOTSTRAP_SCRIPT } from "@/shared/lib/theme/config";

const onest = Onest({
    subsets: ["latin", "cyrillic"],
    variable: "--font-onest",
    display: "swap",
});

export const metadata: Metadata = {
    title: {
        template: "%s | SWAY Media",
        default: "SWAY Media: управление",
    },
    robots: { index: false, follow: false },
    icons: { icon: "/favicon-32x32.png", apple: "/apple-touch-icon.png" },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="ru" className={onest.variable} suppressHydrationWarning>
            <head>
                {/* Тема ставится до первой отрисовки, иначе экран мигает */}
                <script
                    dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }}
                />
            </head>
            <body className="min-h-screen bg-background antialiased">
                <AdminProviders>
                    <AdminShell>{children}</AdminShell>
                </AdminProviders>
            </body>
        </html>
    );
}
