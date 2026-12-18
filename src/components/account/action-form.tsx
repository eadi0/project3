"use client";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useToast } from "@/components/ui/toast";
import type { ActionState } from "@/app/account/actions";

export function ActionForm({ action, children, submitLabel, resetOnSuccess = false }: { action: (s: ActionState, f: FormData) => Promise<ActionState>; children: React.ReactNode; submitLabel: string; resetOnSuccess?: boolean }) {
  const [state, formAction] = useActionState(action, {});
  const { toast } = useToast();
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && state.message) {
      toast(state.message);
      if (resetOnSuccess) ref.current?.reset();
    }
  }, [state, toast, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className="space-y-3">
      {children}
      {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
      <Submit label={submitLabel} />
    </form>
  );
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="btn-yellow" disabled={pending}>{pending ? "Saving…" : label}</button>;
}
