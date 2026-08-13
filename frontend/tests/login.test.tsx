import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "@/app/login/page";
import { renderWithQuery } from "@/test/render";
const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: push }) }));
const login = vi.fn();
vi.mock("@/lib/api/auth", () => ({ login: (v: unknown) => login(v) }));
describe("login page", () => {
  beforeEach(() =>
    login.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
    }),
  );
  it("shows only the local admin login", () => {
    renderWithQuery(<LoginPage />);
    expect(screen.getByText("Inventory & Procurement")).toBeInTheDocument();
    expect(screen.queryByText(/register/i)).not.toBeInTheDocument();
  });
  it("validates password", async () => {
    renderWithQuery(<LoginPage />);
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));
    expect(await screen.findByText(/at least 1 character/i)).toBeInTheDocument();
  });
  it("submits credentials and redirects", async () => {
    renderWithQuery(<LoginPage />);
    await userEvent.type(screen.getByLabelText("Password"), "password");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));
    expect(login).toHaveBeenCalled();
    expect(login).toHaveBeenCalledWith({ email: "admin@example.com", password: "password" });
  });
});
