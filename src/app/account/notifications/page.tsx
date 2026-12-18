import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AccountCrumb } from "@/components/account/breadcrumb";
import { ActionForm } from "@/components/account/action-form";
import { updateNotifications } from "../actions";

export const metadata = { title: "Notification preferences" };

export default async function NotificationsPage() {
  const s = await getSession();
  const u = await prisma.user.findUniqueOrThrow({ where: { id: s!.user.id } });
  const opt = (name: string, label: string, desc: string, checked: boolean) => (
    <label className="flex cursor-pointer items-start gap-3 rounded-md border p-3">
      <input type="checkbox" name={name} defaultChecked={checked} className="mt-1 h-4 w-4 accent-link" />
      <span><b className="text-sm">{label}</b><span className="block text-xs text-gray-600">{desc}</span></span>
    </label>
  );
  return (
    <div className="max-w-xl">
      <AccountCrumb items={[["Notification preferences"]]} />
      <h1 className="mb-4 text-2xl font-medium sm:text-3xl">Notification preferences</h1>
      <div className="rounded-lg border bg-white p-4">
        <ActionForm action={updateNotifications} submitLabel="Save preferences">
          {opt("orderEmail", "Order updates by email", "Order confirmation, shipping and delivery updates.", u.notifyOrderEmail)}
          {opt("offers", "Deals & recommendations", "Personalised offers, price drops on your Wishlist and new arrivals.", u.notifyOffers)}
          {opt("sms", "SMS alerts", "Delivery-day text messages to your mobile number.", u.notifySms)}
        </ActionForm>
      </div>
    </div>
  );
}
