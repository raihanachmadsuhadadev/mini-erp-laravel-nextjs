"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPurchaseOrders } from "@/lib/api/purchase-orders";
import { getSuppliers } from "@/lib/api/suppliers";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/page-state";
import { Pagination } from "@/components/pagination";
import { formatCurrency, formatDate } from "@/lib/format";
export default function PurchaseOrders() {
  const [page, setPage] = useState(1),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [supplier, setSupplier] = useState("");
  const q = useQuery({
    queryKey: ["purchase-orders", page, search, status, supplier],
    queryFn: () =>
      getPurchaseOrders({ page, search, status, supplier_id: supplier }),
  });
  const suppliers = useQuery({
    queryKey: ["supplier-options"],
    queryFn: () => getSuppliers({ per_page: 50 }),
  });
  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">PROCUREMENT</p>
          <h1>Purchase Orders</h1>
          <p className="subtitle">
            Control purchase commitments through receipt.
          </p>
        </div>
        <Link className={buttonVariants()} href="/purchase-orders/new">New Purchase Order</Link>
      </header>
      <div className="filters">
        <Input
          placeholder="Search PO number…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input-native"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {["draft", "ordered", "received", "cancelled"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          className="input-native"
          value={supplier}
          onChange={(e) => setSupplier(e.target.value)}
        >
          <option value="">All suppliers</option>
          {suppliers.data?.data.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="panel overflow-x-auto">
        {q.isLoading ? (
          <LoadingState />
        ) : q.isError ? (
          <ErrorState />
        ) : !q.data?.data.length ? (
          <EmptyState />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  {[
                    "PO Number",
                    "Supplier",
                    "Order Date",
                    "Items",
                    "Subtotal",
                    "Status",
                    "Actions",
                  ].map((x) => (
                    <TableHead key={x}>{x}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {q.data.data.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-semibold">
                      {po.po_number}
                    </TableCell>
                    <TableCell>{po.supplier?.name}</TableCell>
                    <TableCell>{formatDate(po.order_date)}</TableCell>
                    <TableCell>{po.items_count}</TableCell>
                    <TableCell>{formatCurrency(po.subtotal)}</TableCell>
                    <TableCell>
                      <StatusBadge status={po.status} />
                    </TableCell>
                    <TableCell>
                    <Link className={buttonVariants({ size: "sm", variant: "outline" })} href={`/purchase-orders/${po.id}`}>View</Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination
              page={page}
              last={q.data.meta.last_page}
              onChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
