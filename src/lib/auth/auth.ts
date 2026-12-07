
import "server-only";

import bcrypt from "bcryptjs";

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminEmail || !passwordHash) {
    throw new Error("Admin credentials are not configured.");
  }

  const emailMatches =
    email.trim().toLowerCase() === adminEmail;

  // Always perform the password comparison, even if the email is incorrect.
  const passwordMatches = await bcrypt.compare(
    password,
    passwordHash
  );

  return emailMatches && passwordMatches;
}
