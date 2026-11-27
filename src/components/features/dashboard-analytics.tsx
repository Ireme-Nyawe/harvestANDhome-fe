import type { Order, OrderStatus } from "@/types/marketplace";
import { formatCurrency } from "@/lib/currency";

export type ChartPoint = { label: string; value: number };

export function DashboardBarChart({
  title,
  description,
  points,
  currency = false,
}: {
  title: string;
  description: string;
  points: ChartPoint[];
  currency?: boolean;
}) {
  const maximum = Math.max(...points.map((point) => point.value), 0);
  return (
    <section className="dashboard-chart" aria-label={title}>
      <header>
        <div><h2>{title}</h2><p>{description}</p></div>
      </header>
      {points.length ? (
        <div className="dashboard-chart-bars" role="img" aria-label={points.map((point) => `${point.label}: ${formatValue(point.value, currency)}`).join(", ")}>
          {points.map((point) => {
            const height = maximum > 0 ? Math.max((point.value / maximum) * 100, point.value > 0 ? 5 : 0) : 0;
            return (
              <div className="dashboard-chart-column" key={point.label} title={`${point.label}: ${formatValue(point.value, currency)}`}>
                <span className="dashboard-chart-value">{formatValue(point.value, currency)}</span>
                <div className="dashboard-chart-track"><span style={{ height: `${height}%` }} /></div>
                <small>{point.label}</small>
              </div>
            );
          })}
        </div>
      ) : <p className="dashboard-chart-empty">No data for this period yet.</p>}
    </section>
  );
}

export function monthlyOrderCounts(orders: Order[], months = 6): ChartPoint[] {
  return monthBuckets(months).map(({ key, label }) => ({
    label,
    value: orders.filter((order) => monthKey(order.date) === key).length,
  }));
}

export function monthlySales(orders: Order[], productId?: string, months = 6): ChartPoint[] {
  const completed = orders.filter((order) => order.status === "COMPLETED");
  return monthBuckets(months).map(({ key, label }) => ({
    label,
    value: completed
      .filter((order) => monthKey(order.date) === key)
      .reduce((sum, order) => sum + order.cart_items
        .filter((item) => !productId || item.product === productId)
        .reduce((itemSum, item) => itemSum + Number(item.subtotal), 0), 0),
  }));
}

export function monthlyOrderTotals(orders: Order[], months = 6): ChartPoint[] {
  return monthBuckets(months).map(({ key, label }) => ({
    label,
    value: orders
      .filter((order) => monthKey(order.date) === key)
      .reduce((sum, order) => sum + Number(order.total_amount), 0),
  }));
}

export function orderStatusCounts(orders: Order[]): ChartPoint[] {
  const statuses: OrderStatus[] = ["PENDING", "ACCEPTED", "ASSIGNED", "COMPLETED", "REJECTED"];
  return statuses.map((status) => ({
    label: status.charAt(0) + status.slice(1).toLowerCase(),
    value: orders.filter((order) => order.status === status).length,
  }));
}

export function monthKey(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function formatValue(value: number, currency = false) {
  return currency ? formatCurrency(value) : String(value);
}

function monthBuckets(count: number) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - index - 1), 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: date.toLocaleString(undefined, { month: "short" }),
    };
  });
}
