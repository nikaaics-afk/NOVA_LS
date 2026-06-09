import { NextResponse } from "next/server";
import type { EnterpriseStructureDetailResponse } from "@/types/suppliers";

function getOneCEnterpriseStructureDetailUrl(uuid: string) {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  const endpointBase = baseUrl.endsWith("/hs/nova") ? `${baseUrl}/enterprise-structure/detail` : `${baseUrl}/hs/nova/enterprise-structure/detail`;

  return `${endpointBase}?uuid=${encodeURIComponent(uuid)}`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Enterprise Structure Detail] mode=${mode}`);
    console.info(`[1C Enterprise Structure Detail] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const uuid = requestUrl.searchParams.get("uuid")?.trim() || "";

  if (!uuid) {
    return NextResponse.json<EnterpriseStructureDetailResponse>(
      {
        ok: false,
        error: "uuid is required",
      },
      { status: 400 },
    );
  }

  const oneCUrl = getOneCEnterpriseStructureDetailUrl(uuid);
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);

  if (mode === "mock" || !oneCUrl || !username || !password) {
    return NextResponse.json<EnterpriseStructureDetailResponse>({
      ok: true,
      mode: "mock",
      item: {
        name: "ქუთაისი",
        code: "00-000028",
        ref: "ქუთაისი",
        uuid,
        parent: "თბილისის თუნუქის წარმოება",
        parent_uuid: "96c4a4c8-11da-11ea-81b1-000c292b8acf",
        main_sales_warehouse: "1803 - გურამიშვილის საწყობი",
        main_sales_warehouse_uuid: "856b9f1b-11d1-11ea-81b1-000c292b8acf",
        main_purchase_warehouse: "",
        main_purchase_warehouse_uuid: "00000000-0000-0000-0000-000000000000",
        main_inventory_warehouse: "2000 - ინვენტარიზაციის საწყობი",
        main_inventory_warehouse_uuid: "ae01298c-9df7-11ec-847d-005056ab80ea",
        main_cash_desk: "",
        main_cash_desk_uuid: "00000000-0000-0000-0000-000000000000",
        territorial_unit: "თვითმმართველი ქალაქი ქუთაისი",
        territorial_unit_uuid: "7b273615-6b65-11eb-8442-005056ab80ea",
        inventory_department: "",
        inventory_department_uuid: "00000000-0000-0000-0000-000000000000",
        prefix: "",
        status: "active",
      },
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
    let responseBody: Partial<EnterpriseStructureDetailResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<EnterpriseStructureDetailResponse>;
      } catch {
        responseBody = { ok: false, error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<EnterpriseStructureDetailResponse>(
        {
          ok: false,
          mode: "real",
          error: responseBody.error || `1C request failed with HTTP ${response.status}`,
        },
        { status: response.status },
      );
    }

    return NextResponse.json<EnterpriseStructureDetailResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      item: responseBody.item,
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<EnterpriseStructureDetailResponse>(
      {
        ok: false,
        mode: "real",
        error: error instanceof Error ? error.message : "Unable to reach 1C service",
      },
      { status: 502 },
    );
  }
}
