import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { useCart } from '../CartContext'
import { useWishlist } from '../WishlistContext'
import { useNavigate } from 'react-router-dom'
import { optimizeImage } from '../imageUtils'

// Enterprise Natural Language Voice & Query Parser
function parseVoiceQuery(queryText) {
  const text = (queryText || '').toLowerCase().trim()
  let keyword = ''
  let category = 'All'
  let maxPrice = null

  // Extract Price Bounds (e.g., "under 5000", "below 20k", "under 1000 rupees")
  const priceMatch = text.match(/(under|below|less than|within)?\s*(\d+)\s*(k|thousand|rupees|inr)?/)
  if (priceMatch && priceMatch[2]) {
    let rawNum = parseInt(priceMatch[2], 10)
    if (priceMatch[3] === 'k' || priceMatch[3] === 'thousand' || (rawNum < 100 && !priceMatch[3])) {
      maxPrice = rawNum * 1000
    } else if (rawNum > 100) {
      maxPrice = rawNum
    }
  }

  // Semantic Keyword Mapping
  if (/phone|smartphone|mobile|iphone|android|handset/.test(text)) {
    keyword = 'smartphone'
    category = 'Electronics'
  } else if (/headphone|earphone|audio|earbuds|headset|sound/.test(text)) {
    keyword = 'headphones'
    category = 'Electronics'
  } else if (/laptop|macbook|computer|notebook|pc/.test(text)) {
    keyword = 'laptop'
    category = 'Electronics'
  } else if (/watch|smartwatch|timepiece/.test(text)) {
    keyword = 'smartwatch'
    category = 'Electronics'
  } else if (/t-shirt|tshirt|shirt|tee|apparel/.test(text)) {
    keyword = 't-shirt'
    category = 'Clothing'
  } else if (/jeans|pant|denim|trousers/.test(text)) {
    keyword = 'jeans'
    category = 'Clothing'
  } else if (/jacket|hoodie|coat|outerwear/.test(text)) {
    keyword = 'jacket'
    category = 'Clothing'
  } else if (/sneaker|shoe|sandals|footwear|kicks/.test(text)) {
    keyword = 'sneakers'
    category = 'Footwear'
  } else if (/mixer|grinder|cookware|kitchen|blender/.test(text)) {
    keyword = 'mixer'
    category = 'Home & Kitchen'
  } else if (/perfume|fragrance|cream|lotion|skincare/.test(text)) {
    keyword = 'perfume'
    category = 'Beauty'
  } else if (/book|novel|textbook|reading/.test(text)) {
    keyword = 'novel'
    category = 'Books'
  } else {
    // Strip common filler conversational words
    keyword = text.replace(/show me|find|search for|display|cheap|best|looking for|buy/g, '').trim()
  }

  return { keyword, category, maxPrice }
}

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [maxPriceFilter, setMaxPriceFilter] = useState(null)
  const [toast, setToast] = useState('')
  const [listening, setListening] = useState(false)
  const [visualSearching, setVisualSearching] = useState(false)
  const [detectedLabel, setDetectedLabel] = useState('')

  const fileInputRef = useRef(null)
  const { addToCart } = useCart()
  const { wishlist, toggleWishlist, isWishlisted } = useWishlist()
  const [showWishlistOnly, setShowWishlistOnly] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/products/')
      .then(response => {
        setProducts(response.data)
        setLoading(false)
      })
      .catch(error => {
        console.error('Error fetching inventory:', error)
        setLoading(false)
      })
  }, [])

  // Web Speech API - English Engine
  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Voice Search requires Google Chrome or Microsoft Edge.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false

    recognition.onstart = () => {
      setListening(true)
      setToast('Listening to audio query...')
    }

    recognition.onend = () => setListening(false)

    recognition.onresult = (event) => {
      const speechQuery = event.results[0][0].transcript
      const parsed = parseVoiceQuery(speechQuery)

      setSearch(parsed.keyword)
      if (parsed.category !== 'All') {
        setSelectedCategory(parsed.category)
      }
      if (parsed.maxPrice) {
        setMaxPriceFilter(parsed.maxPrice)
      } else {
        setMaxPriceFilter(null)
      }

      setToast(`Captured: "${speechQuery}" → Filtering: ${parsed.keyword || parsed.category}`)
      setTimeout(() => setToast(''), 3500)
    }

    recognition.start()
  }

  // Multimodal Gemini Visual Upload
  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const formData = new FormData()
    formData.append('image', file)

    setVisualSearching(true)
    setDetectedLabel('AI is indexing image characteristics...')

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/visual-search/', formData)
      setDetectedLabel(res.data.detected_label)
      if (res.data.products && res.data.products.length > 0) {
        setProducts(res.data.products)
        setToast(`Identified: ${res.data.detected_label}`)
      } else {
        setToast(`No exact match for "${res.data.detected_label}"`)
      }
    } catch (err) {
      console.error(err)
      setToast('Visual search service timed out.')
    } finally {
      setVisualSearching(false)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setSelectedCategory('All')
    setMaxPriceFilter(null)
    setDetectedLabel('')
  }

  const categories = ['All', ...new Set(products.map(p => p.category_name))]

  let filteredProducts = products.filter(product => {
    const q = search.toLowerCase()
    const matchesSearch = 
      !search ||
      product.name.toLowerCase().includes(q) ||
      product.category_name.toLowerCase().includes(q) ||
      (product.description && product.description.toLowerCase().includes(q))

    const matchesCategory = selectedCategory === 'All' || product.category_name === selectedCategory
    const matchesPrice = maxPriceFilter ? Number(product.price) <= maxPriceFilter : true

    return matchesSearch && matchesCategory && matchesPrice
  })

  if (showWishlistOnly) {
    filteredProducts = filteredProducts.filter(p => isWishlisted(p.id))
  }

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-slate-800/40 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-10 pb-24">
      {/* Dynamic Toast Feedback */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 px-5 py-3 rounded-2xl bg-cyan-400 text-slate-950 font-bold text-xs shadow-2xl animate-bounce flex items-center gap-2">
          <span>⚡</span> {toast}
        </div>
      )}

      {/* Hidden File Input */}
      <input 
        type="file" 
        accept="image/*" 
        ref={fileInputRef} 
        onChange={handleImageUpload} 
        className="hidden" 
      />

      {/* Header Cockpit */}
      <div className="mb-8 flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-widest font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            Autonomous Multimodal Storefront
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mt-3">
            Search, Speak & <span className="text-cyan-400">Transact.</span>
          </h1>
        </div>

        <button
          onClick={() => setShowWishlistOnly(!showWishlistOnly)}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-2 ${
            showWishlistOnly 
              ? 'bg-rose-500 border-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)]' 
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
          }`}
        >
          <span>❤️</span> {showWishlistOnly ? 'Show All Catalog' : `Wishlist (${wishlist.length})`}
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-4">
        <div className="relative w-full sm:max-w-xl flex items-center">
          <input
            type="text"
            placeholder="Search catalog or click microphone (e.g., 'Smartphones under 30000')..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-5 py-3.5 pr-28 rounded-2xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-400 shadow-inner transition-all"
          />

          {/* Voice Search Button */}
          <button
            onClick={handleVoiceSearch}
            title="Search by Voice (English)"
            className={`absolute right-14 p-2.5 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center ${
              listening 
                ? 'bg-rose-500 text-white shadow-[0_0_20px_#f43f5e] animate-pulse scale-110' 
                : 'text-slate-400 hover:text-cyan-400 bg-slate-800/80 hover:bg-slate-800'
            }`}
          >
            🎙️
          </button>

          {/* AI Visual Image Search Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="AI Visual Lens: Upload photo to search"
            className="absolute right-3 p-2.5 text-slate-400 hover:text-cyan-400 bg-slate-800/80 hover:bg-slate-800 rounded-xl text-xs transition-colors cursor-pointer"
          >
            📷
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 flex-wrap w-full sm:w-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat)
                setDetectedLabel('')
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Voice Prompt Suggestions */}
      <div className="flex items-center gap-2 mb-6 flex-wrap text-[11px] text-slate-400">
        <span className="font-semibold text-slate-500">Trending Search Queries:</span>
        {[
          'Smartphones',
          'Wireless Headphones',
          'Laptops',
          'T-Shirts under 1000'
        ].map(phrase => (
          <button
            key={phrase}
            onClick={() => {
              const parsed = parseVoiceQuery(phrase)
              setSearch(parsed.keyword)
              if (parsed.category !== 'All') setSelectedCategory(parsed.category)
              if (parsed.maxPrice) setMaxPriceFilter(parsed.maxPrice)
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer font-mono"
          >
            "{phrase}"
          </button>
        ))}

        {(search || selectedCategory !== 'All' || maxPriceFilter) && (
          <button
            onClick={resetFilters}
            className="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 font-bold transition-colors cursor-pointer ml-auto"
          >
            ✕ Reset Filters
          </button>
        )}
      </div>

      {/* Visual Search Indicator */}
      {visualSearching && (
        <div className="mb-6 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono animate-pulse flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          {detectedLabel}
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
        {filteredProducts.length > 0 ? (
          filteredProducts.map(product => (
            <div
              key={product.id}
              onClick={() => navigate(`/product/${product.id}`)}
              className="group rounded-2xl bg-[#131b2e] border border-slate-800 hover:border-slate-700 p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 cursor-pointer shadow-lg relative"
            >
              {/* Wishlist Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleWishlist(product)
                }}
                className={`absolute top-6 right-6 z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm backdrop-blur-md transition-transform active:scale-90 cursor-pointer ${
                  isWishlisted(product.id)
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    : 'bg-black/50 text-slate-400 hover:text-white'
                }`}
              >
                {isWishlisted(product.id) ? '❤️' : '🤍'}
              </button>

              <div>
                <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-950 mb-3">
                  <img
                    src={optimizeImage(product.image_url)}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  {product.stock <= 5 && product.stock > 0 && (
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-bold shadow-lg animate-pulse font-mono">
                      Only {product.stock} units remaining
                    </span>
                  )}
                </div>

                <span className="text-[11px] uppercase tracking-wider font-bold text-cyan-400 font-mono">
                  {product.category_name}
                </span>
                <h3 className="font-semibold text-white text-sm line-clamp-1 mt-1 group-hover:text-cyan-300 transition-colors">
                  {product.name}
                </h3>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-slate-400 font-medium">Price</span>
                  <span className="text-lg font-bold text-white font-mono">₹{product.price}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    addToCart(product)
                    setToast(`${product.name} added to cart`)
                    setTimeout(() => setToast(''), 1800)
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors active:scale-95 cursor-pointer shadow-md shadow-cyan-500/10"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-3">
            <div className="text-4xl">🔍</div>
            <p className="text-white font-bold text-sm">No Matching Inventory Found</p>
            <p className="text-slate-500 text-xs">Try adjusting your filters or searching for alternative product keywords.</p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs uppercase mt-2 cursor-pointer"
            >
              Reset and View All
            </button>
          </div>
        )}
      </div>
    </div>
  )
}