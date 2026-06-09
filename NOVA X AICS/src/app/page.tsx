import Link from "next/link";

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
  | "document"
  | "mail"
  | "check"
  | "clock"
  | "filter"
  | "more";

const icons: Record<IconName, React.ReactNode> = {
  home: (
    <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
  ),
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
  shield: (
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
  ),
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
  document: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v5h4M9 13h6M9 17h4" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  check: <path d="m20 6-11 11-5-5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
  more: <path d="M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />,
};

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

const sidebarItems = [
  { label: "Quick menu", icon: "home", href: "/" },
  { label: "მარკეტინგი და დაგეგმვა", icon: "target", href: "#" },
  { label: "გაყიდვები", icon: "chart", href: "#" },
  { label: "შესყიდვები", icon: "cart", href: "/purchases/suppliers" },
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
] satisfies { label: string; icon: IconName; href: string; children?: { label: string; href: string }[] }[];

const kpis = [
  { label: "ჩემი დავალებები", value: "8", detail: "3 overdue", trend: "+2 today" },
  { label: "შეტყობინებები", value: "24", detail: "6 unread", trend: "12:00 last" },
  { label: "ურეგულირებები", value: "5", detail: "awaiting review", trend: "2 high" },
  { label: "მიმდინარე სამუშაოები", value: "421", detail: "open items", trend: "+18" },
];

const quickActions = [
  "შექმნა",
  "გადაწყვეტა",
  "მონაცემების განახლება",
  "გასაცემი დავალება",
  "More actions",
];

const tasks = [
  { title: "საწყობის და მომსახურების რეგლამენტები", owner: "Administrator AICS", date: "20.11.2025", status: "Review" },
  { title: "გადარიცხვები და დამადასტურებელი დოკუმენტები", owner: "ფინანსები", date: "28.05.2024", status: "Open" },
  { title: "წარმოების უკუკავშირის ანგარიშები", owner: "წარმოება", date: "20.03.2025", status: "Open" },
];

const notifications = [
  { title: "შეტყობინება ახალი ჩანაწერი, or 20.11.2025 (SMS)", time: "20.11.2025 12:00:04" },
  { title: "დამატებითი სისტემური ანგარიში or 28.05.2024", time: "28.05.2024 14:11:36" },
  { title: "კლიენტების უკუკავშირის ანგარიში or 20.03.2025", time: "20.03.2025 22:48:31" },
];

const documents = [
  { type: "მონაცემები", subject: "ალისონ სამველი", date: "20.11.2025 12:00", status: "New" },
  { type: "თემა", subject: "მოწერილობები ალისონ სამველი,", date: "20.11.2025 12:15", status: "Open" },
  { type: "დოკუმენტი", subject: "გასადასახდელი დოკუმენტი", date: "18.11.2025 09:20", status: "Done" },
];

const rightLinks = [
  {
    heading: "გაყიდვები",
    links: ["საქონლის და მომსახურების რეალიზაციები", "გადარიცხვები გაყიდვებზე (421)", "შესყიდვები და განაწილებები გაყიდვებზე (421)"],
  },
  {
    heading: "შესყიდვები",
    links: ["საქონლის და მომსახურების შესყიდვა", "გადარიცხვები გაყიდვებზე (6986)"],
  },
  {
    heading: "საწყობი",
    links: ["საქონლის გადაადგილება", "გადარიცხვები დოკუმენტებზე (183)", "დასადასტურებელი დოკუმენტები (120)"],
  },
  {
    heading: "ადმინისტრირება",
    links: ["ობიექტების მოსალოდნელი ვერსიები", "მომხმარებელი ფინანსი: 678497 (1.15 გბ)", "სისტემური შეტყობინებები (97)"],
  },
];

function Card({
  children,
  className = "",
}: Readonly<{ children: React.ReactNode; className?: string }>) {
  return (
    <section className={`rounded-[20px] border border-slate-200/80 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.05)] ${className}`}>
      {children}
    </section>
  );
}

