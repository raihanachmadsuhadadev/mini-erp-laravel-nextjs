import { api } from "./client";
import type { Paginated, StockMovement } from "@/types";
export async function getStockMovements(
  params: Record<string, string | number | undefined> = {},
) {
  return (
    await api.get<Paginated<StockMovement>>("/api/v1/stock-movements", {
      params,
    })
  ).data;
}
