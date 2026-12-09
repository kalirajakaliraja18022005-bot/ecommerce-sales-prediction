import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-[#0c0915] mt-24 py-10 px-6 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
          <span className="font-['Space_Grotesk'] text-lg font-bold text-white tracking-tight">
            SHOP<span className="text-pink-500">.IO</span>
          </span>
          <span className="text-xs text-gray-500 ml-2">© 2026 Production Store. All rights reserved.</span>
        </div>

        <div className="flex items-center gap-8 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          <Link to="/" className="hover:text-cyan-400 transition-colors">Catalog</Link>
          <Link to="/cart" className="hover:text-cyan-400 transition-colors">Cart</Link>
          <a href="#terms" className="hover:text-cyan-400 transition-colors">Security & Policy</a>
          <a href="#support" className="hover:text-cyan-400 transition-colors">Support</a>
        </div>
      </div>
    </footer>
  )
}