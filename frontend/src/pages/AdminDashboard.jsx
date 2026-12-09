import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, CartesianGrid 
} from 'recharts'
import * as XLSX from 'xlsx'
import AdminProducts from './AdminProducts'
import AdminOrders from './AdminOrders'
import AdminChatWidget from '../AdminChatWidget'

function CountUp({ value, prefix = '' }) {
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { duration: 1200 })
  const display = useTransform(spring, (v) => `${prefix}${Math.round(v).toLocaleString('en-IN')}`)

  useEffect(() => {
    motionValue.set(value || 0)
  }, [value, motionValue])

  return <motion.span className="font-mono">{display}</motion.span>
}

// Custom Glassmorphic Tooltip for AreaChart
function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0b0f19]/95 border border-slate-700 p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">{label}</p>
        <p className="text-cyan-400 font-mono font-bold text-base">
          ₹{Number(payload[0].value).toLocaleString('en-IN')}
        </p>
      </div>
    )
  }
  return null
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [tab, setTab] = useState('dashboard')

  const fetchStats = useCallback(() => {
    axios.get('http://127.0.0.1:8000/api/dashboard-stats/')
      .then(res => setStats(res.data))
      .catch(err => console.error(err))
  }, [])

  useEffect(() => {
    if (authed && tab === 'dashboard') {
      fetchStats()
    }
  }, [authed, tab, fetchStats])

  // Listen for AI Actions (Auto-refresh telemetry if AI adds/deletes products)
  useEffect(() => {
    const handleDataUpdate = () => {
      fetchStats()
    }
    window.addEventListener('adminDataUpdated', handleDataUpdate)
    return () => window.removeEventListener('adminDataUpdated', handleDataUpdate)
  }, [fetchStats])

  const handleLogin = (e) => {
    e.preventDefault()
    if (password === 'admin123') {
      setAuthed(true)
    } else {
      alert('Security token rejected')
    }
  }

  // Export Analytics to Excel
  const exportToExcel = () => {
    if (!stats) return

    const summarySheet = [
      { Metric: 'Total Net Revenue (INR)', Value: stats.total_revenue },
      { Metric: 'Total Settled Orders', Value: stats.total_orders },
      { Metric: 'Active Registered Customers', Value: stats.total_customers },
      { Metric: 'Total Products in Catalog', Value: stats.total_products },
      { Metric: 'Export Timestamp', Value: new Date().toLocaleString() }
    ]

    const topProductsSheet = (stats.top_products || []).map((p, idx) => ({
      Rank: idx + 1,
      Product_Name: p.product__name,
      Total_Units_Sold: p.total_qty
    }))

    const wb = XLSX.utils.book_new()
    const wsSummary = XLSX.utils.json_to_sheet(summarySheet)
    const wsTop = XLSX.utils.json_to_sheet(topProductsSheet)

    XLSX.utils.book_append_sheet(wb, wsSummary, "Business KPI Summary")
    XLSX.utils.book_append_sheet(wb, wsTop, "Velocity Leaderboard")

    XLSX.writeFile(wb, `SHOP_IO_Sales_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  if (!authed) {
    return (
      <div className="min-h-screen w-full bg-[#0b0f19] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111827] border border-slate-800 p-8 rounded-3xl shadow-2xl text-center">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto mb-4 text-xl">
            ⚡
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">Terminal Gate</span>
          <h2 className="text-2xl font-bold text-white mt-1 mb-6">Console Authentication</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="Admin passphrase"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder:text-slate-600 outline-none focus:border-cyan-400 text-sm transition-all"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
            >
              Verify Authority
            </button>
          </form>
        </div>
      </div>
    )
  }

  const navItems = [
    { id: 'dashboard', label: 'Analytics Terminal', icon: '📊' },
    { id: 'products', label: 'Inventory Control', icon: '📦' },
    { id: 'orders', label: 'Fulfillment Engine', icon: '⚡' },
  ]

  const monthlyData = stats?.monthly_revenue
    ? Object.entries(stats.monthly_revenue).map(([month, revenue]) => ({
        month,
        revenue: Math.round(revenue)
      })).reverse()
    : []

  const aov = stats && stats.total_orders > 0 
    ? Math.round(stats.total_revenue / stats.total_orders) 
    : 0

  return (
    <div className="min-h-screen w-full bg-[#0b0f19] flex text-slate-200">
      {/* Sleek Sidebar */}
      <aside className="w-64 bg-[#0e1424] border-r border-slate-800 flex flex-col p-5 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 mb-8">
          <span className="h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-pulse" />
          <div>
            <h1 className="font-bold text-white tracking-tight leading-none text-base">SHOP.IO</h1>
            <span className="text-[10px] text-slate-500 font-mono">ANALYTICS ENGINE v2.4</span>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                tab === item.id
                  ? 'bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pt-4 border-t border-slate-800">
          <a
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-cyan-400 transition-colors px-3 py-2"
          >
            ← Storefront Return
          </a>
        </div>
      </aside>

      {/* Main Analytical Dashboard Content */}
      <main className="flex-1 p-6 lg:p-10 overflow-x-hidden overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 mb-8 gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-400 font-mono">Performance Telemetry</span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight capitalize mt-1">{tab} Overview</h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Excel Export Button */}
            {tab === 'dashboard' && stats && (
              <button
                onClick={exportToExcel}
                className="px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <span>📊</span> Export to Excel (.xlsx)
              </button>
            )}

            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Realtime Sync Active
            </span>
          </div>
        </div>

        {tab === 'dashboard' && (
          !stats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 bg-slate-900 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {/* 4 Analytical KPI Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-5 rounded-2xl bg-[#131b2e] border border-slate-800 relative overflow-hidden group shadow-lg">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Net Revenue</span>
                    <span className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 text-sm">💰</span>
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-black text-white">
                    <CountUp value={stats.total_revenue} prefix="₹" />
                  </h3>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
                    <span>↑ +18.4%</span>
                    <span className="text-slate-500">vs historical period</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#131b2e] border border-slate-800 relative overflow-hidden shadow-lg">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Settled Orders</span>
                    <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 text-sm">📦</span>
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-black text-white">
                    <CountUp value={stats.total_orders} />
                  </h3>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
                    <span>AOV: ₹{aov.toLocaleString('en-IN')}</span>
                    <span className="text-slate-500">per checkout</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#131b2e] border border-slate-800 relative overflow-hidden shadow-lg">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Customers</span>
                    <span className="p-2 rounded-lg bg-purple-500/10 text-purple-400 text-sm">👥</span>
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-black text-white">
                    <CountUp value={stats.total_customers} />
                  </h3>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-cyan-400 font-medium">
                    <span>89% Retention</span>
                    <span className="text-slate-500">rate score</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#131b2e] border border-slate-800 relative overflow-hidden shadow-lg">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Inventory Items</span>
                    <span className="p-2 rounded-lg bg-pink-500/10 text-pink-400 text-sm">🏷️</span>
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-black text-white">
                    <CountUp value={stats.total_products} />
                  </h3>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-amber-400 font-medium">
                    <span>Optimal Supply</span>
                    <span className="text-slate-500">healthy distribution</span>
                  </div>
                </div>
              </div>

              {/* Data Visual Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Revenue Growth Trend Area Chart */}
                <div className="lg:col-span-8 p-6 rounded-3xl bg-[#131b2e] border border-slate-800 shadow-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h4 className="text-base font-bold text-white">Revenue Trajectory</h4>
                      <p className="text-xs text-slate-400">Monthly fiscal influx metrics</p>
                    </div>
                    <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                      AREA CURVE
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyData}>
                        <defs>
                          <linearGradient id="revenueGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35}/>
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area 
                          type="monotone" 
                          dataKey="revenue" 
                          stroke="#22d3ee" 
                          strokeWidth={2.5} 
                          fillOpacity={1} 
                          fill="url(#revenueGlow)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Orders Distribution By State */}
                <div className="lg:col-span-4 p-6 rounded-3xl bg-[#131b2e] border border-slate-800 shadow-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h4 className="text-base font-bold text-white">Status Breakdown</h4>
                      <p className="text-xs text-slate-400">Fulfillment pipeline</p>
                    </div>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.status_counts}>
                        <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="status" stroke="#64748b" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0b0f19', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} 
                        />
                        <Bar dataKey="count" fill="#ec4899" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Leaderboard Table: Top 5 Revenue Drivers */}
              <div className="p-6 rounded-3xl bg-[#131b2e] border border-slate-800 shadow-xl">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h4 className="text-base font-bold text-white">Top Velocity SKUs</h4>
                    <p className="text-xs text-slate-400">Highest volume conversions</p>
                  </div>
                  <span className="text-xs text-slate-500 font-mono uppercase">Ranked By Units</span>
                </div>

                <div className="space-y-3">
                  {stats.top_products.map((p, i) => (
                    <div 
                      key={i} 
                      className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-6 text-xs font-mono font-bold text-cyan-400">0{i + 1}</span>
                        <p className="text-sm font-semibold text-white">{p.product__name}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="text-xs font-mono text-slate-400">{p.total_qty} units transferred</span>
                        <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold font-mono">
                          Verified Leader
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        )}

        {tab === 'products' && <AdminProducts />}
        {tab === 'orders' && <AdminOrders />}
      </main>

      <AdminChatWidget />
    </div>
  )
}