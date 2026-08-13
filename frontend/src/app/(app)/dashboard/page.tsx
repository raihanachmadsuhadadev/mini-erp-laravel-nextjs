"use client";
import { useQuery } from "@tanstack/react-query";
import { getDashboard } from "@/lib/api/dashboard";
import { LoadingState, ErrorState, EmptyState } from "@/components/page-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDateTime } from "@/lib/format";
export default function Dashboard() {
  const q = useQuery({ queryKey: ["dashboard"], queryFn: getDashboard });
  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState />;
  const d = q.data!;
  const cards = [
    ["Total Items", d.summary.total_items],
    ["Low Stock Items", d.summary.low_stock_items],
    ["Active Suppliers", d.summary.active_suppliers],
    ["Open Purchase Orders", d.summary.open_purchase_orders],
  ];
  return (
    <div className="page-stack">
      <header>
        <p className="eyebrow">OVERVIEW</p>
        <h1>Dashboard</h1>
        <p className="subtitle">
          Operational overview across inventory and procurement.
        </p>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            {d.low_stock_items.length ? (
              d.low_stock_items.map((i) => (
                <div className="data-row" key={i.id}>
                  <div>
                    <strong>{i.name}</strong>
                    <p>{i.sku}</p>
                  </div>
                  <span className="text-sm font-semibold text-amber-700">
                    {i.current_stock} / min {i.minimum_stock}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Purchase Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {d.recent_purchase_orders.map((po) => (
              <div className="data-row" key={po.id}>
                <div>
                  <strong>{po.po_number}</strong>
                  <p>{po.supplier?.name}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={po.status} />
                  <p>{formatCurrency(po.subtotal)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
      <Card>
        <CardHeader>
          <CardTitle>Recent Stock Movements</CardTitle>
        </CardHeader>
        <CardContent>
          {d.recent_stock_movements.map((m) => (
            <div className="data-row" key={m.id}>
              <div>
                <strong>{m.item?.name}</strong>
                <p>
                  {m.type.replaceAll("_", " ")} · {formatDateTime(m.created_at)}
                </p>
              </div>
              <span className="font-semibold">
                {m.stock_before} → {m.stock_after}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
