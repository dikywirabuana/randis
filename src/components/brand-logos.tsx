import { useState } from "react";
import logoBanten from "@/assets/logo-banten.png";
import logoKemenhub from "@/assets/logo-kemenhub.png";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "md" | "lg";

const H: Record<Size, string> = {
  xs: "h-6",
  sm: "h-8",
  md: "h-11",
  lg: "h-14",
};

function SafeLogo({
  src,
  alt,
  className,
  fallback,
}: {
  src: string;
  alt: string;
  className?: string;
  fallback: string;
}) {
  const [ok, setOk] = useState(true);
  if (!ok) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-full bg-accent-soft px-2 text-[10px] font-bold text-accent",
          className,
        )}
        aria-label={alt}
      >
        {fallback}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={cn("w-auto object-contain", className)}
      onError={() => setOk(false)}
      decoding="async"
    />
  );
}

export function BrandLogos({
  size = "md",
  className,
}: {
  size?: Size;
  className?: string;
}) {
  const h = H[size];
  return (
    <div className={cn("flex items-center gap-2 shrink-0", className)}>
      <SafeLogo
        src={logoBanten}
        alt="Lambang Provinsi Banten"
        className={h}
        fallback="B"
      />
      <SafeLogo
        src={logoKemenhub}
        alt="Logo Kementerian Perhubungan"
        className={h}
        fallback="K"
      />
    </div>
  );
}
