"use client";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";

export function DeleteProductButton({ id, title, redirectTo }: { id: string; title: string; redirectTo?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  return (
    <button
      className="text-red-600 hover:underline"
      onClick={async () => {
        if (!confirm(`Delete "${title}"? Products that have been ordered will be hidden instead of deleted.`)) return;
        const r = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
        const d = await r.json();
        if (!r.ok) return toast(d.error ?? "Could not delete the product.", "error");
        toast(d.hidden ? "Product hidden (it has existing orders)" : "Product deleted", "info");
        if (redirectTo) router.push(redirectTo);
        router.refresh();
      }}
    >
      Delete
    </button>
  );
}
