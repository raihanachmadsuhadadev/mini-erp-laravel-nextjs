import { api } from "./client";
import type { Item, Paginated } from "@/types";
export async function getItems(
  params: Record<string, string | number | undefined> = {},
) {
  return (await api.get<Paginated<Item>>("/api/v1/items", { params })).data;
}
export async function createItem(data: unknown) {
  return (await api.post<{ data: Item }>("/api/v1/items", data)).data.data;
}
export async function updateItem(id: number, data: unknown) {
  return (await api.patch<{ data: Item }>(`/api/v1/items/${id}`, data)).data
    .data;
}
export async function deleteItem(id: number) {
  await api.delete(`/api/v1/items/${id}`);
}
export async function adjustStock(id: number, data: unknown) {
  return (await api.post(`/api/v1/items/${id}/adjust-stock`, data)).data;
}
