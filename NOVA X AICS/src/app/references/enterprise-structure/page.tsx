"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SuppliersSidebar } from "@/app/purchases/suppliers/SuppliersModule";
import type {
  EnterpriseStructureDetailItem,
  EnterpriseStructureDetailResponse,
  EnterpriseStructureItem,
  EnterpriseStructureListResponse,
  EnterpriseStructureUserItem,
  EnterpriseStructureUsersResponse,
} from "@/types/suppliers";

type SearchField = "all" | "name" | "code" | "parent";
type MatchMode = "contains" | "startswith" | "exact";
type TreeNode = EnterpriseStructureItem & { children: TreeNode[]; depth: number; fakeRoot?: boolean; hasChildren: boolean };

const PAGE_SIZE = 500;
const EMPTY_UUID = "00000000-0000-0000-0000-000000000000";
const FAKE_ROOT_UUID = "nova-enterprise-structure-root";

const searchFields: { label: string; value: SearchField }[] = [
  { label: "all", value: "all" },
  { label: "name", value: "name" },
  { label: "code", value: "code" },
  { label: "parent", value: "parent" },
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

function isRootNode(item: EnterpriseStructureItem) {
  const parentUuid = item.parent_uuid?.trim();

  return !parentUuid || parentUuid === EMPTY_UUID;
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

function buildTree(items: EnterpriseStructureItem[]) {
  const itemByUuid = new Map<string, EnterpriseStructureItem>();
  const childrenByParentUuid = new Map<string, EnterpriseStructureItem[]>();

  items.forEach((item) => {
    if (item.uuid) {
      itemByUuid.set(item.uuid, item);
    }

    const parentUuid = item.parent_uuid?.trim() || EMPTY_UUID;
    const children = childrenByParentUuid.get(parentUuid) || [];
    children.push(item);
    childrenByParentUuid.set(parentUuid, children);
  });

  const roots = items.filter((item) => isRootNode(item) || !itemByUuid.has(item.parent_uuid));
  const visited = new Set<string>();

  const toNode = (item: EnterpriseStructureItem, depth: number): TreeNode => {
    const key = item.uuid || item.ref || `${item.name}-${item.code}`;

    if (visited.has(key)) {
      return { ...item, children: [], depth, hasChildren: false };
    }

    visited.add(key);
    const childItems = childrenByParentUuid.get(item.uuid) || [];
    const children = childItems.map((child) => toNode(child, depth + 1));

    return { ...item, children, depth, hasChildren: childItems.length > 0 };
  };

  const rootChildren = roots.map((item) => toNode(item, 1));
  const orphanChildren = items.filter((item) => !visited.has(item.uuid || item.ref || `${item.name}-${item.code}`)).map((item) => toNode(item, 1));

  return {
    name: "საწარმოს სტრუქტურა",
    code: "",
    ref: FAKE_ROOT_UUID,
    parent: "",
    is_group: true,
    uuid: FAKE_ROOT_UUID,
    parent_uuid: "",
    status: "",
    children: [...rootChildren, ...orphanChildren],
    depth: 0,
    fakeRoot: true,
    hasChildren: rootChildren.length + orphanChildren.length > 0,
  } satisfies TreeNode;
}

function collectExpandableIds(node: TreeNode) {
  const ids: string[] = [];
  const visit = (current: TreeNode) => {
    if (current.hasChildren) {
      ids.push(current.uuid);
    }

    current.children.forEach(visit);
  };

  visit(node);

  return ids;
}

function flattenVisibleRows(root: TreeNode, expandedIds: Set<string>) {
  const rows: TreeNode[] = [];
  const visit = (node: TreeNode) => {
    rows.push(node);

    if (!node.hasChildren || !expandedIds.has(node.uuid)) {
      return;
    }

    node.children.forEach(visit);
  };

  visit(root);

  return rows;
}

function EnterpriseStructureTree({
  expandedIds,
  items,
  selectedId,
  onOpenDetails,
  onSelect,
  onToggle,
}: {
  expandedIds: Set<string>;
  items: EnterpriseStructureItem[];
  selectedId: string;
  onOpenDetails: (item: EnterpriseStructureItem) => void;
  onSelect: (item: EnterpriseStructureItem) => void;
  onToggle: (id: string) => void;
}) {
  const root = useMemo(() => buildTree(items), [items]);
  const rows = useMemo(() => flattenVisibleRows(root, expandedIds), [expandedIds, root]);

  return (
    <div className="min-h-0 overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
      <div className="grid grid-cols-[minmax(280px,1fr)_120px_minmax(150px,0.55fr)] border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <div>დასახელება / Description</div>
        <div>კოდი / Code</div>
        <div className="hidden xl:block">მშობელი / Parent</div>
      </div>

      <div className="max-h-[calc(100vh-390px)] min-h-[360px] overflow-auto">
        {rows.map((item, index) => {
          const expanded = expandedIds.has(item.uuid);
          const selected = selectedId === item.uuid;
          const rowKey = item.uuid || item.ref || item.name;

          return (
            <div
              aria-selected={selected}
              className={`tree-row-enter grid min-h-8 cursor-pointer grid-cols-[minmax(280px,1fr)_120px_minmax(150px,0.55fr)] items-center border-b border-slate-200 px-3 text-xs transition-[background-color,opacity,transform] duration-150 ${
                selected ? "bg-blue-50 ring-1 ring-inset ring-blue-200" : item.fakeRoot ? "bg-slate-100/80" : index % 2 === 0 ? "bg-white hover:bg-blue-50/50" : "bg-slate-50/70 hover:bg-blue-50/50"
              }`}
              key={rowKey}
              role="row"
              tabIndex={0}
              onClick={() => onSelect(item)}
              onDoubleClick={() => {
                if (!item.fakeRoot) {
                  onOpenDetails(item);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  onSelect(item);
                }

                if (event.key === " " && item.hasChildren) {
                  event.preventDefault();
                  onToggle(item.uuid);
                }
              }}
            >
              <div className="flex min-w-0 items-center gap-1.5 py-1.5" style={{ paddingLeft: `${Math.min(item.depth, 8) * 18}px` }}>
                {item.hasChildren ? (
                  <button
                    aria-expanded={expanded}
                    aria-label={expanded ? "აკეცვა" : "გაშლა"}
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggle(item.uuid);
                    }}
                  >
                    <Chevron expanded={expanded} />
                  </button>
                ) : (
                  <span className="grid h-5 w-5 shrink-0 place-items-center text-slate-300">
                    <span className="h-px w-3 rounded bg-slate-300" />
                  </span>
                )}
                <span className={`min-w-0 truncate ${item.fakeRoot || item.hasChildren ? "font-bold text-slate-950" : "font-medium text-slate-800"}`}>{display(item.name)}</span>
              </div>
              <div className="truncate py-1.5 font-medium text-slate-700">{display(item.code)}</div>
              <div className="hidden truncate py-1.5 text-slate-600 xl:block">{item.fakeRoot ? "" : display(item.parent)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
      <dt className="text-[11px] font-semibold text-slate-500">{label}</dt>
      <dd className="break-words text-xs font-semibold text-slate-900">{display(value)}</dd>
    </div>
  );
}

function UsersPanel({
  detail,
  detailError,
  detailLoading,
  detailOpen,
  selected,
  users,
  usersError,
  usersLoading,
  onToggleDetail,
}: {
  detail: EnterpriseStructureDetailItem | null;
  detailError: string;
  detailLoading: boolean;
  detailOpen: boolean;
  selected: EnterpriseStructureItem | null;
  users: EnterpriseStructureUserItem[];
  usersError: string;
  usersLoading: boolean;
  onToggleDetail: () => void;
}) {
  return (
    <aside className="flex min-h-0 flex-col overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
      <header className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-slate-950">მომხმარებლები</h2>
            <p className="mt-1 truncate text-sm text-slate-500">{selected ? display(selected.name) : "ქვედანაყოფი აირჩიეთ"}</p>
          </div>
          <button
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-50"
            disabled={!selected}
            type="button"
            onClick={onToggleDetail}
          >
            დეტალები
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-auto p-4">
        {!selected ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm font-semibold text-slate-500">ქვედანაყოფი აირჩიეთ მომხმარებლების სანახავად</div>
        ) : null}

        {selected && detailOpen ? (
          <section className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-950">საწარმოს სტრუქტურის დეტალები</h3>
                <p className="text-xs text-slate-500">წყარო: 1C</p>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">Read-only</span>
            </div>

            {detailLoading ? <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-500">იტვირთება...</div> : null}
            {detailError ? <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">{detailError}</div> : null}

            {!detailLoading && !detailError && detail ? (
              <dl className="grid gap-2 sm:grid-cols-2">
                <DetailField label="დასახელება" value={detail.name} />
                <DetailField label="კოდი" value={detail.code} />
                <DetailField label="ზედა დონის ქვედანაყოფი" value={detail.parent} />
                <DetailField label="სტატუსი" value={detail.status} />
                <DetailField label="გაყიდვების ძირითადი საწყობი" value={detail.main_sales_warehouse} />
                <DetailField label="შესყიდვების ძირითადი საწყობი" value={detail.main_purchase_warehouse} />
                <DetailField label="ინვენტარიზაციის ძირითადი საწყობი" value={detail.main_inventory_warehouse} />
                <DetailField label="ძირითადი სალარო" value={detail.main_cash_desk} />
                <DetailField label="ტერიტორიული ერთეული" value={detail.territorial_unit} />
                <DetailField label="ინვენტარიზაციის ქვედანაყოფი" value={detail.inventory_department} />
                <DetailField label="პრეფიქსი" value={detail.prefix} />
              </dl>
            ) : null}
          </section>
        ) : null}

        {selected && usersLoading ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-500">იტვირთება...</div> : null}
        {selected && usersError ? <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{usersError}</div> : null}

        {selected && !usersLoading && !usersError && users.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm font-semibold text-slate-500">მომხმარებლები არ მოიძებნა</div>
        ) : null}

        {selected && !usersLoading && !usersError && users.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="grid grid-cols-[minmax(160px,1fr)_minmax(140px,0.8fr)_minmax(140px,0.8fr)_90px] border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <div>მომხმარებელი</div>
              <div>ფიზიკური პირი</div>
              <div>ქვედანაყოფი</div>
              <div>სტატუსი</div>
            </div>
            <div>
              {users.map((user, index) => (
                <div
                  className={`grid min-h-9 grid-cols-[minmax(160px,1fr)_minmax(140px,0.8fr)_minmax(140px,0.8fr)_90px] border-b border-slate-200 px-3 py-2 text-xs last:border-b-0 ${
                    index % 2 === 0 ? "bg-white" : "bg-slate-50/70"
                  }`}
                  key={`${user.user_name}-${user.department}-${index}`}
                >
                  <div className="truncate font-semibold text-slate-900">{display(user.user_name)}</div>
                  <div className="truncate text-slate-600">{display(user.person)}</div>
                  <div className="truncate text-slate-600">{display(user.department)}</div>
                  <div className="truncate font-semibold text-emerald-700">{display(user.status)}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export default function EnterpriseStructurePage() {
  const [items, setItems] = useState<EnterpriseStructureItem[]>([]);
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
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set([FAKE_ROOT_UUID]));
  const [selectedId, setSelectedId] = useState("");
  const [selectedItem, setSelectedItem] = useState<EnterpriseStructureItem | null>(null);
  const [users, setUsers] = useState<EnterpriseStructureUserItem[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [detail, setDetail] = useState<EnterpriseStructureDetailItem | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailOpen, setDetailOpen] = useState(false);

  const treeRoot = useMemo(() => buildTree(items), [items]);
  const expandableIds = useMemo(() => collectExpandableIds(treeRoot), [treeRoot]);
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
      if (searchActive) {
        setExpandedIds(new Set(expandableIds));
      } else {
        setExpandedIds(new Set([FAKE_ROOT_UUID]));
      }
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [expandableIds, searchActive]);

  const loadEnterpriseStructure = useCallback(async () => {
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
      const response = await fetch(`/api/one-c/enterprise-structure?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const result = (await response.json()) as EnterpriseStructureListResponse;

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Unable to load enterprise structure");
      }

      setItems(result.items || []);
      setTotal(result.total || 0);
      setLimit(result.limit || PAGE_SIZE);
      setMode(result.mode || "");
    } catch (loadError) {
      setItems([]);
      setTotal(0);
      setError(loadError instanceof Error ? loadError.message : "Unable to load enterprise structure");
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, matchMode, offset, searchField]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadEnterpriseStructure();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [loadEnterpriseStructure]);

  const loadDepartmentData = useCallback(async (item: EnterpriseStructureItem) => {
    if (item.uuid === FAKE_ROOT_UUID) {
      setSelectedId(FAKE_ROOT_UUID);
      setSelectedItem(null);
      setUsers([]);
      setDetail(null);
      setUsersError("");
      setDetailError("");
      return;
    }

    setSelectedId(item.uuid);
    setSelectedItem(item);
    setUsers([]);
    setDetail(null);
    setUsersError("");
    setDetailError("");
    setUsersLoading(true);
    setDetailLoading(true);

    const usersRequest = fetch(`/api/one-c/enterprise-structure/users?department_uuid=${encodeURIComponent(item.uuid)}`, {
      method: "GET",
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as EnterpriseStructureUsersResponse;

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "Unable to load users");
        }

        setUsers(result.items || []);
      })
      .catch((usersLoadError) => {
        setUsers([]);
        setUsersError(usersLoadError instanceof Error ? usersLoadError.message : "Unable to load users");
      })
      .finally(() => setUsersLoading(false));

    const detailRequest = fetch(`/api/one-c/enterprise-structure/detail?uuid=${encodeURIComponent(item.uuid)}`, {
      method: "GET",
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as EnterpriseStructureDetailResponse;

        if (!response.ok || !result.ok || !result.item) {
          throw new Error(result.error || "Unable to load enterprise structure detail");
        }

        setDetail(result.item);
      })
      .catch((detailLoadError) => {
        setDetail(null);
        setDetailError(detailLoadError instanceof Error ? detailLoadError.message : "Unable to load enterprise structure detail");
      })
      .finally(() => setDetailLoading(false));

    await Promise.allSettled([usersRequest, detailRequest]);
  }, []);

  const rootNodesCount = items.filter(isRootNode).length;
  const childNodesCount = items.length - rootNodesCount;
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

  const selectDepartment = useCallback(
    (item: EnterpriseStructureItem) => {
      void loadDepartmentData(item);
    },
    [loadDepartmentData],
  );

  const openDetails = useCallback(
    (item: EnterpriseStructureItem) => {
      setDetailOpen(true);
      void loadDepartmentData(item);
    },
    [loadDepartmentData],
  );

  return (
    <main className="flex min-h-screen w-full overflow-hidden bg-slate-100 text-slate-950">
      <SuppliersSidebar />

      <section className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">NOVA_TEST / Administrator AICS / 1C:ERP 2 / საცნობარო / საწარმოს სტრუქტურა</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">საწარმოს სტრუქტურა</h1>
              <p className="mt-1 text-sm text-slate-500">ქვედანაყოფების იერარქიული სია 1C-დან.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-blue-700 disabled:opacity-60"
                type="button"
                onClick={() => setExpandedIds(new Set(expandableIds))}
              >
                ყველას გაშლა
              </button>
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-blue-700 disabled:opacity-60"
                type="button"
                onClick={() => setExpandedIds(new Set([FAKE_ROOT_UUID]))}
              >
                ყველას აკეცვა
              </button>
              <button
                className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-blue-700 disabled:opacity-60"
                disabled={loading}
                type="button"
                onClick={() => void loadEnterpriseStructure()}
              >
                Refresh
              </button>
            </div>
          </div>
        </header>

        <div className="space-y-5 p-5">
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard detail={mode ? `mode: ${mode}` : "1C response total"} label="სულ ჩანაწერები" value={total} />
            <StatCard detail={`ნაჩვენებია ${showingTo} / ${total}`} label="მიმდინარე გვერდი" value={items.length} />
            <StatCard detail="parent_uuid ცარიელია ან ნულოვანი" label="Root nodes" value={rootNodesCount} />
            <StatCard detail="მშობელ ქვედანაყოფთან მიბმული" label="Child nodes" value={childNodesCount} />
          </div>

          <section className="rounded-[18px] border border-slate-200/80 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
            <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_180px_180px_auto]">
              <input
                className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
                placeholder="Search enterprise structure..."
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
              <p className="text-sm font-semibold text-slate-800">ჩანაწერები ვერ მოიძებნა</p>
              <p className="mt-1 text-sm text-slate-500">შეცვალეთ ძებნის ტექსტი ან ფილტრები.</p>
            </div>
          ) : null}

          {!loading && !error && items.length > 0 ? (
            <div className="grid min-h-[520px] gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(420px,1fr)]">
              <EnterpriseStructureTree
                expandedIds={expandedIds}
                items={items}
                selectedId={selectedId}
                onOpenDetails={openDetails}
                onSelect={selectDepartment}
                onToggle={toggleNode}
              />
              <UsersPanel
                detail={detail}
                detailError={detailError}
                detailLoading={detailLoading}
                detailOpen={detailOpen}
                selected={selectedItem}
                users={users}
                usersError={usersError}
                usersLoading={usersLoading}
                onToggleDetail={() => setDetailOpen((current) => !current)}
              />
            </div>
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
