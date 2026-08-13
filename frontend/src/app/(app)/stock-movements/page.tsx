"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getStockMovements } from "@/lib/api/stock-movements";
import { getItems } from "@/lib/api/items";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/page-state";
import { Pagination } from "@/components/pagination";
import { formatDateTime } from "@/lib/format";
export default function StockMovements() {
  const [page, setPage] = useState(1),
    [item, setItem] = useState(""),
    [type, setType] = useState("");
  const q = useQuery({
      queryKey: ["movements", page, item, type],
      queryFn: () => getStockMovements({ page, item_id: item, type }),
    }),
    items = useQuery({
      queryKey: ["item-options"],
      queryFn: () => getItems({ per_page: 50 }),
    });
  return (
    <div className="page-stack">
      <header>
        <p className="eyebrow">INVENTORY LEDGER</p>
        <h1>Stock Movements</h1>
        <p className="subtitle">
          Immutable history of every controlled stock change.
        </p>
      </header>
      <div className="filters">
        <select
          className="input-native"
          value={item}
          onChange={(e) => setItem(e.target.value)}
        >
          <option value="">All items</option>
          {items.data?.data.map((i) => (
            <option key={i.id} value={i.id}>
              {i.sku} — {i.name}
            </option>
          ))}
        </select>
        <select
          className="input-native"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All movement types</option>
          {["purchase_receipt", "adjustment_in", "adjustment_out"].map((x) => (
            <option key={x} value={x}>
              {x.replaceAll("_", " ")}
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
                    "Date",
                    "Item",
                    "SKU",
                    "Type",
                    "Quantity",
                    "Before",
                    "After",
                    "Reference",
                    "Notes",
                  ].map((x) => (
                    <TableHead key={x}>{x}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {q.data.data.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>{formatDateTime(m.created_at)}</TableCell>
                    <TableCell>{m.item?.name}</TableCell>
                    <TableCell>{m.item?.sku}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {m.type.replaceAll("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>{m.quantity}</TableCell>
                    <TableCell>{m.stock_before}</TableCell>
                    <TableCell className="font-bold">{m.stock_after}</TableCell>
                    <TableCell>{m.reference || "—"}</TableCell>
                    <TableCell>{m.notes || "—"}</TableCell>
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
