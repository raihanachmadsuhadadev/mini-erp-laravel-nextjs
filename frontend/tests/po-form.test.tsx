import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PoForm } from "@/components/po-form";
const suppliers = [
  { id: 1, code: "S", name: "Supplier", status: "active" as const },
];
const items = [
  {
    id: 1,
    sku: "SKU",
    name: "Gloves",
    category: "Safety",
    unit: "pair",
    purchase_price: "10000",
    current_stock: 0,
    minimum_stock: 1,
    status: "active" as const,
    is_low_stock: true,
  },
];
describe("PO form", () => {
  it("starts with one line", () => {
    render(<PoForm suppliers={suppliers} items={items} onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("Item 1")).toBeInTheDocument();
  });
  it("adds and removes dynamic lines", async () => {
    render(<PoForm suppliers={suppliers} items={items} onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByText("Add Item"));
    expect(screen.getByLabelText("Item 2")).toBeInTheDocument();
    await userEvent.click(screen.getAllByText("Remove")[1]);
    expect(screen.queryByLabelText("Item 2")).not.toBeInTheDocument();
  });
  it("calculates line and subtotal preview", async () => {
    render(<PoForm suppliers={suppliers} items={items} onSubmit={vi.fn()} />);
    const qty = screen.getByLabelText("Quantity 1"),
      price = screen.getByLabelText("Unit price 1");
    await userEvent.clear(qty);
    await userEvent.type(qty, "3");
    await userEvent.clear(price);
    await userEvent.type(price, "10000");
    expect(screen.getAllByText(/Rp\s?30\.000/).length).toBeGreaterThan(0);
  });
});
