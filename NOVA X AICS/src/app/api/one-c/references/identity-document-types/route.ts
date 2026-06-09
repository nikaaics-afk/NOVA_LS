import { NextResponse } from "next/server";
import type { IdentityDocumentTypesResponse } from "@/types/suppliers";

function getOneCIdentityDocumentTypesUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  return baseUrl.endsWith("/hs/nova") ? `${baseUrl}/references/identity-document-types` : `${baseUrl}/hs/nova/references/identity-document-types`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Identity Document Types] mode=${mode}`);
    console.info(`[1C Identity Document Types] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

function getQueryOptions(request: Request) {
  const requestUrl = new URL(request.url);
  const search = requestUrl.searchParams.get("search") || "";
  const rawLimit = Number(requestUrl.searchParams.get("limit") || "50");
  const rawOffset = Number(requestUrl.searchParams.get("offset") || "0");
  const limit = String(Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 50, 1), 100));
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
  const oneCUrl = getOneCIdentityDocumentTypesUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const finalUrl = oneCUrl ? getQueryUrl(request, oneCUrl) : null;
  const queryOptions = getQueryOptions(request);

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Identity Document Types GET] url=${finalUrl || "not configured"}`);
  }

  if (mode === "mock" || !finalUrl || !username || !password) {
    const names = ["ბინადრობის მოწმობა", "დაბადების მოწმობა", "მართვის მოწმობა", "პასპორტი", "პირადობის მოწმობა", "სამხედრო ბილეთი", "სახელმწიფო ორგანოების მიერ გაცემული სხვა ფოტოსურათიანი მოწმობა"];
    const normalizedSearch = queryOptions.search.trim().toLowerCase();
    const filteredItems = names
      .filter((name) => !normalizedSearch || name.toLowerCase().includes(normalizedSearch))
      .map((name) => ({
        name,
        code: "",
        ref: name,
        presentation: name,
        mvd_code: "",
        pfr_code: "",
        status: "active",
      }));
    const offset = Number(queryOptions.offset);
    const limit = Number(queryOptions.limit);

    return NextResponse.json<IdentityDocumentTypesResponse>({
      ok: true,
      mode: "mock",
      source: "mock",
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
    let responseBody: Partial<IdentityDocumentTypesResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<IdentityDocumentTypesResponse>;
      } catch {
        responseBody = { ok: false, items: [], total: 0, limit: Number(queryOptions.limit), offset: Number(queryOptions.offset), error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<IdentityDocumentTypesResponse>(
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

    return NextResponse.json<IdentityDocumentTypesResponse>({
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
    return NextResponse.json<IdentityDocumentTypesResponse>(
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
