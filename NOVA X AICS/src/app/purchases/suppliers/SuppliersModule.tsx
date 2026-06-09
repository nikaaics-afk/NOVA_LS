"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CounterpartiesListResponse,
  CounterpartyListItem,
  BusinessRegionReferenceItem,
  BusinessRegionsReferenceResponse,
  IdentityDocumentTypeItem,
  IdentityDocumentTypesResponse,
  IntegrationLogItem,
  OneCPayload,
  OneCResponse,
  ResponsibleReferenceItem,
  ResponsiblesReferenceResponse,
  Supplier,
  SupplierFormData,
  TaxpayerLookupResponse,
  UserReferenceItem,
  UsersReferenceResponse,
} from "@/types/suppliers";

type IconName =
  | "home"
  | "target"
  | "chart"
  | "cart"
  | "warehouse"
  | "factory"
  | "cash"
  | "users"
  | "shield"
  | "forklift"
  | "report"
  | "calendar"
  | "settings"
  | "search"
  | "bell"
  | "star"
  | "refresh"
  | "plus"
  | "arrowRight"
  | "more"
  | "close"
  | "check"
  | "document";

type SearchField = "all" | "name" | "tax_id" | "main_manager";
type MatchMode = "contains" | "startsWith" | "exact";

const icons: Record<IconName, React.ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="m7 15 3-4 3 2 4-7" />
    </>
  ),
  cart: (
    <>
      <path d="M5 6h16l-2 8H8L5 3H2" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </>
  ),
  warehouse: (
    <>
      <path d="M3 21V9l9-5 9 5v12" />
      <path d="M7 21v-8h10v8" />
      <path d="M9 16h6" />
    </>
  ),
  factory: (
    <>
      <path d="M3 21V9l6 4V9l6 4V5h5v16" />
      <path d="M7 18h2M12 18h2M17 18h2" />
    </>
  ),
  cash: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="3" />
      <path d="M6 10v4M18 10v4" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-8 0v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M2 21v-2a4 4 0 0 1 3-3.87" />
    </>
  ),
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />,
  forklift: (
    <>
      <path d="M5 17h9V7h3v10h4" />
      <path d="M17 10h4M17 13h4M3 17h2" />
      <circle cx="7" cy="19" r="2" />
      <circle cx="15" cy="19" r="2" />
    </>
  ),
  report: (
    <>
      <path d="M6 3h9l3 3v15H6z" />
      <path d="M14 3v4h4" />
      <path d="M9 15h6M9 11h6" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M4 11h16" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 3.4-.2-.1a1.7 1.7 0 0 0-2 .2 1.7 1.7 0 0 0-.8 1.7V22H9.2v-.2a1.7 1.7 0 0 0-.8-1.7 1.7 1.7 0 0 0-2-.2l-.2.1-2-3.4.1-.1A1.7 1.7 0 0 0 4.6 15 1.7 1.7 0 0 0 3 14H2v-4h1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-3.4.2.1a1.7 1.7 0 0 0 2-.2A1.7 1.7 0 0 0 9.2 2V2h5.6v.2a1.7 1.7 0 0 0 .8 1.7 1.7 1.7 0 0 0 2 .2l.2-.1 2 3.4-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h1v4h-1a1.7 1.7 0 0 0-1.6 1Z" />
    </>
  ),
  search: <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />,
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </>
  ),
  star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  arrowRight: <path d="M5 12h14M13 5l7 7-7 7" />,
  more: <path d="M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  check: <path d="m20 6-11 11-5-5" />,
  document: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v5h4M9 13h6M9 17h4" />
    </>
  ),
};

const sidebarItems = [
  { label: "Quick menu", icon: "home", href: "/" },
  { label: "მარკეტინგი და დაგეგმვა", icon: "target", href: "#" },
  { label: "გაყიდვები", icon: "chart", href: "#" },
  { label: "შესყიდვები", icon: "cart", href: "/purchases/suppliers", children: [{ label: "მომწოდებლები", href: "/purchases/suppliers" }] },
  {
    label: "საცნობარო",
    icon: "document",
    href: "/references/nomenclature",
    children: [
      { label: "ნომენკლატურა", href: "/references/nomenclature" },
      { label: "საწარმოს სტრუქტურა", href: "/references/enterprise-structure" },
      { label: "საწყობები", href: "/references/warehouses" },
    ],
  },
  { label: "საწყობი", icon: "warehouse", href: "#" },
  { label: "წარმოება", icon: "factory", href: "#" },
  { label: "ხელფასი", icon: "cash", href: "#" },
  { label: "კადრები", icon: "users", href: "#" },
  { label: "ფინანსები", icon: "cash", href: "#" },
  { label: "გადასახადები", icon: "shield", href: "#" },
  { label: "რეგულარული აქტივები", icon: "forklift", href: "#" },
  { label: "ანგარიშები ...", icon: "report", href: "#" },
  { label: "ორგანიზატორი", icon: "calendar", href: "#" },
  { label: "ადმინისტრირება", icon: "settings", href: "#" },
] satisfies {
  label: string;
  icon: IconName;
  href: string;
  children?: { label: string; href: string }[];
}[];

const initialForm: SupplierFormData = {
  type: "company",
  legalType: "legal_entity",
  legalName: "",
  fullName: "",
  lastName: "",
  firstName: "",
  middleName: "",
  birthDate: "",
  gender: "",
  countryRefOrCode: "",
  identityDocumentEnabled: false,
  identityDocumentType: "",
  identityDocumentSeries: "",
  identityDocumentNumber: "",
  identityDocumentIssueDate: "",
  identityDocumentValidUntil: "",
  identityDocumentIssuedBy: "",
  identityDocumentDepartmentCode: "",
  email: "",
  phone: "",
  taxId: "",
  kpp: "",
  vatPayer: false,
  syncTaxData: false,
  includeContactPerson: false,
  contactLastName: "",
  contactFirstName: "",
  contactFatherName: "",
  contactPhone: "",
  contactEmail: "",
  contactMobilePhone: "",
  workName: "",
  manager: "Administrator AICS",
  managerRef: "",
  managerUuid: "",
  businessRegion: "",
  businessRegionRef: "",
  businessRegionMainManager: "",
  businessRegionMainManagerRef: "",
  relationTypes: {
    customer: false,
    supplier: true,
    otherRelations: false,
    other: false,
  },
  actualAddress: "",
  legalAddress: "",
  rsLookupUsed: false,
  rsLookupBranch: "",
  rsSource: "",
  rsLegalType: "",
  rsRegistryText: "",
  segment: "",
  oldProgramCode: "",
  responsible: "",
  responsibleRef: "",
  responsibleOwner: "",
  responsibleStorage: "",
  diplomat: "",
  projectManagementSystem: "",
  purchaseDay: "",
  purchaseReminderInterval: "",
  mainWorkArea: "",
  activities: "",
  workProfile: "",
  workExperience: "",
  qualificationIncomeExperience: "",
  specialCode: "",
  note: "",
  includeBankAccount: false,
  bankAccountNumber: "",
  currency: "GEL",
  bankIdentificationCode: "",
  bank: "",
  correspondentAccount: "",
  contractActualAddress: "",
  contractLegalAddress: "",
};

const wizardSteps = [
  "ძირითადი ინფორმაცია",
  "კონტრაგენტის დეტალები",
  "შემოწმება",
];

const SUPPLIERS_PAGE_SIZE = 50;

const searchFields: { label: string; value: SearchField }[] = [
  { label: "ყველა ველი", value: "all" },
  { label: "დასახელება", value: "name" },
  { label: "ს/ნ / tax_id", value: "tax_id" },
  { label: "ძირითადი მენეჯერი", value: "main_manager" },
];

const matchModes: { label: string; value: MatchMode }[] = [
  { label: "ყველგან / Anywhere in line", value: "contains" },
  { label: "დასაწყისში / At the beginning of line", value: "startsWith" },
  { label: "ზუსტი დამთხვევა / Exact match", value: "exact" },
];

function normalizeStatus(status: string): Supplier["status"] {
  if (status === "active" || status === "აქტიური") {
    return "აქტიური";
  }

  if (status === "blocked" || status === "დაბლოკილი") {
    return "დაბლოკილი";
  }

  return "მონახაზი";
}

function normalizeCounterparty(item: CounterpartyListItem, index: number): Supplier {
  const id = item.tax_id || item.code || item.name || `supplier-${index}`;
  const rowKey = id || `${item.tax_id}-${item.name}` || item.name;

  return {
    id,
    ref: item.name,
    rowKey,
    name: item.name || "არ არის მითითებული",
    business_region: item.business_region,
    businessRegion: item.business_region || "არ არის მითითებული",
    registration_date: item.registration_date,
    registrationDate: item.registration_date || "არ არის მითითებული",
    code: item.code || "არ არის მითითებული",
    status: normalizeStatus(item.status),
    tax_id: item.tax_id,
    taxId: item.tax_id || "არ არის მითითებული",
    main_manager: item.main_manager,
    manager: item.main_manager || "Administrator AICS",
    partnerRef: item.name,
    counterpartyRef: item.name,
  };
}

function findSupplierByRefs(items: Supplier[], refs: Array<string | undefined>) {
  const cleanRefs = refs.filter(Boolean);

  return items.find((item) =>
    cleanRefs.some(
          (ref) =>
            ref === item.rowKey ||
            ref === item.ref ||
            ref === item.partnerRef ||
            ref === item.counterpartyRef ||
            ref === item.name ||
            ref === item.id ||
            ref === item.taxId ||
            ref === item.tax_id,
    ),
  );
}

function mergeSuppliers(current: Supplier[], incoming: Supplier[]) {
  const seen = new Set<string>();

  return [...current, ...incoming].filter((supplier) => {
    const key = supplier.rowKey || supplier.ref || supplier.counterpartyRef || supplier.partnerRef || supplier.taxId || supplier.code || supplier.name || supplier.id || "unknown";

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {icons[name]}
    </svg>
  );
}

function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "blue" | "red" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    red: "bg-red-50 text-red-700",
  };

  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  error,
  action,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  action?: React.ReactNode;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>
      <div className={action ? "flex gap-2" : undefined}>
        <input
          aria-label={label}
          className={`h-10 w-full rounded-2xl border bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-50 ${
            error ? "border-red-300" : "border-slate-200"
          }`}
          placeholder={placeholder}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {action}
      </div>
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
}

