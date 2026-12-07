
"use server";

import { redirect } from "next/navigation";
import { authenticateAdmin } from "@/lib/auth/auth";
import { createSession } from "@/lib/auth/session";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/admin/login?error=invalid");
  }

  const isValid = await authenticateAdmin(email, password);

  if (!isValid) {
    redirect("/admin/login?error=invalid");
  }

  await createSession();
  redirect("/admin");
}
