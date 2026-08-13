import { api } from "./client";
import type { Paginated, PurchaseOrder } from "@/types";
export async function getPurchaseOrders(
  params: Record<string, string | number | undefined> = {},
) {
  return (
    await api.get<Paginated<PurchaseOrder>>("/api/v1/purchase-orders", {
      params,
    })
  ).data;
}
export async function getPurchaseOrder(id: string | number) {
  return (
    await api.get<{ data: PurchaseOrder }>(`/api/v1/purchase-orders/${id}`)
  ).data.data;
}
export async function createPurchaseOrder(data: unknown) {
  return (
    await api.post<{ data: PurchaseOrder }>("/api/v1/purchase-orders", data)
  ).data.data;
}
export async function updatePurchaseOrder(id: number, data: unknown) {
  return (
    await api.patch<{ data: PurchaseOrder }>(
      `/api/v1/purchase-orders/${id}`,
      data,
    )
  ).data.data;
}
export async function transitionPurchaseOrder(
  id: number,
  action: "order" | "receive" | "cancel",
) {
  return (
    await api.post<{ data: PurchaseOrder }>(
      `/api/v1/purchase-orders/${id}/${action}`,
    )
  ).data.data;
}
