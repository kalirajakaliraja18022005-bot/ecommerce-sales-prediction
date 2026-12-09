
import { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { motion } from 'framer-motion'

export default function Signup() {
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    phone: '', 
    city: '' 
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/signup/', form)
      login(response.data)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to complete registration. Check your email or phone.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-lg"
      >
        <div className="rounded-3xl bg-[#131b2e] border border-slate-800 p-8 sm:p-10 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400" />

          {/* Header */}
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-wider font-mono">
              New Customer Registration
            </span>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mt-3">
              Create Your Account
            </h1>
            <p className="text-slate-400 text-xs mt-1.5">
              Unlock personalized visual search, order tracking, and AI bargaining
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-3.5 mb-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium flex items-center gap-2.5"
            >
              <span className="text-base leading-none">⚠️</span>
              <span className="flex-1">{error}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Full Name
              </label>
              <input 
                name="name" 
                type="text"
                placeholder="e.g. Kali Raja" 
                value={form.name}
                onChange={handleChange} 
                required
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none text-sm text-white placeholder:text-slate-500 transition-all font-sans" 
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input 
                  name="email" 
                  type="email" 
                  placeholder="name@example.com" 
                  value={form.email}
                  onChange={handleChange} 
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none text-sm text-white placeholder:text-slate-500 transition-all font-sans" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input 
                    name="password" 
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="Min. 6 characters" 
                    value={form.password}
                    onChange={handleChange} 
                    required
                    className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none text-sm text-white placeholder:text-slate-500 transition-all font-sans" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Mobile Number
                </label>
                <input 
                  name="phone" 
                  type="tel"
                  placeholder="10-digit number" 
                  value={form.phone}
                  onChange={handleChange} 
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none text-sm text-white placeholder:text-slate-500 transition-all font-sans" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Delivery City / Region
                </label>
                <input 
                  name="city" 
                  type="text"
                  placeholder="e.g. Tenkasi, Chennai" 
                  value={form.city}
                  onChange={handleChange} 
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none text-sm text-white placeholder:text-slate-500 transition-all font-sans" 
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3.5 mt-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-slate-950 font-bold uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(34,211,238,0.3)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Registering Profile...</span>
                </>
              ) : (
                <span>Complete Registration</span>
              )}
            </button>
          </form>

          {/* Footer Callout */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-bold ml-1 transition-colors">
                Sign In
              </Link>
            </p>
          </div>

          {/* Trust Guarantees */}
          <div className="mt-6 flex items-center justify-center gap-4 text-[11px] text-slate-500 font-medium">
            <span>🛡️ Data Privacy Assured</span>
            <span>•</span>
            <span>⚡ Instant Account Activation</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}