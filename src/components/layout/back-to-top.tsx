"use client";
export function BackToTop() {
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="block w-full bg-navy-lighter py-4 text-center text-sm font-medium text-white hover:bg-[#485769]"
    >
      Back to top
    </button>
  );
}