function ResponsibleSelect({
  value,
  items,
  loading,
  error,
  onChange,
}: {
  value: string;
  items: ResponsibleReferenceItem[];
  loading: boolean;
  error: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = items.filter((item) =>
    [item.name, item.presentation, item.description, item.owner]
      .filter(Boolean)
      .some((part) => String(part).toLowerCase().includes(normalizedQuery)),
  );

  const selectResponsible = (item: ResponsibleReferenceItem) => {
    onChange(item.name);
    setQuery("");
    setOpen(false);
  };

  return (
    <div className="relative" aria-busy={loading}>
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">პასუხისმგებელი</span>
      <button
        aria-expanded={open}
        aria-label="პასუხისმგებელი"
        className="flex h-10 w-full items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 text-left text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <span className={value ? "truncate" : "truncate text-slate-400"}>{value || "ძებნა..."}</span>
        <span className="text-slate-400">{open ? "?" : "?"}</span>
      </button>
      {open ? (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.16)]">
          <div className="border-b border-slate-200 p-2">
            <input
              aria-label="პასუხისმგებლის ძებნა"
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
              placeholder="ძებნა..."
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="max-h-72 overflow-y-auto py-1">
            {filteredItems.map((item) => (
              <button
                className={`block w-full px-3 py-2 text-left text-sm transition hover:bg-blue-50 ${
                  value === item.name ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-700"
                }`}
                key={item.ref || item.name}
                type="button"
                onClick={() => selectResponsible(item)}
              >
                <span className="block truncate">{item.name}</span>
                <span className="block truncate text-xs text-slate-400">{[item.owner, item.storage].filter(Boolean).join(" / ")}</span>
              </button>
            ))}
            {filteredItems.length === 0 ? <p className="px-3 py-3 text-sm font-medium text-slate-500">ჩანაწერი ვერ მოიძებნა</p> : null}
          </div>
        </div>
      ) : null}
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">პასუხისმგებლების სია ვერ ჩაიტვირთა</span> : null}
    </div>
  );
}

function IdentityDocumentTypeSelect({
  value,
  items,
  loading,
  error,
  validationError,
  onChange,
}: {
  value: string;
  items: IdentityDocumentTypeItem[];
  loading: boolean;
  error: string;
  validationError?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">დოკუმენტის ტიპი *</span>
      <select
        aria-label="დოკუმენტის ტიპი"
        className={`h-10 w-full rounded-2xl border bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-50 ${
          validationError ? "border-red-300" : "border-slate-200"
        }`}
        disabled={loading}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{loading ? "იტვირთება..." : "აირჩიეთ დოკუმენტის ტიპი"}</option>
        {items.map((item) => {
          const label = item.name || item.presentation;

          return (
            <option key={item.ref || item.code || label} value={label}>
              {label}
            </option>
          );
        })}
      </select>
      {loading ? <span className="mt-1 block text-xs font-medium text-slate-500">იტვირთება...</span> : null}
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">დოკუმენტის ტიპების სია ვერ ჩაიტვირთა</span> : null}
      {validationError ? <span className="mt-1 block text-xs font-medium text-red-600">{validationError}</span> : null}
    </label>
  );
}

type BusinessRegionNode = {
  item: BusinessRegionReferenceItem;
  key: string;
  children: BusinessRegionNode[];
  depth: number;
};

function getBusinessRegionKey(item: BusinessRegionReferenceItem, duplicateRefs: Set<string>) {
  if (item.ref && !duplicateRefs.has(item.ref)) {
    return item.ref;
  }

  return `${item.parent_ref || "root"}::${item.name}::${item.code || ""}`;
}

function buildBusinessRegionTree(items: BusinessRegionReferenceItem[]) {
  const refCounts = new Map<string, number>();

  items.forEach((item) => {
    if (item.ref) {
      refCounts.set(item.ref, (refCounts.get(item.ref) || 0) + 1);
    }
  });

  const duplicateRefs = new Set(Array.from(refCounts.entries()).filter(([, count]) => count > 1).map(([ref]) => ref));
  const entries = items.map((item) => ({ item, key: getBusinessRegionKey(item, duplicateRefs) }));
  const entryByRef = new Map(entries.filter((entry) => entry.item.ref).map((entry) => [entry.item.ref, entry]));
  const childrenByParentRef = new Map<string, typeof entries>();
  const roots: typeof entries = [];

  entries.forEach((entry) => {
    const parentRef = entry.item.parent_ref?.trim();

    if (!parentRef || !entryByRef.has(parentRef)) {
      roots.push(entry);
      return;
    }

    const children = childrenByParentRef.get(parentRef) || [];
    children.push(entry);
    childrenByParentRef.set(parentRef, children);
  });

  const toNode = (entry: (typeof entries)[number], depth: number): BusinessRegionNode => ({
    item: entry.item,
    key: entry.key,
    depth,
    children: (childrenByParentRef.get(entry.item.ref) || []).map((child) => toNode(child, depth + 1)),
  });

  return roots.map((entry) => toNode(entry, 0));
}

function flattenBusinessRegionTree(nodes: BusinessRegionNode[], expandedKeys: Set<string>) {
  const rows: BusinessRegionNode[] = [];
  const visit = (node: BusinessRegionNode) => {
    rows.push(node);

    if (!expandedKeys.has(node.key)) {
      return;
    }

    node.children.forEach(visit);
  };

  nodes.forEach(visit);

  return rows;
}

function getBusinessRegionPath(item: BusinessRegionReferenceItem, items: BusinessRegionReferenceItem[]) {
  const path = [item.name];
  let parentRef = item.parent_ref?.trim() || "";
  const seen = new Set<string>();

  while (parentRef && !seen.has(parentRef)) {
    seen.add(parentRef);
    const parent = items.find((candidate) => candidate.ref === parentRef);

    if (!parent) {
      break;
    }

    path.unshift(parent.name);
    parentRef = parent.parent_ref?.trim() || "";
  }

  return path.join(" / ");
}

function getSelectedBusinessRegionParentKeys(value: string, items: BusinessRegionReferenceItem[], tree: BusinessRegionNode[]) {
  const selected = items.find((item) => item.name === value || item.ref === value);

  if (!selected) {
    return new Set<string>();
  }

  const keyByRef = new Map<string, string>();
  const visit = (node: BusinessRegionNode) => {
    if (node.item.ref) {
      keyByRef.set(node.item.ref, node.key);
    }

    node.children.forEach(visit);
  };

  tree.forEach(visit);

  const parentKeys = new Set<string>();
  let parentRef = selected.parent_ref?.trim() || "";
  const seen = new Set<string>();

  while (parentRef && !seen.has(parentRef)) {
    seen.add(parentRef);
    const parentKey = keyByRef.get(parentRef);

    if (parentKey) {
      parentKeys.add(parentKey);
    }

    const parent = items.find((item) => item.ref === parentRef);
    parentRef = parent?.parent_ref?.trim() || "";
  }

  return parentKeys;
}

function BusinessRegionSelect({
  value,
  items,
  loading,
  error,
  validationError,
  onChange,
}: {
  value: string;
  items: BusinessRegionReferenceItem[];
  loading: boolean;
  error: string;
  validationError?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const tree = useMemo(() => buildBusinessRegionTree(items), [items]);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set());
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRows = useMemo(() => flattenBusinessRegionTree(tree, expandedKeys), [expandedKeys, tree]);
  const searchRows = useMemo(
    () =>
      normalizedQuery
        ? items.filter((item) =>
            [item.name, item.parent, item.main_manager || ""].some((part) => part.toLowerCase().includes(normalizedQuery)),
          )
        : [],
    [items, normalizedQuery],
  );

  useEffect(() => {
    if (!value || items.length === 0) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setExpandedKeys((current) => {
        const next = new Set(current);
        getSelectedBusinessRegionParentKeys(value, items, tree).forEach((key) => next.add(key));

        return next;
      });
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [items, tree, value]);

  const selectItem = (item: BusinessRegionReferenceItem) => {
    onChange(item.name);
    setOpen(false);
    setQuery("");
  };

  const toggleNode = (key: string) => {
    setExpandedKeys((current) => {
      const next = new Set(current);

      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      return next;
    });
  };

  return (
    <div className="relative">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">ბიზნეს-რეგიონი</span>
      <button
        aria-label="ბიზნეს-რეგიონი"
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-2xl border bg-white px-3 text-left text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-50 ${
          validationError ? "border-red-300" : "border-slate-200"
        }`}
        disabled={loading}
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <span className={value ? "truncate" : "truncate text-slate-400"}>{value || (loading ? "იტვირთება..." : "აირჩიეთ ბიზნეს-რეგიონი")}</span>
        <span className="text-slate-400">{open ? "⌃" : "⌄"}</span>
      </button>

      {open ? (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.16)]">
          <div className="border-b border-slate-200 p-2">
            <input
              aria-label="ბიზნეს-რეგიონის ძებნა"
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
              placeholder="ძებნა..."
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="max-h-72 overflow-y-auto py-1">
            {normalizedQuery
              ? searchRows.map((item) => (
                  <button
                    className={`block w-full px-3 py-2 text-left text-sm transition hover:bg-blue-50 ${value === item.name ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-700"}`}
                    key={item.ref || `${item.parent_ref || "root"}::${item.name}`}
                    type="button"
                    onClick={() => selectItem(item)}
                  >
                    <span className="block truncate">{item.name}</span>
                    <span className="block truncate text-xs text-slate-400">{getBusinessRegionPath(item, items)}</span>
                  </button>
                ))
              : visibleRows.map((node) => {
                  const hasChildren = node.children.length > 0;
                  const expanded = expandedKeys.has(node.key);

                  return (
                    <div className={`flex items-center gap-1 px-2 py-1 text-sm ${value === node.item.name ? "bg-blue-50 text-blue-700" : "text-slate-700"}`} key={node.key}>
                      <div className="flex min-w-0 flex-1 items-center gap-1" style={{ paddingLeft: `${Math.min(node.depth, 8) * 16}px` }}>
                        {hasChildren ? (
                          <button
                            aria-expanded={expanded}
                            aria-label={expanded ? "აკეცვა" : "გაშლა"}
                            className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleNode(node.key);
                            }}
                          >
                            {expanded ? "⌄" : "›"}
                          </button>
                        ) : (
                          <span className="h-6 w-6 shrink-0" />
                        )}
                        <button
                          className={`min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-left transition hover:bg-blue-50 ${node.children.length > 0 ? "font-semibold" : "font-medium"}`}
                          type="button"
                          onClick={() => selectItem(node.item)}
                        >
                          {node.item.name}
                        </button>
                      </div>
                    </div>
                  );
                })}

            {normalizedQuery && searchRows.length === 0 ? <p className="px-3 py-3 text-sm font-medium text-slate-500">ჩანაწერი ვერ მოიძებნა</p> : null}
            {!normalizedQuery && visibleRows.length === 0 ? <p className="px-3 py-3 text-sm font-medium text-slate-500">ჩანაწერი ვერ მოიძებნა</p> : null}
          </div>
        </div>
      ) : null}

      {loading ? <span className="mt-1 block text-xs font-medium text-slate-500">იტვირთება...</span> : null}
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">ბიზნეს რეგიონების სია ვერ ჩაიტვირთა</span> : null}
      {validationError ? <span className="mt-1 block text-xs font-medium text-red-600">{validationError}</span> : null}
    </div>
  );
}