function CardHeader({
  title,
  action,
}: Readonly<{ title: string; action?: React.ReactNode }>) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
      <h2 className="text-sm font-semibold text-slate-950">{title}</h2>
      {action ?? <Icon name="more" className="h-4 w-4 text-slate-400" />}
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-100 text-slate-900">
      <div className="flex min-h-screen w-full max-w-none overflow-hidden rounded-none border-0 bg-slate-50 shadow-none">
        <aside className="min-h-screen w-20 shrink-0 border-r border-slate-200 bg-white/95 p-3 sm:w-72 sm:p-5">
          <div className="mb-7 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-600/20">
              NX
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold tracking-tight text-slate-950">NOVA X AICS</p>
              <p className="text-xs text-slate-500">1C:ERP 2 workspace</p>
            </div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item, index) => (
              <div key={item.label}>
                <Link
                  className={`group flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm transition ${
                    index === 0
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  }`}
                  href={item.href}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                      index === 0 ? "bg-white text-blue-600 shadow-sm" : "bg-slate-100 text-slate-500 group-hover:text-blue-600"
                    }`}
                  >
                    <Icon name={item.icon} className="h-4 w-4" />
                  </span>
                  <span className="hidden truncate sm:inline">{item.label}</span>
                </Link>
                {item.children ? (
                  <div className="ml-11 mt-1 hidden space-y-1 border-l border-blue-100 pl-3 sm:block">
                    {item.children.map((child) => (
                      <Link className="block rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm hover:text-blue-700" href={child.href} key={child.label}>
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>
        </aside>

        <div className="h-screen min-w-0 flex-1 overflow-y-auto">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur md:px-7">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span>NOVA_TEST</span>
                  <span>/</span>
                  <span>Administrator AICS</span>
                  <span>/</span>
                  <span>1C:ERP 2</span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">Home page</h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                  Operational workspace for tasks, document flow, messages, and current business actions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="flex h-10 min-w-[260px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-400 shadow-inner">
                  <Icon name="search" className="h-4 w-4" />
                  <input
                    className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                    placeholder="Search Ctrl+Shift+F"
                    type="search"
                  />
                </label>
                <button className="grid h-10 w-10 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:text-blue-600">
                  <Icon name="bell" className="h-4 w-4" />
                </button>
                <button className="grid h-10 w-10 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:text-blue-600">
                  <Icon name="star" className="h-4 w-4" />
                </button>
                <button className="flex h-10 items-center gap-2 rounded-2xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700">
                  <Icon name="plus" className="h-4 w-4" />
                  შექმნა
                </button>
              </div>
            </div>
          </header>

          <div className="grid gap-5 p-4 md:p-7 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-5">
              <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
                {kpis.map((kpi) => (
                  <Card className="p-5" key={kpi.label}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-500">{kpi.label}</p>
                        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{kpi.value}</p>
                      </div>
                      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                        <Icon name="document" className="h-5 w-5" />
                      </span>
                    </div>
                    <div className="mt-5 flex items-center justify-between text-xs">
                      <span className="text-slate-500">{kpi.detail}</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">{kpi.trend}</span>
                    </div>
                  </Card>
                ))}
              </section>

              <Card>
                <CardHeader
                  title="ჩემი დავალებები"
                  action={
                    <div className="flex items-center gap-2">
                      <button className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:text-blue-600">
                        <Icon name="refresh" className="h-4 w-4" />
                      </button>
                      <button className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:text-blue-600">
                        <Icon name="filter" className="h-4 w-4" />
                      </button>
                    </div>
                  }
                />
                <div className="p-5">
                  <div className="mb-5 grid gap-3 md:grid-cols-5">
                    {quickActions.map((action, index) => (
                      <button
                        className={`flex min-h-20 items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                          index === 0
                            ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-200 hover:bg-white hover:text-blue-700"
                        }`}
                        key={action}
                      >
                        <span>{action}</span>
                        <Icon name={index === 0 ? "plus" : "arrowRight"} className="h-4 w-4 shrink-0" />
                      </button>
                    ))}
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200">
                    <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-4 py-3 font-semibold">დავალება</th>
                          <th className="px-4 py-3 font-semibold">პასუხისმგებელი</th>
                          <th className="px-4 py-3 font-semibold">ჩარიცხულია / ვადა</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {tasks.map((task) => (
                          <tr className="hover:bg-slate-50" key={task.title}>
                            <td className="px-4 py-4 font-medium text-slate-900">{task.title}</td>
                            <td className="px-4 py-4 text-slate-500">{task.owner}</td>
                            <td className="px-4 py-4 text-slate-500">{task.date}</td>
                            <td className="px-4 py-4">
                              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                {task.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </Card>

              <section className="grid gap-5 lg:grid-cols-2">
                <Card>
                  <CardHeader title="ურეგულირებები" />
                  <div className="p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <input className="h-10 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-300" />
                      <button className="h-10 rounded-2xl border border-slate-200 px-4 text-sm font-semibold text-slate-700">შექმნა</button>
                    </div>
                    <div className="space-y-3">
                      {notifications.map((item, index) => (
                        <article
                          className={`rounded-2xl border p-4 ${
                            index === 0 ? "border-amber-200 bg-amber-50/70" : "border-slate-200 bg-white"
                          }`}
                          key={item.time}
                        >
                          <p className="text-xs font-semibold text-slate-500">{item.title}</p>
                          <p className="mt-2 text-lg font-semibold tracking-tight text-slate-950">{item.time}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                </Card>

                <Card>
                  <CardHeader title="Messages" />
                  <div className="p-5">
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                      {documents.map((doc, index) => (
                        <div
                          className={`grid grid-cols-[32px_1fr_auto] gap-3 border-b border-slate-100 p-4 last:border-b-0 ${
                            index === 1 ? "bg-amber-50/80" : "bg-white"
                          }`}
                          key={`${doc.subject}-${doc.date}`}
                        >
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-blue-600">
                            <Icon name={index === 0 ? "mail" : index === 1 ? "clock" : "check"} className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">{doc.subject}</p>
                            <p className="mt-1 text-xs text-slate-500">{doc.type}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-slate-700">{doc.date}</p>
                            <p className="mt-1 text-xs text-slate-400">{doc.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </section>
            </div>

            <aside className="space-y-5">
              <Card className="p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-emerald-700">მიმდინარე სამუშაოები</h2>
                    <p className="mt-1 text-xs text-slate-500">Grouped operational links</p>
                  </div>
                  <button className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 text-slate-500">
                    <Icon name="more" className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-5">
                  {rightLinks.map((group) => (
                    <div key={group.heading}>
                      <h3 className="mb-2 text-sm font-semibold text-slate-900">{group.heading}</h3>
                      <div className="space-y-2">
                        {group.links.map((link) => (
                          <a className="block rounded-xl px-3 py-2 text-sm leading-5 text-blue-700 hover:bg-blue-50" href="#" key={link}>
                            {link}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-950">System activity</h2>
                  <span className="text-xs font-medium text-slate-400">Today</span>
                </div>
                <div className="mt-6 flex h-44 items-end justify-between gap-2">
                  {[52, 68, 44, 88, 61, 36, 74].map((height, index) => (
                    <div className="flex flex-1 flex-col items-center gap-2" key={height}>
                      <div
                        className={`w-full rounded-t-2xl ${index === 3 ? "bg-blue-600" : "bg-slate-200"}`}
                        style={{ height: `${height}%` }}
                      />
                      <span className="text-[11px] font-medium text-slate-400">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950">Administrator AICS</h2>
                    <p className="mt-1 text-xs text-slate-500">Active workspace profile</p>
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-900 text-sm font-bold text-white">A</div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Open</p>
                    <p className="mt-2 text-xl font-bold text-slate-950">97</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Done</p>
                    <p className="mt-2 text-xl font-bold text-slate-950">86</p>
                  </div>
                </div>
              </Card>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}
