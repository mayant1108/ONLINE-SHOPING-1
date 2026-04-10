import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import api from '../context/lib/api'
import { getApiErrorMessage } from '../context/lib/apiError'

function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page') || 1))
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [selectedCategory, search, currentPage])

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '')
    setSearch(searchParams.get('search') || '')
    setCurrentPage(Math.max(1, Number(searchParams.get('page') || 1)))
  }, [searchParams])

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories')
      setCategories(Array.isArray(response.data) ? response.data : [])
    } catch (fetchError) {
      setError(getApiErrorMessage(fetchError, 'Unable to load categories right now.'))
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({ limit: '12', page: String(currentPage) })
      if (selectedCategory) {
        params.set('category', selectedCategory)
      }
      if (search.trim()) {
        params.set('search', search.trim())
      }

      const response = await api.get(`/products?${params.toString()}`)
      setProducts(Array.isArray(response.data?.products) ? response.data.products : [])
      setCurrentPage(Number(response.data?.currentPage || 1))
      setTotalPages(Number(response.data?.totalPages || 1))
      setTotalCount(Number(response.data?.totalCount || 0))
    } catch (fetchError) {
      setError(getApiErrorMessage(fetchError, 'Unable to load products right now.'))
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setSearchParams({})
  }

  const updateParams = (updates) => {
    const nextParams = new URLSearchParams(searchParams)

    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === '1') {
        nextParams.delete(key)
      } else {
        nextParams.set(key, value)
      }
    })

    setSearchParams(nextParams)
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h1>Explore Products</h1>
          <p>Search, filter, and compare the live catalog before you add items to your cart.</p>
        </div>
      </section>

      <section className="filters-card">
        <div className="filter-grid">
          <div className="form-group">
            <label htmlFor="product-search">Search</label>
            <input
              id="product-search"
              type="text"
              placeholder="Search products by name..."
              value={search}
              onChange={(event) => updateParams({ search: event.target.value, page: '1' })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="category-filter">Category</label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(event) => updateParams({ category: event.target.value, page: '1' })}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="section-actions">
          <button type="button" className="btn-secondary" onClick={clearFilters}>
            Reset Filters
          </button>
          <span className="muted-text">{totalCount} product(s) found</span>
        </div>
      </section>

      {loading && <div className="section-status">Loading products...</div>}
      {!loading && error && <div className="section-status">{error}</div>}
      {!loading && !error && products.length === 0 && (
        <div className="section-status">No products matched your current filters.</div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product._id ?? product.id ?? product.name} product={product} />
            ))}
          </div>

          <div className="pagination-bar">
            <button
              type="button"
              className="btn-secondary"
              disabled={currentPage <= 1}
              onClick={() => updateParams({ page: String(Math.max(1, currentPage - 1)) })}
            >
              Previous
            </button>
            <span className="pagination-text">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              className="btn-secondary"
              disabled={currentPage >= totalPages}
              onClick={() => updateParams({ page: String(Math.min(totalPages, currentPage + 1)) })}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default Products
