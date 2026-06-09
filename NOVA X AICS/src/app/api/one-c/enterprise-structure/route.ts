import { NextResponse } from "next/server";
import type { EnterpriseStructureListResponse } from "@/types/suppliers";

function getOneCEnterpriseStructureUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  return baseUrl.endsWith("/hs/nova") ? `${baseUrl}/enterprise-structure` : `${baseUrl}/hs/nova/enterprise-structure`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Enterprise Structure] mode=${mode}`);
    console.info(`[1C Enterprise Structure] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

function getQueryOptions(request: Request) {
  const requestUrl = new URL(request.url);
  const search = requestUrl.searchParams.get("search") || "";
  const searchField = requestUrl.searchParams.get("searchField") || "all";
  const matchMode = requestUrl.searchParams.get("matchMode") || "contains";
  const rawLimit = Number(requestUrl.searchParams.get("limit") || "500");
  const rawOffset = Number(requestUrl.searchParams.get("offset") || "0");
  const limit = String(Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 500, 1), 1000));
  const offset = String(Math.max(Number.isFinite(rawOffset) ? rawOffset : 0, 0));

  return { search, searchField, matchMode, limit, offset };
}

function getQueryUrl(request: Request, oneCUrl: string) {
  const { search, searchField, matchMode, limit, offset } = getQueryOptions(request);
  const query = [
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
  const oneCUrl = getOneCEnterpriseStructureUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const finalUrl = oneCUrl ? getQueryUrl(request, oneCUrl) : null;
  const queryOptions = getQueryOptions(request);

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Enterprise Structure GET] url=${finalUrl || "not configured"}`);
  }

  if (mode === "mock" || !finalUrl || !username || !password) {
    const mockItems = [
      {
        name: "შპს ნოვა",
        code: "0001",
        ref: "mock-root",
        parent: "",
        is_group: true,
        uuid: "mock-root",
        parent_uuid: "00000000-0000-0000-0000-000000000000",
        status: "active",
      },
      {
        name: "დისტრიბუცია",
        code: "0002",
        ref: "mock-distribution",
        parent: "შპს ნოვა",
        is_group: true,
        uuid: "mock-distribution",
        parent_uuid: "mock-root",
        status: "active",
      },
      {
        name: "დისტრიბუცია აღმოსავლეთი",
        code: "0003",
        ref: "mock-distribution-east",
        parent: "დისტრიბუცია",
        is_group: false,
        uuid: "mock-distribution-east",
        parent_uuid: "mock-distribution",
        status: "active",
      },
    ];
    const normalizedSearch = queryOptions.search.trim().toLowerCase();
    const getValues = (item: (typeof mockItems)[number]) => {
      if (queryOptions.searchField === "name") {
        return [item.name];
      }

      if (queryOptions.searchField === "code") {
        return [item.code];
      }

      if (queryOptions.searchField === "parent") {
        return [item.parent];
      }

      return [item.name, item.code, item.parent];
    };
    const matches = (value: string) => {
      const normalizedValue = value.toLowerCase();

      if (queryOptions.matchMode === "startswith") {
        return normalizedValue.startsWith(normalizedSearch);
      }

      if (queryOptions.matchMode === "exact") {
        return normalizedValue === normalizedSearch;
      }

      return normalizedValue.includes(normalizedSearch);
    };
    const filteredItems = normalizedSearch ? mockItems.filter((item) => getValues(item).some(matches)) : mockItems;
    const offset = Number(queryOptions.offset);
    const limit = Number(queryOptions.limit);

    return NextResponse.json<EnterpriseStructureListResponse>({
      ok: true,
      mode: "mock",
      items: filteredItems.slice(offset, offset + limit),
      total: filteredItems.length,
      limit,
      offset,
    });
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
    let responseBody: Partial<EnterpriseStructureListResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<EnterpriseStructureListResponse>;
      } catch {
        responseBody = { ok: false, items: [], total: 0, limit: Number(queryOptions.limit), offset: Number(queryOptions.offset), error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<EnterpriseStructureListResponse>(
        {
          ok: false,
          mode: "real",
          items: [],
          total: 0,
          limit: Number(queryOptions.limit),
          offset: Number(queryOptions.offset),
          error: responseBody.error || `1C request failed with HTTP ${response.status}`,
        },
        { status: response.status },
      );
    }

    return NextResponse.json<EnterpriseStructureListResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      items: responseBody.items || [],
      total: responseBody.total ?? responseBody.items?.length ?? 0,
      limit: responseBody.limit ?? Number(queryOptions.limit),
      offset: responseBody.offset ?? Number(queryOptions.offset),
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<EnterpriseStructureListResponse>(
      {
        ok: false,
        mode: "real",
        items: [],
        total: 0,
        limit: Number(queryOptions.limit),
        offset: Number(queryOptions.offset),
        error: error instanceof Error ? error.message : "Unable to reach 1C service",
      },
      { status: 502 },
    );
  }
}
