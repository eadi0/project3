import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AccountCrumb } from "@/components/account/breadcrumb";
import { ActionForm } from "@/components/account/action-form";
import { updateProfile, changePassword } from "../actions";

export const metadata = { title: "Login & security" };

export default async function ProfilePage() {
  const s = await getSession();
  const u = await prisma.user.findUniqueOrThrow({ where: { id: s!.user.id } });
  return (
    <div className="max-w-xl space-y-5">
      <AccountCrumb items={[["Login & security"]]} />
      <h1 className="text-2xl font-medium sm:text-3xl">Login &amp; security</h1>
      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 font-bold">Profile</h2>
        <ActionForm action={updateProfile} submitLabel="Save changes">
          <div><label htmlFor="name" className="label">Name</label><input id="name" name="name" className="input" defaultValue={u.name} required /></div>
          <div><label htmlFor="email" className="label">Email</label><input id="email" className="input bg-gray-100" value={u.email} disabled /><p className="mt-1 text-xs text-gray-500">Contact support to change your email address.</p></div>
          <div><label htmlFor="phone" className="label">Mobile number</label><input id="phone" name="phone" inputMode="numeric" maxLength={10} className="input" defaultValue={u.phone ?? ""} placeholder="10-digit mobile number" /></div>
        </ActionForm>
      </section>
      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 font-bold">{u.passwordHash ? "Change password" : "Create a password"}</h2>
        <ActionForm action={changePassword} submitLabel={u.passwordHash ? "Change password" : "Create password"} resetOnSuccess>
          {u.passwordHash && <div><label htmlFor="current" className="label">Current password</label><input id="current" name="current" type="password" autoComplete="current-password" className="input" /></div>}
          <div><label htmlFor="next" className="label">New password</label><input id="next" name="next" type="password" autoComplete="new-password" className="input" /><p className="mt-1 text-xs text-gray-500">At least 8 characters, with a letter and a number.</p></div>
          <div><label htmlFor="confirm" className="label">Re-enter new password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" className="input" /></div>
        </ActionForm>
      </section>
    </div>
  );
}
