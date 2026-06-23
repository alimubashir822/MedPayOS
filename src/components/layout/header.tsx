"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Search,
  Sun,
  Moon,
  Plus,
  Building2,
  Check,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  clinicName: string;
  clinics: { id: string; name: string }[];
  notificationsCount: number;
}

export function Header({ clinicName, clinics, notificationsCount }: HeaderProps) {
  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showClinicDropdown, setShowClinicDropdown] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState(clinicName);

  useEffect(() => {
    // Check local storage or document class to init dark mode
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 pl-14 pr-4 sm:px-6 bg-white dark:bg-navy-900 border-b border-navy-100 dark:border-navy-800 shadow-sm transition-colors duration-200">
      {/* Search Bar / Left Section */}
      <div className="hidden md:flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-navy-400" />
          <input
            type="text"
            placeholder="Search claims, invoices, patients..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-navy-50 dark:bg-navy-800/50 border border-navy-100 dark:border-navy-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Right Action Icons & Controls */}
      <div className="flex items-center gap-4 ml-auto md:ml-0">
        {/* Clinic Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowClinicDropdown(!showClinicDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-navy-700 bg-navy-50 hover:bg-navy-100 dark:text-navy-300 dark:bg-navy-800/80 dark:hover:bg-navy-800 border border-navy-200/50 dark:border-navy-800/50 rounded-xl transition-all"
          >
            <Building2 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span className="hidden sm:inline max-w-[120px] truncate">{selectedClinic}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </button>

          {showClinicDropdown && (
            <>
              <div
                onClick={() => setShowClinicDropdown(false)}
                className="fixed inset-0 z-10"
              />
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-navy-800 border border-navy-100 dark:border-navy-800 rounded-xl shadow-lg py-1.5 z-20 animate-scale-in">
                <div className="px-3 py-1.5 text-xs text-navy-400 font-semibold border-b border-navy-50 dark:border-navy-800">
                  Switch Clinic Location
                </div>
                {clinics.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedClinic(c.name);
                      setShowClinicDropdown(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm text-left hover:bg-navy-50 dark:hover:bg-navy-700/50 text-navy-700 dark:text-navy-300 transition-colors"
                  >
                    <span>{c.name}</span>
                    {selectedClinic === c.name && (
                      <Check className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Quick Add Button */}
        <div className="relative group">
          <Link
            href="/claims/new"
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md shadow-brand-600/10 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Claim</span>
          </Link>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 text-navy-500 hover:bg-navy-50 dark:hover:bg-navy-800 hover:text-navy-800 dark:hover:text-white rounded-xl transition-all"
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-navy-500 hover:bg-navy-50 dark:hover:bg-navy-800 hover:text-navy-800 dark:hover:text-white rounded-xl transition-all"
          >
            <Bell className="w-5 h-5" />
            {notificationsCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white ring-2 ring-white dark:ring-navy-900">
                {notificationsCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div
                onClick={() => setShowNotifications(false)}
                className="fixed inset-0 z-10"
              />
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-navy-800 border border-navy-100 dark:border-navy-800 rounded-xl shadow-xl py-2 z-20 animate-scale-in">
                <div className="px-4 py-2 border-b border-navy-50 dark:border-navy-800 flex justify-between items-center">
                  <span className="font-bold text-sm text-navy-900 dark:text-white">Recent AI Notifications</span>
                  <span className="text-xs text-brand-600 hover:underline cursor-pointer">Mark all read</span>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  <div className="p-3 border-b border-navy-50 dark:border-navy-850 hover:bg-navy-50 dark:hover:bg-navy-700/30 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-destructive">Claim Rejected</span>
                      <span className="text-[10px] text-navy-400">10m ago</span>
                    </div>
                    <p className="text-xs text-navy-600 dark:text-navy-300">
                      Claim #CL10023 for Patient John Smith was rejected by Aetna due to invalid procedure code.
                    </p>
                  </div>
                  <div className="p-3 border-b border-navy-50 dark:border-navy-850 hover:bg-navy-50 dark:hover:bg-navy-700/30 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-brand-600">AI Recommendation</span>
                      <span className="text-[10px] text-navy-400">1h ago</span>
                    </div>
                    <p className="text-xs text-navy-600 dark:text-navy-300">
                      AI identified a potential $12,500 billing leakage in cardiology codes. Review dashboard insights.
                    </p>
                  </div>
                  <div className="p-3 hover:bg-navy-50 dark:hover:bg-navy-700/30 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-warning">Payment Overdue</span>
                      <span className="text-[10px] text-navy-400">1d ago</span>
                    </div>
                    <p className="text-xs text-navy-600 dark:text-navy-300">
                      Invoice #INV-2426-1008 for Patient Sarah Williams is now 15 days overdue.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
