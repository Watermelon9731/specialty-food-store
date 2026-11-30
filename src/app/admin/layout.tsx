"use client";

import { usePathname, useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/Sidebar";
import { MobileBottomNav } from "@/components/admin/MobileBottomNav";
import { LogOut, Home, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { PATH } from "@/constants/path";
import { API_ROUTES } from "@/constants/api/api";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === PATH.ADMIN.LOGIN) {
    return <div className="min-h-screen w-full">{children}</div>;
  }

  const handleLogout = async () => {
    await fetch(API_ROUTES.ADMIN.LOGOUT, { method: "POST" });
    router.push(PATH.ADMIN.LOGIN);
    router.refresh();
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="hidden w-64 md:block border-r bg-muted/40 shrink-0">
        <AdminSidebar />
      </div>
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="flex h-16 items-center border-b px-4 md:px-6 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 shrink-0 justify-between">
          <div className="flex items-center gap-3 md:hidden">
            {pathname !== PATH.ADMIN.DASHBOARD && (
              <Link
                href={PATH.ADMIN.DASHBOARD}
                className="flex items-center justify-center h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </Link>
            )}
            <span className="font-bold text-lg text-slate-800">Quản trị</span>
          </div>
          <div className="hidden md:flex" />
          <div className="ml-auto flex items-center gap-4">
            <Link
              href={PATH.STORE}
              className="text-stone-500 hover:text-stone-900 p-2 transition-colors flex items-center gap-2 text-sm font-medium"
              title="Về trang chủ"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Trang chủ</span>
            </Link>
            <button
              onClick={handleLogout}
              className="text-stone-500 hover:text-stone-900 p-2 transition-colors flex items-center gap-2 text-sm font-medium"
              title="Thoát"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Thoát</span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-stone-50/50 pb-24 md:pb-6">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
}
