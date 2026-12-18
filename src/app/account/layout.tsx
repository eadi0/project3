export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Your Account", template: "%s | Dukan" }, robots: { index: false } };
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-5xl px-3 py-5">{children}</div>;
}
