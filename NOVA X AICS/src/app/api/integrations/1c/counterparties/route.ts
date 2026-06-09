import { NextResponse } from "next/server";
import type { CounterpartiesListResponse, OneCPayload, OneCResponse } from "@/types/suppliers";

const allowedTypes = new Set(["company", "person"]);
const allowedRoles = new Set(["supplier", "customer", "both"]);

function isPayload(value: unknown): value is OneCPayload {
  if (!value || typeof value !== "object") {
    return false;
  }

  const payload = value as Partial<OneCPayload>;
  const hasValidCommonFields =
    payload.source_system === "NOVA_AICS" &&
    typeof payload.tax_id === "string" &&
    payload.tax_id.trim().length > 0 &&
    typeof payload.type === "string" &&
    allowedTypes.has(payload.type) &&
    typeof payload.role === "string" &&
    allowedRoles.has(payload.role);

  if (!hasValidCommonFields) {
    return false;
  }

  if (payload.type === "person") {
    return (
      typeof payload.last_name === "string" &&
      payload.last_name.trim().length > 0 &&
      typeof payload.first_name === "string" &&
      payload.first_name.trim().length > 0
    );
  }

  return (
    typeof payload.legal_name === "string" &&
    payload.legal_name.trim().length > 0
  );
}

function withGeneratedIds(payload: OneCPayload): OneCPayload {
  const now = Date.now();
  const suffix = Math.random().toString(36).slice(2, 10);

  return {
    ...payload,
    external_id: payload.external_id || `nova-supplier-${now}`,
    idempotency_key: payload.idempotency_key || `nova-supplier-${now}-${suffix}`,
    full_name: payload.type === "company" ? payload.full_name || payload.legal_name : payload.full_name,
    kpp: payload.kpp || "",
    phone: payload.phone || "",
    email: payload.email || "",
    vat_payer: Boolean(payload.vat_payer),
    sync_tax_data: Boolean(payload.sync_tax_data),
  };
}

function getOneCUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");
  const path = process.env.ONE_C_COUNTERPARTIES_PATH;

  if (!baseUrl || !path) {
    return null;
  }

  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Counterparties] mode=${mode}`);
    console.info(`[1C Counterparties] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

function getCounterpartiesQueryOptions(request: Request) {
  const requestUrl = new URL(request.url);
  const role = requestUrl.searchParams.get("role") || "supplier";
  const search = requestUrl.searchParams.get("search") || "";
  const searchField = requestUrl.searchParams.get("searchField") || "all";
  const matchMode = requestUrl.searchParams.get("matchMode") || "contains";
  const rawLimit = Number(requestUrl.searchParams.get("limit") || "50");
  const rawOffset = Number(requestUrl.searchParams.get("offset") || "0");
  const limit = String(Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 50, 1), 100));
  const offset = String(Math.max(Number.isFinite(rawOffset) ? rawOffset : 0, 0));

  return { role, search, searchField, matchMode, limit, offset };
}

function getCounterpartiesQueryUrl(request: Request, oneCUrl: string) {
  const { role, search, searchField, matchMode, limit, offset } = getCounterpartiesQueryOptions(request);
  const query = [
    ["role", role],
    ["search", search],
    ["searchField", searchField],
    ["matchMode", matchMode],
    ["limit", limit],
    ["offset", offset],
  ]
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");

  return `${oneCUrl}?${query}`;
}

