import { NextResponse } from "next/server";
import type { UsersReferenceResponse } from "@/types/suppliers";

function getOneCUsersUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  return baseUrl.endsWith("/hs/nova") ? `${baseUrl}/references/users` : `${baseUrl}/hs/nova/references/users`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Users Reference] mode=${mode}`);
    console.info(`[1C Users Reference] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

function getQueryOptions(request: Request) {
  const requestUrl = new URL(request.url);
  const search = requestUrl.searchParams.get("search") || "";
  const rawLimit = Number(requestUrl.searchParams.get("limit") || "100");
  const rawOffset = Number(requestUrl.searchParams.get("offset") || "0");
  const limit = String(Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 100, 1), 500));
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
  const oneCUrl = getOneCUsersUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const finalUrl = oneCUrl ? getQueryUrl(request, oneCUrl) : null;
  const queryOptions = getQueryOptions(request);

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Users Reference GET] url=${finalUrl || "not configured"}`);
  }

  if (mode === "mock" || !finalUrl || !username || !password) {
    const items = [
      {
        name: "Administrator AICS",
        ref: "Administrator AICS",
        uuid: "",
        person: "Administrator AICS",
        person_uuid: "",
        department: "",
        department_uuid: "",
        status: "active",
      },
    ];

    return NextResponse.json<UsersReferenceResponse>({
      ok: true,
      mode: "mock",
      source: "users",
      items,
      total: items.length,
      limit: Number(queryOptions.limit),
      offset: Number(queryOptions.offset),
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
    let responseBody: Partial<UsersReferenceResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<UsersReferenceResponse>;
      } catch {
        responseBody = { ok: false, items: [], total: 0, limit: Number(queryOptions.limit), offset: Number(queryOptions.offset), error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<UsersReferenceResponse>(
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

    const items = responseBody.items || [];
    const looksLikeUsers = responseBody.source === "users" || items.some((item) => Boolean(item.uuid || item.person || item.department || item.person_uuid || item.department_uuid));

    if (!looksLikeUsers && items.length > 0) {
      return NextResponse.json<UsersReferenceResponse>(
        {
          ok: false,
          mode: "real",
          source: responseBody.source,
          items: [],
          total: 0,
          limit: responseBody.limit ?? Number(queryOptions.limit),
          offset: responseBody.offset ?? Number(queryOptions.offset),
          error: "users_source_invalid",
        },
        { status: 502 },
      );
    }

    return NextResponse.json<UsersReferenceResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      source: responseBody.source,
      items,
      total: responseBody.total ?? items.length,
      limit: responseBody.limit ?? Number(queryOptions.limit),
      offset: responseBody.offset ?? Number(queryOptions.offset),
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<UsersReferenceResponse>(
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
