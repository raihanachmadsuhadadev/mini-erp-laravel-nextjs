import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StatusBadge } from "@/components/status-badge";
import { Pagination } from "@/components/pagination";
import { LoadingState, ErrorState, EmptyState } from "@/components/page-state";
import { ItemForm } from "@/components/item-form";
import { StockAdjustForm } from "@/components/stock-adjust-form";
import { SupplierForm } from "@/components/supplier-form";
describe("shared UI", () => {
  it("renders PO statuses", () => {
    render(
      <>
        <StatusBadge status="draft" />
        <StatusBadge status="received" />
      </>,
    );
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getByText("Received")).toBeInTheDocument();
  });
  it("renders loading, error, and empty states", () => {
    const { rerender } = render(<LoadingState />);
    expect(screen.getByTestId("loading")).toBeInTheDocument();
    rerender(<ErrorState />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    rerender(<EmptyState />);
    expect(screen.getByText("No records found.")).toBeInTheDocument();
  });
  it("paginates with bounded controls", async () => {
    const change = vi.fn();
    render(<Pagination page={2} last={3} onChange={change} />);
    await userEvent.click(screen.getByText("Next"));
    expect(change).toHaveBeenCalledWith(3);
  });
  it("item form does not expose current stock when editing", () => {
    render(
      <ItemForm
        item={{
          id: 1,
          sku: "A",
          name: "Item",
          category: "Cat",
          unit: "pcs",
          purchase_price: "1",
          current_stock: 4,
          minimum_stock: 1,
          status: "active",
          is_low_stock: false,
        }}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.queryByText("Initial Stock")).not.toBeInTheDocument();
  });
  it("stock adjustment displays current stock", () => {
    render(<StockAdjustForm currentStock={22} onSubmit={vi.fn()} />);
    expect(screen.getByText(/Current stock:/)).toHaveTextContent("22");
  });
  it("supplier form contains required operational fields", () => {
    render(<SupplierForm onSubmit={vi.fn()} />);
    expect(screen.getByText("Contact Person")).toBeInTheDocument();
    expect(screen.getByText("Address")).toBeInTheDocument();
  });
});
