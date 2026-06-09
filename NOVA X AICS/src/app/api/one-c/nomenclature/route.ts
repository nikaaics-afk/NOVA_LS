import { NextResponse } from "next/server";
import type { NomenclatureListResponse } from "@/types/suppliers";

function getOneCNomenclatureUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  return baseUrl.endsWith("/hs/nova") ? `${baseUrl}/nomenclature` : `${baseUrl}/hs/nova/nomenclature`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Nomenclature] mode=${mode}`);
    console.info(`[1C Nomenclature] url=${oneCUrl || "not configured"}`);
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
  const rawLimit = Number(requestUrl.searchParams.get("limit") || "50");
  const rawOffset = Number(requestUrl.searchParams.get("offset") || "0");
  const limit = String(Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 50, 1), 100));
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
  const oneCUrl = getOneCNomenclatureUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const finalUrl = oneCUrl ? getQueryUrl(request, oneCUrl) : null;
  const queryOptions = getQueryOptions(request);

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Nomenclature GET] url=${finalUrl || "not configured"}`);
  }

  if (mode === "mock" || !finalUrl || !username || !password) {
    const mockItems = [
      {
        name: "Eye protection led lighting განთება",
        description: "Eye protection led lighting განთება",
        article: "1844025",
        main_barcode: "1844025",
        barcode: "1844025",
        code: "NOM-1844025",
        ref: "mock-1844025",
        status: "active",
      },
      {
        name: "ბარის სკამი Bar chair",
        description: "ბარის სკამი Bar chair",
        article: "BAR-CHAIR",
        main_barcode: "3009902074550",
        barcode: "3009902074550",
        code: "NOM-CHAIR",
        ref: "mock-chair",
        status: "active",
      },
    ];
    const normalizedSearch = queryOptions.search.trim().toLowerCase();
    const getValues = (item: (typeof mockItems)[number]) => {
      if (queryOptions.searchField === "description") {
        return [item.description, item.name];
      }

      if (queryOptions.searchField === "article") {
        return [item.article];
      }

      if (queryOptions.searchField === "barcode") {
        return [item.barcode, item.main_barcode];
      }

      if (queryOptions.searchField === "code") {
        return [item.code];
      }

      return [item.name, item.description, item.article, item.barcode, item.main_barcode, item.code];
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

    return NextResponse.json<NomenclatureListResponse>({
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
    let responseBody: Partial<NomenclatureListResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<NomenclatureListResponse>;
      } catch {
        responseBody = { ok: false, items: [], total: 0, limit: Number(queryOptions.limit), offset: Number(queryOptions.offset), error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<NomenclatureListResponse>(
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

    return NextResponse.json<NomenclatureListResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      items: responseBody.items || [],
      total: responseBody.total ?? responseBody.items?.length ?? 0,
      limit: responseBody.limit ?? Number(queryOptions.limit),
      offset: responseBody.offset ?? Number(queryOptions.offset),
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<NomenclatureListResponse>(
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
