"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch, pagesFor, type AdminStats } from "../adminApi";

export default function DashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    adminFetch<AdminStats>("/api/admin/stats")
      .then((s) => alive && setStats(s))
      .catch((e) => alive && setError(e instanceof Error ? e.message : "Could not load the dashboard."));
    return () => {
      alive = false;
    };
  }, []);

  const cards = stats && [
    { label: "Products in the notebook", value: String(stats.productCount) },
    { label: "Notebook pages in total", value: String(stats.notebookPages) },
    {
      label: "Last change",
      value: stats.lastChange ? stats.lastChange.name : "None yet",
      note: stats.lastChange ? new Date(stats.lastChange.at).toLocaleString() : undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-krisha text-5xl leading-none text-[#C33130]">Dashboard</h1>
      <p className="mt-2 text-[#6B5E52]">A quick look at the products notebook on the website.</p>

      {error && <p role="alert" className="mt-6 rounded-lg bg-[#C33130]/10 px-4 py-3 text-sm text-[#8F1F1E]">{error}</p>}
      {!stats && !error && <p className="mt-6 text-[#6B5E52]">Loading&hellip;</p>}

      {stats && cards && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {cards.map((c) => (
              <div key={c.label} className="rounded-2xl border border-[#6E2D1F]/15 bg-[#FFFBF2] p-5">
                <p className="text-sm text-[#6B5E52]">{c.label}</p>
                <p className="font-krisha mt-1 text-4xl leading-none">{c.value}</p>
                {"note" in c && c.note && <p className="mt-1 text-xs text-[#6B5E52]">{c.note}</p>}
              </div>
            ))}
          </div>

          <section className="mt-8 rounded-2xl border border-[#6E2D1F]/15 bg-[#FFFBF2] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Notebook order</h2>
              <Link href="/admin/products" className="rounded-lg bg-[#C33130] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#A82827]">
                Manage products
              </Link>
            </div>
            {stats.products.length === 0 ? (
              <p className="mt-4 text-[#6B5E52]">
                The notebook has no products yet. Add the first one in the Products section.
              </p>
            ) : (
              <ol className="mt-4 divide-y divide-[#6E2D1F]/10">
                {stats.products.map((p) => (
                  <li key={p._id} className="flex items-center gap-3 py-2.5">
                    <i className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: p.color }} />
                    <span className="font-semibold">{p.name}</span>
                    <span className="ml-auto text-sm text-[#6B5E52]">pages {pagesFor(p.position)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  );
}
