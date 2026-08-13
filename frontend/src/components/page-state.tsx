import { AlertCircle, Inbox } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
export function LoadingState() {
  return (
    <div data-testid="loading" className="space-y-3">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
export function ErrorState({
  message = "Unable to load data.",
}: {
  message?: string;
}) {
  return (
    <div role="alert" className="panel flex items-center gap-3 text-red-700">
      <AlertCircle /> {message}
    </div>
  );
}
export function EmptyState({
  message = "No records found.",
}: {
  message?: string;
}) {
  return (
    <div className="py-12 text-center text-slate-500">
      <Inbox className="mx-auto mb-3" />
      {message}
    </div>
  );
}
