import { NextResponse } from "next/server";
import type { BusinessRegionsReferenceResponse } from "@/types/suppliers";

function getOneCBusinessRegionsUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  return baseUrl.endsWith("/hs/nova") ? `${baseUrl}/references/business-regions` : `${baseUrl}/hs/nova/references/business-regions`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Business Regions] mode=${mode}`);
    console.info(`[1C Business Regions] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

function getQueryOptions(request: Request) {
  const requestUrl = new URL(request.url);
  const search = requestUrl.searchParams.get("search") || "";
  const rawLimit = Number(requestUrl.searchParams.get("limit") || "200");
  const rawOffset = Number(requestUrl.searchParams.get("offset") || "0");
  const limit = String(Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 200, 1), 500));
  const offset = String(Math.max(Number.isFinite(rawOffset) ? rawOffset : 0, 0));

  return { search, limit, offset };
}

function getQueryUrl(request: Request, oneCUrl: string) {
  const { search, limit, offset } = getQueryOptions(request);
  const query = [
    ["search", search],
    ["limit", limit],
    ["offset", offset],
  ]
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");

  return `${oneCUrl}?${query}`;
}

export async function GET(request: Request) {
  const oneCUrl = getOneCBusinessRegionsUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const finalUrl = oneCUrl ? getQueryUrl(request, oneCUrl) : null;
  const queryOptions = getQueryOptions(request);

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Business Regions GET] url=${finalUrl || "not configured"}`);
  }

  if (mode === "mock" || !finalUrl || !username || !password) {
    const items = [
      { name: "დისტრიბუცია", code: "", ref: "mock-distribution", parent: "", parent_ref: "", is_group: true, main_manager: "", main_manager_ref: "", status: "active" },
      { name: "დასავლეთ დისტრიბუცია", code: "", ref: "mock-west", parent: "დისტრიბუცია", parent_ref: "mock-distribution", is_group: false, main_manager: "Administrator AICS", main_manager_ref: "", status: "active" },
      { name: "თბილისი კლიენტური მომსახურება", code: "", ref: "mock-tbilisi", parent: "დისტრიბუცია", parent_ref: "mock-distribution", is_group: false, main_manager: "Administrator AICS", main_manager_ref: "", status: "active" },
      { name: "იმერეთის მხარე", code: "", ref: "mock-imereti", parent: "დისტრიბუცია", parent_ref: "mock-distribution", is_group: false, main_manager: "", main_manager_ref: "", status: "active" },
    ];
    const normalizedSearch = queryOptions.search.trim().toLowerCase();
    const filteredItems = normalizedSearch ? items.filter((item) => [item.name, item.parent, item.main_manager].some((value) => value.toLowerCase().includes(normalizedSearch))) : items;
    const offset = Number(queryOptions.offset);
    const limit = Number(queryOptions.limit);

    return NextResponse.json<BusinessRegionsReferenceResponse>({
      ok: true,
      mode: "mock",
      source: "business_regions",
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
    let responseBody: Partial<BusinessRegionsReferenceResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<BusinessRegionsReferenceResponse>;
      } catch {
        responseBody = { ok: false, items: [], total: 0, limit: Number(queryOptions.limit), offset: Number(queryOptions.offset), error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<BusinessRegionsReferenceResponse>(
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

    return NextResponse.json<BusinessRegionsReferenceResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      source: responseBody.source,
      items: responseBody.items || [],
      total: responseBody.total ?? responseBody.items?.length ?? 0,
      limit: responseBody.limit ?? Number(queryOptions.limit),
      offset: responseBody.offset ?? Number(queryOptions.offset),
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<BusinessRegionsReferenceResponse>(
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