export async function GET(request: Request) {
  const oneCUrl = getOneCUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const finalUrl = oneCUrl ? getCounterpartiesQueryUrl(request, oneCUrl) : null;
  const queryOptions = getCounterpartiesQueryOptions(request);

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Counterparties GET] url=${finalUrl || "not configured"}`);
  }

  if (mode === "mock" || !finalUrl || !username || !password) {
    const mockItems = [
      {
        name: "შპს API Map Test 030",
        business_region: "თბილისი",
        registration_date: "20.11.2025",
        code: "0000030",
        tax_id: "405030030",
        main_manager: "Administrator AICS",
        status: "active",
      },
      {
        name: "შპს Manual Supplier 016",
        business_region: "იმერეთი",
        registration_date: "18.11.2025",
        code: "0000016",
        tax_id: "405016016",
        main_manager: "Administrator AICS",
        status: "active",
      },
      {
        name: "ALIKSANDAR NAUMETS",
        business_region: "",
        registration_date: "12.10.2025",
        code: "0000094",
        tax_id: "PN-100294",
        main_manager: "Administrator AICS",
        status: "draft",
      },
      {
        name: "ABC GROUP PTE LTD",
        business_region: "არა რეზიდენტი",
        registration_date: "04.09.2025",
        code: "0000112",
        tax_id: "SG-998812",
        main_manager: "Administrator AICS",
        status: "active",
      },
    ];
    const normalizedSearch = queryOptions.search.trim().toLowerCase();
    const getMockSearchValues = (item: (typeof mockItems)[number]) => {
      if (queryOptions.searchField === "name") {
        return [item.name];
      }

      if (queryOptions.searchField === "tax_id") {
        return [item.tax_id];
      }

      if (queryOptions.searchField === "main_manager") {
        return [item.main_manager];
      }

      return [item.name, item.tax_id, item.main_manager];
    };
    const matchesMockItem = (value: string) => {
      const normalizedValue = value.toLowerCase();

      if (queryOptions.matchMode === "startsWith") {
        return normalizedValue.startsWith(normalizedSearch);
      }

      if (queryOptions.matchMode === "exact") {
        return normalizedValue === normalizedSearch;
      }

      return normalizedValue.includes(normalizedSearch);
    };
    const filteredItems = normalizedSearch
      ? mockItems.filter((item) =>
          getMockSearchValues(item).some(matchesMockItem),
        )
      : mockItems;
    const offset = Number(queryOptions.offset);
    const limit = Number(queryOptions.limit);
    const mockResponse: CounterpartiesListResponse = {
      ok: true,
      mode: "mock",
      items: filteredItems.slice(offset, offset + limit),
      total: filteredItems.length,
    };

    return NextResponse.json(mockResponse);
  }

  try {
    const response = await fetch(finalUrl, {
      method: "GET",
      headers: {
        Authorization: `Basic ${getBasicAuth(username, password)}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    const responseText = await response.text();
    let responseBody: Partial<CounterpartiesListResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<CounterpartiesListResponse>;
      } catch {
        responseBody = { ok: false, error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          mode: "real",
          items: [],
          total: 0,
          error: responseBody.error || `1C request failed with HTTP ${response.status}`,
        },
        { status: response.status },
      );
    }

    return NextResponse.json({
      ...responseBody,
      ok: responseBody.ok ?? true,
      mode: "real",
      items: responseBody.items || [],
      total: responseBody.total ?? responseBody.items?.length ?? 0,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        mode: "real",
        items: [],
        total: 0,
        error: error instanceof Error ? error.message : "Unable to reach 1C service",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Invalid JSON body" }, { status: 400 });
  }

  if (!isPayload(body)) {
    return NextResponse.json(
      {
        status: "error",
        message: "Required fields: source_system, tax_id, type, role, and legal_name for company or first_name/last_name for person",
      },
      { status: 400 },
    );
  }

  const payload = withGeneratedIds(body);
  const oneCUrl = getOneCUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);

  if (mode === "mock" || !oneCUrl || !username || !password) {
    const mockResponse: OneCResponse = {
      status: "created",
      mode: "mock",
      partner_ref: `mock-partner-${payload.tax_id}`,
      counterparty_ref: `mock-counterparty-${payload.tax_id}`,
      external_id: payload.external_id,
      idempotency_key: payload.idempotency_key,
      message: "Mock mode: 1C environment variables are missing or still use placeholder values.",
      mock: true,
    };

    return NextResponse.json(mockResponse, { status: 200 });
  }

  const auth = getBasicAuth(username, password);

  try {
    const response = await fetch(oneCUrl, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const responseText = await response.text();
    let responseBody: Partial<OneCResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<OneCResponse>;
      } catch {
        responseBody = { message: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          status: "error",
          mode: "real",
          message: responseBody.message || `1C request failed with HTTP ${response.status}`,
          external_id: payload.external_id,
          idempotency_key: payload.idempotency_key,
        },
        { status: response.status },
      );
    }

    return NextResponse.json({
      status: responseBody.status || "created",
      mode: "real",
      partner_ref: responseBody.partner_ref,
      counterparty_ref: responseBody.counterparty_ref,
      external_id: payload.external_id,
      idempotency_key: payload.idempotency_key,
      message: responseBody.message,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        mode: "real",
        message: error instanceof Error ? error.message : "Unable to reach 1C service",
        external_id: payload.external_id,
        idempotency_key: payload.idempotency_key,
      },
      { status: 502 },
    );
  }
}