function UserSelect({
  value,
  items,
  error,
  onSearch,
  onChange,
}: {
  value: string;
  items: UserReferenceItem[];
  error: string;
  onSearch: (value: string) => void;
  onChange: (value: string, user?: UserReferenceItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const activeItems = items.filter((item) => item.status !== "inactive" && item.status !== "blocked");

  useEffect(() => {
    if (!open) {
      return;
    }

    const timeout = window.setTimeout(() => {
      onSearch(search);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [onSearch, open, search]);

  const toggleOpen = () => {
    setOpen((current) => {
      const next = !current;

      if (next) {
        setSearch("");
      }

      return next;
    });
  };

  const selectUser = (user: UserReferenceItem) => {
    onChange(user.name, user);
    setOpen(false);
    setSearch("");
  };

  return (
    <div className="relative">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">ძირითადი მენეჯერი</span>
      <button
        aria-label="ძირითადი მენეჯერი"
        className="flex h-10 w-full items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 text-left text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
        type="button"
        onClick={toggleOpen}
      >
        <span className="truncate">{value || "აირჩიეთ მენეჯერი"}</span>
        <span className="text-slate-400">{open ? "⌃" : "⌄"}</span>
      </button>
      {open ? (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.16)]">
          <div className="border-b border-slate-200 p-2">
            <input
              aria-label="მენეჯერის ძებნა"
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
              placeholder="ძებნა..."
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="max-h-72 overflow-y-auto py-1">
            {activeItems.map((item) => (
              <button
                className={`block w-full px-3 py-2 text-left text-sm transition hover:bg-blue-50 ${value === item.name ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-700"}`}
                key={item.uuid || item.ref || item.name}
                type="button"
                onClick={() => selectUser(item)}
              >
                <span className="block truncate">{item.name}</span>
                <span className="block truncate text-xs text-slate-400">{[item.department, item.status].filter(Boolean).join(" / ") || item.person || "active"}</span>
              </button>
            ))}
            {!error && activeItems.length === 0 ? <p className="px-3 py-3 text-sm font-medium text-slate-500">აქტიური მომხმარებლები ვერ მოიძებნა</p> : null}
          </div>
        </div>
      ) : null}
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">მომხმარებლების სია ვერ ჩაიტვირთა</span> : null}
    </div>
  );
}

function CheckboxField({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
      <input className="h-4 w-4 accent-blue-600" checked={checked} type="checkbox" onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

function RadioPill<T extends string>({
  checked,
  label,
  onClick,
}: {
  checked: boolean;
  label: string;
  onClick: () => void;
  value: T;
}) {
  return (
    <button
      className={`h-10 rounded-2xl border px-4 text-sm font-semibold transition ${
        checked ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200"
      }`}
      type="button"
      onClick={onClick}
    >
      {label}
    </button>
  );
}

export function SuppliersSidebar() {
  const pathname = usePathname();

  return (
    <aside className="min-h-screen w-20 shrink-0 border-r border-slate-200 bg-white/95 p-3 sm:w-72 sm:p-5">
      <div className="mb-7 flex items-center gap-3">
        <Link className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-600/20" href="/">
          NX
        </Link>
        <div className="hidden sm:block">
          <p className="text-sm font-bold tracking-tight text-slate-950">NOVA X AICS</p>
          <p className="text-xs text-slate-500">1C:ERP 2 workspace</p>
        </div>
      </div>

      <nav className="space-y-1">
        {sidebarItems.map((item) => {
          const active = item.href !== "#" && (pathname === item.href || pathname.startsWith(`${item.href}/`) || Boolean(item.children?.some((child) => pathname === child.href || pathname.startsWith(`${child.href}/`))));

          return (
            <div key={item.label}>
              <Link
                className={`group flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm transition ${
                  active ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                }`}
                href={item.href}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${active ? "bg-white text-blue-600 shadow-sm" : "bg-slate-100 text-slate-500 group-hover:text-blue-600"}`}>
                  <Icon name={item.icon} className="h-4 w-4" />
                </span>
                <span className="hidden truncate sm:inline">{item.label}</span>
              </Link>
              {item.children ? (
                <div className="ml-11 mt-1 hidden space-y-1 border-l border-blue-100 pl-3 sm:block">
                  {item.children.map((child) => (
                    <Link
                      className={`block rounded-xl px-3 py-2 text-sm font-semibold shadow-sm ${
                        pathname === child.href || pathname.startsWith(`${child.href}/`) ? "bg-white text-blue-700" : "bg-slate-50 text-slate-600 hover:text-blue-700"
                      }`}
                      href={child.href}
                      key={child.label}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

function SuppliersTable({
  suppliers,
  selectedId,
  onSelect,
  onOpen,
}: {
  suppliers: Supplier[];
  selectedId?: string;
  onSelect: (supplier: Supplier) => void;
  onOpen: (supplier: Supplier) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">დასახელება</th>
              <th className="px-4 py-3 font-semibold">ბიზნეს-რეგიონი</th>
              <th className="px-4 py-3 font-semibold">რეგისტრაციის თარიღი</th>
              <th className="px-4 py-3 font-semibold">კოდი</th>
              <th className="px-4 py-3 font-semibold">სტატუსი</th>
              <th className="px-4 py-3 font-semibold">ს/ნ</th>
              <th className="px-4 py-3 font-semibold">ძირითადი მენეჯერი</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => {
              const rowKey = supplier.rowKey || supplier.id || supplier.ref || (supplier.taxId || supplier.tax_id ? `${supplier.taxId || supplier.tax_id}-${supplier.name}` : supplier.name);
              const isSelected = rowKey === selectedId;

              return (
                <tr
                  aria-selected={isSelected}
                  className={`select-none border-b cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-200 ${
                    isSelected
                      ? "border-blue-200 bg-blue-50 shadow-[inset_3px_0_0_#2563eb]"
                      : "border-slate-200 odd:bg-white even:bg-slate-50/60 hover:bg-blue-50/60"
                  }`}
                  key={rowKey}
                  onClick={() => onSelect(supplier)}
                  onDoubleClick={() => onOpen(supplier)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      onOpen(supplier);
                    }

                    if (event.key === " ") {
                      event.preventDefault();
                      onSelect(supplier);
                    }
                  }}
                  tabIndex={0}
                  title="Double click to open supplier"
                >
                  <td className="px-4 py-4 font-semibold text-slate-950">{supplier.name}</td>
                  <td className="px-4 py-4 text-slate-600">{supplier.businessRegion || supplier.business_region || "არ არის მითითებული"}</td>
                  <td className="px-4 py-4 text-slate-500">{supplier.registrationDate || supplier.registration_date || "არ არის მითითებული"}</td>
                  <td className="px-4 py-4 font-medium text-slate-600">{supplier.code || "არ არის მითითებული"}</td>
                  <td className="px-4 py-4">
                    <Badge tone={supplier.status === "აქტიური" ? "green" : "slate"}>{supplier.status || "არ არის მითითებული"}</Badge>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{supplier.taxId || supplier.tax_id || "არ არის მითითებული"}</td>
                  <td className="px-4 py-4 text-slate-600">{supplier.manager || supplier.main_manager || "არ არის მითითებული"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SupplierDetailsPanel({ supplier }: { supplier: Supplier | null }) {
  const groups = ["გაყიდვები/შესყიდვები - პროექტები", "დისტრიბუცია", "ექსპორტი", "მომწოდებლები", "პროექტები", "საერთო გაყიდვები"];

  if (!supplier) {
    return (
      <aside className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
        <p className="text-xs font-semibold text-slate-500">მომწოდებელი</p>
        <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-950">ჩანაწერი არ არის არჩეული</h2>
        <p className="mt-3 text-sm leading-6 text-slate-500">მონაცემების ჩატვირთვის შემდეგ აირჩიეთ მომწოდებელი სიიდან.</p>
      </aside>
    );
  }

  return (
    <aside className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">მომწოდებელი</p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-950">{supplier.name}</h2>
        </div>
        <Badge tone={supplier.status === "აქტიური" ? "green" : "slate"}>{supplier.status}</Badge>
      </div>

      <dl className="space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
        <div>
          <dt className="text-xs font-semibold text-slate-500">ელექტრონული დოსიე</dt>
          <dd className="mt-1 text-slate-800">&lt;არ არის მითითებული&gt;</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-slate-500">ტელეფონი</dt>
          <dd className="mt-1 text-slate-800">{supplier.phone || "<არ არის მითითებული>"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-slate-500">მენეჯერი / ძირითადი მენეჯერი</dt>
          <dd className="mt-1 text-slate-800">{supplier.manager || supplier.main_manager || "არ არის მითითებული"}</dd>
        </div>
      </dl>

      <div className="my-5 flex flex-wrap gap-2">
        <a className="rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700" href="#">
          დეტალები
        </a>
        <a className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700" href="#">
          საკონტაქტო პირები (0)
        </a>
      </div>

      <div className="space-y-2">
        {groups.map((group, index) => (
          <details className="rounded-2xl border border-slate-200 bg-white p-3" key={group} open={index === 3}>
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">{group}</summary>
            <p className="mt-3 text-sm leading-6 text-slate-500">მონაცემები ჯერ არ არის დამატებული.</p>
          </details>
        ))}
      </div>
    </aside>
  );
}

function StepBasicInfo({
  documentTypes,
  documentTypesError,
  documentTypesLoading,
  form,
  errors,
  lookupError,
  lookupLoading,
  onLookupTaxId,
  update,
}: {
  documentTypes: IdentityDocumentTypeItem[];
  documentTypesError: string;
  documentTypesLoading: boolean;
  form: SupplierFormData;
  errors: Record<string, string>;
  lookupError: string;
  lookupLoading: boolean;
  onLookupTaxId: () => void;
  update: <K extends keyof SupplierFormData>(key: K, value: SupplierFormData[K]) => void;
}) {
  const isPerson = form.type === "person";
  const changeType = (type: SupplierFormData["type"]) => {
    if (type === form.type) {
      return;
    }

    update("type", type);

    if (type === "company") {
      update("firstName", "");
      update("lastName", "");
      update("middleName", "");
      update("birthDate", "");
      update("gender", "");
      update("countryRefOrCode", "");
      update("identityDocumentEnabled", false);
      update("identityDocumentType", "");
      update("identityDocumentSeries", "");
      update("identityDocumentNumber", "");
      update("identityDocumentIssueDate", "");
      update("identityDocumentValidUntil", "");
      update("identityDocumentIssuedBy", "");
      update("identityDocumentDepartmentCode", "");
      update("legalName", "");
      update("fullName", "");
      update("workName", "");
      return;
    }

    update("legalName", "");
    update("fullName", "");
    update("workName", "");
  };
  const rsInfoRows = [
    ["RS წყარო", form.rsSource],
    ["lookup_branch", form.rsLookupBranch],
    ["სამართლებრივი ტიპი", form.rsLegalType],
    ["მისამართი", form.legalAddress],
    ["დღგ-ის გადამხდელი", form.rsLookupUsed ? (form.vatPayer ? "დიახ" : "არა") : ""],
    ["registry_text", form.rsRegistryText],
  ].filter(([, value]) => value);

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-semibold text-slate-600">Type</p>
        <div className="flex flex-wrap gap-2">
          <RadioPill checked={form.type === "company"} label="კომპანია" value="company" onClick={() => changeType("company")} />
          <RadioPill checked={form.type === "person"} label="კერძო პირი" value="person" onClick={() => changeType("person")} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {isPerson ? (
          <>
            <Field error={errors.lastName} label="გვარი *" value={form.lastName} onChange={(value) => update("lastName", value)} />
            <Field error={errors.firstName} label="სახელი *" value={form.firstName} onChange={(value) => update("firstName", value)} />
            <Field label="მამის სახელი" value={form.middleName} onChange={(value) => update("middleName", value)} />
          </>
        ) : (
          <Field error={errors.legalName} label="სამუშაო დასახელება / დასახელება" value={form.legalName} onChange={(value) => update("legalName", value)} />
        )}
        <Field label="E-mail" type="email" value={form.email} onChange={(value) => update("email", value)} />
        <Field label="ტელეფონი" value={form.phone} onChange={(value) => update("phone", value)} />
        <Field
          action={
            <button
              aria-label="RS ძებნა"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={lookupLoading}
              title="RS ძებნა"
              type="button"
              onClick={(event) => {
                event.preventDefault();
                onLookupTaxId();
              }}
            >
              <Icon name={lookupLoading ? "refresh" : "search"} className={`h-4 w-4 ${lookupLoading ? "animate-spin" : ""}`} />
            </button>
          }
          error={errors.taxId || lookupError}
          label={isPerson ? "ს/ნ / პირადი ნომერი *" : "ს/ნ / tax_id"}
          value={form.taxId}
          onChange={(value) => update("taxId", value.replace(/\D/g, ""))}
        />
      </div>

      <Field error={errors.actualAddress} label="ფაქტობრივი მისამართი *" value={form.actualAddress} onChange={(value) => update("actualAddress", value)} />

      {!isPerson ? (
        <div>
          <p className="mb-2 text-xs font-semibold text-slate-600">Legal type</p>
          <div className="flex flex-wrap gap-2">
            <RadioPill checked={form.legalType === "legal_entity"} label="იურ. პირი" value="legal_entity" onClick={() => update("legalType", "legal_entity")} />
            <RadioPill checked={form.legalType === "non_resident_legal_entity"} label="იურ. პირი (არა რეზიდენტი)" value="non_resident_legal_entity" onClick={() => update("legalType", "non_resident_legal_entity")} />
            <RadioPill checked={form.legalType === "individual_entrepreneur"} label="ინდ. მეწარმე" value="individual_entrepreneur" onClick={() => update("legalType", "individual_entrepreneur")} />
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        <CheckboxField checked={form.vatPayer} label="დღგ-ის გადამხდელი" onChange={(checked) => update("vatPayer", checked)} />
        {!isPerson ? (
          <CheckboxField checked={form.includeContactPerson} label="საკონტაქტო პირის მონაცემების მითითება" onChange={(checked) => update("includeContactPerson", checked)} />
        ) : null}
      </div>

      {form.rsLookupUsed && rsInfoRows.length > 0 ? (
        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <h3 className="mb-3 text-sm font-bold text-blue-950">RS ინფორმაცია</h3>
          <dl className="grid gap-3 md:grid-cols-2">
            {rsInfoRows.map(([label, value]) => (
              <div className="rounded-xl bg-white/80 p-3" key={label}>
                <dt className="text-xs font-semibold text-blue-700">{label}</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {!isPerson && form.includeContactPerson ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="mb-3 text-sm font-bold text-slate-950">საკონტაქტო პირი</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="გვარი" value={form.contactLastName} onChange={(value) => update("contactLastName", value)} />
            <Field label="სახელი" value={form.contactFirstName} onChange={(value) => update("contactFirstName", value)} />
            <Field label="მამის სახელი" value={form.contactFatherName} onChange={(value) => update("contactFatherName", value)} />
            <Field label="ტელეფონი" value={form.contactPhone} onChange={(value) => update("contactPhone", value)} />
            <Field label="E-mail" type="email" value={form.contactEmail} onChange={(value) => update("contactEmail", value)} />
            <Field label="მობ. ტელ." value={form.contactMobilePhone} onChange={(value) => update("contactMobilePhone", value)} />
          </div>
        </div>
      ) : null}

      {isPerson ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <CheckboxField
            checked={form.identityDocumentEnabled}
            label="პირადობის დამადასტურებელი საბუთის მონაცემების მითითება"
            onChange={(checked) => update("identityDocumentEnabled", checked)}
          />

          {form.identityDocumentEnabled ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <IdentityDocumentTypeSelect
                error={documentTypesError}
                items={documentTypes}
                loading={documentTypesLoading}
                validationError={errors.identityDocumentType}
                value={form.identityDocumentType}
                onChange={(value) => update("identityDocumentType", value)}
              />
              <Field label="სერია" value={form.identityDocumentSeries} onChange={(value) => update("identityDocumentSeries", value)} />
              <Field error={errors.identityDocumentNumber} label="ნომერი *" value={form.identityDocumentNumber} onChange={(value) => update("identityDocumentNumber", value)} />
              <Field error={errors.identityDocumentIssueDate} label="გაცემის თარიღი *" type="date" value={form.identityDocumentIssueDate} onChange={(value) => update("identityDocumentIssueDate", value)} />
              <Field label="მოქმედების ვადა" type="date" value={form.identityDocumentValidUntil} onChange={(value) => update("identityDocumentValidUntil", value)} />
              <Field label="ვის მიერ არის გაცემული" value={form.identityDocumentIssuedBy} onChange={(value) => update("identityDocumentIssuedBy", value)} />
              <Field label="ქვედანაყოფის კოდი" value={form.identityDocumentDepartmentCode} onChange={(value) => update("identityDocumentDepartmentCode", value)} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function StepDetails({
  businessRegions,
  businessRegionsError,
  businessRegionsLoading,
  form,
  errors,
  responsibles,
  responsiblesError,
  responsiblesLoading,
  users,
  usersError,
  onBusinessRegionChange,
  onManagerChange,
  onManagerSearch,
  onResponsibleChange,
  update,
}: {
  businessRegions: BusinessRegionReferenceItem[];
  businessRegionsError: string;
  businessRegionsLoading: boolean;
  form: SupplierFormData;
  errors: Record<string, string>;
  responsibles: ResponsibleReferenceItem[];
  responsiblesError: string;
  responsiblesLoading: boolean;
  users: UserReferenceItem[];
  usersError: string;
  onBusinessRegionChange: (value: string) => void;
  onManagerChange: (value: string, user?: UserReferenceItem) => void;
  onManagerSearch: (value: string) => void;
  onResponsibleChange: (value: string) => void;
  update: <K extends keyof SupplierFormData>(key: K, value: SupplierFormData[K]) => void;
}) {
  const updateRelation = (key: keyof SupplierFormData["relationTypes"], value: boolean) => {
    update("relationTypes", { ...form.relationTypes, [key]: value });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="სამუშაო დასახელება" value={form.workName} onChange={(value) => update("workName", value)} />
        <UserSelect error={usersError} items={users} value={form.manager} onChange={onManagerChange} onSearch={onManagerSearch} />
        <BusinessRegionSelect
          error={businessRegionsError}
          items={businessRegions}
          loading={businessRegionsLoading}
          validationError={errors.businessRegion}
          value={form.businessRegion}
          onChange={onBusinessRegionChange}
        />
        <ResponsibleSelect error={responsiblesError} items={responsibles} loading={responsiblesLoading} value={form.responsible} onChange={onResponsibleChange} />
        <Field label="დიპლომატი" value={form.diplomat} onChange={(value) => update("diplomat", value)} />
        <Field label="Segment" value={form.segment} onChange={(value) => update("segment", value)} />
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold text-slate-600">Relation type</p>
        <div className="grid gap-3 md:grid-cols-2">
          <CheckboxField checked={form.relationTypes.customer} label="კლიენტი" onChange={(checked) => updateRelation("customer", checked)} />
          <CheckboxField checked={form.relationTypes.supplier} label="მომწოდებელი" onChange={(checked) => updateRelation("supplier", checked)} />
          <CheckboxField checked={form.relationTypes.otherRelations} label="სხვა ურთიერთობები" onChange={(checked) => updateRelation("otherRelations", checked)} />
          <CheckboxField checked={form.relationTypes.other} label="სხვა" onChange={(checked) => updateRelation("other", checked)} />
        </div>
        {errors.role ? <p className="mt-2 text-xs font-medium text-red-600">{errors.role}</p> : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field error={errors.actualAddress} label="Actual address *" value={form.actualAddress} onChange={(value) => update("actualAddress", value)} />
        <Field label="Legal address" value={form.legalAddress} onChange={(value) => update("legalAddress", value)} />
      </div>
    </div>
  );
}

const REVIEW_EMPTY = "არ არის მითითებული";

function formatReviewValue(value: unknown): string {
  if (typeof value === "boolean") {
    return value ? "კი" : "არა";
  }

  if (value === null || value === undefined) {
    return REVIEW_EMPTY;
  }

  const text = String(value).trim();
  return text || REVIEW_EMPTY;
}

function formatFormType(type: SupplierFormData["type"]) {
  return type === "person" ? "კერძო პირი" : "კომპანია";
}

function formatLegalType(type: SupplierFormData["legalType"]) {
  const labels: Record<SupplierFormData["legalType"], string> = {
    legal_entity: "იურ. პირი",
    non_resident_legal_entity: "იურ. პირი (არა რეზიდენტი)",
    individual_entrepreneur: "ინდ. მეწარმე",
  };

  return labels[type];
}

function formatRelationTypes(form: SupplierFormData) {
  const labels: Array<[keyof SupplierFormData["relationTypes"], string]> = [
    ["customer", "კლიენტი"],
    ["supplier", "მომწოდებელი"],
    ["otherRelations", "სხვა ურთიერთობები"],
    ["other", "სხვა"],
  ];

  return labels.filter(([key]) => form.relationTypes[key]).map(([, label]) => label).join(", ") || REVIEW_EMPTY;
}

function buildOneCPayload(form: SupplierFormData): OneCPayload {
  const identityDocument: OneCPayload["identity_document"] = form.identityDocumentEnabled
    ? {
        enabled: true,
        document_type_ref_or_code: form.identityDocumentType.trim() || undefined,
        series: form.identityDocumentSeries.trim() || undefined,
        number: form.identityDocumentNumber.trim() || undefined,
        issue_date: form.identityDocumentIssueDate.trim() || undefined,
        valid_until: form.identityDocumentValidUntil.trim() || undefined,
        issued_by: form.identityDocumentIssuedBy.trim() || undefined,
        department_code: form.identityDocumentDepartmentCode.trim() || undefined,
      }
    : { enabled: false };

  return {
    source_system: "NOVA_AICS",
    type: form.type,
    role: getRole(form),
    legal_name: form.type === "company" ? form.legalName.trim() : undefined,
    full_name: form.type === "company" ? (form.fullName || form.legalName).trim() : undefined,
    last_name: form.type === "person" ? form.lastName.trim() : undefined,
    first_name: form.type === "person" ? form.firstName.trim() : undefined,
    middle_name: form.type === "person" ? form.middleName.trim() : undefined,
    birth_date: form.type === "person" ? form.birthDate.trim() || undefined : undefined,
    gender: form.type === "person" ? form.gender.trim() || undefined : undefined,
    country_ref_or_code: form.type === "person" ? form.countryRefOrCode.trim() || undefined : undefined,
    tax_id: form.taxId.trim(),
    kpp: form.kpp.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    vat_payer: form.vatPayer,
    sync_tax_data: form.syncTaxData,
    address: form.actualAddress.trim() || undefined,
    actual_address: form.actualAddress.trim() || undefined,
    legal_address: form.legalAddress.trim() || undefined,
    rs_lookup_used: form.rsLookupUsed,
    rs_lookup_branch: form.rsLookupBranch || undefined,
    rs_source: form.rsSource.trim() || undefined,
    rs_legal_type: form.rsLegalType.trim() || undefined,
    rs_registry_text: form.rsRegistryText.trim() || undefined,
    responsible_name: form.responsible.trim() || undefined,
    responsible_ref: form.responsibleRef.trim() || undefined,
    responsible_owner: form.responsibleOwner.trim() || undefined,
    responsible_storage: form.responsibleStorage.trim() || undefined,
    business_region: form.businessRegion.trim() || undefined,
    business_region_ref: form.businessRegionRef.trim() || undefined,
    business_region_main_manager: form.businessRegionMainManager.trim() || undefined,
    business_region_main_manager_ref: form.businessRegionMainManagerRef.trim() || undefined,
    main_manager: form.manager.trim() || undefined,
    main_manager_ref: form.managerRef.trim() || undefined,
    main_manager_uuid: form.managerUuid.trim() || undefined,
    include_contact_person: form.type === "company" ? form.includeContactPerson : undefined,
    identity_document: form.type === "person" ? identityDocument : undefined,
    contact_person:
      form.type === "company" && form.includeContactPerson
        ? {
            last_name: form.contactLastName.trim(),
            first_name: form.contactFirstName.trim(),
            father_name: form.contactFatherName.trim(),
            phone: form.contactPhone.trim(),
            email: form.contactEmail.trim(),
            mobile_phone: form.contactMobilePhone.trim(),
          }
        : undefined,
  };
}

function ReviewSection({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <h3 className="mb-3 text-sm font-bold text-slate-950">{title}</h3>
      <div className="grid gap-3 md:grid-cols-2">{children}</div>
    </section>
  );
}

function ReviewField({ label, mono = false, value }: { label: string; mono?: boolean; value: unknown }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3">
      <dt className="text-xs font-semibold text-slate-500">{label}</dt>
      <dd className={["mt-1 break-words text-sm font-semibold text-slate-900", mono ? "font-mono" : ""].join(" ")}>{formatReviewValue(value)}</dd>
    </div>
  );
}

function StepReview({ form }: { form: SupplierFormData }) {
  return (
    <div className="space-y-5">
      <ReviewSection title="შემოწმება / ძირითადი ინფორმაცია">
        <ReviewField label="ტიპი" value={formatFormType(form.type)} />
        <ReviewField label="სამართლებრივი ტიპი" value={formatLegalType(form.legalType)} />
        {form.type === "company" ? (
          <>
            <ReviewField label="იურ. დასახელება" value={form.legalName} />
            <ReviewField label="სრული დასახელება" value={form.fullName} />
          </>
        ) : (
          <>
            <ReviewField label="გვარი" value={form.lastName} />
            <ReviewField label="სახელი" value={form.firstName} />
            <ReviewField label="მამის სახელი" value={form.middleName} />
          </>
        )}
        <ReviewField label="ს/ნ / tax_id" value={form.taxId} />
        <ReviewField label="KPP" value={form.kpp} />
        <ReviewField label="E-mail" value={form.email} />
        <ReviewField label="ტელეფონი" value={form.phone} />
        <ReviewField label="დღგ-ის გადამხდელი" value={form.vatPayer} />
        <ReviewField label="საგადასახადო მონაცემების სინქრონიზაცია" value={form.syncTaxData} />
      </ReviewSection>

      <ReviewSection title="კონტრაგენტის დეტალები">
        <ReviewField label="სამუშაო დასახელება" value={form.workName} />
        <ReviewField label="ურთიერთობის ტიპი" value={formatRelationTypes(form)} />
        <ReviewField label="ძირითადი მენეჯერი" value={form.manager} />
        <ReviewField label="ძირითადი მენეჯერი Ref" value={form.managerRef} mono />
        <ReviewField label="ძირითადი მენეჯერი UUID" value={form.managerUuid} mono />
        <ReviewField label="ბიზნეს-რეგიონი" value={form.businessRegion} />
        <ReviewField label="ბიზნეს-რეგიონი Ref" value={form.businessRegionRef} mono />
        <ReviewField label="ბიზნეს-რეგიონის მენეჯერი" value={form.businessRegionMainManager} />
        <ReviewField label="პასუხისმგებელი" value={form.responsible} />
        <ReviewField label="პასუხისმგებელი Ref" value={form.responsibleRef} mono />
        <ReviewField label="დიპლომატი / დისტრიბუტორი" value={form.diplomat} />
        <ReviewField label="Segment" value={form.segment} />
      </ReviewSection>

      <ReviewSection title="მისამართები და RS ინფორმაცია">
        <ReviewField label="ფაქტობრივი მისამართი" value={form.actualAddress} />
        <ReviewField label="იურიდიული მისამართი" value={form.legalAddress} />
        <ReviewField label="RS ძებნა გამოყენებულია" value={form.rsLookupUsed} />
        <ReviewField label="RS წყარო" value={form.rsSource} />
        <ReviewField label="lookup_branch" value={form.rsLookupBranch} />
        <ReviewField label="RS სამართლებრივი ტიპი" value={form.rsLegalType} />
        <ReviewField label="registry_text" value={form.rsRegistryText} />
      </ReviewSection>

      {form.type === "person" && form.identityDocumentEnabled ? (
        <ReviewSection title="პირადობის დოკუმენტი">
          <ReviewField label="დოკუმენტის ტიპი" value={form.identityDocumentType} />
          <ReviewField label="სერია" value={form.identityDocumentSeries} />
          <ReviewField label="ნომერი" value={form.identityDocumentNumber} />
          <ReviewField label="გაცემის თარიღი" value={form.identityDocumentIssueDate} />
          <ReviewField label="მოქმედია-მდე" value={form.identityDocumentValidUntil} />
          <ReviewField label="გამცემი ორგანო" value={form.identityDocumentIssuedBy} />
          <ReviewField label="ქვედანაყოფის კოდი" value={form.identityDocumentDepartmentCode} />
        </ReviewSection>
      ) : null}

      {form.type === "company" && form.includeContactPerson ? (
        <ReviewSection title="საკონტაქტო პირი">
          <ReviewField label="გვარი" value={form.contactLastName} />
          <ReviewField label="სახელი" value={form.contactFirstName} />
          <ReviewField label="მამის სახელი" value={form.contactFatherName} />
          <ReviewField label="ტელეფონი" value={form.contactPhone} />
          <ReviewField label="მობ. ტელ." value={form.contactMobilePhone} />
          <ReviewField label="E-mail" value={form.contactEmail} />
        </ReviewSection>
      ) : null}
    </div>
  );
}

function getRole(form: SupplierFormData): OneCPayload["role"] {
  if (form.relationTypes.customer && form.relationTypes.supplier) {
    return "both";
  }

  if (form.relationTypes.customer) {
    return "customer";
  }

  return "supplier";
}

function getFormDisplayName(form: SupplierFormData) {
  if (form.type === "person") {
    return [form.lastName, form.firstName, form.middleName].map((part) => part.trim()).filter(Boolean).join(" ") || "არ არის მითითებული";
  }

  return form.legalName || "არ არის მითითებული";
}

function mapLookupLegalType(legalType: string): SupplierFormData["legalType"] {
  const normalizedLegalType = legalType.trim().toLowerCase();

  if (normalizedLegalType.includes("non") || normalizedLegalType.includes("resident") || normalizedLegalType.includes("არა")) {
    return "non_resident_legal_entity";
  }

  if (normalizedLegalType.includes("entrepreneur") || normalizedLegalType.includes("მეწარმ") || normalizedLegalType.includes("ინდ")) {
    return "individual_entrepreneur";
  }

  return "legal_entity";
}

function getTaxIdValidationError(type: SupplierFormData["type"], value: string) {
  const digits = value.replace(/\D/g, "");

  if (type === "person") {
    return digits.length === 11 ? "" : "კერძო პირისთვის პირადი ნომერი უნდა იყოს ზუსტად 11 ციფრი";
  }

  return digits.length === 9 ? "" : "კომპანიისთვის ს/ნ უნდა იყოს ზუსტად 9 ციფრი";
}

function validateStep(form: SupplierFormData, step: number) {
  const errors: Record<string, string> = {};

  if ((step === 0 || step === 2) && form.type === "company" && !form.legalName.trim()) {
    errors.legalName = "სავალდებულო ველი";
  }

  if ((step === 0 || step === 2) && form.type === "person" && !form.lastName.trim()) {
    errors.lastName = "სავალდებულო ველი";
  }

  if ((step === 0 || step === 2) && form.type === "person" && !form.firstName.trim()) {
    errors.firstName = "სავალდებულო ველი";
  }

  if ((step === 0 || step === 2) && form.type === "person" && form.identityDocumentEnabled && !form.identityDocumentType.trim()) {
    errors.identityDocumentType = "სავალდებულო ველი";
  }

  if ((step === 0 || step === 2) && form.type === "person" && form.identityDocumentEnabled && !form.identityDocumentNumber.trim()) {
    errors.identityDocumentNumber = "სავალდებულო ველი";
  }

  if ((step === 0 || step === 2) && form.type === "person" && form.identityDocumentEnabled && !form.identityDocumentIssueDate.trim()) {
    errors.identityDocumentIssueDate = "სავალდებულო ველი";
  }

  const taxIdError = getTaxIdValidationError(form.type, form.taxId);

  if ((step === 0 || step === 2) && taxIdError) {
    errors.taxId = taxIdError;
  }

  if ((step === 0 || step === 1 || step === 2) && !form.actualAddress.trim()) {
    errors.actualAddress = "ფაქტობრივი მისამართი სავალდებულოა";
  }

  if ((step === 1 || step === 2) && !Object.values(form.relationTypes).some(Boolean)) {
    errors.role = "აირჩიეთ ურთიერთობის ტიპი";
  }

  if ((step === 1 || step === 2) && !form.businessRegion.trim()) {
    errors.businessRegion = "ბიზნეს რეგიონი სავალდებულოა";
  }

  return errors;
}

function SupplierCreateWizard({
  open,
  onClose,
  onCreated,
  onSubmitFailed,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (supplier: Supplier, response: OneCResponse) => void;
  onSubmitFailed: (supplierName: string, response: OneCResponse) => void;
}) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<SupplierFormData>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [responsibles, setResponsibles] = useState<ResponsibleReferenceItem[]>([]);
  const [responsiblesLoading, setResponsiblesLoading] = useState(false);
  const [responsiblesError, setResponsiblesError] = useState("");
  const [businessRegions, setBusinessRegions] = useState<BusinessRegionReferenceItem[]>([]);
  const [businessRegionsLoading, setBusinessRegionsLoading] = useState(false);
  const [businessRegionsError, setBusinessRegionsError] = useState("");
  const [users, setUsers] = useState<UserReferenceItem[]>([]);
  const [, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [documentTypes, setDocumentTypes] = useState<IdentityDocumentTypeItem[]>([]);
  const [documentTypesLoading, setDocumentTypesLoading] = useState(false);
  const [documentTypesError, setDocumentTypesError] = useState("");
  const responsiblesRequestId = useRef(0);
  const businessRegionsRequestId = useRef(0);
  const usersRequestId = useRef(0);
  const documentTypesRequestId = useRef(0);

  const loadUsers = useCallback(async (search = "") => {
    const requestId = usersRequestId.current + 1;
    usersRequestId.current = requestId;
    setUsersLoading(true);
    setUsersError("");

    const params = new URLSearchParams({
      limit: "100",
      offset: "0",
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    try {
      const response = await fetch(`/api/one-c/references/users?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const result = (await response.json()) as UsersReferenceResponse;

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Unable to load users");
      }

      if (usersRequestId.current === requestId) {
        setUsers(result.items || []);
      }
    } catch (error) {
      if (usersRequestId.current === requestId) {
        setUsersError(error instanceof Error ? error.message : "Unable to load users");
      }
    } finally {
      if (usersRequestId.current === requestId) {
        setUsersLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!open || responsibles.length > 0 || responsiblesError) {
      return;
    }

    const requestId = responsiblesRequestId.current + 1;
    responsiblesRequestId.current = requestId;

    const loadResponsibles = async () => {
      setResponsiblesLoading(true);
      setResponsiblesError("");

      try {
        const response = await fetch("/api/one-c/references/responsibles", {
          method: "GET",
          cache: "no-store",
        });
        const result = (await response.json()) as ResponsiblesReferenceResponse;

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "Unable to load responsibles");
        }

        if (responsiblesRequestId.current === requestId) {
          setResponsibles(result.items || []);
        }
      } catch (error) {
        if (responsiblesRequestId.current === requestId) {
          setResponsiblesError(error instanceof Error ? error.message : "Unable to load responsibles");
        }
      } finally {
        if (responsiblesRequestId.current === requestId) {
          setResponsiblesLoading(false);
        }
      }
    };

    void loadResponsibles();
  }, [open, responsibles.length, responsiblesError]);

  useEffect(() => {
    if (!open || businessRegions.length > 0 || businessRegionsError) {
      return;
    }

    const requestId = businessRegionsRequestId.current + 1;
    businessRegionsRequestId.current = requestId;

    const loadBusinessRegions = async () => {
      setBusinessRegionsLoading(true);
      setBusinessRegionsError("");

      try {
        const response = await fetch("/api/one-c/references/business-regions?limit=200", {
          method: "GET",
          cache: "no-store",
        });
        const result = (await response.json()) as BusinessRegionsReferenceResponse;

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "Unable to load business regions");
        }

        if (businessRegionsRequestId.current === requestId) {
          setBusinessRegions(result.items || []);
        }
      } catch (error) {
        if (businessRegionsRequestId.current === requestId) {
          setBusinessRegionsError(error instanceof Error ? error.message : "Unable to load business regions");
        }
      } finally {
        if (businessRegionsRequestId.current === requestId) {
          setBusinessRegionsLoading(false);
        }
      }
    };

    void loadBusinessRegions();
  }, [businessRegions.length, businessRegionsError, open]);

  useEffect(() => {
    if (!open || users.length > 0 || usersError) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void loadUsers();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [loadUsers, open, users.length, usersError]);

  useEffect(() => {
    if (!open || !form.manager) {
      return;
    }

    const selectedUser = users.find((item) => item.name === form.manager || item.ref === form.manager || item.uuid === form.manager);

    if (!selectedUser || (form.managerRef === selectedUser.ref && form.managerUuid === selectedUser.uuid)) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setForm((current) => {
        if (current.manager !== form.manager) {
          return current;
        }

        return {
          ...current,
          manager: selectedUser.name,
          managerRef: selectedUser.ref || "",
          managerUuid: selectedUser.uuid || "",
        };
      });
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [form.manager, form.managerRef, form.managerUuid, open, users]);

  useEffect(() => {
    if (!open || form.type !== "person" || !form.identityDocumentEnabled || documentTypes.length > 0 || documentTypesError) {
      return;
    }

    const requestId = documentTypesRequestId.current + 1;
    documentTypesRequestId.current = requestId;

    const loadDocumentTypes = async () => {
      setDocumentTypesLoading(true);
      setDocumentTypesError("");

      try {
        const response = await fetch("/api/one-c/references/identity-document-types?limit=50", {
          method: "GET",
          cache: "no-store",
        });
        const result = (await response.json()) as IdentityDocumentTypesResponse;

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "Unable to load identity document types");
        }

        if (documentTypesRequestId.current === requestId) {
          setDocumentTypes(result.items || []);
        }
      } catch (error) {
        if (documentTypesRequestId.current === requestId) {
          setDocumentTypesError(error instanceof Error ? error.message : "Unable to load identity document types");
        }
      } finally {
        if (documentTypesRequestId.current === requestId) {
          setDocumentTypesLoading(false);
        }
      }
    };

    void loadDocumentTypes();
  }, [documentTypes.length, documentTypesError, form.identityDocumentEnabled, form.type, open]);

  if (!open) {
    return null;
  }

  const update = <K extends keyof SupplierFormData>(key: K, value: SupplierFormData[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    if (key === "taxId") {
      setLookupError("");
    }
  };

  const updateResponsible = (value: string) => {
    const selectedResponsible = responsibles.find((item) => item.name === value || item.ref === value);

    setForm((current) => ({
      ...current,
      responsible: selectedResponsible?.name || value,
      responsibleRef: selectedResponsible?.ref || "",
      responsibleOwner: selectedResponsible?.owner || "",
      responsibleStorage: selectedResponsible?.storage || "",
    }));
  };

  const updateBusinessRegion = (value: string) => {
    const selectedRegion = businessRegions.find((item) => item.name === value || item.ref === value);

    setForm((current) => ({
      ...current,
      businessRegion: selectedRegion?.name || value,
      businessRegionRef: selectedRegion?.ref || "",
      businessRegionMainManager: selectedRegion?.main_manager || "",
      businessRegionMainManagerRef: selectedRegion?.main_manager_ref || "",
    }));
    setErrors((current) => ({ ...current, businessRegion: "" }));
  };

  const updateManager = (value: string, user?: UserReferenceItem) => {
    const selectedUser = user || users.find((item) => item.name === value || item.ref === value || item.uuid === value);

    setForm((current) => ({
      ...current,
      manager: selectedUser?.name || value,
      managerRef: selectedUser?.ref || "",
      managerUuid: selectedUser?.uuid || "",
    }));
  };

  const searchManagers = (value: string) => {
    void loadUsers(value);
  };

  const close = () => {
    if (submitting) {
      return;
    }

    setStep(0);
    setForm(initialForm);
    setErrors({});
    setSubmitError("");
    setLookupError("");
    onClose();
  };

  const lookupTaxId = async () => {
    const taxId = form.taxId.replace(/\D/g, "");
    setLookupError("");

    const taxIdError = getTaxIdValidationError(form.type, taxId);

    if (taxIdError) {
      setErrors((current) => ({ ...current, taxId: taxIdError }));
      return;
    }

    setLookupLoading(true);

    try {
      const response = await fetch(`/api/one-c/counterparties/lookup-tax-id?tax_id=${encodeURIComponent(taxId)}`, {
        method: "GET",
        cache: "no-store",
      });
      const result = (await response.json()) as TaxpayerLookupResponse;

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "RS ძებნა ვერ შესრულდა");
      }

      if (!result.found || !result.taxpayer) {
        setLookupError("RS-ში მონაცემი ვერ მოიძებნა");
        return;
      }

      const taxpayer = result.taxpayer;
      const rsSource = result.source || taxpayer.source || result.mode || "1C";
      setForm((current) => {
        const lookupName = taxpayer.legal_name || taxpayer.working_name || "";
        const lookupFullName = taxpayer.working_name || taxpayer.legal_name || "";
        const personNameParts = lookupName.trim().split(/\s+/).filter(Boolean);

        return {
          ...current,
          type: current.type,
          legalName: current.type === "company" ? lookupName || current.legalName : current.legalName,
          fullName: current.type === "company" ? lookupFullName || current.fullName : current.fullName,
          lastName: current.type === "person" ? personNameParts[0] || current.lastName : current.lastName,
          firstName: current.type === "person" ? personNameParts[1] || current.firstName : current.firstName,
          middleName: current.type === "person" ? personNameParts.slice(2).join(" ") || current.middleName : current.middleName,
          legalType: taxpayer.legal_type ? mapLookupLegalType(taxpayer.legal_type) : current.legalType,
          vatPayer: Boolean(taxpayer.vat_payer),
          legalAddress: taxpayer.address || current.legalAddress,
          phone: taxpayer.phone || current.phone,
          email: taxpayer.email || current.email,
          rsLookupUsed: true,
          rsLookupBranch: result.lookup_branch || "",
          rsSource,
          rsLegalType: taxpayer.legal_type || "",
          rsRegistryText: result.registry_text || "",
        };
      });
      setErrors((current) => ({ ...current, firstName: "", lastName: "", legalName: "", taxId: "" }));
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : "RS ძებნა ვერ შესრულდა");
    } finally {
      setLookupLoading(false);
    }
  };

  const next = () => {
    const nextErrors = validateStep(form, step);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setStep((current) => Math.min(current + 1, wizardSteps.length - 1));
    }
  };

  const back = () => setStep((current) => Math.max(current - 1, 0));

  const submit = async () => {
    const nextErrors = validateStep(form, 2);
    setErrors(nextErrors);
    setSubmitError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const payload = buildOneCPayload(form);

    setSubmitting(true);

    let failureLogged = false;

    try {
      const response = await fetch("/api/integrations/1c/counterparties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as OneCResponse;

      if (!response.ok || result.status === "error") {
        onSubmitFailed(getFormDisplayName(form), result);
        failureLogged = true;
        throw new Error(result.message || "1C integration failed");
      }

      const now = new Date();
      onCreated(
        {
          id: result.counterparty_ref || result.partner_ref || `local-${now.getTime()}`,
          name: form.type === "person" ? result.partner_ref || result.counterparty_ref || getFormDisplayName(form) : form.legalName,
          businessRegion: form.businessRegion || "არ არის მითითებული",
          registrationDate: now.toLocaleDateString("ka-GE"),
          code: form.oldProgramCode || String(now.getTime()).slice(-7),
          status: "აქტიური",
          taxId: form.taxId,
          manager: form.manager || "Administrator AICS",
          email: form.email,
          phone: form.phone,
          actualAddress: form.actualAddress,
          legalAddress: form.legalAddress,
          partnerRef: result.partner_ref,
          counterpartyRef: result.counterparty_ref,
          integrationStatus: result.status,
        },
        result,
      );
      close();
    } catch (error) {
      if (!failureLogged) {
        onSubmitFailed(getFormDisplayName(form), {
          status: "error",
          message: error instanceof Error ? error.message : "Unable to submit supplier",
        });
      }
      setSubmitError(error instanceof Error ? error.message : "Unable to submit supplier");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/30 p-3 backdrop-blur-sm md:p-6">
      <div className="mx-auto flex max-h-[calc(100vh-48px)] max-w-5xl flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.28)]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">1C assistant</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">ახალი კონტრაგენტის რეგისტრაციის დამხმარე</h2>
          </div>
          <button className="grid h-9 w-9 place-items-center rounded-2xl border border-slate-200 text-slate-500 hover:text-slate-900" type="button" onClick={close}>
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="border-b border-slate-200 bg-slate-50 p-4 md:border-b-0 md:border-r">
            <div className="grid grid-cols-3 gap-2 md:block md:space-y-2">
              {wizardSteps.map((label, index) => (
                <button
                  className={`flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-xs font-semibold transition md:text-sm ${
                    step === index ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : index < step ? "cursor-default bg-white text-slate-700" : "cursor-default bg-white text-slate-500"
                  }`}
                  aria-current={step === index ? "step" : undefined}
                  aria-disabled="true"
                  key={label}
                  tabIndex={-1}
                  type="button"
                >
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${step === index ? "bg-white text-blue-700" : "bg-slate-100 text-slate-500"}`}>
                    {index + 1}
                  </span>
                  <span className="hidden md:inline">{label}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="min-h-0 overflow-y-auto p-5">
            {step === 0 ? (
              <StepBasicInfo
                documentTypes={documentTypes}
                documentTypesError={documentTypesError}
                documentTypesLoading={documentTypesLoading}
                errors={errors}
                form={form}
                lookupError={lookupError}
                lookupLoading={lookupLoading}
                update={update}
                onLookupTaxId={lookupTaxId}
              />
            ) : null}
            {step === 1 ? (
              <StepDetails
                businessRegions={businessRegions}
                businessRegionsError={businessRegionsError}
                businessRegionsLoading={businessRegionsLoading}
                errors={errors}
                form={form}
                responsibles={responsibles}
                responsiblesError={responsiblesError}
                responsiblesLoading={responsiblesLoading}
                users={users}
                usersError={usersError}
                update={update}
                onBusinessRegionChange={updateBusinessRegion}
                onManagerChange={updateManager}
                onManagerSearch={searchManagers}
                onResponsibleChange={updateResponsible}
              />
            ) : null}
            {step === 2 ? <StepReview form={form} /> : null}
            {submitError ? <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{submitError}</div> : null}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4">
          <button className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50" disabled={step === 0 || submitting} type="button" onClick={back}>
            უკან
          </button>
          <div className="flex gap-2">
            <button className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50" disabled={submitting} type="button" onClick={close}>
              გაუქმება
            </button>
            {step < wizardSteps.length - 1 ? (
              <button className="h-10 rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20" type="button" onClick={next}>
                შემდეგი &gt;&gt;
              </button>
            ) : (
              <button className="h-10 rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 disabled:opacity-60" disabled={submitting} type="button" onClick={submit}>
                {submitting ? "იგზავნება..." : "შექმნა"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SuppliersModule() {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [query, setQuery] = useState("");
  const [searchField, setSearchField] = useState<SearchField>("all");
  const [matchMode, setMatchMode] = useState<MatchMode>("contains");
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [success, setSuccess] = useState<OneCResponse | null>(null);
  const [integrationLog, setIntegrationLog] = useState<IntegrationLogItem[]>([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [listMode, setListMode] = useState<"real" | "mock" | null>(null);

  const [totalSuppliers, setTotalSuppliers] = useState(0);

  const loadSuppliers = useCallback(async (
    selectRefs: Array<string | undefined> = [],
    fallbackSupplier?: Supplier,
    options: { search?: string; searchField?: SearchField; matchMode?: MatchMode; offset?: number; append?: boolean } = {},
  ) => {
    const search = options.search ?? "";
    const nextSearchField = options.searchField ?? "all";
    const nextMatchMode = options.matchMode ?? "contains";
    const offset = options.offset ?? 0;
    const append = Boolean(options.append);

    if (append) {
      setLoadingMore(true);
    } else {
      setLoadingSuppliers(true);
    }

    setLoadError("");

    try {
      const params = new URLSearchParams({
        role: "supplier",
        search,
        searchField: nextSearchField,
        matchMode: nextMatchMode,
        limit: String(SUPPLIERS_PAGE_SIZE),
        offset: String(offset),
      });
      const response = await fetch(`/api/integrations/1c/counterparties?${params.toString()}`, {
        cache: "no-store",
      });
      const result = (await response.json()) as CounterpartiesListResponse;

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Unable to load suppliers");
      }

      const nextSuppliers = result.items.map((item, index) => ({
        ...normalizeCounterparty(item, index),
        mode: result.mode,
      }));
      setTotalSuppliers(result.total);

      setSuppliers((current) => {
        let mergedSuppliers = append ? mergeSuppliers(current, nextSuppliers) : nextSuppliers;
        let matchedSupplier = findSupplierByRefs(mergedSuppliers, selectRefs);

        if (!matchedSupplier && fallbackSupplier) {
          mergedSuppliers = mergeSuppliers([fallbackSupplier], mergedSuppliers);
          matchedSupplier = fallbackSupplier;
        }

        setSelectedSupplier((currentSelected) =>
          matchedSupplier ||
          (currentSelected ? findSupplierByRefs(mergedSuppliers, [currentSelected.rowKey, currentSelected.id, currentSelected.name, currentSelected.taxId, currentSelected.tax_id]) : null) ||
          mergedSuppliers[0] ||
          null,
        );

        return mergedSuppliers;
      });
      setListMode(result.mode);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load suppliers");
      if (!append) {
        setSuppliers([]);
        setSelectedSupplier(null);
        setTotalSuppliers(0);
      }
      setListMode(null);
    } finally {
      if (append) {
        setLoadingMore(false);
      } else {
        setLoadingSuppliers(false);
      }
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadSuppliers([], undefined, {
        search: query.trim(),
        searchField,
        matchMode,
        offset: 0,
        append: false,
      });
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [loadSuppliers, matchMode, query, searchField]);

  const openSupplier = (supplier: Supplier) => {
    const rowKey = supplier.rowKey || supplier.id || supplier.ref || (supplier.taxId || supplier.tax_id ? `${supplier.taxId || supplier.tax_id}-${supplier.name}` : supplier.name);
    const supplierForStorage = { ...supplier, rowKey };

    sessionStorage.setItem("nova.selectedSupplier", JSON.stringify(supplierForStorage));
    router.push(`/purchases/suppliers/${encodeURIComponent(rowKey)}`);
  };

  const handleCreated = (supplier: Supplier, response: OneCResponse) => {
    const responseRefs = [response.partner_ref, response.counterparty_ref, supplier.taxId, supplier.tax_id];
    const existingSupplier = findSupplierByRefs(suppliers, responseRefs);
    let logSupplierName = supplier.name;

    if (response.status === "created") {
      setSelectedSupplier(supplier);
    } else if (response.status === "mapped_existing") {
      if (existingSupplier) {
        setSelectedSupplier(existingSupplier);
        logSupplierName = existingSupplier.name;
      } else {
        logSupplierName = response.partner_ref || response.counterparty_ref || supplier.name;
      }
    } else if (response.status === "mapped_by_tax_id") {
      if (existingSupplier) {
        setSelectedSupplier(existingSupplier);
        logSupplierName = existingSupplier.name;
      } else {
        const canonicalName = response.partner_ref || response.counterparty_ref || supplier.name;
        const normalizedSupplier: Supplier = {
          ...supplier,
          id: response.counterparty_ref || response.partner_ref || supplier.id,
          name: canonicalName,
          partnerRef: response.partner_ref,
          counterpartyRef: response.counterparty_ref,
          integrationStatus: response.status,
        };

        setSelectedSupplier(normalizedSupplier);
        logSupplierName = normalizedSupplier.name;
        void loadSuppliers(responseRefs, normalizedSupplier, {
          search: query.trim(),
          searchField,
          matchMode,
          offset: 0,
          append: false,
        });
      }
    }

    if (response.status === "created") {
      void loadSuppliers(responseRefs, supplier, {
        search: query.trim(),
        searchField,
        matchMode,
        offset: 0,
        append: false,
      });
    } else if (response.status === "mapped_existing" || (response.status === "mapped_by_tax_id" && existingSupplier)) {
      void loadSuppliers(responseRefs, undefined, {
        search: query.trim(),
        searchField,
        matchMode,
        offset: 0,
        append: false,
      });
    }
    setSuccess(response);
    setIntegrationLog((current) => [
      {
        id: `${Date.now()}`,
        time: new Date().toLocaleString("ka-GE"),
        supplierName: logSupplierName,
        status: response.status,
        partnerRef: response.partner_ref,
        counterpartyRef: response.counterparty_ref,
        message: response.message,
      },
      ...current,
    ]);
  };

  const handleSubmitFailed = (supplierName: string, response: OneCResponse) => {
    setIntegrationLog((current) => [
      {
        id: `${Date.now()}`,
        time: new Date().toLocaleString("ka-GE"),
        supplierName,
        status: "error",
        partnerRef: response.partner_ref,
        counterpartyRef: response.counterparty_ref,
        message: response.message,
      },
      ...current,
    ]);
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-100 text-slate-900">
      <div className="flex min-h-screen w-full max-w-none overflow-hidden rounded-none border-0 bg-slate-50 shadow-none">
        <SuppliersSidebar />

        <div className="h-screen min-w-0 flex-1 overflow-y-auto">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur md:px-7">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span>NOVA_TEST</span>
                  <span>/</span>
                  <span>Administrator AICS</span>
                  <span>/</span>
                  <span>1C:ERP 2</span>
                  <span>/</span>
                  <span>შესყიდვები</span>
                  <span>/</span>
                  <span className="text-blue-700">მომწოდებლები</span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">მომწოდებლები</h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                  მომწოდებლების სია, სწრაფი ძებნა, 1C კონტრაგენტის რეგისტრაცია და ინტეგრაციის შედეგები.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="flex h-10 min-w-[260px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-400 shadow-inner">
                  <Icon name="search" className="h-4 w-4" />
                  <input
                    className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                    placeholder="ძებნა მომწოდებლებში"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </label>
                <div className="relative">
                  <button
                    className={`flex h-10 items-center gap-2 rounded-2xl border px-3 text-sm font-semibold shadow-sm transition ${
                      advancedSearchOpen ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:text-blue-600"
                    }`}
                    type="button"
                    onClick={() => setAdvancedSearchOpen((current) => !current)}
                  >
                    <Icon name="more" className="h-4 w-4" />
                    ძებნა
                  </button>
                  {advancedSearchOpen ? (
                    <div className="absolute right-0 top-12 z-20 w-72 rounded-[20px] border border-slate-200 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.16)]">
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-600">Search in</span>
                        <select
                          className="h-10 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700 outline-none focus:border-blue-300"
                          value={searchField}
                          onChange={(event) => setSearchField(event.target.value as SearchField)}
                        >
                          {searchFields.map((field) => (
                            <option key={field.value} value={field.value}>
                              {field.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="mt-3 block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-600">Search method</span>
                        <select
                          className="h-10 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700 outline-none focus:border-blue-300"
                          value={matchMode}
                          onChange={(event) => setMatchMode(event.target.value as MatchMode)}
                        >
                          {matchModes.map((mode) => (
                            <option key={mode.value} value={mode.value}>
                              {mode.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ) : null}
                </div>
                <button className="grid h-10 w-10 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:text-blue-600" type="button">
                  <Icon name="bell" className="h-4 w-4" />
                </button>
                <button className="grid h-10 w-10 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:text-blue-600" type="button">
                  <Icon name="star" className="h-4 w-4" />
                </button>
                <button className="flex h-10 items-center gap-2 rounded-2xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700" type="button" onClick={() => setWizardOpen(true)}>
                  <Icon name="plus" className="h-4 w-4" />
                  შექმნა
                </button>
              </div>
            </div>
          </header>

          <div className="grid gap-5 p-4 md:p-7 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-5">
              {loadError ? (
                <section className="rounded-[20px] border border-red-200 bg-red-50 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                  <p className="text-sm font-bold text-red-800">მომწოდებლების ჩატვირთვა ვერ მოხერხდა</p>
                  <p className="mt-1 text-sm text-red-700">{loadError}</p>
                </section>
              ) : null}

              {listMode === "mock" ? (
                <section className="rounded-[20px] border border-amber-200 bg-amber-50/70 p-4 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                  <p className="text-sm font-semibold text-amber-800">Mock mode: მომწოდებლები ნაჩვენებია საცდელი მონაცემებით.</p>
                </section>
              ) : null}

              {success ? (
                <section className="rounded-[20px] border border-emerald-200 bg-emerald-50 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-emerald-800">1C პასუხი მიღებულია</p>
                      <p className="mt-1 text-sm text-emerald-700">
                        status: {success.status}
                        {success.mode ? ` · mode: ${success.mode}` : ""}
                        {!success.mode && success.mock ? " · mock mode" : ""}
                      </p>
                      <p className="mt-2 text-xs text-emerald-700">partner_ref: {success.partner_ref || "არ არის მითითებული"}</p>
                      <p className="mt-1 text-xs text-emerald-700">counterparty_ref: {success.counterparty_ref || "არ არის მითითებული"}</p>
                    </div>
                    <button className="grid h-8 w-8 place-items-center rounded-xl bg-white text-emerald-700" type="button" onClick={() => setSuccess(null)}>
                      <Icon name="close" className="h-4 w-4" />
                    </button>
                  </div>
                </section>
              ) : null}

              <section className="grid gap-4 md:grid-cols-3">
                <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                  <p className="text-sm font-medium text-slate-500">სულ მომწოდებლები</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{suppliers.length}</p>
                </div>
                <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                  <p className="text-sm font-medium text-slate-500">აქტიური</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{suppliers.filter((supplier) => supplier.status === "აქტიური").length}</p>
                </div>
                <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                  <p className="text-sm font-medium text-slate-500">ინტეგრაციის ლოგი</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{integrationLog.length}</p>
                </div>
              </section>

              <section className="rounded-[20px] border border-slate-200/80 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950">მომწოდებლების სია</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {suppliers.length} / {totalSuppliers} ჩანაწერი
                    </p>
                  </div>
                  <button
                    className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:text-blue-600"
                    type="button"
                    onClick={() =>
                      void loadSuppliers(selectedSupplier ? [selectedSupplier.rowKey, selectedSupplier.id, selectedSupplier.name, selectedSupplier.taxId, selectedSupplier.tax_id] : [], undefined, {
                        search: query.trim(),
                        searchField,
                        matchMode,
                        offset: 0,
                        append: false,
                      })
                    }
                  >
                    <Icon name="refresh" className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-5">
                  {loadingSuppliers ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm font-semibold text-slate-500">
                      მომწოდებლები იტვირთება...
                    </div>
                  ) : (
                    <>
                      <SuppliersTable selectedId={selectedSupplier?.rowKey || selectedSupplier?.id} suppliers={suppliers} onOpen={openSupplier} onSelect={setSelectedSupplier} />
                      {suppliers.length < totalSuppliers ? (
                        <div className="mt-4 flex justify-center">
                          <button
                            className="h-10 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-60"
                            disabled={loadingMore}
                            type="button"
                            onClick={() =>
                              void loadSuppliers([], undefined, {
                                search: query.trim(),
                                searchField,
                                matchMode,
                                offset: suppliers.length,
                                append: true,
                              })
                            }
                          >
                            {loadingMore ? "იტვირთება..." : "Load more"}
                          </button>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              </section>

              <section className="rounded-[20px] border border-slate-200/80 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
                  <h2 className="text-sm font-semibold text-slate-950">Integration log</h2>
                  <Icon name="document" className="h-4 w-4 text-slate-400" />
                </div>
                <div className="space-y-3 p-5">
                  {integrationLog.length === 0 ? (
                    <p className="text-sm text-slate-500">ინტეგრაციის ჩანაწერები ჯერ არ არის.</p>
                  ) : (
                    integrationLog.map((item) => (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4" key={item.id}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-slate-950">{item.supplierName}</p>
                          <Badge tone={item.status === "error" ? "red" : "blue"}>{item.status}</Badge>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">{item.time}</p>
                        <p className="mt-1 text-xs text-slate-500">partner_ref: {item.partnerRef || "არ არის მითითებული"}</p>
                        <p className="mt-1 text-xs text-slate-500">counterparty_ref: {item.counterpartyRef || "არ არის მითითებული"}</p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            <SupplierDetailsPanel supplier={selectedSupplier} />
          </div>
        </div>
      </div>

      <SupplierCreateWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreated={handleCreated}
        onSubmitFailed={handleSubmitFailed}
      />
    </main>
  );
}
