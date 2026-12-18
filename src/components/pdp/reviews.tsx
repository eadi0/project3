"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Stars } from "@/components/ui/stars";
import { ProductImg } from "@/components/ui/product-img";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/format";

type Review = { id: string; rating: number; title: string; body: string; images: string[]; helpful: number; verified: boolean; createdAt: string; user: { name: string } };

export function Reviews({ productId, rating, count, breakdown, reviews, canReview, hasReviewed, slug }: {
  productId: string; rating: number; count: number; breakdown: number[]; reviews: Review[]; canReview: boolean; hasReviewed: boolean; slug: string;
}) {
  const { status } = useSession();
  const { toast } = useToast();
  const router = useRouter();
  const [voted, setVoted] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  async function helpful(id: string) {
    if (status !== "authenticated") return router.push(`/signin?callbackUrl=/product/${slug}`);
    const r = await fetch(`/api/reviews/${id}/helpful`, { method: "POST" });
    const d = await r.json();
    if (!r.ok) return toast(d.error ?? "Could not record your vote.", "error");
    setVoted((v) => ({ ...v, [id]: d.helpful }));
    toast("Thank you for your feedback.");
  }

  const shown = filter ? reviews.filter((r) => r.rating === filter) : reviews;
  return (
    <section id="reviews" className="grid gap-8 border-t pt-6 lg:grid-cols-[300px_1fr]" aria-labelledby="reviews-h">
      <div>
        <h2 id="reviews-h" className="text-xl font-bold">Customer reviews</h2>
        <div className="mt-2 flex items-center gap-2">
          <Stars rating={rating} size={20} />
          <span className="text-lg">{rating.toFixed(1)} out of 5</span>
        </div>
        <p className="text-sm text-gray-600">{count.toLocaleString("en-IN")} global ratings</p>
        <div className="mt-4 space-y-2">
          {[5, 4, 3, 2, 1].map((s) => {
            const pct = count ? Math.round((breakdown[s - 1] / count) * 100) : 0;
            return (
              <button key={s} onClick={() => setFilter(filter === s ? null : s)} className={`flex w-full items-center gap-2 text-sm ${filter === s ? "font-bold" : ""} text-link hover:text-deal`}>
                <span className="w-12 text-left">{s} star</span>
                <span className="h-5 flex-1 overflow-hidden rounded border border-gray-300 bg-gray-100">
                  <span className="block h-full bg-accent" style={{ width: `${pct}%` }} />
                </span>
                <span className="w-10 text-right">{pct}%</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6 border-t pt-4">
          <h3 className="font-bold">Review this product</h3>
          <p className="mb-3 text-sm text-gray-600">Share your thoughts with other customers</p>
          {status !== "authenticated" ? (
            <Link href={`/signin?callbackUrl=/product/${slug}%23reviews`} className="btn-secondary w-full">Sign in to write a review</Link>
          ) : hasReviewed ? (
            <p className="text-sm text-success">✓ You have reviewed this product. Thank you!</p>
          ) : canReview ? (
            <button className="btn-secondary w-full" onClick={() => setShowForm(true)}>Write a product review</button>
          ) : (
            <p className="rounded bg-gray-100 p-3 text-sm text-gray-700">Only verified buyers can review this product. Reviews are enabled once your order is delivered.</p>
          )}
        </div>
      </div>
      <div>
        {showForm && <ReviewForm productId={productId} onDone={() => { setShowForm(false); router.refresh(); }} />}
        <h3 className="mb-3 text-lg font-bold">{filter ? `${filter}-star reviews` : "Top reviews"}</h3>
        {!shown.length && <p className="text-sm text-gray-600">No reviews yet. Be the first to review this product.</p>}
        <ul className="space-y-6">
          {shown.map((r) => (
            <li key={r.id}>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 font-bold text-gray-600" aria-hidden>{r.user.name[0]}</span>
                {r.user.name}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <Stars rating={r.rating} />
                <span className="text-sm font-bold">{r.title}</span>
              </div>
              <p className="text-xs text-gray-500">Reviewed in India on {formatDate(r.createdAt)}</p>
              {r.verified && <p className="text-xs font-bold text-deal">Verified Purchase</p>}
              <p className="mt-1 whitespace-pre-line text-sm text-gray-800">{r.body}</p>
              {r.images.length > 0 && (
                <div className="mt-2 flex gap-2">
                  {r.images.map((img) => (
                    <div key={img} className="relative h-20 w-20 overflow-hidden rounded border bg-white">
                      <ProductImg src={img} alt="Customer review photo" sizes="80px" />
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-2 flex items-center gap-3 text-xs text-gray-600">
                <span>{(voted[r.id] ?? r.helpful)} people found this helpful</span>
                <button onClick={() => helpful(r.id)} disabled={r.id in voted} className="btn-secondary !px-4 !py-1 text-xs">
                  {r.id in voted ? "Thanks!" : "Helpful"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ReviewForm({ productId, onDone }: { productId: string; onDone: () => void }) {
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    if (images.length >= 4) return;
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const d = await r.json();
    if (!r.ok) return setError(d.error ?? "Upload failed.");
    setImages((x) => [...x, d.url]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, rating, title, body, images }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setError(d.error ?? "Could not submit your review.");
    toast("Thank you! Your review has been published.");
    onDone();
  }

  return (
    <form onSubmit={submit} className="mb-8 space-y-3 rounded-lg border p-4">
      <h3 className="font-bold">Write a review</h3>
      <div role="radiogroup" aria-label="Overall rating" className="flex gap-1 text-3xl">
        {[1, 2, 3, 4, 5].map((s) => (
          <button key={s} type="button" role="radio" aria-checked={rating === s} aria-label={`${s} star${s > 1 ? "s" : ""}`} onClick={() => setRating(s)} className={s <= rating ? "text-accent" : "text-gray-300"}>★</button>
        ))}
      </div>
      <div>
        <label className="label" htmlFor="rv-title">Add a headline</label>
        <input id="rv-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What's most important to know?" maxLength={120} />
      </div>
      <div>
        <label className="label" htmlFor="rv-body">Add a written review</label>
        <textarea id="rv-body" className="input min-h-28" value={body} onChange={(e) => setBody(e.target.value)} placeholder="What did you like or dislike? How did you use this product?" maxLength={3000} />
      </div>
      <div>
        <label className="label" htmlFor="rv-photo">Add photos (optional, up to 4)</label>
        <input id="rv-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="text-sm" />
        <div className="mt-2 flex gap-2">
          {images.map((src) => (
            <div key={src} className="relative h-16 w-16 overflow-hidden rounded border">
              <ProductImg src={src} alt="Your review photo" sizes="64px" />
            </div>
          ))}
        </div>
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button className="btn-primary" disabled={busy}>{busy ? "Submitting…" : "Submit review"}</button>
    </form>
  );
}
