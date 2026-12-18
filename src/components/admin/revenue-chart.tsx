import { formatINR } from "@/lib/format";

/** Dependency-free SVG bar chart of daily revenue. */
export function RevenueChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const W = 700, H = 220, pad = 30;
  const bw = (W - pad) / data.length;
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 30}`} className="w-full" role="img" aria-label="Daily revenue for the last 14 days">
        {ticks.map((t) => {
          const y = H - (t / max) * (H - 10);
          return (
            <g key={t}>
              <line x1={pad} x2={W} y1={y} y2={y} stroke="#e5e7eb" />
              <text x={pad - 4} y={y + 4} fontSize="10" textAnchor="end" fill="#6b7280">{t >= 1000 ? `${Math.round(t / 1000)}k` : t}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * (H - 10);
          const x = pad + i * bw + bw * 0.15;
          return (
            <g key={d.label}>
              <rect x={x} y={H - h} width={bw * 0.7} height={Math.max(h, d.value ? 2 : 0)} rx="3" fill="#FF9900">
                <title>{`${d.label}: ${formatINR(d.value)}`}</title>
              </rect>
              <text x={x + bw * 0.35} y={H + 16} fontSize="10" textAnchor="middle" fill="#6b7280">{d.label}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        {data.map((d) => `${d.label}: ${formatINR(d.value)}`).join(", ")}
      </figcaption>
    </figure>
  );
}
