import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useCart } from '../CartContext'
import { jsPDF } from 'jspdf'

// Strict Name-based Dynamic Image Mapper
function resolveProductImage(name, backendImg) {
  const str = (name || '').toLowerCase()

  if (str.includes('headphone') || str.includes('earphone') || str.includes('audio') || str.includes('sound')) {
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop'
  }
  if (str.includes('smartphone') || str.includes('phone') || str.includes('mobile') || str.includes('iphone')) {
    return 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&h=300&fit=crop'
  }
  if (str.includes('laptop') || str.includes('macbook') || str.includes('computer')) {
    return 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=300&fit=crop'
  }
  if (str.includes('smartwatch') || str.includes('watch')) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop'
  }
  if (str.includes('t-shirt') || str.includes('shirt') || str.includes('tee')) {
    return 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop'
  }
  if (str.includes('jeans') || str.includes('pant') || str.includes('denim')) {
    return 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=300&h=300&fit=crop'
  }
  if (str.includes('jacket') || str.includes('hoodie')) {
    return 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=300&h=300&fit=crop'
  }
  if (str.includes('sneaker') || str.includes('shoe') || str.includes('sandal') || str.includes('footwear')) {
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop'
  }
  if (str.includes('mixer') || str.includes('grinder') || str.includes('cookware')) {
    return 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=300&h=300&fit=crop'
  }
  if (str.includes('perfume') || str.includes('cream')) {
    return 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=300&h=300&fit=crop'
  }
  if (str.includes('novel') || str.includes('book') || str.includes('textbook')) {
    return 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=300&fit=crop'
  }

  return backendImg || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop'
}

