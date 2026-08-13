"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
const schema = z.object({
  type: z.enum(["adjustment_in", "adjustment_out"]),
  quantity: z.coerce.number().int().positive(),
  reason: z.string().min(1).max(500),
});
export type AdjustData = z.infer<typeof schema>;
export function StockAdjustForm({
  currentStock,
  onSubmit,
}: {
  currentStock: number;
  onSubmit: (v: AdjustData) => void;
}) {
  const { register, handleSubmit } = useForm<AdjustData>({
    resolver: zodResolver(schema),
    defaultValues: { type: "adjustment_in", quantity: 1 },
  });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <p className="rounded bg-slate-50 p-3 text-sm">
        Current stock: <strong>{currentStock}</strong>
      </p>
      <div>
        <Label>Adjustment Type</Label>
        <select className="input-native" {...register("type")}>
          <option value="adjustment_in">Stock In</option>
          <option value="adjustment_out">Stock Out</option>
        </select>
      </div>
      <div>
        <Label>Quantity</Label>
        <Input type="number" {...register("quantity")} />
      </div>
      <div>
        <Label>Reason</Label>
        <Input {...register("reason")} />
      </div>
      <Button type="submit">Apply Adjustment</Button>
    </form>
  );
}
