"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSupplier,
  deleteSupplier,
  getSuppliers,
  updateSupplier,
} from "@/lib/api/suppliers";
import {
  SupplierForm,
  type SupplierFormData,
} from "@/components/supplier-form";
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
import { StatusBadge } from "@/components/status-badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/page-state";
import { Pagination } from "@/components/pagination";
import type { Supplier } from "@/types";
export default function Suppliers() {
  const [page, setPage] = useState(1),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [editing, setEditing] = useState<Supplier | null | undefined>();
  const qc = useQueryClient(),
    q = useQuery({
      queryKey: ["suppliers", page, search, status],
      queryFn: () => getSuppliers({ page, search, status }),
    });
  const refresh = () => qc.invalidateQueries({ queryKey: ["suppliers"] });
  const save = useMutation({
    mutationFn: (v: SupplierFormData) =>
      editing ? updateSupplier(editing.id, v) : createSupplier(v),
    onSuccess: () => {
      setEditing(undefined);
      refresh();
    },
  });
  const remove = useMutation({
    mutationFn: deleteSupplier,
    onSuccess: refresh,
  });
  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">PARTNERS</p>
          <h1>Suppliers</h1>
          <p className="subtitle">
            Maintain your approved procurement partners.
          </p>
        </div>
        <Button onClick={() => setEditing(null)}>Add Supplier</Button>
      </header>
      <div className="filters">
        <Input
          placeholder="Search code or supplier…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="input-native"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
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
                    "Code",
                    "Supplier",
                    "Contact",
                    "Email / Phone",
                    "Status",
                    "Actions",
                  ].map((x) => (
                    <TableHead key={x}>{x}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {q.data.data.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.code}</TableCell>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.contact_person || "—"}</TableCell>
                    <TableCell>{s.email || s.phone || "—"}</TableCell>
                    <TableCell>
                      <StatusBadge status={s.status} />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditing(s)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600"
                        onClick={() =>
                          confirm("Delete supplier?") && remove.mutate(s.id)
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
            <DialogTitle>
              {editing ? "Edit Supplier" : "Add Supplier"}
            </DialogTitle>
          </DialogHeader>
          <SupplierForm
            supplier={editing ?? undefined}
            onSubmit={(v) => save.mutate(v)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
