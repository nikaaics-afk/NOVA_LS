"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SuppliersSidebar } from "@/app/purchases/suppliers/SuppliersModule";
import type { NomenclatureItem, NomenclatureListResponse } from "@/types/suppliers";

type SearchField = "all" | "description" | "article" | "barcode" | "code";
type MatchMode = "contains" | "startswith" | "exact";

const PAGE_SIZE = 50;

const searchFields: { label: string; value: SearchField }[] = [
  { label: "all", value: "all" },
  { label: "description", value: "description" },
  { label: "article", value: "article" },
  { label: "barcode", value: "barcode" },
  { label: "code", value: "code" },
];

const matchModes: { label: string; value: MatchMode }[] = [
  { label: "contains", value: "contains" },
  { label: "startswith", value: "startswith" },
  { label: "exact", value: "exact" },
];

function display(value?: string) {
  const trimmed = value?.trim();

  return trimmed || "არ არის მითითებული";
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{children}</span>;
}

function StatCard({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <section className="rounded-[20px] border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </section>
  );
}

function NomenclatureTable({ items }: { items: NomenclatureItem[] }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">დასახელება / description</th>
              <th className="px-4 py-3 font-semibold">არტიკული / article</th>
              <th className="px-4 py-3 font-semibold">ძირითადი შტრიხ-კოდი / main_barcode</th>
              <th className="px-4 py-3 font-semibold">კოდი / code</th>
              <th className="px-4 py-3 font-semibold">სტატუსი / status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr className="border-b border-slate-200 odd:bg-white even:bg-slate-50/60" key={item.ref || `${item.article}-${item.code}-${item.name}`}>
                <td className="px-4 py-4">
                  <p className="font-semibold text-slate-950">{display(item.name || item.description)}</p>
                  <p className="mt-1 max-w-xl truncate text-xs text-slate-500">{display(item.description)}</p>
                </td>
                <td className="px-4 py-4 font-medium text-slate-700">{display(item.article)}</td>
                <td className="px-4 py-4 font-medium text-slate-700">{display(item.main_barcode || item.barcode)}</td>
                <td className="px-4 py-4 text-slate-600">{display(item.code)}</td>
                <td className="px-4 py-4">
                  <Badge>{display(item.status)}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function NomenclaturePage() {
  const [items, setItems] = useState<NomenclatureItem[]>([]);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [offset, setOffset] = useState(0);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchField, setSearchField] = useState<SearchField>("all");
  const [matchMode, setMatchMode] = useState<MatchMode>("contains");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<string>("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setOffset(0);
      setDebouncedQuery(query.trim());
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query, searchField, matchMode]);

  const loadNomenclature = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      search: debouncedQuery,
      searchField,
      matchMode,
      limit: String(PAGE_SIZE),
      offset: String(offset),
    });

    try {
      const response = await fetch(`/api/one-c/nomenclature?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const result = (await response.json()) as NomenclatureListResponse;

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Unable to load nomenclature");
      }

      setItems(result.items || []);
      setTotal(result.total || 0);
      setLimit(result.limit || PAGE_SIZE);
      setMode(result.mode || "");
    } catch (loadError) {
      setItems([]);
      setTotal(0);
      setError(loadError instanceof Error ? loadError.message : "Unable to load nomenclature");
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, matchMode, offset, searchField]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadNomenclature();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [loadNomenclature]);

  const showingTo = Math.min(offset + items.length, total);
  const hasSearch = debouncedQuery.length > 0;
  const canGoPrevious = offset > 0;
  const canGoNext = offset + limit < total;
  const subtitle = useMemo(() => {
    if (loading) {
      return "ნომენკლატურა იტვირთება...";
    }

    if (error) {
      return "ჩატვირთვისას დაფიქსირდა შეცდომა.";
    }

    return `ნაჩვენებია ${showingTo} / ${total}`;
  }, [error, loading, showingTo, total]);

  return (
    <main className="flex min-h-screen w-full overflow-hidden bg-slate-100 text-slate-950">
      <SuppliersSidebar />

      <section className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">NOVA_TEST / Administrator AICS / 1C:ERP 2 / საცნობარო / ნომენკლატურა</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">ნომენკლატურა</h1>
              <p className="mt-1 text-sm text-slate-500">ნომენკლატურის სია, არტიკული და ძირითადი შტრიხ-კოდი 1C-დან.</p>
            </div>
            <button
              className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-blue-700 disabled:opacity-60"
              disabled={loading}
              type="button"
              onClick={() => void loadNomenclature()}
            >
              Refresh
            </button>
          </div>
        </header>

        <div className="space-y-5 p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard detail={mode ? `mode: ${mode}` : "1C response total"} label="სულ ჩანაწერები" value={total} />
            <StatCard detail={subtitle} label="მიმდინარე გვერდი" value={items.length} />
            <StatCard detail={hasSearch ? `${searchField} / ${matchMode}` : "ფილტრი არ არის"} label="ძებნის შედეგი" value={hasSearch ? total : "-"} />
          </div>

          <section className="rounded-[20px] border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
            <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_180px_180px_auto]">
              <input
                className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
                placeholder="Search nomenclature..."
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <select
                className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none"
                value={searchField}
                onChange={(event) => {
                  setOffset(0);
                  setSearchField(event.target.value as SearchField);
                }}
              >
                {searchFields.map((field) => (
                  <option key={field.value} value={field.value}>
                    {field.label}
                  </option>
                ))}
              </select>
              <select
                className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none"
                value={matchMode}
                onChange={(event) => {
                  setOffset(0);
                  setMatchMode(event.target.value as MatchMode);
                }}
              >
                {matchModes.map((modeOption) => (
                  <option key={modeOption.value} value={modeOption.value}>
                    {modeOption.label}
                  </option>
                ))}
              </select>
              <button
                className="h-10 rounded-2xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
                disabled={loading}
                type="button"
                onClick={() => {
                  setOffset(0);
                  setDebouncedQuery(query.trim());
                }}
              >
                ძებნა
              </button>
            </div>
          </section>

          {error ? <div className="rounded-[20px] border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</div> : null}

          {loading ? (
            <div className="rounded-[20px] border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">იტვირთება...</div>
          ) : null}

          {!loading && !error && items.length === 0 ? (
            <div className="rounded-[20px] border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">ჩანაწერები ვერ მოიძებნა</p>
              <p className="mt-1 text-sm text-slate-500">შეცვალეთ ძებნის ტექსტი ან ფილტრები.</p>
            </div>
          ) : null}

          {!loading && !error && items.length > 0 ? <NomenclatureTable items={items} /> : null}

          <footer className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-slate-200 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
            <p className="text-sm font-semibold text-slate-600">ნაჩვენებია {showingTo} / {total}</p>
            <div className="flex gap-2">
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50"
                disabled={!canGoPrevious || loading}
                type="button"
                onClick={() => setOffset((current) => Math.max(current - PAGE_SIZE, 0))}
              >
                Previous
              </button>
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50"
                disabled={!canGoNext || loading}
                type="button"
                onClick={() => setOffset((current) => current + PAGE_SIZE)}
              >
                Next
              </button>
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}
