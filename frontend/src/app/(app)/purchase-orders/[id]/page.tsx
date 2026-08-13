"use client";
import { use, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPurchaseOrder,
  transitionPurchaseOrder,
  updatePurchaseOrder,
} from "@/lib/api/purchase-orders";
import { getItems } from "@/lib/api/items";
import { getSuppliers } from "@/lib/api/suppliers";
import { LoadingState, ErrorState } from "@/components/page-state";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PoForm, type PoFormData } from "@/components/po-form";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
export default function PoDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params),
    [editing, setEditing] = useState(false),
    qc = useQueryClient();
  const q = useQuery({
      queryKey: ["purchase-order", id],
      queryFn: () => getPurchaseOrder(id),
    }),
    suppliers = useQuery({
      queryKey: ["supplier-options"],
      queryFn: () => getSuppliers({ per_page: 50 }),
    }),
    items = useQuery({
      queryKey: ["item-options"],
      queryFn: () => getItems({ per_page: 50 }),
    });
  const transition = useMutation({
    mutationFn: (action: "order" | "receive" | "cancel") =>
      transitionPurchaseOrder(Number(id), action),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["purchase-order", id] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
  const update = useMutation({
    mutationFn: (v: PoFormData) => updatePurchaseOrder(Number(id), v),
    onSuccess: () => {
      setEditing(false);
      qc.invalidateQueries({ queryKey: ["purchase-order", id] });
    },
  });
  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState />;
  const po = q.data!;
  if (editing && suppliers.data && items.data)
    return (
      <div className="page-stack">
        <h1>Edit {po.po_number}</h1>
        <div className="panel">
          <PoForm
            po={po}
            suppliers={suppliers.data.data}
            items={items.data.data}
            onSubmit={(v) => update.mutate(v)}
          />
        </div>
      </div>
    );
  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">PURCHASE ORDER</p>
          <h1>{po.po_number}</h1>
          <p className="subtitle">
            {po.supplier?.name} · {formatDate(po.order_date)}
          </p>
        </div>
        <StatusBadge status={po.status} />
      </header>
      <div className="panel grid gap-5 sm:grid-cols-3">
        <div>
          <p className="detail-label">Supplier</p>
          <strong>{po.supplier?.name}</strong>
        </div>
        <div>
          <p className="detail-label">Received At</p>
          <strong>
            {po.received_at ? formatDateTime(po.received_at) : "—"}
          </strong>
        </div>
        <div>
          <p className="detail-label">Notes</p>
          <strong>{po.notes || "—"}</strong>
        </div>
      </div>
      <div className="panel overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {["SKU", "Item", "Quantity", "Unit Price", "Line Total"].map(
                (x) => (
                  <TableHead key={x}>{x}</TableHead>
                ),
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {po.items?.map((l) => (
              <TableRow key={l.id}>
                <TableCell>{l.item?.sku}</TableCell>
                <TableCell>{l.item?.name}</TableCell>
                <TableCell>{l.quantity}</TableCell>
                <TableCell>{formatCurrency(l.unit_price)}</TableCell>
                <TableCell>{formatCurrency(l.line_total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="mt-5 text-right text-xl font-bold">
          Subtotal {formatCurrency(po.subtotal)}
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        {po.status === "draft" && (
          <>
            <Button variant="outline" onClick={() => setEditing(true)}>
              Edit Details
            </Button>
            <Button
              onClick={() =>
                confirm("Mark this order as ordered?") &&
                transition.mutate("order")
              }
            >
              Mark as Ordered
            </Button>
          </>
        )}
        {po.status === "ordered" && (
          <Button
            onClick={() =>
              confirm(
                "Receiving increases stock and creates immutable movements. Continue?",
              ) && transition.mutate("receive")
            }
          >
            Receive Items
          </Button>
        )}
        {["draft", "ordered"].includes(po.status) && (
          <Button
            variant="destructive"
            onClick={() =>
              confirm("Cancel this purchase order?") &&
              transition.mutate("cancel")
            }
          >
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
