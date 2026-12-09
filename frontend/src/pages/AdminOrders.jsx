import { useState, useEffect } from 'react'
import axios from 'axios'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState({})
  const [search, setSearch] = useState('')

  const loadData = () => {
    axios.get('http://127.0.0.1:8000/api/orders/').then(res => {
      setOrders(res.data.sort((a, b) => new Date(b.order_date) - new Date(a.order_date)))
    })
    axios.get('http://127.0.0.1:8000/api/customers/').then(res => {
      const map = {}
      res.data.forEach(c => { map[c.id] = c })
      setCustomers(map)
    })
  }

  useEffect(() => { loadData() }, [])

  const handleStatusChange = async (orderId, newStatus) => {
    await axios.patch(`http://127.0.0.1:8000/api/orders/${orderId}/`, { status: newStatus })
    loadData()
  }

  const statusBadges = {
    'Delivered': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    'Shipped': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    'Pending': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    'Cancelled': 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  }

  const filtered = orders.filter(order => {
    const customer = customers[order.customer]
    const q = search.toLowerCase()
    return (
      String(order.id).includes(q) ||
      customer?.name?.toLowerCase().includes(q) ||
      customer?.city?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <input
          type="text"
          placeholder="Filter orders by ID, Client, Destination..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-md px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 text-xs focus:border-cyan-400 outline-none"
        />
        <span className="text-xs font-mono text-slate-400">{filtered.length} matched records</span>
      </div>

      <div className="rounded-2xl bg-[#131b2e] border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 uppercase tracking-widest text-slate-400 font-mono">
                <th className="px-5 py-4">Reference</th>
                <th className="px-5 py-4">Customer Entity</th>
                <th className="px-5 py-4">Payload Items</th>
                <th className="px-5 py-4">Logged Date</th>
                <th className="px-5 py-4">Valuation</th>
                <th className="px-5 py-4 text-right">Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map(order => {
                const customer = customers[order.customer]
                return (
                  <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-white">#{order.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{customer?.name || 'Guest Checkout'}</p>
                      <p className="text-[11px] text-slate-500">{customer?.city || 'Unspecified'}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {order.items?.map(item => (
                        <p key={item.id}>{item.product_name} <span className="text-slate-500">×{item.quantity}</span></p>
                      ))}
                    </td>
                    <td className="px-5 py-4 font-mono text-slate-400">
                      {new Date(order.order_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </td>
                    <td className="px-5 py-4 font-mono font-bold text-cyan-400">
                      ₹{Number(order.total_amount).toFixed(2)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`text-xs px-3 py-1 rounded-lg border font-semibold outline-none cursor-pointer bg-slate-900 ${
                          statusBadges[order.status] || 'text-slate-300 border-slate-700'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}