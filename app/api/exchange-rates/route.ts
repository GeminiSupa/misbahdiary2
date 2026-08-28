import { NextResponse } from "next/server";

const SUPPORTED = ["USD", "EUR", "GBP", "PKR", "SAR", "AED", "INR"] as const;

export async function GET() {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 60 * 60 },
    });
    if (!response.ok) {
      throw new Error(`Rate provider returned ${response.status}`);
    }
    const data = (await response.json()) as {
      result?: string;
      rates?: Record<string, number>;
      time_last_update_unix?: number;
    };
    if (data.result !== "success" || !data.rates) {
      throw new Error("Rate provider response was incomplete");
    }
    const rates = Object.fromEntries(
      SUPPORTED.map((currency) => [currency, data.rates?.[currency]]),
    );
    if (Object.values(rates).some((rate) => typeof rate !== "number" || rate <= 0)) {
      throw new Error("One or more required exchange rates are unavailable");
    }
    return NextResponse.json({
      base: "USD",
      rates,
      fetchedAt: data.time_last_update_unix
        ? data.time_last_update_unix * 1000
        : Date.now(),
      source: "ExchangeRate-API Open Access",
    });
  } catch {
    return NextResponse.json(
      { message: "Exchange rates are temporarily unavailable." },
      { status: 503 },
    );
  }
}
