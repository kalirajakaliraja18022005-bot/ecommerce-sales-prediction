import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useCart } from './CartContext'
import { useAuth } from './AuthContext'

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am your AI Shopping Assistant. Feel free to chat with me in any language (English, Tamil, Tanglish). You can say "Hi", ask for product recommendations, or tell me to "Place my order"!'
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const { cart, cartTotal, clearCart, addToCart } = useCart()
  const { customer } = useAuth()
  const navigate = useNavigate()
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, isOpen])

  // Execute Order Function directly from Chatbot
  const placeOrderDirectly = async () => {
    if (!customer) {
      setTimeout(() => navigate('/login'), 2000)
      return 'You are not logged in yet. Redirecting you to the login page...'
    }

    if (cart.length === 0) {
      return 'Your cart is empty! Please add items to your cart before asking me to place an order.'
    }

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

      clearCart()
      setTimeout(() => navigate('/orders'), 2500)
      return `🎉 Awesome! Your order has been placed successfully (Order #${orderId}). Total amount: ₹${cartTotal.toFixed(2)}. Redirecting you to your orders page!`
    } catch (err) {
      console.error(err)
      return 'Sorry, there was a technical error placing your order. Please try again.'
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg = input.trim()
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }])
    setInput('')
    setLoading(true)

    // Check for direct trigger phrases (supports both English and Tanglish commands)
    const lower = userMsg.toLowerCase()
    if (
      lower.includes('order pottu tha') || 
      lower.includes('place order') || 
      lower.includes('place my order') || 
      lower.includes('checkout') || 
      lower.includes('checkout pannu')
    ) {
      const executionReply = await placeOrderDirectly()
      setMessages(prev => [...prev, { sender: 'bot', text: executionReply }])
      setLoading(false)
      return
    }

    // Pass to Backend Gemini Multilingual AI
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/chatbot/', {
        message: userMsg,
        customer_id: customer?.id || null
      })

      const botReply = res.data.reply
      const products = res.data.products || []

      // If backend AI detects PLACE_ORDER action
      if (res.data.action === 'PLACE_ORDER') {
        const orderResult = await placeOrderDirectly()
        setMessages(prev => [...prev, { sender: 'bot', text: `${botReply}\n\n${orderResult}` }])
      } else {
        setMessages(prev => [
          ...prev,
          { 
            sender: 'bot', 
            text: botReply,
            products: products.length > 0 ? products : null
          }
        ])
      }
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, there was a delay processing your request. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-[340px] sm:w-[400px] h-[520px] rounded-3xl bg-[#111827] border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="px-5 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400"></span>
              </span>
              <div>
                <h3 className="font-bold text-sm text-white leading-none">Shop.io Assistant</h3>
                <span className="text-[10px] text-cyan-400 font-mono">Gemini Multilingual Agent</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="h-7 w-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#0b0f19]">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-3 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-cyan-400 text-slate-950 font-semibold rounded-tr-none shadow-md'
                      : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Product Recommendation Cards */}
                {msg.products && (
                  <div className="mt-2 space-y-2 w-full max-w-[85%]">
                    {msg.products.map(p => (
                      <div key={p.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-between gap-3">
                        <img src={p.image_url} alt={p.name} className="w-10 h-10 object-cover rounded-lg bg-black/40" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                          <p className="text-[11px] text-cyan-400 font-mono">₹{p.price}</p>
                        </div>
                        <button
                          onClick={() => addToCart(p)}
                          className="px-2.5 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[10px] font-bold uppercase transition-colors"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-cyan-400 animate-pulse font-mono">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Action Chips */}
          <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 flex gap-1.5 overflow-x-auto">
            <button
              onClick={() => setInput('Hi')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 whitespace-nowrap cursor-pointer"
            >
              👋 Hi
            </button>
            <button
              onClick={() => setInput('Place my order')}
              className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-500/40 text-[11px] text-cyan-400 font-semibold whitespace-nowrap cursor-pointer"
            >
              ⚡ Place my order
            </button>
            <button
              onClick={() => setInput('Show me the best smartphones')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 whitespace-nowrap cursor-pointer"
            >
              📱 Smartphones
            </button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              placeholder="Ask anything in any language (English / Tamil)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Widget Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-14 w-14 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer font-bold text-xl border border-white/20"
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </div>
  )
}