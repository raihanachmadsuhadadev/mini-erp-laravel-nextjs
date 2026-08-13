"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import type { Supplier } from "@/types";
const schema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  contact_person: z.string().optional(),
  email: z.union([z.string().email(), z.literal("")]).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  status: z.enum(["active", "inactive"]),
});
export type SupplierFormData = z.infer<typeof schema>;
export function SupplierForm({
  supplier,
  onSubmit,
}: {
  supplier?: Supplier;
  onSubmit: (v: SupplierFormData) => void;
}) {
  const { register, handleSubmit } = useForm<SupplierFormData>({
    resolver: zodResolver(schema),
    defaultValues: supplier ?? { status: "active" },
  });
  return (
    <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
      {[
        ["code", "Code"],
        ["name", "Name"],
        ["contact_person", "Contact Person"],
        ["email", "Email"],
        ["phone", "Phone"],
      ].map(([name, label]) => (
        <div key={name}>
          <Label>{label}</Label>
          <Input {...register(name as keyof SupplierFormData)} />
        </div>
      ))}
      <div>
        <Label>Status</Label>
        <select className="input-native" {...register("status")}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div className="col-span-full">
        <Label>Address</Label>
        <Textarea {...register("address")} />
      </div>
      <Button type="submit" className="col-span-full">Save Supplier</Button>
    </form>
  );
}
