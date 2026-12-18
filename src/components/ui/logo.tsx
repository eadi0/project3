import Link from "next/link";

/** Original Dukan wordmark: a small shopping-bag mark + "dukan" with an accent smile-dot. */
export function Logo({ className = "", light = true }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" aria-label="Dukan home" className={`flex shrink-0 items-center gap-1.5 rounded px-1 py-1 outline-none hover:ring-1 hover:ring-white focus-visible:ring-2 focus-visible:ring-accent ${className}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 11h20l-1.6 15.2A3 3 0 0 1 21.4 29H10.6a3 3 0 0 1-3-2.8L6 11z" fill="#FF9900" />
        <path d="M11 11V8.5a5 5 0 0 1 10 0V11" fill="none" stroke={light ? "#fff" : "#131921"} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M11.5 18.5c1.2 2.2 2.8 3.2 4.5 3.2s3.3-1 4.5-3.2" fill="none" stroke="#131921" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className={`text-[26px] font-extrabold leading-none tracking-tight ${light ? "text-white" : "text-navy"}`}>
        dukan<span className="text-accent">.</span>
      </span>
    </Link>
  );
}
