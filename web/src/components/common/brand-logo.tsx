import React from "react";
import Link from "next/link";
import { BusFront } from "lucide-react";
import { APP_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function BrandLogo({
  href = "/",
  className,
  inverted = false,
}: {
  href?: string;
  className?: string;
  inverted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-[8px]",
        inverted ? "text-white" : "text-foreground",
        className
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-primary text-primary-foreground shadow-xs">
        <BusFront className="h-5 w-5" />
      </span>
      <span className="text-lg">{APP_CONFIG.name}</span>
    </Link>
  );
}
