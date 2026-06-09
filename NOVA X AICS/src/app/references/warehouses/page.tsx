"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SuppliersSidebar } from "@/app/purchases/suppliers/SuppliersModule";
import type { WarehouseStructureItem, WarehouseStructureListResponse } from "@/types/suppliers";

type SearchField = "all" | "name" | "code" | "warehouse_type" | "department" | "responsible";
type MatchMode = "contains" | "startswith" | "exact";
type WarehouseNode = WarehouseStructureItem & { children: WarehouseNode[]; depth: number; hasChildren: boolean; nodeKey: string };

const PAGE_SIZE = 500;

const searchFields: { label: string; value: SearchField }[] = [
  { label: "all", value: "all" },
  { label: "name", value: "name" },
  { label: "code", value: "code" },
  { label: "warehouse_type", value: "warehouse_type" },
  { label: "department", value: "department" },
  { label: "responsible", value: "responsible" },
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

function getNodeKey(item: WarehouseStructureItem) {
  return item.ref?.trim() || `${item.name?.trim()}-${item.code?.trim()}` || item.name;
}

function getParentKey(item: WarehouseStructureItem, byName: Map<string, WarehouseStructureItem>, byRef: Map<string, WarehouseStructureItem>) {
  const parent = item.parent?.trim();

  if (!parent) {
    return "";
  }

  const parentByRef = byRef.get(parent);

  if (parentByRef) {
    return getNodeKey(parentByRef);
  }

  const parentByName = byName.get(parent.toLowerCase());

  if (parentByName) {
    return getNodeKey(parentByName);
  }

  return "";
}

function buildWarehouseTree(items: WarehouseStructureItem[]) {
  const byName = new Map<string, WarehouseStructureItem>();
  const byRef = new Map<string, WarehouseStructureItem>();

  items.forEach((item) => {
    if (item.name?.trim()) {
      byName.set(item.name.trim().toLowerCase(), item);
    }

    if (item.ref?.trim()) {
      byRef.set(item.ref.trim(), item);
    }
  });

  const childrenByParentKey = new Map<string, WarehouseStructureItem[]>();
  const roots: WarehouseStructureItem[] = [];

  items.forEach((item) => {
    const parentKey = getParentKey(item, byName, byRef);

    if (!parentKey) {
      roots.push(item);
      return;
    }

    const children = childrenByParentKey.get(parentKey) || [];
    children.push(item);
    childrenByParentKey.set(parentKey, children);
  });

  const visited = new Set<string>();
  const toNode = (item: WarehouseStructureItem, depth: number): WarehouseNode => {
    const nodeKey = getNodeKey(item);

    if (visited.has(nodeKey)) {
      return { ...item, children: [], depth, hasChildren: false, nodeKey };
    }

    visited.add(nodeKey);
    const childItems = childrenByParentKey.get(nodeKey) || [];
    const children = childItems.map((child) => toNode(child, depth + 1));

    return { ...item, children, depth, hasChildren: childItems.length > 0 || Boolean(item.is_group), nodeKey };
  };

  const rootNodes = roots.map((item) => toNode(item, 0));
  const orphanNodes = items.filter((item) => !visited.has(getNodeKey(item))).map((item) => toNode(item, 0));

  return [...rootNodes, ...orphanNodes];
}

function collectExpandableIds(nodes: WarehouseNode[]) {
  const ids: string[] = [];
  const visit = (node: WarehouseNode) => {
    if (node.hasChildren) {
      ids.push(node.nodeKey);
    }

    node.children.forEach(visit);
  };

  nodes.forEach(visit);

  return ids;
}

function flattenVisibleRows(nodes: WarehouseNode[], expandedIds: Set<string>) {
  const rows: WarehouseNode[] = [];
  const visit = (node: WarehouseNode) => {
    rows.push(node);

    if (!node.hasChildren || !expandedIds.has(node.nodeKey)) {
      return;
    }

    node.children.forEach(visit);
  };

  nodes.forEach(visit);

  return rows;
}

function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-3.5 w-3.5 transition-transform duration-150 ${expanded ? "rotate-90" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function StatCard({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <section className="rounded-[18px] border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </section>
  );
}

function WarehouseTreeTable({
  expandedIds,
  items,
  selectedId,
  onSelect,
  onToggle,
}: {
  expandedIds: Set<string>;
  items: WarehouseStructureItem[];
  selectedId: string;
  onSelect: (node: WarehouseNode) => void;
  onToggle: (id: string) => void;
}) {
  const tree = useMemo(() => buildWarehouseTree(items), [items]);
  const rows = useMemo(() => flattenVisibleRows(tree, expandedIds), [expandedIds, tree]);

  return (
    <div className="overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
      <div className="grid grid-cols-[minmax(320px,1.4fr)_minmax(160px,0.7fr)_120px_minmax(180px,0.8fr)_minmax(160px,0.75fr)_110px] border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <div>დასახელება / Description</div>
        <div>საწყობის ტიპი</div>
        <div>კოდი / Code</div>
        <div>პასუხისმგებელი</div>
        <div className="hidden xl:block">მშობელი</div>
        <div className="hidden xl:block">სტატუსი</div>
      </div>

      <div className="max-h-[calc(100vh-405px)] min-h-[420px] overflow-auto">
        {rows.map((node, index) => {
          const expanded = expandedIds.has(node.nodeKey);
          const selected = selectedId === node.nodeKey;

          return (
            <div
              aria-selected={selected}
              className={`tree-row-enter grid min-h-8 cursor-pointer grid-cols-[minmax(320px,1.4fr)_minmax(160px,0.7fr)_120px_minmax(180px,0.8fr)_minmax(160px,0.75fr)_110px] items-center border-b border-slate-200 px-3 text-xs transition-[background-color,opacity,transform] duration-150 ${
                selected ? "bg-blue-50 ring-1 ring-inset ring-blue-200" : index % 2 === 0 ? "bg-white hover:bg-blue-50/50" : "bg-slate-50/70 hover:bg-blue-50/50"
              }`}
              key={node.nodeKey}
              role="row"
              tabIndex={0}
              onClick={() => onSelect(node)}
              onDoubleClick={() => undefined}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  onSelect(node);
                }

                if (event.key === " " && node.hasChildren) {
                  event.preventDefault();
                  onToggle(node.nodeKey);
                }
              }}
            >
              <div className="flex min-w-0 items-center gap-1.5 py-1.5" style={{ paddingLeft: `${Math.min(node.depth, 8) * 18}px` }}>
                {node.hasChildren ? (
                  <button
                    aria-expanded={expanded}
                    aria-label={expanded ? "აკეცვა" : "გაშლა"}
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggle(node.nodeKey);
                    }}
                  >
                    <Chevron expanded={expanded} />
                  </button>
                ) : (
                  <span className="grid h-5 w-5 shrink-0 place-items-center text-slate-300">
                    <span className="h-px w-3 rounded bg-slate-300" />
                  </span>
                )}
                <span className={`min-w-0 truncate ${node.hasChildren ? "font-bold text-slate-950" : "font-medium text-slate-800"}`}>{display(node.name)}</span>
              </div>
              <div className="truncate py-1.5 text-slate-700">{display(node.warehouse_type)}</div>
              <div className="truncate py-1.5 font-medium text-slate-700">{display(node.code)}</div>
              <div className="truncate py-1.5 text-slate-600">{display(node.responsible_person)}</div>
              <div className="hidden truncate py-1.5 text-slate-600 xl:block">{display(node.parent)}</div>
              <div className="hidden truncate py-1.5 font-semibold text-emerald-700 xl:block">{display(node.status)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function WarehousesPage() {
  const [items, setItems] = useState<WarehouseStructureItem[]>([]);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [offset, setOffset] = useState(0);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchField, setSearchField] = useState<SearchField>("all");
  const [matchMode, setMatchMode] = useState<MatchMode>("contains");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [selectedId, setSelectedId] = useState("");

  const tree = useMemo(() => buildWarehouseTree(items), [items]);
  const expandableIds = useMemo(() => collectExpandableIds(tree), [tree]);
  const searchActive = debouncedQuery.length > 0;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setOffset(0);
      setDebouncedQuery(query.trim());
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query, searchField, matchMode]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setExpandedIds(searchActive ? new Set(expandableIds) : new Set());
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [expandableIds, searchActive]);

  const loadWarehouses = useCallback(async () => {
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
      const response = await fetch(`/api/one-c/warehouse-structure?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const result = (await response.json()) as WarehouseStructureListResponse;

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Unable to load warehouses");
      }

      setItems(result.items || []);
      setTotal(result.total || 0);
      setLimit(result.limit || PAGE_SIZE);
      setMode(result.mode || "");
    } catch (loadError) {
      setItems([]);
      setTotal(0);
      setError(loadError instanceof Error ? loadError.message : "Unable to load warehouses");
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, matchMode, offset, searchField]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadWarehouses();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [loadWarehouses]);

  const groupsCount = items.filter((item) => item.is_group).length;
  const warehousesCount = items.length - groupsCount;
  const showingTo = Math.min(offset + items.length, total);
  const canGoPrevious = offset > 0;
  const canGoNext = offset + limit < total;

  const toggleNode = (id: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  return (
    <main className="flex min-h-screen w-full overflow-hidden bg-slate-100 text-slate-950">
      <SuppliersSidebar />

      <section className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">NOVA_TEST / Administrator AICS / 1C:ERP 2 / საცნობარო / საწყობები</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">საწყობები</h1>
              <p className="mt-1 text-sm text-slate-500">საწყობების და სასაწყობო ტერიტორიების სია 1C-დან.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-blue-700"
                type="button"
                onClick={() => setExpandedIds(new Set(expandableIds))}
              >
                ყველას გაშლა
              </button>
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-blue-700"
                type="button"
                onClick={() => setExpandedIds(new Set())}
              >
                ყველას აკეცვა
              </button>
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-blue-700 disabled:opacity-60"
                disabled={loading}
                type="button"
                onClick={() => void loadWarehouses()}
              >
                Refresh
              </button>
            </div>
          </div>
        </header>

        <div className="space-y-5 p-5">
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard detail={mode ? `mode: ${mode}` : "1C response total"} label="სულ ჩანაწერი" value={total} />
            <StatCard detail={`ნაჩვენებია ${showingTo} / ${total}`} label="ნაჩვენებია" value={items.length} />
            <StatCard detail="is_group = true" label="ჯგუფები" value={groupsCount} />
            <StatCard detail="საწყობის ჩანაწერები" label="საწყობები" value={warehousesCount} />
          </div>

          <section className="rounded-[18px] border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
            <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_180px_180px_auto]">
              <input
                className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
                placeholder="Search warehouses..."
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

          {error ? <div className="rounded-[18px] border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</div> : null}

          {loading ? (
            <div className="rounded-[18px] border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">იტვირთება...</div>
          ) : null}

          {!loading && !error && items.length === 0 ? (
            <div className="rounded-[18px] border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">საწყობები არ მოიძებნა</p>
              <p className="mt-1 text-sm text-slate-500">შეცვალეთ ძებნის ტექსტი ან ფილტრები.</p>
            </div>
          ) : null}

          {!loading && !error && items.length > 0 ? (
            <WarehouseTreeTable expandedIds={expandedIds} items={items} selectedId={selectedId} onSelect={(node) => setSelectedId(node.nodeKey)} onToggle={toggleNode} />
          ) : null}

          <footer className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-slate-200 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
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
