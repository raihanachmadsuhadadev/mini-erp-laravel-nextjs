import { api } from "./client";
import type { DashboardData } from "@/types";
export async function getDashboard() {
  return (await api.get<DashboardData>("/api/v1/dashboard")).data;
}
