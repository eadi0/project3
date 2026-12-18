import type { OrderStatus } from "@prisma/client";
import { STATUS_LABEL, TIMELINE } from "@/lib/orders";
import { formatDate } from "@/lib/format";

export function OrderTimeline({ status, events }: { status: OrderStatus; events: { status: OrderStatus; createdAt: Date; note: string | null }[] }) {
  if (status === "CANCELLED" || status === "PENDING_PAYMENT") {
    return (
      <ol className="space-y-3 border-l-2 border-gray-200 pl-4 text-sm">
        {events.map((e) => (
          <li key={e.status + e.createdAt.toISOString()}>
            <b>{STATUS_LABEL[e.status]}</b> <span className="text-gray-500">— {formatDate(e.createdAt, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
            {e.note && <p className="text-xs text-gray-600">{e.note}</p>}
          </li>
        ))}
        {!events.length && <li>{STATUS_LABEL[status]}</li>}
      </ol>
    );
  }
  const reached = TIMELINE.indexOf(status === "RETURN_REQUESTED" || status === "RETURNED" ? "DELIVERED" : status);
  return (
    <div>
      <ol className="flex flex-col gap-0 sm:flex-row" aria-label="Order progress">
        {TIMELINE.map((s, i) => {
          const done = i <= reached;
          const ev = events.find((e) => e.status === s);
          return (
            <li key={s} className="relative flex flex-1 gap-3 pb-6 sm:flex-col sm:items-center sm:pb-0 sm:text-center" aria-current={i === reached ? "step" : undefined}>
              {i < TIMELINE.length - 1 && (
                <span className={`absolute left-[11px] top-6 h-full w-1 sm:left-1/2 sm:top-[11px] sm:h-1 sm:w-full ${i < reached ? "bg-success" : "bg-gray-200"}`} aria-hidden />
              )}
              <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-success text-white" : "border-2 border-gray-300 bg-white text-gray-400"}`}>{done ? "✓" : i + 1}</span>
              <span className="text-sm sm:mt-2">
                <b className={done ? "text-gray-900" : "text-gray-400"}>{STATUS_LABEL[s]}</b>
                {ev && <span className="block text-xs text-gray-500">{formatDate(ev.createdAt, { day: "numeric", month: "short" })}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      {(status === "RETURN_REQUESTED" || status === "RETURNED") && (
        <p className="mt-4 rounded bg-rose-50 p-3 text-sm text-rose-800">{STATUS_LABEL[status]}{status === "RETURNED" ? " — the refund has been processed to your original payment method." : " — we'll arrange a pickup within 2 business days."}</p>
      )}
    </div>
  );
}
