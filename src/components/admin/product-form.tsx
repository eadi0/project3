"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { ProductImg } from "@/components/ui/product-img";
import { discountPercent, formatINR } from "@/lib/format";

type Variant = { id?: string; color: string; size: string; stock: number; price: number | null };
export type ProductFormData = {
  id?: string;
  title: string;
  brand: string;
  description: string;
  bullets: string[];
  specs: [string, string][];
  images: string[];
  price: number;
  mrp: number;
  stock: number;
  categoryId: string;
  isFeatured: boolean;
  isActive: boolean;
  dealEndsAt: string;
  variants: Variant[];
};

export function ProductForm({ initial, categories }: { initial: ProductFormData; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [f, setF] = useState<ProductFormData>(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imgUrl, setImgUrl] = useState("");
  const set = <K extends keyof ProductFormData>(k: K, v: ProductFormData[K]) => setF((s) => ({ ...s, [k]: v }));
  const variantStock = f.variants.reduce((s, v) => s + (Number(v.stock) || 0), 0);

  async function upload(files: FileList) {
    setUploading(true);
    for (const file of Array.from(files).slice(0, 8 - f.images.length)) {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (r.ok) setF((s) => ({ ...s, images: [...s.images, d.url] }));
      else toast(d.error ?? "Upload failed", "error");
    }
    setUploading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const payload = {
      ...f,
      bullets: f.bullets.map((b) => b.trim()).filter(Boolean),
      specs: Object.fromEntries(f.specs.filter(([k, v]) => k.trim() && v.trim()).map(([k, v]) => [k.trim(), v.trim()])),
      stock: f.variants.length ? variantStock : Number(f.stock),
      price: Number(f.price),
      mrp: Number(f.mrp),
      dealEndsAt: f.dealEndsAt ? new Date(f.dealEndsAt).toISOString() : null,
      variants: f.variants.map((v) => ({ id: v.id, color: v.color.trim() || null, size: v.size.trim() || null, stock: Number(v.stock) || 0, price: v.price ? Number(v.price) : null })),
    };
    const r = await fetch(f.id ? `/api/admin/products/${f.id}` : "/api/admin/products", { method: f.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setError(d.error ?? "Could not save the product.");
    toast(f.id ? "Product updated" : "Product created");
    router.push("/admin/products");
    router.refresh();
  }

  const section = "space-y-3 rounded-lg bg-white p-4 shadow-sm";
  return (
    <form onSubmit={save} className="grid gap-4 xl:grid-cols-[2fr_1fr]">
      <div className="space-y-4">
        <section className={section}>
          <h2 className="font-bold">Basic information</h2>
          <div><label className="label" htmlFor="pf-title">Title</label><input id="pf-title" className="input" value={f.title} onChange={(e) => set("title", e.target.value)} required /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="pf-brand">Brand</label><input id="pf-brand" className="input" value={f.brand} onChange={(e) => set("brand", e.target.value)} required /></div>
            <div><label className="label" htmlFor="pf-cat">Category</label>
              <select id="pf-cat" className="input" value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)} required>
                <option value="">Choose a category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label" htmlFor="pf-desc">Description</label><textarea id="pf-desc" className="input min-h-28" value={f.description} onChange={(e) => set("description", e.target.value)} required /></div>
        </section>

        <section className={section}>
          <h2 className="font-bold">Images <span className="text-xs font-normal text-gray-500">(first image is the main image; up to 8)</span></h2>
          <div className="flex flex-wrap gap-3">
            {f.images.map((src, i) => (
              <div key={src + i} className="relative h-24 w-24 overflow-hidden rounded border bg-white">
                <ProductImg src={src} alt={`Image ${i + 1}`} sizes="96px" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 px-1 text-xs text-white">
                  <button type="button" aria-label="Move left" disabled={i === 0} onClick={() => { const a = [...f.images]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set("images", a); }}>◀</button>
                  <button type="button" aria-label="Remove image" onClick={() => set("images", f.images.filter((_, j) => j !== i))}>✕</button>
                  <button type="button" aria-label="Move right" disabled={i === f.images.length - 1} onClick={() => { const a = [...f.images]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; set("images", a); }}>▶</button>
                </div>
              </div>
            ))}
            <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed text-xs text-gray-500 hover:bg-gray-50">
              {uploading ? "Uploading…" : <><span className="text-2xl">+</span>Upload</>}
              <input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" onChange={(e) => e.target.files && upload(e.target.files)} />
            </label>
          </div>
          <div className="flex gap-2">
            <input className="input" placeholder="…or paste an image URL (https://res.cloudinary.com/…)" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} aria-label="Image URL" />
            <button type="button" className="btn-secondary" onClick={() => { if (imgUrl.trim()) { set("images", [...f.images, imgUrl.trim()]); setImgUrl(""); } }}>Add</button>
          </div>
        </section>

        <section className={section}>
          <h2 className="font-bold">About this item (bullet points)</h2>
          {f.bullets.map((b, i) => (
            <div key={i} className="flex gap-2">
              <input className="input" value={b} onChange={(e) => set("bullets", f.bullets.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Bullet ${i + 1}`} />
              <button type="button" className="btn-secondary !px-3" onClick={() => set("bullets", f.bullets.filter((_, j) => j !== i))} aria-label="Remove bullet">✕</button>
            </div>
          ))}
          {f.bullets.length < 10 && <button type="button" className="link text-sm" onClick={() => set("bullets", [...f.bullets, ""])}>+ Add bullet point</button>}
        </section>

        <section className={section}>
          <h2 className="font-bold">Specifications</h2>
          {f.specs.map(([k, v], i) => (
            <div key={i} className="flex gap-2">
              <input className="input" placeholder="Name (e.g. Weight)" value={k} onChange={(e) => set("specs", f.specs.map((x, j) => (j === i ? [e.target.value, x[1]] : x)))} aria-label={`Spec ${i + 1} name`} />
              <input className="input" placeholder="Value (e.g. 250 g)" value={v} onChange={(e) => set("specs", f.specs.map((x, j) => (j === i ? [x[0], e.target.value] : x)))} aria-label={`Spec ${i + 1} value`} />
              <button type="button" className="btn-secondary !px-3" onClick={() => set("specs", f.specs.filter((_, j) => j !== i))} aria-label="Remove spec">✕</button>
            </div>
          ))}
          <button type="button" className="link text-sm" onClick={() => set("specs", [...f.specs, ["", ""]])}>+ Add specification</button>
        </section>

        <section className={section}>
          <h2 className="font-bold">Variants <span className="text-xs font-normal text-gray-500">(optional — size/colour combinations with their own stock)</span></h2>
          {f.variants.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead className="text-left text-xs uppercase text-gray-500"><tr><th className="py-1">Colour</th><th>Size</th><th>Stock</th><th>Price override (₹)</th><th /></tr></thead>
                <tbody>
                  {f.variants.map((v, i) => {
                    const upd = (patch: Partial<Variant>) => set("variants", f.variants.map((x, j) => (j === i ? { ...x, ...patch } : x)));
                    return (
                      <tr key={i}>
                        <td className="py-1 pr-2"><input className="input" value={v.color} onChange={(e) => upd({ color: e.target.value })} aria-label="Colour" /></td>
                        <td className="pr-2"><input className="input" value={v.size} onChange={(e) => upd({ size: e.target.value })} aria-label="Size" /></td>
                        <td className="pr-2"><input className="input" type="number" min={0} value={v.stock} onChange={(e) => upd({ stock: Number(e.target.value) })} aria-label="Stock" /></td>
                        <td className="pr-2"><input className="input" type="number" min={1} value={v.price ?? ""} placeholder="Same as product" onChange={(e) => upd({ price: e.target.value ? Number(e.target.value) : null })} aria-label="Price override" /></td>
                        <td><button type="button" className="text-red-600" onClick={() => set("variants", f.variants.filter((_, j) => j !== i))} aria-label="Remove variant">✕</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <button type="button" className="link text-sm" onClick={() => set("variants", [...f.variants, { color: "", size: "", stock: 0, price: null }])}>+ Add variant</button>
        </section>
      </div>

      <div className="space-y-4">
        <section className={`${section} xl:sticky xl:top-4`}>
          <h2 className="font-bold">Pricing &amp; stock</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="pf-price">Selling price (₹)</label><input id="pf-price" className="input" type="number" min={1} value={f.price || ""} onChange={(e) => set("price", Number(e.target.value))} required /></div>
            <div><label className="label" htmlFor="pf-mrp">MRP (₹)</label><input id="pf-mrp" className="input" type="number" min={1} value={f.mrp || ""} onChange={(e) => set("mrp", Number(e.target.value))} required /></div>
          </div>
          {f.price > 0 && f.mrp > 0 && <p className="text-sm">Discount: <b className="text-deal">{discountPercent(f.price, f.mrp)}% off</b> · customer saves {formatINR(Math.max(0, f.mrp - f.price))}</p>}
          <div>
            <label className="label" htmlFor="pf-stock">Stock</label>
            <input id="pf-stock" className="input" type="number" min={0} value={f.variants.length ? variantStock : f.stock} disabled={f.variants.length > 0} onChange={(e) => set("stock", Number(e.target.value))} />
            {f.variants.length > 0 && <p className="mt-1 text-xs text-gray-500">Calculated from variant stock.</p>}
          </div>
          <div><label className="label" htmlFor="pf-deal">Deal ends at (optional)</label><input id="pf-deal" className="input" type="datetime-local" value={f.dealEndsAt} onChange={(e) => set("dealEndsAt", e.target.value)} /><p className="mt-1 text-xs text-gray-500">Products with a future deal end time appear in Today&apos;s Deals.</p></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-link" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} /> Visible in store</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-link" checked={f.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} /> Featured (Recommended row)</label>
          {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700" role="alert">{error}</p>}
          <button className="btn-primary w-full" disabled={busy || uploading}>{busy ? "Saving…" : f.id ? "Save changes" : "Create product"}</button>
        </section>
      </div>
    </form>
  );
}
