import Image from "next/image";
import { isLocalSvg } from "@/lib/placeholder";

type Props = { src: string; alt: string; sizes?: string; priority?: boolean; className?: string; fill?: boolean; width?: number; height?: number };

/** next/image wrapper: optimizes remote/raster images, passes local SVG placeholders through untouched. */
export function ProductImg({ src, alt, sizes = "(max-width: 768px) 50vw, 240px", priority, className = "", fill = true, width, height }: Props) {
  const unoptimized = isLocalSvg(src) || src.startsWith("/uploads/");
  if (fill)
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={unoptimized} className={`object-contain ${className}`} />;
  return <Image src={src} alt={alt} width={width ?? 200} height={height ?? 200} priority={priority} unoptimized={unoptimized} className={className} />;
}
