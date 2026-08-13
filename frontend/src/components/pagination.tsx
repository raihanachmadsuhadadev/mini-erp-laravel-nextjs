import { Button } from "./ui/button";
export function Pagination({
  page,
  last,
  onChange,
}: {
  page: number;
  last: number;
  onChange: (p: number) => void;
}) {
  return (
    <div className="flex items-center justify-between border-t pt-4">
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      <span className="text-sm text-slate-600">
        Page {page} of {last}
      </span>
      <Button
        variant="outline"
        disabled={page >= last}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}
