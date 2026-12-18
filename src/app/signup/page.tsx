import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/auth-shell";
import { SignUpForm } from "@/components/account/signup-form";
import { getSession, googleEnabled } from "@/lib/auth";

export const metadata = { title: "Create account" };

export default async function SignUpPage() {
  if (await getSession()) redirect("/");
  return (
    <AuthShell title="Create account" footer={<>Already have an account? <Link href="/signin" className="link">Sign in</Link></>}>
      <SignUpForm googleEnabled={googleEnabled} />
    </AuthShell>
  );
}
