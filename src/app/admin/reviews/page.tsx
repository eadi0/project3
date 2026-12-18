import Link from "next/link";
import type { ReviewStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { AdminHeader } from "@/components/admin/ui";
import { Stars } from "@/components/ui/stars";
import { ConfirmButton } from "@/components/admin/admin-form";
import { moderateReview, answerQuestion } from "../actions";

export const metadata = { title: "Reviews & Q&A" };
export const dynamic = "force-dynamic";

export default async function AdminReviews({ searchParams }: { searchParams: Promise<{ tab?: string; status?: string }> }) {
  const sp = await searchParams;
  const tab = sp.tab === "questions" ? "questions" : "reviews";
  const status = (["PENDING", "APPROVED", "REJECTED"].includes(sp.status ?? "") ? sp.status : undefined) as ReviewStatus | undefined;
  const [reviews, questions] = await Promise.all([
    tab === "reviews" ? prisma.review.findMany({ where: status ? { status } : {}, orderBy: [{ rating: "asc" }, { createdAt: "desc" }], take: 60, include: { user: { select: { name: true } }, product: { select: { title: true, slug: true } } } }) : [],
    tab === "questions" ? prisma.question.findMany({ orderBy: [{ answeredAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }], take: 60, include: { product: { select: { title: true, slug: true } }, user: { select: { name: true } } } }) : [],
  ]);
  const tabCls = (on: boolean) => `border-b-2 pb-2 ${on ? "border-accent font-bold" : "border-transparent text-link"}`;
  return (
    <div>
      <AdminHeader title="Reviews & Q&A" />
      <nav className="mb-4 flex gap-4 border-b text-sm">
        <Link href="/admin/reviews" className={tabCls(tab === "reviews")}>Reviews</Link>
        <Link href="/admin/reviews?tab=questions" className={tabCls(tab === "questions")}>Customer questions</Link>
      </nav>
      {tab === "reviews" ? (
        <>
          <div className="mb-3 flex gap-2 text-sm">
            {[["", "All"], ["APPROVED", "Published"], ["REJECTED", "Hidden"], ["PENDING", "Pending"]].map(([k, l]) => (
              <Link key={k} href={`/admin/reviews${k ? `?status=${k}` : ""}`} className={`rounded-full px-3 py-1 ${(status ?? "") === k ? "bg-navy text-white" : "bg-white"}`}>{l}</Link>
            ))}
          </div>
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="card text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2"><Stars rating={r.rating} /><b>{r.title}</b></div>
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${r.status === "APPROVED" ? "bg-green-100 text-green-800" : r.status === "REJECTED" ? "bg-gray-200" : "bg-amber-100"}`}>{r.status === "APPROVED" ? "Published" : r.status === "REJECTED" ? "Hidden" : "Pending"}</span>
                </div>
                <p className="mt-1 text-gray-700">{r.body}</p>
                <p className="mt-1 text-xs text-gray-500">By {r.user.name} on <Link href={`/product/${r.product.slug}`} className="link">{r.product.title}</Link> · {formatDate(r.createdAt)}{r.verified && " · Verified purchase"}</p>
                <form action={moderateReview} className="mt-2 flex gap-3 text-xs">
                  <input type="hidden" name="id" value={r.id} />
                  {r.status !== "APPROVED" && <button name="action" value="approve" className="link">Publish</button>}
                  {r.status !== "REJECTED" && <button name="action" value="reject" className="link">Hide</button>}
                  <ConfirmButton name="action" value="delete" message="Delete this review permanently?">Delete</ConfirmButton>
                </form>
              </li>
            ))}
            {!reviews.length && <li className="card text-center text-sm text-gray-500">No reviews found.</li>}
          </ul>
        </>
      ) : (
        <ul className="space-y-3">
          {questions.map((q) => (
            <li key={q.id} className="card text-sm">
              <p><b>Q:</b> {q.text}</p>
              <p className="text-xs text-gray-500">By {q.user.name} on <Link href={`/product/${q.product.slug}`} className="link">{q.product.title}</Link> · {formatDate(q.createdAt)}</p>
              <form action={answerQuestion} className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input type="hidden" name="id" value={q.id} />
                <input name="answer" defaultValue={q.answer ?? ""} placeholder="Write an answer…" className="input" aria-label="Answer" />
                <div className="flex gap-2">
                  <button name="action" value="answer" className="btn-primary !py-1">{q.answer ? "Update" : "Answer"}</button>
                  <button name="action" value="delete" className="btn-secondary !py-1 text-red-600">Delete</button>
                </div>
              </form>
            </li>
          ))}
          {!questions.length && <li className="card text-center text-sm text-gray-500">No questions yet.</li>}
        </ul>
      )}
    </div>
  );
}
