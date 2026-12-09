import { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../CartContext'
import confetti from 'canvas-confetti'

// Name-based dynamic image resolution fallback
function resolveCartImage(name, rawImg) {
  const defaultWatchImg = 'photo-1523275335684-37898b6baf30'
  if (rawImg && !rawImg.includes(defaultWatchImg)) {
    return rawImg
  }

  const str = (name || '').toLowerCase()
  if (str.includes('headphone') || str.includes('earphone') || str.includes('audio') || str.includes('sound')) {
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop'
  }
  if (str.includes('smartphone') || str.includes('phone') || str.includes('mobile') || str.includes('iphone')) {
    return 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&h=300&fit=crop'
  }
  if (str.includes('laptop') || str.includes('computer')) {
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

  return rawImg || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop'
}

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useCart()
  const [processing, setProcessing] = useState(false)
  const [message, setMessage] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('upi')
  const navigate = useNavigate()

  const fireCelebration = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 }
      })
    } catch {
      // safe fallback
    }
  }

  // Instant WhatsApp Order Notification Dispatch
  const sendWhatsAppConfirmation = (orderId, total, customer) => {
    try {
      const phone = customer.phone ? customer.phone.replace(/[^0-9]/g, '') : '919876543210'
      const formattedPhone = phone.length === 10 ? `91${phone}` : phone
      const msg = `🎉 *SHOP.IO ORDER CONFIRMED*%0A%0AOrder Reference: *%23${orderId}*%0AClient: *${customer.name}*%0AAmount Settled: *₹${Number(total).toFixed(2)}*%0AStatus: *Processing Fulfillment*%0A%0ATrack delivery live at:%0Ahttp://localhost:5173/orders`

      window.open(`https://api.whatsapp.com/send?phone=${formattedPhone}&text=${msg}`, '_blank')
    } catch (e) {
      console.warn('WhatsApp dispatch failed:', e)
    }
  }

  // Complete Order in Django Backend
  const completeOrderInBackend = async () => {
    const customerData = localStorage.getItem('customer')
    if (!customerData) {
      setMessage('Please log in to proceed with checkout.')
      setTimeout(() => navigate('/login'), 1500)
      return
    }

    const customer = JSON.parse(customerData)
    setProcessing(true)
    setMessage('Finalizing order records...')

    try {
      const orderRes = await axios.post('http://127.0.0.1:8000/api/orders/', {
        customer: customer.id,
        status: 'Pending',
        total_amount: cartTotal
      })
      const orderId = orderRes.data.id

      for (const item of cart) {
        await axios.post('http://127.0.0.1:8000/api/orderitems/', {
          order: orderId,
          product: item.id,
          quantity: item.qty,
          price: item.price
        })
      }

      const totalAmount = cartTotal
      clearCart()
      setShowPaymentModal(false)
      fireCelebration()
      setMessage(`Payment Verified! Order #${orderId} Confirmed 🎉`)

      // Auto-dispatch WhatsApp Confirmation
      sendWhatsAppConfirmation(orderId, totalAmount, customer)

      setTimeout(() => navigate('/orders'), 2200)
    } catch (err) {
      console.error(err)
      setMessage('Failed to register order. Ensure Django backend server is running.')
    } finally {
      setProcessing(false)
    }
  }

  const handleOpenGateway = () => {
    const customerData = localStorage.getItem('customer')
    if (!customerData) {
      setMessage('Please log in to place an order.')
      setTimeout(() => navigate('/login'), 1500)
      return
    }
    setShowPaymentModal(true)
  }

  if (cart.length === 0) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-3xl mb-4 shadow-xl">
          🛒
        </div>
        <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Your Cart is Empty</h2>
        <p className="text-slate-400 text-sm max-w-sm mb-6">Discover trending equipment and accessories to begin shopping.</p>
        <Link 
          to="/" 
          className="px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(34,211,238,0.2)]"
        >
          Explore Catalog →
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-10 relative">
      <div className="flex items-center justify-between pb-6 border-b border-slate-800 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 font-mono">Checkout Terminal</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Review & Checkout</h1>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 font-mono">
          {cart.length} {cart.length === 1 ? 'Product' : 'Products'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
        {/* Left Side: Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map(item => {
            const itemImage = resolveCartImage(item.name, item.image_url)

            return (
              <div 
                key={item.id} 
                className="p-5 rounded-2xl bg-[#131b2e] border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-lg hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <img 
                    src={itemImage} 
                    alt={item.name} 
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop'
                    }}
                    className="w-20 h-20 object-cover rounded-xl bg-slate-950 border border-slate-800 shrink-0 shadow-md" 
                  />
                  <div>
                    <h3 className="font-semibold text-white text-base leading-snug">{item.name}</h3>
                    <p className="text-xs text-cyan-400 font-mono mt-1 font-semibold">₹{item.price} each</p>
                    
                    <div className="flex items-center gap-4 mt-3">
                      <div className="inline-flex items-center rounded-lg bg-slate-950 border border-slate-700 px-2 py-1 shadow-inner">
                        <button 
                          onClick={() => updateQty(item.id, item.qty - 1)} 
                          className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white text-base font-bold cursor-pointer transition-colors"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-white font-mono">{item.qty}</span>
                        <button 
                          onClick={() => updateQty(item.id, item.qty + 1)} 
                          className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white text-base font-bold cursor-pointer transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <button 
                        onClick={() => removeFromCart(item.id)} 
                        className="text-xs text-rose-400 hover:text-rose-300 font-medium tracking-wide uppercase transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                <div className="w-full sm:w-auto text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800">
                  <span className="text-xl font-bold text-white font-mono">
                    ₹{(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Right Side: Order Summary */}
        <div className="lg:col-span-4 sticky top-24 w-full">
          <div className="p-6 rounded-2xl bg-[#131b2e] border border-slate-800 shadow-xl space-y-5">
            <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-3">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="text-white font-semibold font-mono">₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Supported Gateways</span>
                <span className="text-cyan-400 font-semibold uppercase text-xs font-mono">UPI / Card / NetBanking</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Shipping Fee</span>
                <span className="text-emerald-400 font-semibold uppercase text-xs font-mono">Complimentary Express</span>
              </div>
            </div>

            <div className="h-px bg-slate-800 my-3" />

            <div className="flex justify-between items-baseline">
              <span className="text-base font-bold text-white">Grand Total</span>
              <span className="text-3xl font-extrabold text-cyan-400 font-mono">
                ₹{cartTotal.toFixed(2)}
              </span>
            </div>

            {message && (
              <div className={`p-3 rounded-xl text-xs font-semibold text-center border animate-in fade-in duration-200 ${
                message.includes('Confirmed') 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
              }`}>
                {message}
              </div>
            )}

            <button
              onClick={handleOpenGateway}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-slate-950 font-bold uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(34,211,238,0.4)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>⚡</span> Proceed to Payment Gateway
            </button>
          </div>
        </div>
      </div>

      {/* In-App Payment Gateway Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0f172a] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
                <h3 className="font-bold text-white text-base">SHOP.IO Secure Gateway</h3>
              </div>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-white text-xs bg-slate-800 p-1.5 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-300">Total Payable</span>
                <span className="text-xl font-black text-cyan-400 font-mono">₹{cartTotal.toFixed(2)}</span>
              </div>

              {/* Payment Methods Selection */}
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">Select Payment Mode</p>
                
                <div 
                  onClick={() => setSelectedMethod('upi')}
                  className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    selectedMethod === 'upi' ? 'bg-cyan-950/60 border-cyan-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">📱</span>
                    <div>
                      <p className="text-xs font-bold text-white">Instant UPI (GPay / PhonePe / Paytm)</p>
                      <p className="text-[10px] text-slate-400">Zero surcharge, instant settlement</p>
                    </div>
                  </div>
                  <span className={`h-4 w-4 rounded-full border flex items-center justify-center ${selectedMethod === 'upi' ? 'border-cyan-400 bg-cyan-400' : 'border-slate-600'}`}>
                    {selectedMethod === 'upi' && <span className="h-1.5 w-1.5 rounded-full bg-black" />}
                  </span>
                </div>

                <div 
                  onClick={() => setSelectedMethod('card')}
                  className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    selectedMethod === 'card' ? 'bg-cyan-950/60 border-cyan-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">💳</span>
                    <div>
                      <p className="text-xs font-bold text-white">Credit / Debit Card</p>
                      <p className="text-[10px] text-slate-400">Visa, Mastercard, RuPay processed securely</p>
                    </div>
                  </div>
                  <span className={`h-4 w-4 rounded-full border flex items-center justify-center ${selectedMethod === 'card' ? 'border-cyan-400 bg-cyan-400' : 'border-slate-600'}`}>
                    {selectedMethod === 'card' && <span className="h-1.5 w-1.5 rounded-full bg-black" />}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={completeOrderInBackend}
                disabled={processing}
                className="w-full py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {processing ? 'Authorizing Payment...' : `Authorize & Pay ₹${cartTotal.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}