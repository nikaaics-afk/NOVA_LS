import { NextResponse } from "next/server";
import type { TaxpayerLookupResponse } from "@/types/suppliers";

function getOneCCounterpartiesUrl() {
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
    console.info(`[1C Tax ID Lookup] mode=${mode}`);
    console.info(`[1C Tax ID Lookup] url=${oneCUrl ? `${oneCUrl}/lookup-tax-id` : "not configured"}`);
  }

  return mode;
}

function getBasicAuth(username: string, password: string) {
  return Buffer.from(`${username}:${password}`).toString("base64");
}

type LookupBranch = "person" | "company" | "fallback-company";

type LookupResult = {
  body: Partial<TaxpayerLookupResponse>;
  httpStatus: number;
  ok: boolean;
};

function getLookupUrl(oneCUrl: string, taxId: string, type?: "person" | "company") {
  const lookupQuery = [
    ["tax_id", taxId],
    ...(type ? [["type", type]] : []),
  ]
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");

  return `${oneCUrl}/lookup-tax-id?${lookupQuery}`;
}

function logLookupBranch(branch: LookupBranch | "auto", lookupUrl: string) {
  if (process.env.NODE_ENV === "development") {
    console.info(`[1C Tax ID Lookup GET] branch=${branch}`);
    console.info(`[1C Tax ID Lookup GET] url=${lookupUrl}`);
  }
}

async function requestOneCLookup(lookupUrl: string, username: string, password: string, branch: LookupBranch | "auto"): Promise<LookupResult> {
  logLookupBranch(branch, lookupUrl);

  const response = await fetch(lookupUrl, {
    method: "GET",
    headers: {
      Authorization: `Basic ${getBasicAuth(username, password)}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  const responseText = await response.text();
  let responseBody: Partial<TaxpayerLookupResponse> = {};

  if (responseText) {
    try {
      responseBody = JSON.parse(responseText) as Partial<TaxpayerLookupResponse>;
    } catch {
      responseBody = { ok: false, found: false, error: responseText };
    }
  }

  return {
    body: responseBody,
    httpStatus: response.status,
    ok: response.ok,
  };
}

function toLookupResponse(result: LookupResult, branch: LookupBranch | "auto") {
  return NextResponse.json<TaxpayerLookupResponse>(
    {
      ok: result.ok ? (result.body.ok ?? true) : false,
      found: Boolean(result.body.found),
      mode: "real",
      source: result.body.source,
      taxpayer: result.body.taxpayer,
      error: result.body.error || (!result.ok ? `1C request failed with HTTP ${result.httpStatus}` : undefined),
      registry_text: result.body.registry_text,
      lookup_branch: branch === "auto" ? undefined : branch,
    },
    { status: result.ok ? 200 : result.httpStatus },
  );
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const taxId = requestUrl.searchParams.get("tax_id")?.trim() || "";

  if (!taxId) {
    return NextResponse.json<TaxpayerLookupResponse>(
      {
        ok: false,
        found: false,
        error: "tax_id is required",
      },
      { status: 400 },
    );
  }

  const oneCUrl = getOneCCounterpartiesUrl();
  const username = process.env.ONE_C_USERNAME;
  const password = process.env.ONE_C_PASSWORD;
  const mode = getOneCMode(oneCUrl, username, password);
  const cleanedTaxId = taxId.replace(/\D/g, "");
  const lookupUrl = oneCUrl ? getLookupUrl(oneCUrl, taxId) : null;

  if (mode === "mock" || !lookupUrl || !username || !password) {
    return NextResponse.json<TaxpayerLookupResponse>({
      ok: true,
      found: taxId === "204525585",
      mode: "mock",
      source: "mock",
      taxpayer:
        taxId === "204525585"
          ? {
              tax_id: "204525585",
              legal_name: "შპს RS Lookup Test",
              working_name: "შპს RS Lookup Test",
              legal_type: "legal_entity",
              vat_payer: false,
              address: "თბილისი",
              phone: "",
              email: "",
            }
          : undefined,
    });
  }

  if (!oneCUrl) {
    return NextResponse.json<TaxpayerLookupResponse>(
      {
        ok: false,
        found: false,
        mode: "real",
        error: "1C URL is not configured",
      },
      { status: 500 },
    );
  }

  const configuredOneCUrl = oneCUrl;

  try {
    if (cleanedTaxId.length === 9) {
      const companyResult = await requestOneCLookup(getLookupUrl(configuredOneCUrl, taxId, "company"), username, password, "company");

      return toLookupResponse(companyResult, "company");
    }

    if (cleanedTaxId.length === 11) {
      const personResult = await requestOneCLookup(getLookupUrl(configuredOneCUrl, taxId, "person"), username, password, "person");

      if (personResult.ok && personResult.body.ok !== false && personResult.body.found) {
        return toLookupResponse(personResult, "person");
      }

      const fallbackCompanyResult = await requestOneCLookup(getLookupUrl(configuredOneCUrl, taxId, "company"), username, password, "fallback-company");

      if (fallbackCompanyResult.ok && fallbackCompanyResult.body.ok !== false && fallbackCompanyResult.body.found) {
        return toLookupResponse(fallbackCompanyResult, "fallback-company");
      }

      return NextResponse.json<TaxpayerLookupResponse>(
        {
          ok: personResult.ok ? (personResult.body.ok ?? true) : false,
          found: false,
          mode: "real",
          source: personResult.body.source || fallbackCompanyResult.body.source,
          error: personResult.body.error || fallbackCompanyResult.body.error,
          registry_text: personResult.body.registry_text || fallbackCompanyResult.body.registry_text,
          lookup_branch: "fallback-company",
        },
        { status: personResult.ok ? 200 : personResult.httpStatus },
      );
    }

    const autoResult = await requestOneCLookup(lookupUrl, username, password, "auto");

    return toLookupResponse(autoResult, "auto");
  } catch (error) {
    return NextResponse.json<TaxpayerLookupResponse>(
      {
        ok: false,
        found: false,
        mode: "real",
        error: error instanceof Error ? error.message : "Unable to reach 1C service",
      },
      { status: 502 },
    );
  }
}
