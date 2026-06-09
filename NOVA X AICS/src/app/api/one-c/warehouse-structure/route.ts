import { NextResponse } from "next/server";
import type { WarehouseStructureListResponse } from "@/types/suppliers";

function getOneCWarehouseStructureUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  return baseUrl.endsWith("/hs/nova") ? `${baseUrl}/warehouse-structure` : `${baseUrl}/hs/nova/warehouse-structure`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Warehouse Structure] mode=${mode}`);
    console.info(`[1C Warehouse Structure] url=${oneCUrl || "not configured"}`);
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
  const oneCUrl = getOneCWarehouseStructureUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const finalUrl = oneCUrl ? getQueryUrl(request, oneCUrl) : null;
  const queryOptions = getQueryOptions(request);

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Warehouse Structure GET] url=${finalUrl || "not configured"}`);
  }

  if (mode === "mock" || !finalUrl || !username || !password) {
    const mockItems = [
      {
        name: "ცენტრალური საწყობები",
        code: "WH-ROOT",
        ref: "mock-warehouses",
        parent: "",
        is_group: true,
        warehouse_type: "ჯგუფი",
        department: "",
        responsible_person: "",
        uses_rooms: false,
        status: "active",
      },
      {
        name: "1803 - გურამიშვილის საწყობი",
        code: "1803",
        ref: "mock-1803",
        parent: "ცენტრალური საწყობები",
        is_group: false,
        warehouse_type: "საწყობი",
        department: "ქუთაისი",
        responsible_person: "Administrator AICS",
        uses_rooms: false,
        status: "active",
      },
      {
        name: "2000 - ინვენტარიზაციის საწყობი",
        code: "2000",
        ref: "mock-2000",
        parent: "ცენტრალური საწყობები",
        is_group: false,
        warehouse_type: "ინვენტარიზაცია",
        department: "",
        responsible_person: "",
        uses_rooms: false,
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

      if (queryOptions.searchField === "warehouse_type") {
        return [item.warehouse_type];
      }

      if (queryOptions.searchField === "department") {
        return [item.department];
      }

      if (queryOptions.searchField === "responsible") {
        return [item.responsible_person];
      }

      return [item.name, item.code, item.warehouse_type, item.department, item.responsible_person];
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

    return NextResponse.json<WarehouseStructureListResponse>({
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
    let responseBody: Partial<WarehouseStructureListResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<WarehouseStructureListResponse>;
      } catch {
        responseBody = { ok: false, items: [], total: 0, limit: Number(queryOptions.limit), offset: Number(queryOptions.offset), error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<WarehouseStructureListResponse>(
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

    return NextResponse.json<WarehouseStructureListResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      items: responseBody.items || [],
      total: responseBody.total ?? responseBody.items?.length ?? 0,
      limit: responseBody.limit ?? Number(queryOptions.limit),
      offset: responseBody.offset ?? Number(queryOptions.offset),
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<WarehouseStructureListResponse>(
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
