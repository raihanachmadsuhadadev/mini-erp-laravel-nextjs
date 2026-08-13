"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Boxes,
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Move3d,
} from "lucide-react";
import { me, logout } from "@/lib/api/auth";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "./ui/sheet";
import { LoadingState } from "./page-state";
const nav = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/items", "Inventory", Boxes],
  ["/suppliers", "Suppliers", Building2],
  ["/purchase-orders", "Purchase Orders", ClipboardList],
  ["/stock-movements", "Stock Movements", Move3d],
] as const;
function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const signout = useMutation({
    mutationFn: logout,
    onSuccess: () => router.replace("/login"),
  });
  return (
    <aside className="flex h-full flex-col bg-[#0c1f38] px-4 py-6 text-white">
      <div className="mb-9 px-3">
        <p className="text-xl font-bold tracking-[.18em]">OPSDESK</p>
        <p className="mt-1 text-xs text-slate-400">Inventory & Procurement</p>
      </div>
      <nav className="space-y-1">
        <p className="nav-label">OPERATIONS</p>
        {nav.map(([href, label, Icon]) => (
          <Link
            onClick={onNavigate}
            key={href}
            href={href}
            className={`nav-item ${path.startsWith(href) ? "nav-active" : ""}`}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto">
        <Button
          variant="ghost"
          className="w-full justify-start text-slate-300 hover:bg-white/10 hover:text-white"
          onClick={() => signout.mutate()}
        >
          <LogOut />
          Logout
        </Button>
      </div>
    </aside>
  );
}
export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const auth = useQuery({ queryKey: ["me"], queryFn: me, retry: false });
  if (auth.isLoading)
    return (
      <main className="mx-auto max-w-4xl p-10">
        <LoadingState />
      </main>
    );
  if (auth.isError) {
    router.replace("/login");
    return null;
  }
  return (
    <div className="min-h-screen bg-[#f4f6f8]">
      <div className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        <Sidebar />
      </div>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white px-5 lg:ml-64">
        <Sheet>
          <SheetTrigger render={<Button variant="outline" size="icon" className="lg:hidden" />}>
            <Menu />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <Sidebar />
          </SheetContent>
        </Sheet>
        <div className="ml-auto text-right">
          <p className="text-sm font-semibold">{auth.data?.name}</p>
          <p className="text-xs text-slate-500">Administrator</p>
        </div>
      </header>
      <main className="p-5 lg:ml-64 lg:p-8">{children}</main>
    </div>
  );
}
