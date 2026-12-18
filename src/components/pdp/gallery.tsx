"use client";
import { useState } from "react";
import { ProductImg } from "@/components/ui/product-img";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const src = images[active] ?? images[0];

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row md:sticky md:top-4">
      <div className="no-scrollbar flex gap-2 overflow-x-auto md:flex-col" role="tablist" aria-label="Product images">
        {images.map((img, i) => (
          <button
            key={img + i}
            role="tab"
            aria-selected={i === active}
            aria-label={`Show image ${i + 1}`}
            onMouseEnter={() => setActive(i)}
            onClick={() => setActive(i)}
            className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-md border-2 bg-white ${i === active ? "border-accent shadow" : "border-gray-200"}`}
          >
            <ProductImg src={img} alt="" sizes="56px" />
          </button>
        ))}
      </div>
      <div
        className="relative aspect-square w-full cursor-crosshair overflow-hidden rounded-lg bg-white"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <div
          className="absolute inset-0 transition-transform duration-100"
          style={zoom ? { transform: "scale(2.2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        >
          <ProductImg src={src} alt={title} priority sizes="(max-width: 768px) 100vw, 520px" />
        </div>
        <p className="pointer-events-none absolute bottom-2 left-0 right-0 hidden text-center text-xs text-gray-500 md:block">
          {zoom ? "" : "Roll over image to zoom in"}
        </p>
      </div>
    </div>
  );
}
