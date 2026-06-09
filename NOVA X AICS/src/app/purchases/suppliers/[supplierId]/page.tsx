"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SuppliersSidebar } from "../SuppliersModule";
import type { Supplier } from "@/types/suppliers";

type TabId = "main" | "details" | "contacts" | "additional" | "integration";

const tabs: { id: TabId; label: string }[] = [
  { id: "main", label: "Main" },
  { id: "details", label: "მომწოდებლის დეტალიზაცია" },
  { id: "contacts", label: "საკონტაქტო ინფორმაცია" },
  { id: "additional", label: "დამატებითი ინფორმაცია" },
  { id: "integration", label: "ინტეგრაცია" },
];

function display(value?: string) {
  return value && value.trim() ? value : "არ არის მითითებული";
}

function Field({
  label,
  value,
  wide = false,
}: {
  label: string;
  value?: string;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "md:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>
      <input
        className="h-10 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 outline-none"
        readOnly
        value={display(value)}
      />
    </label>
  );
}

function CheckboxLike({ checked, label }: { checked: boolean; label: string }) {
  return (
    <label className="flex min-h-10 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
      <input checked={checked} className="h-4 w-4 accent-blue-600" readOnly type="checkbox" />
      {label}
    </label>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-[20px] border border-slate-200/80 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)] ${className}`}>
      {children}
    </section>
  );
}

function MainTab({ supplier }: { supplier: Supplier }) {
  return (
    <Card className="p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="ორგანიზაციის ტიპი / legal type" value="იურ. პირი" />
        <Field label="კოდი" value={supplier.code} />
        <Field label="რეგისტრაციის თარიღი" value={supplier.registrationDate || supplier.registration_date} />
        <Field label="სრული დასახელება" value={supplier.name} />
        <Field label="სამუშაო დასახელება" value={supplier.name} />
        <Field label="ს/ნ / tax_id" value={supplier.taxId || supplier.tax_id} />
        <Field label="ბიზნეს-რეგიონი" value={supplier.businessRegion || supplier.business_region} />
        <Field label="ძირითადი მენეჯერი" value={supplier.manager || supplier.main_manager} />
        <Field label="სტატუსი" value={supplier.status} />
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-4">
        <CheckboxLike checked={false} label="კლიენტი" />
        <CheckboxLike checked label="მომწოდებელი" />
        <CheckboxLike checked={false} label="სხვა ურთიერთობები" />
        <CheckboxLike checked={supplier.status === "დაბლოკილი"} label="გაუქმებული" />
      </div>

      <label className="mt-5 block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-600">კომენტარი</span>
        <textarea
          className="min-h-28 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none"
          placeholder="კომენტარი არ არის მითითებული"
        />
      </label>
    </Card>
  );
}

function DetailsTab() {
  const fields = [
    "ძველი პროგრამის კოდი",
    "პასუხისმგებელი",
    "დისტრიბუტორი",
    "პროექტები მცირე სისტემაში",
    "შეკვეთის დღე",
    "შეკვეთამდე შეტყობინების შუალედი",
    "ძირითადი სამუშაო არეალი",
    "მარშრუტის მონიშვნა",
    "აქტივობილი",
    "სამუშაო პროფილი",
    "სამუშაო გამოცდილება",
  ];

  return (
    <Card className="p-5">
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <Field key={field} label={field} />
        ))}
      </div>
    </Card>
  );
}

function ContactsTab({ supplier }: { supplier: Supplier }) {
  return (
    <Card className="p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="იურიდიული მისამართი" value={supplier.legalAddress} />
        <Field label="ფაქტობრივი მისამართი" value={supplier.actualAddress} />
        <Field label="ტელეფონი" value={supplier.phone} />
        <Field label="E-mail" value={supplier.email} />
        <Field label="ელექტრონული ფოსტა" value={supplier.email} />
      </div>
    </Card>
  );
}

function AdditionalTab() {
  return (
    <Card className="p-5">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-600">დამატებითი ინფორმაცია</span>
        <textarea
          className="min-h-72 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 outline-none"
          placeholder="დამატებითი ინფორმაცია არ არის მითითებული"
        />
      </label>
    </Card>
  );
}

function IntegrationTab({ loadedAt, supplier }: { loadedAt: string; supplier: Supplier }) {
  return (
    <Card className="p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="source" value="1C" />
        <Field label="mode" value={supplier.mode} />
        <Field label="rowKey" value={supplier.rowKey} />
        <Field label="ref" value={supplier.ref || supplier.partnerRef || supplier.counterpartyRef} />
        <Field label="id" value={supplier.id} />
        <Field label="tax_id" value={supplier.taxId || supplier.tax_id} />
        <Field label="last loaded" value={loadedAt} wide />
      </div>
    </Card>
  );
}

export default function SupplierDetailPage() {
  const params = useParams<{ supplierId: string }>();
  const router = useRouter();
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loadedAt, setLoadedAt] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("main");
  const decodedSupplierId = useMemo(() => decodeURIComponent(params.supplierId || ""), [params.supplierId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const rawSupplier = sessionStorage.getItem("nova.selectedSupplier");

      if (rawSupplier) {
        try {
          const parsedSupplier = JSON.parse(rawSupplier) as Supplier;
          setSupplier(parsedSupplier);
        } catch {
          setSupplier(null);
        }
      }

      setLoadedAt(new Date().toLocaleString("ka-GE"));
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-100 text-slate-900">
      <div className="flex min-h-screen w-full max-w-none overflow-hidden rounded-none border-0 bg-slate-50 shadow-none">
        <SuppliersSidebar />

        <div className="h-screen min-w-0 flex-1 overflow-y-auto">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur md:px-7">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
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
                  <Link className="text-blue-700" href="/purchases/suppliers">
                    მომწოდებლები
                  </Link>
                  <span>/</span>
                  <span className="text-slate-700">{supplier?.name || decodedSupplierId}</span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">{supplier?.name || "მომწოდებელი"}</h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">კონტრაგენტის / მომწოდებლის ბარათი</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {supplier?.status ? (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{supplier.status}</span>
                ) : null}
                <button className="h-10 rounded-2xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20" type="button">
                  შენახვა და დახურვა
                </button>
                <button className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm" type="button">
                  შენახვა
                </button>
                <button className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm" type="button">
                  გენერაცია
                </button>
                <button className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm" type="button">
                  More actions
                </button>
              </div>
            </div>
          </header>

          <div className="space-y-5 p-4 md:p-7">
            <button
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:text-blue-700"
              type="button"
              onClick={() => router.push("/purchases/suppliers")}
            >
              ← მომწოდებლების სიაში დაბრუნება
            </button>

            {!supplier ? (
              <Card className="p-6">
                <h2 className="text-lg font-bold text-slate-950">მომწოდებლის მონაცემები ვერ მოიძებნა.</h2>
                <p className="mt-2 text-sm text-slate-500">დაბრუნდით სიაში და თავიდან აირჩიეთ.</p>
              </Card>
            ) : (
              <>
                <Card className="overflow-hidden">
                  <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3">
                    {tabs.map((tab) => (
                      <button
                        className={`h-10 rounded-2xl px-4 text-sm font-semibold transition ${
                          activeTab === tab.id ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-slate-50 text-slate-600 hover:text-blue-700"
                        }`}
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </Card>

                {activeTab === "main" ? <MainTab supplier={supplier} /> : null}
                {activeTab === "details" ? <DetailsTab /> : null}
                {activeTab === "contacts" ? <ContactsTab supplier={supplier} /> : null}
                {activeTab === "additional" ? <AdditionalTab /> : null}
                {activeTab === "integration" ? <IntegrationTab loadedAt={loadedAt} supplier={supplier} /> : null}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
