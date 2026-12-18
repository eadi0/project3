import { prisma } from "@/lib/prisma";
import { AdminHeader } from "@/components/admin/ui";
import { AdminForm, ConfirmButton } from "@/components/admin/admin-form";
import { saveBanner, toggleBanner, deleteBanner } from "../actions";

export const metadata = { title: "Homepage banners" };
export const dynamic = "force-dynamic";

type B = { id?: string; title: string; subtitle: string | null; image: string | null; ctaText: string; link: string; bgFrom: string; bgTo: string; isActive: boolean; sort: number };

function BannerFields({ b }: { b?: B }) {
  const id = b?.id ?? "new";
  return (
    <>
      {b?.id && <input type="hidden" name="id" value={b.id} />}
      <div><label className="label" htmlFor={`${id}-title`}>Title</label><input id={`${id}-title`} name="title" defaultValue={b?.title} className="input" required /></div>
      <div><label className="label" htmlFor={`${id}-sub`}>Subtitle</label><input id={`${id}-sub`} name="subtitle" defaultValue={b?.subtitle ?? ""} className="input" /></div>
      <div><label className="label" htmlFor={`${id}-img`}>Image URL or emoji</label><input id={`${id}-img`} name="image" defaultValue={b?.image ?? ""} className="input" placeholder="🎧 or https://…" /></div>
      <div className="grid grid-cols-2 gap-2">
        <div><label className="label" htmlFor={`${id}-cta`}>Button text</label><input id={`${id}-cta`} name="ctaText" defaultValue={b?.ctaText ?? "Shop now"} className="input" required /></div>
        <div><label className="label" htmlFor={`${id}-link`}>Link</label><input id={`${id}-link`} name="link" defaultValue={b?.link ?? "/deals"} className="input" required /></div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div><label className="label" htmlFor={`${id}-from`}>Colour 1</label><input id={`${id}-from`} type="color" name="bgFrom" defaultValue={b?.bgFrom ?? "#131921"} className="h-10 w-full rounded border" /></div>
        <div><label className="label" htmlFor={`${id}-to`}>Colour 2</label><input id={`${id}-to`} type="color" name="bgTo" defaultValue={b?.bgTo ?? "#37475a"} className="h-10 w-full rounded border" /></div>
        <div><label className="label" htmlFor={`${id}-sort`}>Order</label><input id={`${id}-sort`} type="number" name="sort" defaultValue={b?.sort ?? 0} className="input" /></div>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={b?.isActive ?? true} className="h-4 w-4 accent-link" /> Show on homepage</label>
    </>
  );
}

export default async function AdminBanners() {
  const banners = await prisma.banner.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="space-y-4">
      <AdminHeader title="Homepage banners" />
      <p className="text-sm text-gray-600">The first active banner always shows the Dukan tagline as its subtitle.</p>
      <div className="grid gap-4 xl:grid-cols-2">
        {banners.map((b) => (
          <section key={b.id} className="card space-y-3">
            <div className="flex h-24 items-center justify-between rounded-md px-4 text-white" style={{ background: `linear-gradient(120deg, ${b.bgFrom}, ${b.bgTo})` }}>
              <div><p className="text-lg font-bold">{b.title}</p><p className="text-xs opacity-90">{b.subtitle}</p></div>
              <span className="text-4xl" aria-hidden>{b.image && !b.image.startsWith("/") && !b.image.startsWith("http") ? b.image : "🖼️"}</span>
            </div>
            <details>
              <summary className="cursor-pointer text-sm font-semibold text-link">Edit banner</summary>
              <AdminForm action={saveBanner} submitLabel="Save banner" className="mt-3 space-y-3"><BannerFields b={b} /></AdminForm>
            </details>
            <div className="flex gap-4 text-sm">
              <span className={b.isActive ? "text-success" : "text-gray-500"}>{b.isActive ? "● Live" : "○ Hidden"}</span>
              <form action={toggleBanner}><input type="hidden" name="id" value={b.id} /><button className="link">{b.isActive ? "Hide" : "Show"}</button></form>
              <form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><ConfirmButton message="Delete this banner?">Delete</ConfirmButton></form>
            </div>
          </section>
        ))}
        <section className="card">
          <h2 className="mb-3 font-bold">Add a banner</h2>
          <AdminForm action={saveBanner} submitLabel="Create banner" reset><BannerFields /></AdminForm>
        </section>
      </div>
    </div>
  );
}
