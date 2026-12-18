import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/auth-shell";
import { SignInForm } from "@/components/account/signin-form";
import { getSession, googleEnabled } from "@/lib/auth";

export const metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (await getSession()) redirect("/");
  return (
    <AuthShell
      title="Sign in"
      footer={
        <>
          <div className="mb-3 flex items-center gap-2 text-xs text-gray-500"><hr className="flex-1" /> New to Dukan? <hr className="flex-1" /></div>
          <Link href="/signup" className="btn-secondary w-full">Create your Dukan account</Link>
        </>
      }
    >
      <Suspense>
        <SignInForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}
