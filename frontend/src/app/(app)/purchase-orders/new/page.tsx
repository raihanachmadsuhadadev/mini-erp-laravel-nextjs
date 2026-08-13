"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getSuppliers } from "@/lib/api/suppliers";
import { getItems } from "@/lib/api/items";
import { createPurchaseOrder } from "@/lib/api/purchase-orders";
import { PoForm, type PoFormData } from "@/components/po-form";
import { LoadingState, ErrorState } from "@/components/page-state";
export default function NewPurchaseOrder() {
  const router = useRouter(),
    suppliers = useQuery({
      queryKey: ["supplier-options"],
      queryFn: () => getSuppliers({ status: "active", per_page: 50 }),
    }),
    items = useQuery({
      queryKey: ["item-options"],
      queryFn: () => getItems({ status: "active", per_page: 50 }),
    });
  const mutation = useMutation({
    mutationFn: createPurchaseOrder,
    onSuccess: (po) => router.push(`/purchase-orders/${po.id}`),
  });
  if (suppliers.isLoading || items.isLoading) return <LoadingState />;
  if (suppliers.isError || items.isError) return <ErrorState />;
  return (
    <div className="page-stack">
      <header>
        <p className="eyebrow">PROCUREMENT</p>
        <h1>New Purchase Order</h1>
        <p className="subtitle">
          Create a draft order with server-calculated totals.
        </p>
      </header>
      <div className="panel">
        <PoForm
          suppliers={suppliers.data!.data}
          items={items.data!.data}
          onSubmit={(v: PoFormData) => mutation.mutate(v)}
        />
      </div>
    </div>
  );
}
