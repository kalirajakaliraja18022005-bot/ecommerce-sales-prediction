import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useCart } from '../CartContext'
import { optimizeImage } from '../imageUtils'

function resolveProductImage(name, backendImg) {
  const str = (name || '').toLowerCase()
  if (str.includes('headphone') || str.includes('earphone') || str.includes('audio')) {
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop'
  }
  if (str.includes('smartphone') || str.includes('phone') || str.includes('mobile')) {
    return 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=600&fit=crop'
  }
  if (str.includes('laptop') || str.includes('computer')) {
    return 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=600&fit=crop'
  }
  if (str.includes('t-shirt') || str.includes('shirt')) {
    return 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop'
  }
  if (str.includes('jeans') || str.includes('pant')) {
    return 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=600&fit=crop'
  }
  if (str.includes('sneaker') || str.includes('shoe')) {
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop'
  }
  return backendImg || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop'
}

function getBundleAddon(product) {
  const category = (product?.category_name || '').toLowerCase()
  const name = (product?.name || '').toLowerCase()

  if (category.includes('electronics') || name.includes('phone') || name.includes('smartphone')) {
    return {
      id: 9901,
      name: 'Ultra-Fast 65W GaN Charger & Braided Cable',
      price: 899,
      image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&h=400&fit=crop',
      badge: 'Power Essentials'
    }
  }

  if (name.includes('headphone') || name.includes('audio')) {
    return {
      id: 9902,
      name: 'Hard-Shell Protective Headphone Case & Cable Organizer',
      price: 499,
      image_url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=400&fit=crop',
      badge: 'Audio Care'
    }
  }

  if (category.includes('clothing') || name.includes('shirt') || name.includes('jeans')) {
    return {
      id: 9903,
      name: 'Classic Full-Grain Leather Minimalist Belt',
      price: 599,
      image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
      badge: 'Style Complement'
    }
  }

  return {
    id: 9904,
    name: 'Universal Cleaning & Maintenance Kit',
    price: 349,
    image_url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop',
    badge: 'Protection Pack'
  }
}

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [added, setAdded] = useState(false)
  const [bundleAdded, setBundleAdded] = useState(false)
  const [loading, setLoading] = useState(true)

  // 3D Parallax Tilt State
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const cardRef = useRef(null)

  // AI Bargain State
  const [showBargain, setShowBargain] = useState(false)
  const [bargainMsg, setBargainMsg] = useState('')
  const [bargainHistory, setBargainHistory] = useState([])
  const [bargainLoading, setBargainLoading] = useState(false)
  const [couponReceived, setCouponReceived] = useState(null)
  const [discountApplied, setDiscountApplied] = useState(null)

  // AI Review Summarizer State
  const [aiSummary, setAiSummary] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(false)

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/products/${id}/`)
      .then(res => {
        setProduct(res.data)
        setLoading(false)
        fetchAiReviewSummary(res.data.id)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [id])

  const fetchAiReviewSummary = async (productId) => {
    setSummaryLoading(true)
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/review-summary/', {
        product_id: productId
      })
      setAiSummary(res.data)
    } catch (err) {
      console.warn("AI review service offline:", err)
    } finally {
      setSummaryLoading(false)
    }
  }

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    setTilt({ x: (y / rect.height) * -25, y: (x / rect.width) * 25 })
  }

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 })
  }

  const sendBargainOffer = async (e) => {
    e.preventDefault()
    if (!bargainMsg.trim() || bargainLoading) return

    const userText = bargainMsg.trim()
    setBargainHistory(prev => [...prev, { sender: 'user', text: userText }])
    setBargainMsg('')
    setBargainLoading(true)

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/bargain/', {
        message: userText,
        product_id: product.id
      })

      setBargainHistory(prev => [...prev, { sender: 'bot', text: res.data.reply }])

      if (res.data.coupon_code) {
        setCouponReceived(res.data.coupon_code)
        if (res.data.final_offer_price) {
          setDiscountApplied(res.data.final_offer_price)
        }
      }
    } catch {
      setBargainHistory(prev => [...prev, { sender: 'bot', text: 'Negotiation service interrupted. Please submit your offer again.' }])
    } finally {
      setBargainLoading(false)
    }
  }

  const handleAddToCart = () => {
    const finalPrice = discountApplied || product.price
    const itemToAdd = {
      ...product,
      price: finalPrice,
      image_url: resolveProductImage(product.name, product.image_url)
    }
    addToCart(itemToAdd)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleBuyNow = () => {
    handleAddToCart()
    navigate('/cart')
  }

  const handleAddBundleToCart = (addon) => {
    const mainFinalPrice = discountApplied || product.price
    addToCart({
      ...product,
      price: mainFinalPrice,
      image_url: resolveProductImage(product.name, product.image_url)
    })
    addToCart(addon)
    setBundleAdded(true)
    setTimeout(() => setBundleAdded(false), 2500)
  }

  if (loading) return <div className="p-16 text-center text-slate-400 font-mono text-xs">Loading product telemetry...</div>
  if (!product) return <div className="p-16 text-center text-rose-400 font-mono text-xs">Item unavailable in catalog.</div>

  const displayImage = optimizeImage(resolveProductImage(product.name, product.image_url), 900)
  const bundleAddon = getBundleAddon(product)
  const currentMainPrice = Number(discountApplied || product.price)
  const totalBundlePrice = (currentMainPrice + Number(bundleAddon.price)).toFixed(2)

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <button
        onClick={() => navigate(-1)}
        className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-cyan-400 mb-8 transition-colors flex items-center gap-2 cursor-pointer"
      >
        ← Back to Catalog
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* 3D Holo Parallax Interactive Card */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: 'transform 0.1s ease-out'
          }}
          className="relative aspect-square rounded-3xl bg-[#131b2e] border border-slate-800 p-6 flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.8)] cursor-grab active:cursor-grabbing group overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-transparent to-pink-500/10 rounded-3xl pointer-events-none" />
          <img
            src={displayImage}
            alt={product.name}
            className="w-full h-full object-cover rounded-2xl drop-shadow-[0_15px_30px_rgba(0,0,0,0.7)] group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[10px] text-cyan-400 font-mono">
            3D Holo Parallax View
          </div>
        </div>

        {/* Details & Action Controls */}
        <div className="space-y-6">
          <div>
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-widest font-mono">
              {product.category_name}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-3 leading-tight">{product.name}</h1>
          </div>

          <p className="text-slate-400 text-sm leading-relaxed">{product.description}</p>

          <div className="flex items-baseline gap-4 py-4 border-y border-slate-800">
            {discountApplied ? (
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-extrabold text-emerald-400 font-mono">₹{discountApplied}</span>
                <span className="text-lg text-slate-500 line-through font-mono">₹{product.price}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold font-mono">
                  Bargain Price
                </span>
              </div>
            ) : (
              <span className="text-4xl font-extrabold text-cyan-400 font-mono">₹{product.price}</span>
            )}
            <span className="text-xs text-slate-500 uppercase font-semibold font-mono">Stock: {product.stock} units left</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3.5">
            <button
              onClick={handleAddToCart}
              className="flex-1 py-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold uppercase text-xs tracking-wider transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)] active:scale-95 cursor-pointer"
            >
              {added ? 'Equipped in Cart ✓' : 'Add to Cart'}
            </button>

            <button
              onClick={handleBuyNow}
              className="px-6 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-110 text-white font-bold uppercase text-xs tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              Buy Now ⚡
            </button>

            <button
              onClick={() => setShowBargain(true)}
              className="px-5 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-pink-500/40 text-pink-400 font-bold uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <span>🤝</span> Bargain AI
            </button>
          </div>
        </div>
      </div>

      {/* AI Review Summarizer & Sentiment Analyzer */}
      <div className="mt-16 pt-10 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            AI Customer Sentiment & Synthesis
          </h2>
          <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            Powered by Gemini
          </span>
        </div>

        {summaryLoading ? (
          <div className="p-8 rounded-3xl bg-[#131b2e] border border-slate-800 animate-pulse text-xs text-slate-400 font-mono">
            Synthesizing customer reviews and extracting key takeaways...
          </div>
        ) : aiSummary ? (
          <div className="p-6 sm:p-8 rounded-3xl bg-[#131b2e] border border-slate-800 shadow-xl space-y-6">
            {/* Verdict Top Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div>
                <p className="text-xs uppercase font-bold text-slate-400 font-mono tracking-wider">Overall Verdict</p>
                <p className="text-base font-semibold text-white mt-1 leading-snug">{aiSummary.verdict}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0 bg-slate-900/80 px-4 py-2.5 rounded-2xl border border-slate-700">
                <div className="text-right font-mono">
                  <p className="text-xl font-black text-emerald-400 leading-none">{aiSummary.positive_score}%</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Positive</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-sm">
                  👍
                </div>
              </div>
            </div>

            {/* Pros & Cons Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-emerald-500/20 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono flex items-center gap-1.5">
                  <span>✓</span> The Highlights (Pros)
                </span>
                <ul className="space-y-2 text-xs text-slate-300">
                  {aiSummary.pros?.map((pro, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/60 border border-rose-500/20 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono flex items-center gap-1.5">
                  <span>!</span> Points of Caution (Cons)
                </span>
                <ul className="space-y-2 text-xs text-slate-300">
                  {aiSummary.cons?.map((con, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-rose-400 font-bold">•</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Frequently Bought Together Recommendation Section */}
      <div className="mt-16 pt-10 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Frequently Bought Together
          </h2>
          <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            Smart Addon Bundle
          </span>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-[#131b2e] border border-slate-800 shadow-xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Primary Item */}
            <div className="md:col-span-5 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
              <img 
                src={displayImage} 
                alt={product.name} 
                className="w-16 h-16 object-cover rounded-xl bg-slate-950 border border-slate-800 shrink-0" 
              />
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-cyan-400 font-mono tracking-wider">
                  Primary Selection
                </span>
                <p className="text-sm font-bold text-white truncate mt-0.5">{product.name}</p>
                <p className="text-xs text-slate-300 font-mono font-semibold">₹{currentMainPrice.toFixed(2)}</p>
              </div>
            </div>

            <div className="md:col-span-1 flex justify-center text-cyan-400 text-2xl font-black">
              +
            </div>

            {/* Recommended Companion Addon */}
            <div className="md:col-span-6 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <img 
                  src={bundleAddon.image_url} 
                  alt={bundleAddon.name} 
                  className="w-16 h-16 object-cover rounded-xl bg-slate-950 border border-slate-800 shrink-0" 
                />
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono tracking-wider">
                    {bundleAddon.badge}
                  </span>
                  <p className="text-sm font-bold text-white truncate mt-0.5">{bundleAddon.name}</p>
                  <p className="text-xs text-slate-300 font-mono font-semibold">₹{bundleAddon.price}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-800">
            <div>
              <p className="text-xs text-slate-400 font-medium">Combined Package Total:</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-cyan-400 font-mono">₹{totalBundlePrice}</span>
                <span className="text-xs text-emerald-400 font-mono font-semibold">Includes complimentary accessory guarantee</span>
              </div>
            </div>

            <button
              onClick={() => handleAddBundleToCart(bundleAddon)}
              disabled={bundleAdded}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-slate-950 font-bold uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(34,211,238,0.3)] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>🛍️</span>
              {bundleAdded ? 'Bundle Added to Cart ✓' : 'Add Both Items to Cart'}
            </button>
          </div>
        </div>
      </div>

      {/* Bargain AI Modal */}
      {showBargain && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0f172a] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[490px] animate-in fade-in zoom-in-95">
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-pink-500 animate-ping" />
                <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">AI Price Negotiation Desk</h3>
              </div>
              <button 
                onClick={() => setShowBargain(false)} 
                className="text-slate-400 hover:text-white text-xs bg-slate-800 p-1.5 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#0b0f19] text-xs">
              <div className="p-3 rounded-2xl bg-slate-800 text-slate-200 border border-slate-700 max-w-[85%] leading-relaxed">
                Welcome! The listed price for this {product.name} is ₹{product.price}. What is your proposed counter-offer? State a reasonable deal to unlock an instant discount coupon.
              </div>

              {bargainHistory.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    m.sender === 'user' ? 'bg-cyan-400 text-slate-950 font-bold' : 'bg-slate-800 text-slate-200 border border-slate-700'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}

              {bargainLoading && (
                <div className="text-[11px] text-pink-400 font-mono animate-pulse">
                  AI Merchant evaluating margins...
                </div>
              )}

              {couponReceived && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl text-center font-bold space-y-2 animate-bounce">
                  <p className="text-xs">🎉 Deal Confirmed! Exclusive Code: <span className="font-mono underline">{couponReceived}</span></p>
                  <button
                    onClick={() => {
                      handleAddToCart()
                      setShowBargain(false)
                    }}
                    className="px-4 py-1.5 bg-emerald-400 text-slate-950 rounded-xl text-[11px] font-bold uppercase cursor-pointer"
                  >
                    Apply Deal & Add to Cart
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={sendBargainOffer} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="e.g. 'Can I get it for 10% off?' or 'I want 2 units'..."
                value={bargainMsg}
                onChange={(e) => setBargainMsg(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white outline-none focus:border-cyan-400"
              />
              <button 
                type="submit" 
                disabled={bargainLoading} 
                className="px-4 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-bold text-xs uppercase cursor-pointer disabled:opacity-50 active:scale-95"
              >
                Submit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}