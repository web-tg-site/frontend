"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";

/** Удаляет куку входа и возвращает на страницу входа. */
export const logout = async () => {
    (await cookies()).delete("accessToken");
    redirect("/admin/auth");
};
