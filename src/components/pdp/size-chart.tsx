// Size charts for fashion and footwear, chosen from the product's size labels. Sample measurements for the demo store.

type Chart = { head: string[]; rows: string[][]; note: string };

const CLOTHING: Record<string, string[]> = {
  XS: ["34", "28", "26"], S: ["36", "30", "27"], M: ["38", "32", "28"], L: ["40", "34", "29"], XL: ["42", "36", "30"], XXL: ["44", "38", "31"],
};

function chartFor(sizes: string[]): Chart | null {
  if (sizes.every((s) => s in CLOTHING))
    return { head: ["Size", "Chest (in)", "Waist (in)", "Length (in)"], rows: sizes.map((s) => [s, ...CLOTHING[s]]), note: "Measure around the fullest part of your chest, keeping the tape horizontal." };
  if (sizes.every((s) => /^UK \d+$/.test(s)))
    return {
      head: ["UK", "EU", "US", "Foot length (cm)"],
      rows: sizes.map((s) => {
        const uk = Number(s.slice(3));
        return [String(uk), String(uk + 33), String(uk + 1), (uk * 0.85 + 19.2).toFixed(1)];
      }),
      note: "Measure from your heel to your longest toe. If you're between sizes, choose the larger size.",
    };
  if (sizes.every((s) => /^\d{2}$/.test(s)))
    return { head: ["Size", "Waist (in)", "Hip (in)"], rows: sizes.map((s) => [s, s, String(Number(s) + 8)]), note: "Measure around your natural waistline, just above the belly button." };
  if (sizes.every((s) => /^\d+-\d+ (Y|M)$/.test(s)))
    return {
      head: ["Age", "Height (cm)", "Chest (in)"],
      rows: sizes.map((s) => {
        const [a, unit] = [Number(s.split("-")[0]), s.endsWith("M") ? "M" : "Y"];
        const years = unit === "M" ? a / 12 : a;
        return [s.replace(" Y", " years").replace(" M", " months"), String(Math.round(60 + years * 8)), String(Math.round(17 + years * 0.9))];
      }),
      note: "Sizes are based on average heights. For a relaxed fit, choose one size up.",
    };
  return null;
}

export function hasSizeChart(sizes: string[]) {
  return sizes.length > 0 && chartFor(sizes) !== null;
}

export function SizeChart({ sizes }: { sizes: string[] }) {
  const chart = chartFor(sizes);
  if (!chart) return null;
  return (
    <details className="text-sm">
      <summary className="link cursor-pointer select-none">📏 Size chart</summary>
      <div className="mt-2 overflow-x-auto rounded-md border">
        <table className="w-full text-left text-xs">
          <thead className="bg-gray-50">
            <tr>{chart.head.map((h) => <th key={h} scope="col" className="px-2 py-1.5 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {chart.rows.map((r) => (
              <tr key={r[0]} className="border-t">{r.map((c, i) => <td key={i} className="px-2 py-1.5">{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-gray-600">{chart.note}</p>
    </details>
  );
}
