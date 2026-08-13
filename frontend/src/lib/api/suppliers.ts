import { api } from "./client";
import type { Paginated, Supplier } from "@/types";
export async function getSuppliers(
  params: Record<string, string | number | undefined> = {},
) {
  return (await api.get<Paginated<Supplier>>("/api/v1/suppliers", { params }))
    .data;
}
export async function createSupplier(data: unknown) {
  return (await api.post("/api/v1/suppliers", data)).data;
}
export async function updateSupplier(id: number, data: unknown) {
  return (await api.patch(`/api/v1/suppliers/${id}`, data)).data;
}
export async function deleteSupplier(id: number) {
  await api.delete(`/api/v1/suppliers/${id}`);
}
