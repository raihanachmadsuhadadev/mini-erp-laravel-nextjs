"use client";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import type { Item, PurchaseOrder, Supplier } from "@/types";
import { formatCurrency } from "@/lib/format";
const line = z.object({
  item_id: z.coerce.number().positive(),
  quantity: z.coerce.number().int().positive(),
  unit_price: z.coerce.number().min(0),
});
const schema = z.object({
  supplier_id: z.coerce.number().positive(),
  order_date: z.string().min(1),
  notes: z.string().optional(),
  items: z.array(line).min(1),
});
export type PoFormData = z.infer<typeof schema>;
export function PoForm({
  suppliers,
  items,
  po,
  onSubmit,
}: {
  suppliers: Supplier[];
  items: Item[];
  po?: PurchaseOrder;
  onSubmit: (v: PoFormData) => void;
}) {
  const { register, control, handleSubmit } = useForm<PoFormData>({
    resolver: zodResolver(schema),
    defaultValues: po
      ? {
          supplier_id: po.supplier_id,
          order_date: po.order_date,
          notes: po.notes,
          items: po.items?.map((x) => ({
            item_id: x.item_id,
            quantity: x.quantity,
            unit_price: Number(x.unit_price),
          })),
        }
      : {
          order_date: new Date().toISOString().slice(0, 10),
          items: [{ item_id: 0, quantity: 1, unit_price: 0 }],
        },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const values = useWatch({ control, name: "items" });
  const subtotal = values.reduce(
    (sum, x) => sum + (Number(x.quantity) || 0) * (Number(x.unit_price) || 0),
    0,
  );
  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="form-grid">
        <div>
          <Label>Supplier</Label>
          <select className="input-native" {...register("supplier_id")}>
            <option value="">Select supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Order Date</Label>
          <Input type="date" {...register("order_date")} />
        </div>
        <div className="col-span-full">
          <Label>Notes</Label>
          <Input {...register("notes")} />
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between">
          <h3 className="font-semibold">Order Items</h3>
          <Button
            type="button"
            variant="outline"
            onClick={() => append({ item_id: 0, quantity: 1, unit_price: 0 })}
          >
            Add Item
          </Button>
        </div>
        {fields.map((f, i) => (
          <div
            key={f.id}
            className="grid gap-3 rounded-lg border p-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]"
          >
            <select
              aria-label={`Item ${i + 1}`}
              className="input-native"
              {...register(`items.${i}.item_id`)}
            >
              <option value="">Select item</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} — {item.name}
                </option>
              ))}
            </select>
            <Input
              aria-label={`Quantity ${i + 1}`}
              type="number"
              {...register(`items.${i}.quantity`)}
            />
            <Input
              aria-label={`Unit price ${i + 1}`}
              type="number"
              {...register(`items.${i}.unit_price`)}
            />
            <div className="grid place-items-center text-sm font-semibold">
              {formatCurrency(
                (Number(values[i]?.quantity) || 0) *
                  (Number(values[i]?.unit_price) || 0),
              )}
            </div>
            <Button type="button" variant="ghost" onClick={() => remove(i)}>
              Remove
            </Button>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t pt-5">
        <span className="text-slate-500">Server validates all totals</span>
        <strong className="text-xl">
          Subtotal: {formatCurrency(subtotal)}
        </strong>
      </div>
      <Button type="submit">Save Draft Purchase Order</Button>
    </form>
  );
}
