"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adjustStock,
  createItem,
  deleteItem,
  getItems,
  updateItem,
} from "@/lib/api/items";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ItemForm, type ItemFormData } from "@/components/item-form";
import {
  StockAdjustForm,
  type AdjustData,
} from "@/components/stock-adjust-form";
import { StatusBadge } from "@/components/status-badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/page-state";
import { Pagination } from "@/components/pagination";
import { formatCurrency } from "@/lib/format";
import type { Item } from "@/types";
export default function Items() {
  const [page, setPage] = useState(1),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [editing, setEditing] = useState<Item | null | undefined>(),
    [adjusting, setAdjusting] = useState<Item | null>(null);
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["items", page, search, status],
    queryFn: () => getItems({ page, search, status }),
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["items"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const save = useMutation({
    mutationFn: (v: ItemFormData) =>
      editing ? updateItem(editing.id, v) : createItem(v),
    onSuccess: () => {
      setEditing(undefined);
      refresh();
    },
  });
  const remove = useMutation({ mutationFn: deleteItem, onSuccess: refresh });
  const adjust = useMutation({
    mutationFn: (v: AdjustData) => adjustStock(adjusting!.id, v),
    onSuccess: () => {
      setAdjusting(null);
      refresh();
      qc.invalidateQueries({ queryKey: ["movements"] });
    },
  });
  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">OPERATIONS</p>
          <h1>Inventory</h1>
          <p className="subtitle">Manage item master data and stock levels.</p>
        </div>
        <Button onClick={() => setEditing(null)}>Add Item</Button>
      </header>
      <div className="filters">
        <Input
          aria-label="Search inventory"
          placeholder="Search SKU or item…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="input-native"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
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
                    "SKU",
                    "Item",
                    "Category",
                    "Stock",
                    "Minimum",
                    "Unit",
                    "Purchase Price",
                    "Status",
                    "Actions",
                  ].map((x) => (
                    <TableHead key={x}>{x}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {q.data.data.map((i) => (
                  <TableRow key={i.id}>
                    <TableCell className="font-medium">{i.sku}</TableCell>
                    <TableCell>
                      {i.name}
                      <div
                        className={
                          i.is_low_stock
                            ? "text-xs text-amber-700"
                            : "text-xs text-emerald-700"
                        }
                      >
                        {i.is_low_stock ? "Low Stock" : "Healthy"}
                      </div>
                    </TableCell>
                    <TableCell>{i.category}</TableCell>
                    <TableCell>{i.current_stock}</TableCell>
                    <TableCell>{i.minimum_stock}</TableCell>
                    <TableCell>{i.unit}</TableCell>
                    <TableCell>{formatCurrency(i.purchase_price)}</TableCell>
                    <TableCell>
                      <StatusBadge status={i.status} />
                    </TableCell>
                    <TableCell className="space-x-2 whitespace-nowrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditing(i)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAdjusting(i)}
                      >
                        Adjust
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600"
                        onClick={() =>
                          confirm("Delete this item?") && remove.mutate(i.id)
                        }
                      >
                        Delete
                      </Button>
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
      <Dialog
        open={editing !== undefined}
        onOpenChange={(v) => !v && setEditing(undefined)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Item" : "Add Item"}</DialogTitle>
          </DialogHeader>
          <ItemForm
            item={editing ?? undefined}
            onSubmit={(v) => save.mutate(v)}
            pending={save.isPending}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={!!adjusting} onOpenChange={(v) => !v && setAdjusting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock — {adjusting?.name}</DialogTitle>
          </DialogHeader>
          {adjusting && (
            <StockAdjustForm
              currentStock={adjusting.current_stock}
              onSubmit={(v) => adjust.mutate(v)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
