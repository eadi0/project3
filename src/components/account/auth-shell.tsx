import { Logo } from "@/components/ui/logo";

export function AuthShell({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center bg-white px-4 py-8">
      <div className="mb-4 rounded-md bg-navy px-3 py-1"><Logo /></div>
      <div className="w-full max-w-sm rounded-lg border border-gray-300 p-6">
        <h1 className="mb-4 text-2xl font-medium">{title}</h1>
        {children}
      </div>
      {footer && <div className="mt-6 w-full max-w-sm text-center text-sm">{footer}</div>}
    </div>
  );
}
