import Link from "next/link";
export function AccountCrumb({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 text-sm">
      <Link href="/account" className="link">Your Account</Link>
      {items.map(([label, href]) => (
        <span key={label}> › {href ? <Link href={href} className="link">{label}</Link> : <span className="text-deal">{label}</span>}</span>
      ))}
    </nav>
  );
}
