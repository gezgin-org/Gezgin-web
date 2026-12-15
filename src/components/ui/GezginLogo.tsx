import { cn } from "@/lib/utils";

interface GezginLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showSubtitle?: boolean;
}

export function GezginLogo({
  className,
  size = "md",
}: GezginLogoProps) {
  const sizes = {
    sm: "h-[76px] w-auto md:h-14",
    md: "h-20 w-auto md:h-20",
    lg: "h-24 w-auto",
  };

  return (
    <div className={cn("inline-flex items-center select-none", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo.svg"
        alt="GEZGIN — Essence of Elegance"
        className={cn(sizes[size], "object-contain")}
      />
    </div>
  );
}
