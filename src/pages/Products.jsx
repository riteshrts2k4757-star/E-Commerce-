import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import './Products.css'

const SORT_OPTIONS = [
  { value: 'created_at-desc', label: 'Newest First' },
  { value: 'price-asc',       label: 'Price: Low to High' },
  { value: 'price-desc',      label: 'Price: High to Low' },
  { value: 'name-asc',        label: 'Name A–Z' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [selectedCat, setSelectedCat] = useState(searchParams.get('category') || '')
  const [sort, setSort] = useState('created_at-desc')
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    supabase.from('categories').select('*').then(({ data }) => setCategories(data || []))
  }, [])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const [col, dir] = sort.split('-')
    let query = supabase
      .from('products')
      .select('*, category:categories(name)')
      .eq('is_active', true)
      .order(col, { ascending: dir === 'asc' })

    if (search) query = query.ilike('name', `%${search}%`)
    if (selectedCat) query = query.eq('category_id', selectedCat)

    const { data } = await query
    setProducts(data || [])
    setLoading(false)
  }, [search, selectedCat, sort])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  function clearFilters() {
    setSearch(''); setSelectedCat(''); setSort('created_at-desc')
    setSearchParams({})
  }

  const hasFilters = search || selectedCat || sort !== 'created_at-desc'

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Header */}
        <div className="products-header">
          <div className="page-header">
            <h1>All Products</h1>
            <p>{products.length} items found</p>
          </div>

          {/* Search + Controls */}
          <div className="products-controls">
            <div className="search-bar" style={{flex:1, maxWidth:'420px'}}>
              <Search size={16} className="search-icon" />
              <input
                id="product-search"
                type="search"
                className="form-input"
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {/* Sort */}
            <div className="sort-select">
              <ChevronDown size={14} className="sort-icon" />
              <select
                id="product-sort"
                className="form-input"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <button
              className={`btn btn-secondary filters-toggle ${filtersOpen ? 'active' : ''}`}
              onClick={() => setFiltersOpen(o => !o)}
            >
              <SlidersHorizontal size={16} /> Filters
            </button>

            {hasFilters && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                <X size={14} /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="products-layout">
          {/* Filters Sidebar */}
          {filtersOpen && (
            <aside className="filters-sidebar">
              <h3 className="filters-title">Categories</h3>
              <div className="category-filters">
                <button
                  className={`cat-filter-btn ${selectedCat === '' ? 'active' : ''}`}
                  onClick={() => setSelectedCat('')}
                >
                  All Categories
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    className={`cat-filter-btn ${selectedCat === cat.id ? 'active' : ''}`}
                    onClick={() => setSelectedCat(cat.id)}
                  >
                    <span>{cat.icon}</span> {cat.name}
                  </button>
                ))}
              </div>
            </aside>
          )}

          {/* Products Grid */}
          <div className="products-main">
            {loading ? (
              <div className="loading-screen"><div className="spinner" /><p>Loading products...</p></div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🔍</div>
                <h3>No products found</h3>
                <p>Try adjusting your search or filters.</p>
                {hasFilters && <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>}
              </div>
            ) : (
              <div className={`product-grid ${filtersOpen ? 'product-grid-narrow' : ''}`}>
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
