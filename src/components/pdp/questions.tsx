"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/format";

type Q = { id: string; text: string; answer: string | null; answeredAt: string | null; createdAt: string };

export function Questions({ productId, questions, slug }: { productId: string; questions: Q[]; slug: string }) {
  const { status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (status !== "authenticated") return router.push(`/signin?callbackUrl=/product/${slug}`);
    setBusy(true);
    setError("");
    const r = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, text }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setError(d.error ?? "Could not post your question.");
    setText("");
    toast("Your question has been posted. We'll notify you when it's answered.");
    router.refresh();
  }

  const shown = questions.filter((q) => !filter || q.text.toLowerCase().includes(filter.toLowerCase()) || q.answer?.toLowerCase().includes(filter.toLowerCase()));
  return (
    <section className="border-t pt-6" aria-labelledby="qa-h">
      <h2 id="qa-h" className="mb-3 text-xl font-bold">Customer questions &amp; answers</h2>
      <input className="input mb-4 max-w-lg" placeholder="Have a question? Search for answers" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Search questions" />
      <ul className="space-y-4">
        {shown.map((q) => (
          <li key={q.id} className="text-sm">
            <p><b>Question:</b> <span className="text-link">{q.text}</span></p>
            {q.answer ? (
              <p className="mt-1"><b>Answer:</b> {q.answer} <span className="text-xs text-gray-500">— Dukan Support, {formatDate(q.answeredAt!)}</span></p>
            ) : (
              <p className="mt-1 text-gray-500">Not answered yet. Asked on {formatDate(q.createdAt)}.</p>
            )}
          </li>
        ))}
        {!shown.length && <li className="text-sm text-gray-600">No questions found.</li>}
      </ul>
      <form onSubmit={ask} className="mt-5 max-w-lg space-y-2">
        <label htmlFor="q-text" className="label">Don&apos;t see the answer you&apos;re looking for?</label>
        <textarea id="q-text" className="input" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a question about this product" maxLength={500} />
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button className="btn-secondary" disabled={busy}>{busy ? "Posting…" : "Post your question"}</button>
      </form>
    </section>
  );
}
