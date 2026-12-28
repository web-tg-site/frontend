import type { Metadata } from "next";
import { AdminClients } from "@/page/admin-clients";

export const metadata: Metadata = {
  title: "Клиенты",
};

export default function Page() {
  return <AdminClients />;
}
