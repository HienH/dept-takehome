/**
 * Throwaway check: monthly Google search volume and CPC from DataForSEO
 * (Google Ads search volume, live) for a fixed keyword list in two cities.
 *
 * Run from audit-tool/:  npx tsx scripts/keyword-check.ts
 * Reads DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD from audit-tool/.env.local.
 * Makes two paid calls (one per city). Writes to audit-tool/data/keyword-check/.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { z } from "zod";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "data", "keyword-check");
const ENDPOINT =
  "https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live";
const LANGUAGE_CODE = "en";

// City-level codes from GET /v3/keywords_data/google_ads/locations/gb
// (location_type "City").
const CITIES = [
  { key: "london", label: "London", locationCode: 1006886 },
  { key: "manchester", label: "Manchester", locationCode: 1006912 },
] as const;
type CityKey = (typeof CITIES)[number]["key"];

const KEYWORD_GROUPS: Record<string, readonly string[]> = {
  booking: [
    "book eye test",
    "eye test appointment",
    "eye test today",
    "same day eye test",
    "walk in eye test",
  ],
  timing: ["eye test saturday", "eye test sunday"],
  urgent: ["emergency eye test", "urgent optician appointment"],
  trigger: ["broken glasses repair", "eye test for headaches"],
  price: ["free eye test", "eye test cost", "nhs eye test"],
  who: ["childrens eye test", "contact lens check"],
  hours: ["opticians open now", "late night opticians"],
  local: ["eye test near me", "opticians near me"],
};
const KEYWORDS = Object.entries(KEYWORD_GROUPS).flatMap(([group, words]) =>
  words.map((keyword) => ({ keyword, group })),
);

const resultItemSchema = z.object({
  keyword: z.string(),
  search_volume: z.number().int().nullable(),
  cpc: z.number().nullable(),
  competition: z.enum(["LOW", "MEDIUM", "HIGH"]).nullable(),
});
const responseSchema = z.object({
  status_code: z.number(),
  status_message: z.string(),
  cost: z.number(),
  tasks: z.tuple([
    z.object({
      status_code: z.number(),
      status_message: z.string(),
      cost: z.number(),
      result: z.array(resultItemSchema).nullable(),
    }),
  ]),
});
type ResultItem = z.infer<typeof resultItemSchema>;

function readCredentials(): { login: string; password: string } {
  const env = config({ path: join(ROOT, ".env.local"), quiet: true });
  if (env.error)
    throw new Error(`Cannot read .env.local: ${env.error.message}`);
  const login = process.env.DATAFORSEO_LOGIN;
  const password = process.env.DATAFORSEO_PASSWORD;
  const missing = [
    !login && "DATAFORSEO_LOGIN",
    !password && "DATAFORSEO_PASSWORD",
  ].filter(Boolean);
  if (!login || !password) {
    throw new Error(`Missing in .env.local: ${missing.join(", ")}`);
  }
  return { login, password };
}

async function fetchCity(
  city: (typeof CITIES)[number],
  auth: string,
  date: string,
): Promise<{ cost: number; byKeyword: Map<string, ResultItem> }> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      {
        location_code: city.locationCode,
        language_code: LANGUAGE_CODE,
        keywords: KEYWORDS.map((k) => k.keyword),
      },
    ]),
  });
  const raw: unknown = await res.json();
  const rawPath = join(OUT_DIR, `${city.key}-${date}.json`);
  writeFileSync(rawPath, JSON.stringify(raw, null, 2));
  if (!res.ok)
    throw new Error(
      `${city.label}: HTTP ${res.status}, raw saved to ${rawPath}`,
    );

  const parsed = responseSchema.parse(raw);
  const [task] = parsed.tasks;
  if (parsed.status_code !== 20000 || task.status_code !== 20000) {
    throw new Error(
      `${city.label}: ${parsed.status_code} ${parsed.status_message} / ` +
        `${task.status_code} ${task.status_message} (raw saved to ${rawPath})`,
    );
  }
  console.log(`${city.label}: call cost $${parsed.cost} (DataForSEO reported)`);

  const byKeyword = new Map((task.result ?? []).map((r) => [r.keyword, r]));
  const absent = KEYWORDS.filter((k) => !byKeyword.has(k.keyword));
  if (absent.length > 0) {
    console.warn(
      `${city.label}: not in the response, shown as "no data": ` +
        absent.map((k) => k.keyword).join(", "),
    );
  }
  return { cost: parsed.cost, byKeyword };
}

const NO_DATA = "no data";
const fmtVolume = (v: number | null | undefined) =>
  v == null ? NO_DATA : v.toLocaleString("en-GB");
const fmtCpc = (v: number | null | undefined) =>
  v == null ? NO_DATA : `$${v.toFixed(2)}`;
const fmtShare = (v: number | null | undefined, total: number) =>
  v == null
    ? NO_DATA
    : total === 0
      ? "0.0%"
      : `${((v / total) * 100).toFixed(1)}%`;
const csvCell = (v: string) =>
  /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;

function printTable(headers: string[], rows: string[][]): void {
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => r[i]?.length ?? 0)),
  );
  const line = (cells: string[]) =>
    cells
      .map((c, i) => {
        const w = widths[i] ?? 0;
        return i < 2 ? c.padEnd(w) : c.padStart(w);
      })
      .join("  ");
  console.log(line(headers));
  console.log(widths.map((w) => "-".repeat(w)).join("  "));
  rows.forEach((r) => console.log(line(r)));
}

async function main(): Promise<void> {
  const { login, password } = readCredentials();
  const auth = Buffer.from(`${login}:${password}`).toString("base64");
  const date = new Date().toISOString().slice(0, 10);
  mkdirSync(OUT_DIR, { recursive: true });

  const data = {} as Record<CityKey, Map<string, ResultItem>>;
  const costs = {} as Record<CityKey, number>;
  let totalCost = 0;
  for (const city of CITIES) {
    const { cost, byKeyword } = await fetchCity(city, auth, date);
    data[city.key] = byKeyword;
    costs[city.key] = cost;
    totalCost += cost;
  }
  console.log(`Total cost: $${totalCost.toFixed(4)}\n`);

  const vol = (c: CityKey, kw: string) => data[c].get(kw)?.search_volume;
  const sorted = [...KEYWORDS].sort(
    (a, b) =>
      (vol("london", b.keyword) ?? -1) - (vol("london", a.keyword) ?? -1),
  );

  const headers = [
    "keyword",
    "group",
    "London volume",
    "Manchester volume",
    "London CPC (USD)",
    "Manchester CPC (USD)",
    "London competition",
    "Manchester competition",
  ];
  const rows = sorted.map(({ keyword, group }) => {
    const l = data.london.get(keyword);
    const m = data.manchester.get(keyword);
    return [
      keyword,
      group,
      fmtVolume(l?.search_volume),
      fmtVolume(m?.search_volume),
      fmtCpc(l?.cpc),
      fmtCpc(m?.cpc),
      l?.competition ?? NO_DATA,
      m?.competition ?? NO_DATA,
    ];
  });
  printTable(headers, rows);

  const csvRows = sorted.map(({ keyword, group }) => {
    const l = data.london.get(keyword);
    const m = data.manchester.get(keyword);
    const n = (v: number | null | undefined) =>
      v == null ? NO_DATA : String(v);
    return [
      keyword,
      group,
      n(l?.search_volume),
      n(m?.search_volume),
      n(l?.cpc),
      n(m?.cpc),
      l?.competition ?? NO_DATA,
      m?.competition ?? NO_DATA,
    ];
  });
  const csvHeaders = [
    "keyword",
    "group",
    "london_volume",
    "manchester_volume",
    "london_cpc_usd",
    "manchester_cpc_usd",
    "london_competition",
    "manchester_competition",
  ];
  const csvPath = join(OUT_DIR, "summary.csv");
  writeFileSync(
    csvPath,
    [csvHeaders, ...csvRows].map((r) => r.map(csvCell).join(",")).join("\n") +
      "\n",
  );

  const cityTotal = (c: CityKey) =>
    KEYWORDS.reduce((sum, k) => sum + (vol(c, k.keyword) ?? 0), 0);
  const totals = {
    london: cityTotal("london"),
    manchester: cityTotal("manchester"),
  };

  console.log(
    "\nTotal volume per group (keywords with no data count as nothing)\n",
  );
  printTable(
    ["group", "", "London", "Manchester"],
    Object.entries(KEYWORD_GROUPS).map(([group, words]) => {
      const sum = (c: CityKey) => {
        const known = words
          .map((w) => vol(c, w))
          .filter((v): v is number => v != null);
        return known.length === 0
          ? NO_DATA
          : fmtVolume(known.reduce((a, b) => a + b, 0));
      };
      return [group, "", sum("london"), sum("manchester")];
    }),
  );
  console.log(
    `\nCity totals: London ${fmtVolume(totals.london)}, Manchester ${fmtVolume(totals.manchester)}`,
  );

  console.log("\nShare of each city's total volume\n");
  printTable(
    ["keyword", "group", "London share", "Manchester share"],
    sorted.map(({ keyword, group }) => [
      keyword,
      group,
      fmtShare(vol("london", keyword), totals.london),
      fmtShare(vol("manchester", keyword), totals.manchester),
    ]),
  );
  const orNoData = (v: number | null | undefined) => v ?? NO_DATA;
  const groupTotal = (c: CityKey, words: readonly string[]) => {
    const known = words
      .map((w) => vol(c, w))
      .filter((v): v is number => v != null);
    return known.length === 0 ? NO_DATA : known.reduce((a, b) => a + b, 0);
  };
  const share = (c: CityKey, kw: string) => {
    const v = vol(c, kw);
    if (v == null) return NO_DATA;
    return totals[c] === 0 ? 0 : Math.round((v / totals[c]) * 1000) / 10;
  };
  const jsonPath = join(OUT_DIR, `summary-${date}.json`);
  writeFileSync(
    jsonPath,
    JSON.stringify(
      {
        date,
        language_code: LANGUAGE_CODE,
        cpc_currency: "USD",
        locations: CITIES,
        cost_usd: { total: totalCost, per_city: costs },
        city_totals: totals,
        group_totals: Object.fromEntries(
          Object.entries(KEYWORD_GROUPS).map(([group, words]) => [
            group,
            {
              london: groupTotal("london", words),
              manchester: groupTotal("manchester", words),
            },
          ]),
        ),
        keywords: sorted.map(({ keyword, group }) => {
          const l = data.london.get(keyword);
          const m = data.manchester.get(keyword);
          return {
            keyword,
            group,
            london: {
              volume: orNoData(l?.search_volume),
              cpc_usd: orNoData(l?.cpc),
              competition: l?.competition ?? NO_DATA,
              share_pct: share("london", keyword),
            },
            manchester: {
              volume: orNoData(m?.search_volume),
              cpc_usd: orNoData(m?.cpc),
              competition: m?.competition ?? NO_DATA,
              share_pct: share("manchester", keyword),
            },
          };
        }),
      },
      null,
      2,
    ),
  );
  console.log(`\nSaved raw responses, ${csvPath} and ${jsonPath}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
