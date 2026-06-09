import { NextResponse } from "next/server";
import type { ResponsiblesReferenceResponse } from "@/types/suppliers";

function getOneCResponsiblesUrl() {
  const baseUrl = process.env.ONE_C_BASE_URL?.replace(/\/$/, "");

  if (!baseUrl) {
    return null;
  }

  return `${baseUrl}/hs/nova/references/responsibles`;
}

function getOneCMode(oneCUrl: string | null, username?: string, password?: string) {
  const hasRealPassword = Boolean(password && password !== "PUT_REAL_PASSWORD_HERE");
  const mode = oneCUrl && username && hasRealPassword ? "real" : "mock";

  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Responsibles] mode=${mode}`);
    console.info(`[1C Responsibles] url=${oneCUrl || "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

export async function GET() {
  const oneCUrl = getOneCResponsiblesUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);

  if (mode === "mock" || !oneCUrl || !username || !password) {
    const items = ["E-commerce NOVA.ge", "ალდერი", "არმაზი", "ბათუმი"].map((name) => ({
      name,
      presentation: name,
      description: name,
      ref: name,
      owner: "პასუხისმგებელი (Общие)",
      storage: "ЗначенияСвойствОбъектов",
      code: "",
    }));

    return NextResponse.json<ResponsiblesReferenceResponse>({
      ok: true,
      mode: "mock",
      source: "additional_property_values",
      storage: "ЗначенияСвойствОбъектов",
      owner_filter: "პასუხისმგებელი",
      items,
      total: items.length,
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
    let responseBody: Partial<ResponsiblesReferenceResponse> = {};

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText) as Partial<ResponsiblesReferenceResponse>;
      } catch {
        responseBody = { ok: false, mode: "real", items: [], total: 0, error: responseText };
      }
    }

    if (!response.ok) {
      return NextResponse.json<ResponsiblesReferenceResponse>(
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

    return NextResponse.json<ResponsiblesReferenceResponse>({
      ok: responseBody.ok ?? true,
      mode: "real",
      source: responseBody.source,
      storage: responseBody.storage,
      owner_filter: responseBody.owner_filter,
      items: responseBody.items || [],
      total: responseBody.total ?? responseBody.items?.length ?? 0,
      error: responseBody.error,
    });
  } catch (error) {
    return NextResponse.json<ResponsiblesReferenceResponse>(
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
