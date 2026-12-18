"use client";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useToast } from "@/components/ui/toast";
import type { AdminState } from "@/app/admin/actions";

export function AdminForm({ action, children, submitLabel, className = "space-y-3", reset = false, danger = false }: { action: (s: AdminState, f: FormData) => Promise<AdminState>; children: React.ReactNode; submitLabel: string; className?: string; reset?: boolean; danger?: boolean }) {
  const [state, formAction] = useActionState(action, {});
  const { toast } = useToast();
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && state.message) {
      toast(state.message);
      if (reset) ref.current?.reset();
    }
  }, [state, toast, reset]);
  return (
    <form ref={ref} action={formAction} className={className}>
      {children}
      {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
      <Submit label={submitLabel} danger={danger} />
    </form>
  );
}

function Submit({ label, danger }: { label: string; danger: boolean }) {
  const { pending } = useFormStatus();
  return <button className={danger ? "btn-danger" : "btn-primary"} disabled={pending}>{pending ? "Saving…" : label}</button>;
}

export function ConfirmButton({ children, message, className = "text-red-600 hover:underline", name, value }: { children: React.ReactNode; message: string; className?: string; name?: string; value?: string }) {
  return (
    <button name={name} value={value} className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
