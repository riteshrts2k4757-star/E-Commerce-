import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search, X, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

const EMPTY_FORM = { name: '', description: '', price: '', original_price: '', stock: '', image_url: '', category_id: '', is_featured: false, is_active: true }

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchProducts()
    supabase.from('categories').select('*').then(({ data }) => setCategories(data || []))
  }, [])

  async function fetchProducts() {
    setLoading(true)
    const { data } = await supabase
      .from('products')
      .select('*, category:categories(name)')
      .ilike('name', search ? `%${search}%` : '%')
      .order('created_at', { ascending: false })
    setProducts(data || [])
    setLoading(false)
  }

  function openCreate() { setEditing(null); setForm(EMPTY_FORM); setShowModal(true) }
  function openEdit(p) {
    setEditing(p.id)
    setForm({ name: p.name, description: p.description || '', price: p.price, original_price: p.original_price || '', stock: p.stock, image_url: p.image_url || '', category_id: p.category_id || '', is_featured: p.is_featured, is_active: p.is_active })
    setShowModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!form.name || !form.price || !form.stock) { toast.error('Name, price and stock are required'); return }
    setSaving(true)
    const payload = {
      name: form.name, description: form.description,
      price: parseFloat(form.price), original_price: form.original_price ? parseFloat(form.original_price) : null,
      stock: parseInt(form.stock), image_url: form.image_url,
      category_id: form.category_id || null, is_featured: form.is_featured, is_active: form.is_active
    }
    try {
      if (editing) {
        const { error } = await supabase.from('products').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editing)
        if (error) throw error
        toast.success('Product updated!')
      } else {
        const { error } = await supabase.from('products').insert(payload)
        if (error) throw error
        toast.success('Product created!')
      }
      setShowModal(false)
      fetchProducts()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"?`)) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) { toast.error('Failed to delete'); return }
    toast.success('Product deleted')
    fetchProducts()
  }

  async function handleSearch(e) {
    e.preventDefault()
    fetchProducts()
  }

  return (
    <div>
      <div className="flex justify-between items-center" style={{marginBottom:'var(--space-xl)'}}>
        <div className="page-header" style={{marginBottom:0}}>
          <h1>Products</h1>
          <p>Manage your product catalog</p>
        </div>
        <button id="add-product-btn" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-sm" style={{marginBottom:'var(--space-lg)'}}>
        <div className="search-bar" style={{flex:1, maxWidth:'400px'}}>
          <Search size={15} className="search-icon" />
          <input className="form-input" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-secondary">Search</button>
        {search && <button type="button" className="btn btn-ghost" onClick={() => { setSearch(''); fetchProducts() }}><X size={14} /></button>}
      </form>

      {/* Table */}
      <div className="glass-card" style={{overflowX:'auto'}}>
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Featured</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-sm">
                      <img src={p.image_url} alt={p.name} style={{width:40, height:40, borderRadius:8, objectFit:'cover', background:'var(--bg-secondary)', flexShrink:0}} />
                      <div>
                        <p style={{fontWeight:600, fontSize:'0.875rem'}}>{p.name}</p>
                        <p style={{fontSize:'0.75rem', color:'var(--text-muted)', maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{p.description}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{color:'var(--text-muted)', fontSize:'0.875rem'}}>{p.category?.name || '—'}</td>
                  <td style={{fontWeight:700}}>${parseFloat(p.price).toFixed(2)}</td>
                  <td>
                    <span style={{color: p.stock > 0 ? 'var(--success)' : 'var(--error)', fontWeight:600}}>{p.stock}</span>
                  </td>
                  <td>
                    {p.is_featured ? <Check size={16} style={{color:'var(--success)'}} /> : <X size={16} style={{color:'var(--text-muted)'}} />}
                  </td>
                  <td>
                    {p.is_active ? <span className="badge badge-success">Active</span> : <span className="badge badge-error">Inactive</span>}
                  </td>
                  <td>
                    <div className="flex gap-sm">
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(p)} title="Edit"><Pencil size={14} /></button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(p.id, p.name)} title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <>
          <div className="overlay" onClick={() => setShowModal(false)} />
          <div className="modal">
            <div className="modal-header">
              <h3>{editing ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="modal-body">
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
              </div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-md)'}}>
                <div className="form-group">
                  <label className="form-label">Price * ($)</label>
                  <input type="number" step="0.01" min="0" className="form-input" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Original Price ($)</label>
                  <input type="number" step="0.01" min="0" className="form-input" value={form.original_price} onChange={e => setForm(f => ({...f, original_price: e.target.value}))} />
                </div>
              </div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-md)'}}>
                <div className="form-group">
                  <label className="form-label">Stock *</label>
                  <input type="number" min="0" className="form-input" value={form.stock} onChange={e => setForm(f => ({...f, stock: e.target.value}))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input" value={form.category_id} onChange={e => setForm(f => ({...f, category_id: e.target.value}))}>
                    <option value="">— None —</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input className="form-input" placeholder="https://..." value={form.image_url} onChange={e => setForm(f => ({...f, image_url: e.target.value}))} />
              </div>
              <div style={{display:'flex', gap:'var(--space-lg)'}}>
                <label style={{display:'flex', alignItems:'center', gap:'0.5rem', cursor:'pointer', fontSize:'0.875rem', color:'var(--text-secondary)'}}>
                  <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({...f, is_featured: e.target.checked}))} />
                  Featured
                </label>
                <label style={{display:'flex', alignItems:'center', gap:'0.5rem', cursor:'pointer', fontSize:'0.875rem', color:'var(--text-secondary)'}}>
                  <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({...f, is_active: e.target.checked}))} />
                  Active
                </label>
              </div>
              <div style={{display:'flex', gap:'var(--space-md)', justifyContent:'flex-end', paddingTop:'var(--space-md)', borderTop:'1px solid var(--border)'}}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  )
}
