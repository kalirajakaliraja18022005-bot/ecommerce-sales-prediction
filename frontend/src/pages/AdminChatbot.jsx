import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

function AdminChatbot() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "Ask me about sales — e.g. 'How much did Electronics sell in March?' or 'Who are my top customers?'" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim()) return

    setMessages(prev => [...prev, { sender: 'user', text: input }])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/admin-chatbot/', { message: input })
      setMessages(prev => [...prev, { sender: 'bot', text: res.data.reply }])
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Something went wrong. Try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="bg-surface border border-cream/10 rounded-2xl p-5 mb-4 space-y-3 max-h-[450px] overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className={msg.sender === 'user' ? 'text-right' : 'text-left'}>
            <p className={`inline-block px-4 py-2.5 rounded-2xl text-sm max-w-[90%] ${
              msg.sender === 'user' ? 'bg-gold text-night' : 'bg-night border border-cream/10 text-cream'
            }`}>
              {msg.text}
            </p>
          </div>
        ))}
        {loading && <p className="text-cream/40 text-sm">Analyzing sales data…</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about sales, top products, customers…"
          className="flex-1 px-4 py-3 rounded-full bg-surface border border-cream/10 focus:border-gold outline-none text-sm text-cream placeholder:text-cream/30"
        />
        <button type="submit" disabled={loading} className="bg-gold text-night px-6 rounded-full font-medium disabled:opacity-50">
          Ask
        </button>
      </form>
    </div>
  )
}

export default AdminChatbot