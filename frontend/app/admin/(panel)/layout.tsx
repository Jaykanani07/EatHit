"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LayoutDashboard, LogOut, Package } from "lucide-react";
import { adminFetch, clearToken, getToken } from "../adminApi";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
];

/* Wraps every admin page except the login: checks the login, then shows the side menu. */
export default function PanelLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    adminFetch<{ username: string }>("/api/auth/me")
      .then((me) => alive && setAdmin(me.username))
      .catch(() => {
        clearToken();
        router.replace("/admin/login");
      });
    return () => {
      alive = false;
    };
  }, [router]);

  function logout() {
    clearToken();
    router.replace("/admin/login");
  }

  if (!admin) {
    return <p className="p-10 text-center text-[#6B5E52]">Checking your login&hellip;</p>;
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-1 border-b border-[#6E2D1F]/15 bg-[#FFFBF2] p-4 md:w-60 md:border-r md:border-b-0">
        <div className="mb-3 flex items-center gap-3 px-2">
          <Image src="/images/eathit-logo.jpg" alt="" width={40} height={40} className="rounded-full" />
          <div>
            <p className="font-krisha text-2xl leading-none text-[#C33130]">EatHit</p>
            <p className="text-xs text-[#6B5E52]">Admin panel</p>
          </div>
        </div>

        <nav aria-label="Admin" className="flex gap-1 md:flex-col">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  active ? "bg-[#C33130] text-white" : "text-[#2B1810] hover:bg-[#C33130]/10"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.2} />
                {label}
              </Link>
            );
          })}
          <Link
            href="/products"
            target="_blank"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#2B1810] transition hover:bg-[#C33130]/10"
          >
            <BookOpen className="h-4 w-4" strokeWidth={2.2} />
            View notebook
          </Link>
        </nav>

        <div className="mt-auto hidden border-t border-[#6E2D1F]/15 pt-3 md:block">
          <p className="px-2 text-xs text-[#6B5E52]">Logged in as <b className="text-[#2B1810]">{admin}</b></p>
          <button
            type="button"
            onClick={logout}
            className="mt-2 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#2B1810] transition hover:bg-[#C33130]/10"
          >
            <LogOut className="h-4 w-4" strokeWidth={2.2} />
            Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-9">
        {children}
        <button
          type="button"
          onClick={logout}
          className="mt-8 flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#6B5E52] md:hidden"
        >
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </main>
    </div>
  );
}
