"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import type { Item } from "@/types";
const schema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  unit: z.string().min(1),
  purchase_price: z.coerce.number().min(0),
  current_stock: z.coerce.number().int().min(0).optional(),
  minimum_stock: z.coerce.number().int().min(0),
  status: z.enum(["active", "inactive"]),
});
export type ItemFormData = z.infer<typeof schema>;
export function ItemForm({
  item,
  onSubmit,
  pending,
}: {
  item?: Item;
  onSubmit: (v: ItemFormData) => void;
  pending?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ItemFormData>({
    resolver: zodResolver(schema),
    defaultValues: item
      ? { ...item, purchase_price: Number(item.purchase_price) }
      : {
          status: "active",
          current_stock: 0,
          minimum_stock: 0,
          purchase_price: 0,
        },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="form-grid">
      {[
        ["sku", "SKU"],
        ["name", "Name"],
        ["category", "Category"],
        ["unit", "Unit"],
        ["purchase_price", "Purchase Price"],
        ["minimum_stock", "Minimum Stock"],
      ].map(([name, label]) => (
        <div key={name}>
          <Label>{label}</Label>
          <Input
            type={
              name.includes("price") || name.includes("stock")
                ? "number"
                : "text"
            }
            {...register(name as keyof ItemFormData)}
          />
          <p className="field-error">
            {errors[name as keyof ItemFormData]?.message}
          </p>
        </div>
      ))}
      {!item && (
        <div>
          <Label>Initial Stock</Label>
          <Input type="number" {...register("current_stock")} />
        </div>
      )}
      <div>
        <Label>Status</Label>
        <select className="input-native" {...register("status")}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <Button type="submit" className="col-span-full" disabled={pending}>
        Save Item
      </Button>
    </form>
  );
}
