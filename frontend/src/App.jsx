import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Cart from './pages/Cart'
import ProductDetail from './pages/ProductDetail'
import Orders from './pages/Orders'
import { CartProvider, useCart } from './CartContext'
import { AuthProvider, useAuth } from './AuthContext'
import { WishlistProvider, useWishlist } from './WishlistContext'
import ChatWidget from './ChatWidget'
import AdminDashboard from './pages/AdminDashboard'
import Footer from './Footer'

function Navbar() {
  const { customer, logout } = useAuth()
  const { cartCount } = useCart()
  const { wishlist } = useWishlist()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-8 py-3 transition-all duration-300">
      <div className={`w-full max-w-7xl mx-auto flex items-center justify-between px-6 py-3.5 rounded-2xl transition-all duration-300 ${
        scrolled 
          ? 'bg-[#0e0a17]/95 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)]' 
          : 'bg-[#110d1a]/85 backdrop-blur-md border border-white/10'
      }`}>
        <Link to="/" className="flex items-center gap-2 group">
          <span className="h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-pulse"></span>
          <span className="text-2xl font-bold tracking-tight text-white group-hover:text-cyan-400 transition-colors">
            SHOP<span className="text-pink-500">.IO</span>
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
          {/* Wishlist Link */}
          <Link 
            to="/" 
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all text-xs sm:text-sm"
          >
            <span>❤️</span>
            <span className="hidden sm:inline">Wishlist</span>
            {wishlist.length > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-pink-500/20 text-pink-400 border border-pink-500/30">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart Link */}
          <Link 
            to="/cart" 
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-gray-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-xs sm:text-sm"
          >
            <span>🛒</span>
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-cyan-400 text-slate-950 font-mono">
                {cartCount}
              </span>
            )}
          </Link>

          {customer ? (
            <div className="flex items-center gap-3">
              <Link to="/orders" className="text-gray-300 hover:text-cyan-400 transition-colors text-xs sm:text-sm">Orders</Link>
              <span className="text-xs px-3 py-1.5 rounded-xl bg-white/5 text-gray-300 border border-white/10 hidden sm:inline">{customer.name}</span>
              <button 
                onClick={logout} 
                className="text-gray-400 hover:text-pink-500 transition-colors cursor-pointer text-xs uppercase tracking-wider font-semibold"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/login" className="text-gray-300 hover:text-white px-2 sm:px-3 py-1.5 transition-colors text-xs sm:text-sm">Login</Link>
              <Link 
                to="/signup" 
                className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(34,211,238,0.3)] text-xs sm:text-sm"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function AppContent() {
  const location = useLocation()
  const hideWidget = location.pathname.startsWith('/admin')

  return (
    <div className="w-full min-h-screen flex flex-col justify-between bg-[#08070b] text-gray-100 overflow-x-hidden">
      <Navbar />
      <main className="w-full flex-grow flex flex-col items-center">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
      <Footer />
      {!hideWidget && <ChatWidget />}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Router>
            <AppContent />
          </Router>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}