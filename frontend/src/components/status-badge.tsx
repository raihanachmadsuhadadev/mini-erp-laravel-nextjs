import { Badge } from "@/components/ui/badge";
import type { PoStatus, Status } from "@/types";
export function StatusBadge({ status }: { status: PoStatus | Status }) {
  const styles: { [key: string]: string } = {
    active: "bg-emerald-100 text-emerald-800",
    received: "bg-emerald-100 text-emerald-800",
    ordered: "bg-amber-100 text-amber-800",
    draft: "bg-slate-100 text-slate-700",
    inactive: "bg-slate-100 text-slate-600",
    cancelled: "bg-red-100 text-red-700",
  };
  return (
    <Badge className={styles[status]}>
      {status[0].toUpperCase() + status.slice(1)}
    </Badge>
  );
}
