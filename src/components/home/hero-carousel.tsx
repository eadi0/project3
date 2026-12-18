"use client";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export type BannerData = { id: string; title: string; subtitle: string | null; image: string | null; ctaText: string; link: string; bgFrom: string; bgTo: string };

const isImageUrl = (s: string | null) => !!s && (s.startsWith("/") || s.startsWith("http"));

export function HeroCarousel({ banners, tagline }: { banners: BannerData[]; tagline: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = banners.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setInterval(() => go(1), 5000);
    return () => clearInterval(t);
  }, [paused, n, go]);

  if (!n) return null;
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {banners.map((b, idx) => (
          <div
            key={b.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${n}`}
            aria-hidden={idx !== i}
            className="relative h-[220px] w-full shrink-0 sm:h-[300px] lg:h-[380px]"
            style={{ background: `linear-gradient(120deg, ${b.bgFrom}, ${b.bgTo})` }}
          >
            <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-8 pb-10 sm:px-14 lg:pb-24">
              <div className="max-w-xl text-white">
                {idx === 0 && <p className="mb-2 inline-block rounded-full bg-accent px-3 py-0.5 text-xs font-bold text-navy">Welcome to Dukan</p>}
                <h2 className="text-2xl font-extrabold leading-tight drop-shadow sm:text-4xl lg:text-5xl">{b.title}</h2>
                <p className="mt-2 text-sm text-white/90 sm:text-lg">{idx === 0 ? tagline : b.subtitle}</p>
                <Link href={b.link} tabIndex={idx === i ? 0 : -1} className="btn-primary mt-4 !px-6 !py-2.5 text-base">
                  {b.ctaText}
                </Link>
              </div>
              <div className="relative hidden h-40 w-40 shrink-0 sm:block lg:h-60 lg:w-60">
                {isImageUrl(b.image) ? (
                  <Image src={b.image!} alt="" fill className="object-contain" sizes="240px" priority={idx === 0} unoptimized={b.image!.startsWith("/")} />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-[120px] drop-shadow-xl lg:text-[180px]" aria-hidden>{b.image ?? "🛍️"}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button onClick={() => go(-1)} aria-label="Previous slide" className="absolute left-0 top-0 hidden h-[60%] w-12 items-center justify-center text-4xl text-white/80 hover:text-white sm:flex">‹</button>
          <button onClick={() => go(1)} aria-label="Next slide" className="absolute right-0 top-0 hidden h-[60%] w-12 items-center justify-center text-4xl text-white/80 hover:text-white sm:flex">›</button>
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 lg:bottom-28">
            {banners.map((b, idx) => (
              <button key={b.id} onClick={() => setI(idx)} aria-label={`Go to slide ${idx + 1}`} aria-current={idx === i} className={`h-2 rounded-full transition-all ${idx === i ? "w-6 bg-accent" : "w-2 bg-white/60"}`} />
            ))}
          </div>
        </>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-28 bg-gradient-to-t from-page to-transparent lg:block" />
    </section>
  );
}
