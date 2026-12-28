import type { Metadata } from "next";
import { ClientPage } from "@/page/admin-clients/client-page";

export const metadata: Metadata = {
  title: "Клиент",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ClientPage id={Number(id)} />;
}
