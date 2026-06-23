"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  Brain,
  CreditCard,
  FileText,
  FolderHeart,
  LayoutDashboard,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Settings,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { logout } from "@/actions/auth";
import { SessionPayload } from "@/lib/auth";

interface SidebarProps {
  user: SessionPayload;
  organizationName: string;
}

export function Sidebar({ user, organizationName }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Claims", href: "/claims", icon: FolderHeart },
    { name: "Payments", href: "/payments", icon: CreditCard },
    { name: "Invoices", href: "/invoices", icon: FileText },
    { name: "Patients", href: "/patients", icon: ShieldCheck },
    { name: "AI Insights", href: "/analytics", icon: BarChart3 },
    { name: "Denial Manager", href: "/denials", icon: Brain },
    { name: "AI Assistant", href: "/ai-assistant", icon: Brain },
    { name: "Reports", href: "/reports", icon: FileSpreadsheet },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpenMobile(true)}
        className="fixed top-4 left-4 z-40 p-2 bg-white dark:bg-navy-900 border border-navy-200 dark:border-navy-800 rounded-lg shadow-md lg:hidden hover:bg-navy-50"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={() => setIsOpenMobile(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-navy-950 text-navy-400 border-r border-navy-900/50 transition-all duration-300
          ${isCollapsed ? "w-20" : "w-64"}
          ${isOpenMobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          lg:relative lg:flex`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-navy-900/50">
          <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${isCollapsed ? "justify-center w-full" : ""}`}>
            <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-gradient-to-tr from-brand-500 to-brand-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-sm text-white tracking-tight leading-none">
                  MedPayOS
                </span>
                <span className="text-[10px] text-navy-500 font-semibold tracking-wider uppercase mt-1">
                  {organizationName || "Clinic Admin"}
                </span>
              </div>
            )}
          </div>

          {/* Close mobile button */}
          <button
            onClick={() => setIsOpenMobile(false)}
            className="p-1 hover:text-white lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Collapse desktop button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden p-1 rounded hover:bg-navy-900 hover:text-white lg:block"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                  ${isActive
                    ? "bg-brand-600 text-white shadow-md shadow-brand-600/10"
                    : "hover:bg-navy-900 hover:text-navy-100"}`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-white" : "text-navy-400 group-hover:text-navy-100"}`} />
                {!isCollapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-navy-900/50 bg-navy-950/50">
          {!isCollapsed ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-brand-700/50 flex items-center justify-center text-sm font-bold text-white uppercase border border-brand-500/20">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate leading-none mb-1">
                  {user.name}
                </p>
                <p className="text-xs text-navy-500 truncate uppercase">
                  {user.role}
                </p>
              </div>
              <button
                onClick={() => logout()}
                title="Logout"
                className="p-1.5 rounded-lg text-navy-500 hover:text-white hover:bg-navy-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={() => logout()}
                title="Logout"
                className="p-2 rounded-lg text-navy-500 hover:text-white hover:bg-navy-900 transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
