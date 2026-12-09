import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

// Dynamic In-Chat Analytics & Monthly Visualizer Component
function ChatAnalyticsChart({ title, data }) {
  if (!data || data.length === 0) return null

  const maxValue = Math.max(...data.map(d => d.value), 1)

  return (
    <div className="mt-3 p-3.5 rounded-2xl bg-[#090d16] border border-cyan-500/30 space-y-3">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-cyan-400 font-bold flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
          {title || 'Financial Telemetry Curve'}
        </span>
        <span className="text-emerald-400 font-bold">Live Data</span>
      </div>

      {/* Mini Bar & Trend Display */}
      <div className="h-28 flex items-end justify-between gap-3 pt-4 px-2 border-b border-slate-800 pb-2">
        {data.map((item, idx) => {
          const heightPercent = Math.round((item.value / maxValue) * 100)
          const isHighest = item.value === maxValue

          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
              <span className="text-[9px] font-mono text-cyan-300 opacity-80 whitespace-nowrap">
                ₹{Math.round(item.value / 1000)}k
              </span>
              <div 
                style={{ height: `${Math.max(heightPercent, 18)}%` }}
                className={`w-full rounded-t-lg transition-all duration-700 shadow-md ${
                  isHighest 
                    ? 'bg-gradient-to-t from-emerald-500 to-cyan-400 shadow-[0_0_12px_rgba(52,211,153,0.4)]' 
                    : 'bg-gradient-to-t from-blue-600 to-cyan-500'
                }`}
              />
              <span className="text-[9px] text-slate-400 font-mono mt-0.5 truncate w-full text-center">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function AdminChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { 
      sender: 'bot', 
      text: "System Online. I am your autonomous AI Operations Controller.\n\nYou can query monthly sales, forecasts, or dispatch DB commands:\n\n1. 'Show sales in March' (or any month: 'September revenue chart')\n2. 'Predict next quarter revenue & sales'\n3. 'Add product Sony WH-1000XM5 price 24999 category Electronics stock 15'\n4. 'Delete product Sony WH-1000XM5'"
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open, loading])

  const handleSend = async (e) => {
    e?.preventDefault()
    if (!input.trim() || loading) return

    const adminQuery = input.trim()
    setMessages(prev => [...prev, { sender: 'user', text: adminQuery }])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/admin-chatbot/', { 
        message: adminQuery 
      })
      
      const { reply, has_chart, chart_title, chart_data } = res.data

      setMessages(prev => [
        ...prev, 
        { 
          sender: 'bot', 
          text: reply,
          has_chart: has_chart || false,
          chart_title: chart_title || 'Visual Telemetry',
          chart_data: chart_data || null
        }
      ])

      // Auto-trigger inventory table reload whenever a product is added or deleted
      if (reply.includes('[System: Product') || reply.toLowerCase().includes('successfully')) {
        window.dispatchEvent(new Event('adminDataUpdated'))
      }
    } catch (err) {
      console.error(err)
      setMessages(prev => [
        ...prev, 
        { 
          sender: 'bot', 
          text: 'Execution failed. Please ensure the Django backend server is running.' 
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleQuickCommand = (cmdText) => {
    setInput(cmdText)
  }

  const handleClearTerminal = () => {
    setMessages([
      { 
        sender: 'bot', 
        text: 'Terminal session cleared. Standing by for monthly sales queries or database commands.' 
      }
    ])
  }

  return (
    <>
      {/* Floating Controller Trigger */}
      <button
        onClick={() => setOpen(!open)}
        title="AI Operations Controller"
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 flex items-center justify-center shadow-[0_0_25px_rgba(34,211,238,0.4)] transition-all z-50 text-xl font-bold cursor-pointer hover:scale-105 active:scale-95"
      >
        {open ? '✕' : '⚡'}
      </button>

      {/* Modal Controller */}
      {open && (
        <div className="fixed bottom-24 right-6 w-[360px] sm:w-[460px] h-[580px] bg-[#111827] border border-slate-700 rounded-3xl shadow-2xl flex flex-col z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-slate-900 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
              <div>
                <p className="text-white text-xs font-bold uppercase tracking-wider font-mono">
                  AI Operations Controller
                </p>
                <span className="text-[10px] text-slate-400">Monthly Sales & Predictive Intel</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleClearTerminal}
                className="text-[10px] text-slate-400 hover:text-white px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 font-mono transition-colors cursor-pointer"
              >
                Clear
              </button>
              <span className="text-[10px] text-cyan-400 font-mono uppercase bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                Online
              </span>
            </div>
          </div>

          {/* Logs */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-[#0b0f19]">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-4 py-2.5 rounded-2xl max-w-[90%] leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'user'
                    ? 'bg-cyan-400 text-slate-950 font-semibold rounded-tr-none shadow-md'
                    : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none font-sans'
                }`}>
                  {msg.text}

                  {/* Render Visual In-Chat Chart if AI generates a visual curve */}
                  {msg.has_chart && msg.chart_data && (
                    <ChatAnalyticsChart title={msg.chart_title} data={msg.chart_data} />
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-2 rounded-2xl bg-slate-800 border border-slate-700 text-[11px] text-cyan-400 animate-pulse font-mono flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                  Compiling monthly sales telemetry & generating chart...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick-Fire Action Buttons */}
          <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 flex gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => handleQuickCommand('Show sales in March and draw chart')}
              className="px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-500/30 hover:bg-emerald-900/60 text-[10px] text-emerald-300 whitespace-nowrap cursor-pointer transition-colors font-mono flex items-center gap-1"
            >
              <span>📊</span> March Sales
            </button>
            <button
              type="button"
              onClick={() => handleQuickCommand('September sales revenue chart')}
              className="px-2.5 py-1 rounded-lg bg-cyan-950/60 border border-cyan-500/30 hover:bg-cyan-900/60 text-[10px] text-cyan-300 whitespace-nowrap cursor-pointer transition-colors font-mono flex items-center gap-1"
            >
              <span>📅</span> September Chart
            </button>
            <button
              type="button"
              onClick={() => handleQuickCommand('Predict next quarter revenue and sales chart')}
              className="px-2.5 py-1 rounded-lg bg-blue-950/60 border border-blue-500/30 hover:bg-blue-900/60 text-[10px] text-blue-300 whitespace-nowrap cursor-pointer transition-colors font-mono flex items-center gap-1"
            >
              <span>📈</span> Forecast
            </button>
          </div>

          {/* Input Box */}
          <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-900 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. 'Show sales in March', 'September revenue chart'..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-400 transition-colors font-mono"
            />
            <button 
              type="submit" 
              disabled={loading || !input.trim()} 
              className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-4 rounded-xl text-xs font-bold uppercase transition-all disabled:opacity-40 cursor-pointer active:scale-95"
            >
              Exec
            </button>
          </form>
        </div>
      )}
    </>
  )
}