
import { login } from "./actions";
import { LockKeyhole, Store } from "lucide-react";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({
  searchParams,
}: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <Store size={25} />
        </div>

        <p className="admin-login-eyebrow">
          APNA PATTAL BHANDAR
        </p>

        <h1>Welcome back</h1>
        <p className="admin-login-description">
          Sign in to manage your store.
        </p>

        {error === "invalid" && (
          <div className="admin-login-error">
            Incorrect email or password. Please try again.
          </div>
        )}

        <form action={login} className="admin-login-form">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="username"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button type="submit">
            <LockKeyhole size={17} />
            Sign in
          </button>
        </form>

        <p className="admin-login-footer">
          Authorized administrator access only
        </p>
      </div>
    </main>
  );
}
