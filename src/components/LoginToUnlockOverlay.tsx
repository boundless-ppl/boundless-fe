"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";

type Props = {
  className?: string;
};

export const LoginToUnlockOverlay = ({ className = "" }: Props) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const currentPath = query ? `${pathname}?${query}` : pathname;
  const loginHref = `/login?next=${encodeURIComponent(currentPath)}`;

  return (
    <div className={`absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/35 ${className}`}>
      <Link
        href={loginHref}
        className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/95 px-4 py-2 text-xs font-semibold text-[#a1460f] shadow-sm transition-colors hover:bg-orange-50"
      >
        <Lock className="h-3.5 w-3.5" />
        Login untuk buka detail
      </Link>
    </div>
  );
};
