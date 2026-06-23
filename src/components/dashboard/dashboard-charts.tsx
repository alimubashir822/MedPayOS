"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface ChartData {
  revenueTrend: { month: string; amount: number; claims: number }[];
  claimStatus: { name: string; value: number; color: string }[];
}

export function DashboardCharts({ revenueTrend, claimStatus }: ChartData) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Area Chart - Revenue Trend */}
      <div className="lg:col-span-2 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm transition-colors duration-200">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-navy-900 dark:text-white">Revenue Performance</h3>
            <p className="text-xs text-navy-400">Monthly billing vs claim collections</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-brand-50 dark:bg-brand-950/30 text-brand-700 dark:text-brand-300 rounded-lg">
            Last 6 Months
          </span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-navy-800/40" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  borderColor: "#e2e8f0",
                  borderRadius: "12px",
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
                }}
              />
              <Area type="monotone" dataKey="amount" stroke="#0f766e" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue ($)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart - Claims Status */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm transition-colors duration-200">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-navy-900 dark:text-white">Claims by Status</h3>
          <p className="text-xs text-navy-400">Distribution of claims in workflow</p>
        </div>

        <div className="h-64 w-full flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={claimStatus}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {claimStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  borderColor: "#e2e8f0",
                  borderRadius: "12px",
                  fontSize: "12px"
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold text-navy-900 dark:text-white">
              {claimStatus.reduce((acc, curr) => acc + curr.value, 0)}
            </span>
            <span className="text-[10px] text-navy-400 uppercase tracking-wider font-semibold">Total Claims</span>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 grid grid-cols-2 gap-2 max-h-20 overflow-y-auto pr-1">
          {claimStatus.map((status, index) => (
            <div key={index} className="flex items-center gap-2 text-xs text-navy-600 dark:text-navy-300">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: status.color }} />
              <span className="truncate">{status.name}</span>
              <span className="font-semibold ml-auto">({status.value})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
