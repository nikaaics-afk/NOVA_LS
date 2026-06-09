import { NextResponse } from "next/server";
import type { EnterpriseStructureUsersResponse } from "@/types/suppliers";

function getOneCEnterpriseStructureUsersUrl(departmentUuid: string) {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  const endpointBase = baseUrl.endsWith("/hs/nova") ? `${baseUrl}/enterprise-structure/users` : `${baseUrl}/hs/nova/enterprise-structure/users`;

  return `${endpointBase}?department_uuid=${encodeURIComponent(departmentUuid)}`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Enterprise Structure Users] mode=${mode}`);
    console.info(`[1C Enterprise Structure Users] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const departmentUuid = requestUrl.searchParams.get("department_uuid")?.trim() || "";

  if (!departmentUuid) {
    return NextResponse.json<EnterpriseStructureUsersResponse>(
      {
        ok: false,
        items: [],
        total: 0,
        error: "department_uuid is required",
      },
      { status: 400 },
    );
  }

  const oneCUrl = getOneCEnterpriseStructureUsersUrl(departmentUuid);
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);

  if (mode === "mock" || !oneCUrl || !username || !password) {
    return NextResponse.json<EnterpriseStructureUsersResponse>({
      ok: true,
      mode: "mock",
      items: [
        {
          user_name: "სანტექნიკა პოკეტი ქუთაისი",
          person: "",
          department: "ქუთაისი",
          status: "active",
        },
      ],
      total: 1,
    });
  }

  try {
    const response = await fetch(oneCUrl, {
      method: "GET",
      headers: {
        Authorization: `Basic ${getBasicAuth(username, password)}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    const responseText = await response.text();
    let responseBody: Partial<EnterpriseStructureUsersResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<EnterpriseStructureUsersResponse>;
      } catch {
        responseBody = { ok: false, items: [], total: 0, error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<EnterpriseStructureUsersResponse>(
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

    return NextResponse.json<EnterpriseStructureUsersResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      items: responseBody.items || [],
      total: responseBody.total ?? responseBody.items?.length ?? 0,
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<EnterpriseStructureUsersResponse>(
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
