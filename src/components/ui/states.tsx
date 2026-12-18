import Link from "next/link";

export function EmptyState({ icon = "🛍️", title, message, action }: { icon?: string; title: string; message?: string; action?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg bg-white px-6 py-14 text-center">
      <div className="mb-3 text-5xl" aria-hidden>{icon}</div>
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      {message && <p className="mt-2 max-w-md text-sm text-gray-600">{message}</p>}
      {action && (
        <Link href={action.href} className="btn-primary mt-5">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
      <span aria-hidden>⚠️ </span>{message}
    </div>
  );
}
