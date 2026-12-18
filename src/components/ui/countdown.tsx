"use client";
import { useEffect, useState } from "react";

export function Countdown({ endsAt, compact = false }: { endsAt: string | Date; compact?: boolean }) {
  const end = new Date(endsAt).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return <span className="text-xs text-deal">Deal ends soon</span>;
  const diff = Math.max(0, end - now);
  if (diff === 0) return <span className="text-xs text-gray-500">Deal ended</span>;
  const h = Math.floor(diff / 3600_000);
  const m = Math.floor((diff % 3600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="text-xs font-medium text-deal" aria-label={`Deal ends in ${h} hours ${m} minutes`}>
      {compact ? "" : "Ends in "}
      {h > 47 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${pad(h)}:${pad(m)}:${pad(s)}`}
    </span>
  );
}
