"use client";
import { useEffect, useState } from "react";
import { AddressForm, type Address } from "@/components/checkout/address-form";
import { AccountCrumb } from "@/components/account/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

export default function AddressesPage() {
  const { toast } = useToast();
  const [list, setList] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [error, setError] = useState("");

  const load = () =>
    fetch("/api/addresses")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setList(d.addresses))
      .catch(() => setError("Could not load your addresses. Please refresh the page."));
  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!confirm("Remove this address?")) return;
    const r = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    if (!r.ok) return toast("Could not remove the address.", "error");
    toast("Address removed", "info");
    load();
  }
  async function makeDefault(a: Address) {
    const r = await fetch(`/api/addresses/${a.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...a, line2: a.line2 ?? "", landmark: a.landmark ?? "", isDefault: true }) });
    if (!r.ok) return toast("Could not update the address.", "error");
    toast("Default address updated");
    load();
  }

  return (
    <div>
      <AccountCrumb items={[["Your Addresses"]]} />
      <h1 className="mb-4 text-2xl font-medium sm:text-3xl">Your Addresses</h1>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      {editing ? (
        <div className="max-w-xl rounded-lg border bg-white p-4">
          <h2 className="mb-3 text-lg font-bold">{editing === "new" ? "Add a new address" : "Edit your address"}</h2>
          <AddressForm
            initial={editing === "new" ? undefined : editing}
            submitLabel={editing === "new" ? "Add address" : "Update address"}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              toast(editing === "new" ? "Address added" : "Address updated");
              setEditing(null);
              load();
            }}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <button onClick={() => setEditing("new")} className="flex min-h-48 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-400 bg-white text-gray-600 hover:bg-gray-50">
            <span className="text-4xl" aria-hidden>+</span>
            <span className="text-lg font-bold">Add address</span>
          </button>
          {list === null && !error && [1, 2].map((i) => <Skeleton key={i} className="min-h-48" />)}
          {list?.map((a) => (
            <div key={a.id} className="flex min-h-48 flex-col rounded-lg border border-gray-300 bg-white p-4 text-sm">
              {a.isDefault && <p className="-mx-4 -mt-4 mb-3 rounded-t-lg border-b px-4 py-1 text-xs text-gray-600">Default address</p>}
              <p className="font-bold">{a.fullName}</p>
              <p>{a.line1}</p>
              {a.line2 && <p>{a.line2}</p>}
              {a.landmark && <p>{a.landmark}</p>}
              <p>{a.city}, {a.state} {a.pincode}</p>
              <p>Phone: {a.mobile}</p>
              <div className="mt-auto flex gap-2 pt-3 text-xs">
                <button className="link" onClick={() => setEditing(a)}>Edit</button>|
                <button className="link" onClick={() => remove(a.id)}>Remove</button>
                {!a.isDefault && <>|<button className="link" onClick={() => makeDefault(a)}>Set as default</button></>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
