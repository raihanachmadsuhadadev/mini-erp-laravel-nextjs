import { api } from "./client";
import type { User } from "@/types";
export async function login(input: { email: string; password: string }) {
  await api.get("/sanctum/csrf-cookie");
  return (await api.post<{ user: User }>("/api/v1/auth/login", input)).data
    .user;
}
export async function me() {
  return (await api.get<{ user: User }>("/api/v1/auth/me")).data.user;
}
export async function logout() {
  await api.post("/api/v1/auth/logout");
}
