import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    // Paid orders of the last 12 months, grouped by month.
    // ponytail: client-side aggregation, move to SQL view/RPC if order volume grows large.
    const since = new Date();
    since.setMonth(since.getMonth() - 12);

    const { data: orders, error } = await db
      .from("Order")
      .select("amount, createdAt")
      .eq("paymentStatus", "paid")
      .eq("isDeleted", false)
      .gte("createdAt", since.toISOString());

    if (error) throw error;

    const monthMap = new Map<string, { revenue: number; count: number }>();
    for (const o of orders ?? []) {
      const month = o.createdAt.slice(0, 7); // "YYYY-MM"
      if (!monthMap.has(month)) monthMap.set(month, { revenue: 0, count: 0 });
      const m = monthMap.get(month)!;
      m.revenue += Number(o.amount ?? 0);
      m.count += 1;
    }
    const monthlyRevenue = [...monthMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => ({ month, ...v }));

    return NextResponse.json({ success: true, stats: { monthlyRevenue } });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch dashboard stats" },
      { status: 500 },
    );
  }
}
