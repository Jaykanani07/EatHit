"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/* Shows the public site's header, footer and cookie popup, but not on the admin pages. */
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return <>{children}</>;
}
