import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

function ChatBot() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "Hi! Tell me what you're looking for — a budget, a category, or a feature — and I'll find matching products.", products: [] }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMsg = { sender: 'user', text: input, products: [] }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/chatbot/', { message: input })
      setMessages(prev => [...prev, { sender: 'bot', text: res.data.reply, products: res.data.products || [] }])
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: "Sorry, something went wrong. Try again.", products: [] }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-8 py-10">
      <h2 className="font-serif italic text-3xl text-cream mb-6">Ask the shop assistant.</h2>

      <div className="bg-surface border border-cream/10 rounded-2xl p-5 mb-4 space-y-4 max-h-[500px] overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className={msg.sender === 'user' ? 'text-right' : 'text-left'}>
            <p className={`inline-block px-4 py-2.5 rounded-2xl text-sm max-w-[85%] ${
              msg.sender === 'user' ? 'bg-gold text-night' : 'bg-night border border-cream/10 text-cream'
            }`}>
              {msg.text}
            </p>

            {msg.products.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mt-3">
                {msg.products.map(p => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    className="bg-cream rounded-xl overflow-hidden text-left hover:-translate-y-1 transition-transform"
                  >
                    <img src={p.image_url} alt={p.name} className="w-full h-24 object-cover" />
                    <div className="p-2">
                      <p className="text-xs text-night line-clamp-2">{p.name}</p>
                      <p className="text-sm font-serif text-night mt-1">₹{p.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <p className="text-cream/40 text-sm">Thinking…</p>}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. I need headphones under 3000"
          className="flex-1 px-4 py-3 rounded-full bg-surface border border-cream/10 focus:border-gold outline-none text-sm text-cream placeholder:text-cream/30"
        />
        <button type="submit" disabled={loading} className="bg-gold text-night px-6 rounded-full font-medium disabled:opacity-50">
          Send
        </button>
      </form>
    </div>
  )
}

export default ChatBot