function OrderStepper({ status }) {
  const steps = [
    { label: 'Order Confirmed', key: 'Pending' },
    { label: 'Shipped & In Transit', key: 'Shipped' },
    { label: 'Delivered', key: 'Delivered' }
  ]

  const statusIndex = status === 'Delivered' ? 2 : status === 'Shipped' ? 1 : 0
  const progressWidth = statusIndex === 0 ? '20%' : statusIndex === 1 ? '60%' : '100%'

  return (
    <div className="w-full py-2">
      <div className="relative flex items-center justify-between">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-slate-800 w-full z-0 rounded-full" />
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-cyan-400 transition-all duration-700 z-0 shadow-[0_0_10px_#22d3ee] rounded-full"
          style={{ width: progressWidth }}
        />

        {steps.map((s, idx) => {
          const isPassed = idx <= statusIndex
          const isCurrent = idx === statusIndex

          return (
            <div key={s.key} className="relative z-10 flex flex-col items-center">
              <div 
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 border ${
                  isPassed 
                    ? 'bg-cyan-400 border-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.7)]' 
                    : 'bg-slate-900 border-slate-700 text-slate-500'
                }`}
              >
                {isPassed ? '✓' : idx + 1}
              </div>
              <span className={`text-[10px] sm:text-xs font-semibold mt-1.5 whitespace-nowrap ${
                isCurrent ? 'text-cyan-400' : isPassed ? 'text-slate-300' : 'text-slate-600'
              }`}>
                {s.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Interactive Real-Time Map Modal Component
function LiveTrackingModal({ order, customer, onClose }) {
  const isDelivered = order.status === 'Delivered'
  const isShipped = order.status === 'Shipped'

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#0f172a] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-ping" />
            <div>
              <h3 className="font-bold text-white text-sm uppercase tracking-wider font-mono">
                Live GPS Transit Telemetry
              </h3>
              <p className="text-[10px] text-slate-400">Order #{order.id} • Dynamic Route Radar</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xs bg-slate-800 p-2 rounded-xl cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Map Visualization Viewport */}
        <div className="relative h-64 bg-[#090d16] overflow-hidden border-b border-slate-800 flex items-center justify-center p-6">
          {/* Futuristic Radar Grid Background */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#22d3ee_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Simulated Animated Road Path */}
          <svg className="w-full h-full" viewBox="0 0 600 200" fill="none">
            {/* Route Baseline */}
            <path 
              d="M 60 100 Q 200 30, 320 110 T 540 100" 
              stroke="#1e293b" 
              strokeWidth="6" 
              strokeLinecap="round" 
            />
            {/* Glowing Active Animated Line */}
            <path 
              d="M 60 100 Q 200 30, 320 110 T 540 100" 
              stroke="#06b6d4" 
              strokeWidth="4" 
              strokeDasharray="10 6" 
              strokeLinecap="round"
              className="animate-pulse" 
            />

            {/* Hub Point: Warehouse */}
            <circle cx="60" cy="100" r="10" fill="#0f172a" stroke="#22d3ee" strokeWidth="3" />
            <circle cx="60" cy="100" r="4" fill="#22d3ee" />
            <text x="35" y="130" fill="#94a3b8" fontSize="10" fontFamily="monospace" fontWeight="bold">HQ HUB</text>

            {/* Mid Transit Hub */}
            <circle cx="320" cy="110" r="8" fill="#0f172a" stroke={isShipped || isDelivered ? "#22d3ee" : "#475569"} strokeWidth="2" />
            <text x="280" y="140" fill="#64748b" fontSize="9" fontFamily="monospace">REGIONAL DC</text>

            {/* Destination Point: Customer Location */}
            <circle cx="540" cy="100" r="10" fill="#0f172a" stroke={isDelivered ? "#10b981" : "#f59e0b"} strokeWidth="3" />
            <circle cx="540" cy="100" r="4" fill={isDelivered ? "#10b981" : "#f59e0b"} />
            <text x="500" y="130" fill="#94a3b8" fontSize="10" fontFamily="monospace" fontWeight="bold">DESTINATION</text>
          </svg>

          {/* Delivery Van Position Indicator */}
          <div 
            className={`absolute px-2.5 py-1.5 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs shadow-[0_0_20px_#22d3ee] flex items-center gap-1.5 transition-all duration-1000 ${
              isDelivered ? 'right-16 top-16' : isShipped ? 'left-1/2 top-14' : 'left-20 top-16'
            }`}
          >
            <span>🚚</span>
            <span className="text-[10px] font-mono tracking-wider">
              {isDelivered ? 'DELIVERED' : isShipped ? 'IN-TRANSIT' : 'DISPATCHING'}
            </span>
          </div>
        </div>

        {/* Route Details & Checkpoint Timeline */}
        <div className="p-6 space-y-4 bg-[#0b0f19]">
          <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-800">
            <div>
              <span className="text-slate-400">Shipment Destination: </span>
              <strong className="text-white font-mono">{customer?.city || 'India'}</strong>
            </div>
            <div>
              <span className="text-slate-400">Carrier Partner: </span>
              <span className="text-cyan-400 font-mono font-bold">SHOP.IO Priority Logistics</span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-3">
              <span className="h-2 w-2 rounded-full bg-emerald-400 mt-1 shrink-0" />
              <div>
                <p className="text-white font-semibold">Consignment Handed Over to Regional Carrier</p>
                <p className="text-slate-500 text-[10px] font-mono">Automated Facility Hub, Main Gateway</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className={`h-2 w-2 rounded-full mt-1 shrink-0 ${isShipped || isDelivered ? 'bg-emerald-400' : 'bg-slate-700'}`} />
              <div>
                <p className={isShipped || isDelivered ? "text-white font-semibold" : "text-slate-500"}>
                  Departed from Inter-State Sorting Station
                </p>
                <p className="text-slate-500 text-[10px] font-mono">Custom Route Transit Matrix</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className={`h-2 w-2 rounded-full mt-1 shrink-0 ${isDelivered ? 'bg-emerald-400' : 'bg-slate-700'}`} />
              <div>
                <p className={isDelivered ? "text-white font-semibold" : "text-slate-500"}>
                  Package Arrived at Local Facility & Final Delivery
                </p>
                <p className="text-slate-500 text-[10px] font-mono">Recipient: {customer?.name} ({customer?.phone || 'N/A'})</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [downloadingId, setDownloadingId] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')
  const [activeTrackingOrder, setActiveTrackingOrder] = useState(null)

  const { customer } = useAuth()
  const { addToCart } = useCart()
  const navigate = useNavigate()

  const loadOrders = () => {
    if (!customer) {
      navigate('/login')
      return
    }

    axios.get('http://127.0.0.1:8000/api/orders/')
      .then(res => {
        const myOrders = res.data
          .filter(o => o.customer === customer.id)
          .sort((a, b) => new Date(b.order_date) - new Date(a.order_date))
        setOrders(myOrders)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading orders:', err)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadOrders()
  }, [customer])

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(`Are you sure you want to cancel Order #${orderId}?`)
    if (!confirmCancel) return

    setCancellingId(orderId)
    try {
      await axios.patch(`http://127.0.0.1:8000/api/orders/${orderId}/`, {
        status: 'Cancelled'
      })
      setActionMessage(`Order #${orderId} was successfully cancelled.`)
      setTimeout(() => setActionMessage(''), 3000)
      loadOrders()
    } catch (err) {
      console.error(err)
      alert('Failed to cancel order. Please try again.')
    } finally {
      setCancellingId(null)
    }
  }

  const handleDeleteOrder = async (orderId) => {
    const confirmDelete = window.confirm(`Permanently remove Order #${orderId} from history?`)
    if (!confirmDelete) return

    setDeletingId(orderId)
    try {
      await axios.delete(`http://127.0.0.1:8000/api/orders/${orderId}/`)
      setOrders(prev => prev.filter(o => o.id !== orderId))
      setActionMessage(`Order #${orderId} was permanently deleted.`)
      setTimeout(() => setActionMessage(''), 3000)
    } catch (err) {
      console.error('Failed to delete order:', err)
      alert('Failed to delete order record. Ensure the server is reachable.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleReorder = (order) => {
    if (!order.items || order.items.length === 0) return

    order.items.forEach(item => {
      addToCart({
        id: item.product,
        name: item.product_name,
        price: item.price,
        image_url: resolveProductImage(item.product_name, item.product_image)
      })
    })

    setActionMessage(`All items from Order #${order.id} were added to your cart.`)
    setTimeout(() => navigate('/cart'), 1500)
  }

  const generateInvoicePDF = (order) => {
    setDownloadingId(order.id)
    try {
      const doc = new jsPDF()

      doc.setFillColor(11, 15, 25)
      doc.rect(0, 0, 210, 45, 'F')

      doc.setTextColor(34, 211, 238)
      doc.setFontSize(22)
      doc.setFont('helvetica', 'bold')
      doc.text("SHOP.IO OFFICIAL INVOICE", 15, 22)

      doc.setFontSize(9)
      doc.setTextColor(148, 163, 184)
      doc.text("Official E-Commerce Tax Receipt", 15, 30)

      doc.setTextColor(255, 255, 255)
      doc.setFontSize(10)
      doc.text(`Invoice Ref: #INV-${order.id}`, 145, 20)
      doc.text(`Date: ${new Date(order.order_date).toLocaleDateString('en-US')}`, 145, 27)
      doc.text(`Status: ${order.status}`, 145, 34)

      doc.setTextColor(30, 41, 59)
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.text("DELIVERY & BILLING DETAILS:", 15, 58)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(71, 85, 105)
      doc.text(`Customer Name : ${customer?.name || 'Customer'}`, 15, 66)
      doc.text(`Email Address : ${customer?.email || 'N/A'}`, 15, 72)
      doc.text(`Contact Phone : ${customer?.phone || 'N/A'}`, 15, 78)
      doc.text(`Shipping City : ${customer?.city || 'India'}`, 15, 84)

      doc.setFillColor(241, 245, 249)
      doc.rect(15, 95, 180, 10, 'F')
      doc.setTextColor(15, 23, 42)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text("#", 18, 101)
      doc.text("PRODUCT DESCRIPTION", 30, 101)
      doc.text("QTY", 120, 101)
      doc.text("UNIT PRICE", 140, 101)
      doc.text("TOTAL", 170, 101)

      let yPos = 112
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(51, 65, 85)

      const items = order.items || []

      items.forEach((item, index) => {
        doc.text(String(index + 1), 18, yPos)
        doc.text(String(item.product_name || 'Product').slice(0, 38), 30, yPos)
        doc.text(String(item.quantity), 122, yPos)
        doc.text(`INR ${Number(item.price).toFixed(2)}`, 140, yPos)
        doc.text(`INR ${(item.price * item.quantity).toFixed(2)}`, 170, yPos)

        doc.setDrawColor(226, 232, 240)
        doc.line(15, yPos + 4, 195, yPos + 4)
        yPos += 12
      })

      yPos += 10
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(15, 23, 42)
      doc.text("Grand Total Paid:", 125, yPos + 10)
      doc.setTextColor(8, 145, 178)
      doc.text(`INR ${Number(order.total_amount).toFixed(2)}`, 165, yPos + 10)

      doc.save(`SHOP_IO_Invoice_${order.id}.pdf`)
    } catch (error) {
      console.error(error)
      alert("Failed to download PDF invoice.")
    } finally {
      setDownloadingId(null)
    }
  }

  const getEstimatedDelivery = (dateStr) => {
    const d = new Date(dateStr)
    d.setDate(d.getDate() + 3)
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto px-4 py-16 space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-48 rounded-3xl bg-slate-900 border border-slate-800 animate-pulse" />
        ))}
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-20 h-20 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-3xl mb-4">
          📦
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">No Past Orders Found</h2>
        <p className="text-slate-400 text-sm mb-6">Looks like you have not placed any orders yet.</p>
        <Link to="/" className="px-6 py-3 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider">
          Explore Products →
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-10">
      {actionMessage && (
        <div className="fixed top-20 right-6 z-50 px-5 py-3 rounded-2xl bg-cyan-400 text-slate-950 font-bold text-xs shadow-2xl animate-bounce">
          ✓ {actionMessage}
        </div>
      )}

      {/* Live Map Modal */}
      {activeTrackingOrder && (
        <LiveTrackingModal 
          order={activeTrackingOrder} 
          customer={customer} 
          onClose={() => setActiveTrackingOrder(null)} 
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 mb-8 gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 font-mono">My Purchases</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Orders Tracker</h1>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300">
          {orders.length} Orders Logged
        </span>
      </div>

      <div className="space-y-8">
        {orders.map(order => {
          const isCancelled = order.status === 'Cancelled'
          const canCancel = order.status === 'Pending'

          return (
            <div
              key={order.id}
              className={`p-6 rounded-3xl border shadow-xl backdrop-blur-xl space-y-6 transition-all ${
                isCancelled 
                  ? 'bg-slate-950/70 border-slate-800/80 opacity-80' 
                  : 'bg-[#131b2e] border-slate-800'
              }`}
            >
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white text-lg font-mono">Order #{order.id}</span>
                  <span className="text-xs text-slate-400 font-mono">
                    {new Date(order.order_date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                  {isCancelled && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[10px] font-bold uppercase">
                      Cancelled
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Live Map Trigger Button */}
                  {!isCancelled && (
                    <button
                      onClick={() => setActiveTrackingOrder(order)}
                      className="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_12px_rgba(34,211,238,0.2)]"
                    >
                      <span>🗺️</span> Live Map
                    </button>
                  )}

                  {canCancel && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      disabled={cancellingId === order.id}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}

                  <button
                    onClick={() => handleDeleteOrder(order.id)}
                    disabled={deletingId === order.id}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1"
                  >
                    <span>🗑️</span>
                    {deletingId === order.id ? 'Deleting...' : 'Delete'}
                  </button>

                  <button
                    onClick={() => handleReorder(order)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🔄</span> Buy Again
                  </button>

                  <button
                    onClick={() => generateInvoicePDF(order)}
                    disabled={downloadingId === order.id}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <span>📄</span>
                    {downloadingId === order.id ? 'Generating...' : 'Invoice'}
                  </button>
                </div>
              </div>

              {/* Status Stepper */}
              {!isCancelled ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">
                      Estimated Delivery: <strong className="text-emerald-400">{getEstimatedDelivery(order.order_date)}</strong>
                    </span>
                    <span className="text-cyan-400">Status: {order.status}</span>
                  </div>
                  <div className="px-2 sm:px-6">
                    <OrderStepper status={order.status} />
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center justify-between">
                  <span>This order was cancelled. You can permanently remove this entry anytime.</span>
                  <span className="font-mono text-[10px] uppercase font-bold">Cancelled</span>
                </div>
              )}

              {/* Ordered Products with Real Image Mapping */}
              <div className="border-t border-slate-800 pt-5 space-y-4">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">Ordered Products</p>

                <div className="space-y-3">
                  {order.items && order.items.length > 0 ? (
                    order.items.map(item => {
                      const finalImg = resolveProductImage(item.product_name, item.product_image)

                      return (
                        <div 
                          key={item.id} 
                          className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-4 hover:border-slate-700 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <img 
                              src={finalImg} 
                              alt={item.product_name} 
                              className="w-16 h-16 object-cover rounded-xl bg-slate-950 border border-slate-800 shrink-0 shadow-md" 
                            />
                            <div>
                              <p className="font-semibold text-white text-sm sm:text-base">{item.product_name}</p>
                              <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                                <span>Qty: <strong className="text-white font-mono">{item.quantity}</strong></span>
                                <span>•</span>
                                <span className="font-mono text-cyan-400 font-bold">₹{item.price} each</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-base font-bold text-white font-mono">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-xs text-slate-500 italic">No items found</p>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                <div className="text-slate-400">
                  <span>Shipping Address: </span>
                  <span className="text-white font-medium">{customer?.name}, {customer?.city || 'India'} (Ph: {customer?.phone || 'N/A'})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 font-semibold uppercase">Total Amount:</span>
                  <span className="text-2xl font-black text-cyan-400 font-mono">
                    ₹{Number(order.total_amount).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}