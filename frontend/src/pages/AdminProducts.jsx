import { useState, useEffect } from 'react'
import axios from 'axios'

const emptyForm = { name: '', brand: '', price: '', stock: '', category: '', image_url: '', description: '' }

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const loadData = () => {
    axios.get('http://127.0.0.1:8000/api/products/').then(res => setProducts(res.data))
    axios.get('http://127.0.0.1:8000/api/categories/').then(res => setCategories(res.data))
  }

  useEffect(() => { loadData() }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock), category: parseInt(form.category) }
    try {
      if (editingId) {
        await axios.patch(`http://127.0.0.1:8000/api/products/${editingId}/`, payload)
      } else {
        await axios.post('http://127.0.0.1:8000/api/products/', payload)
      }
      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
      loadData()
    } catch (err) {
      console.error(err)
      alert('Failed to save product')
    }
  }

  const handleEdit = (p) => {
    setForm({
      name: p.name, brand: p.brand, price: p.price, stock: p.stock,
      category: p.category, image_url: p.image_url, description: p.description
    })
    setEditingId(p.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    await axios.delete(`http://127.0.0.1:8000/api/products/${id}/`)
    loadData()
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex justify-between items-center gap-4 mb-5">
        <input
          type="text"
          placeholder="Search products or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 max-w-xs px-4 py-2 rounded-lg bg-surface border border-cream/10 focus:border-gold outline-none text-sm text-cream placeholder:text-cream/30"
        />
        <p className="text-cream/40 text-xs">{filtered.length} of {products.length}</p>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); setForm(emptyForm) }}
          className="bg-gold text-night px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap"
        >
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-surface border border-cream/10 rounded-xl p-5 mb-6 grid grid-cols-2 gap-3">
          <input name="name" placeholder="Product name" value={form.name} onChange={handleChange} required
            className="px-3 py-2 rounded-lg bg-night border border-cream/10 text-sm text-cream placeholder:text-cream/30" />
          <input name="brand" placeholder="Brand" value={form.brand} onChange={handleChange}
            className="px-3 py-2 rounded-lg bg-night border border-cream/10 text-sm text-cream placeholder:text-cream/30" />
          <input name="price" type="number" step="0.01" placeholder="Price" value={form.price} onChange={handleChange} required
            className="px-3 py-2 rounded-lg bg-night border border-cream/10 text-sm text-cream placeholder:text-cream/30" />
          <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} required
            className="px-3 py-2 rounded-lg bg-night border border-cream/10 text-sm text-cream placeholder:text-cream/30" />
          <select name="category" value={form.category} onChange={handleChange} required
            className="px-3 py-2 rounded-lg bg-night border border-cream/10 text-sm text-cream">
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input name="image_url" placeholder="Image URL" value={form.image_url} onChange={handleChange}
            className="px-3 py-2 rounded-lg bg-night border border-cream/10 text-sm text-cream placeholder:text-cream/30" />
          <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange}
            className="col-span-2 px-3 py-2 rounded-lg bg-night border border-cream/10 text-sm text-cream placeholder:text-cream/30" />
          <button type="submit" className="col-span-2 bg-gold text-night py-2.5 rounded-lg font-medium text-sm">
            {editingId ? 'Update Product' : 'Add Product'}
          </button>
        </form>
      )}

      <div className="bg-surface border border-cream/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-cream/10 text-cream/40 text-xs uppercase tracking-wide">
              <th className="text-left px-4 py-3 font-normal">Product</th>
              <th className="text-left px-4 py-3 font-normal">Category</th>
              <th className="text-left px-4 py-3 font-normal">Price</th>
              <th className="text-left px-4 py-3 font-normal">Stock</th>
              <th className="text-right px-4 py-3 font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => (
              <tr key={p.id} className={`border-b border-cream/5 last:border-0 ${i % 2 === 0 ? '' : 'bg-cream/[0.02]'}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image_url} alt={p.name} className="w-9 h-9 object-cover rounded-lg" />
                    <span className="text-cream">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-cream/50">{p.category_name}</td>
                <td className="px-4 py-3 text-gold">₹{p.price}</td>
                <td className="px-4 py-3">
                  <span className={p.stock === 0 ? 'text-brick' : 'text-cream/70'}>{p.stock}</span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => handleEdit(p)} className="text-gold text-xs px-3 py-1.5 rounded-full border border-gold/30">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-brick text-xs px-3 py-1.5 rounded-full border border-brick/30">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminProducts