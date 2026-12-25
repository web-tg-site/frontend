import type { Metadata } from "next";
import LandingPage from "@/page/landing";

export const metadata: Metadata = {
    alternates: { canonical: "/" },
};

export default function Home() {
    return (
        <LandingPage />
    )
}
