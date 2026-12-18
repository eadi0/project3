import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
      <div className="text-7xl" aria-hidden>🛍️</div>
      <h1 className="mt-4 text-2xl font-bold">Sorry, we couldn&apos;t find that page</h1>
      <p className="mt-2 text-sm text-gray-600">The page you&apos;re looking for may have moved or no longer exists. Try searching, or head back to the home page.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-primary">Go to Dukan home</Link>
        <Link href="/search" className="btn-secondary">Browse all products</Link>
      </div>
    </div>
  );
}
