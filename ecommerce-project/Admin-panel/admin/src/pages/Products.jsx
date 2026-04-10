import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import {
  FaBoxOpen,
  FaEdit,
  FaExclamationTriangle,
  FaLayerGroup,
  FaPlus,
  FaSearch,
  FaTags,
  FaTimes
} from 'react-icons/fa'
import { useToast } from '../context/ToastContext'
import {
  API_BASE_URL,
  formatCurrency,
  formatDate,
  getApiErrorMessage,
  getAuthConfig,
  getInitials
} from '../lib/adminApi'

const emptyFormState = {
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '',
  image: ''
}

const getStockMeterWidth = (stock) => {
  const numericStock = Number(stock || 0)

  if (numericStock <= 0) {
    return '8%'
  }

  return `${Math.min(100, Math.max(14, numericStock * 4))}%`
}

function Products() {
  const [products, setProducts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('all')
  const [showAllCategories, setShowAllCategories] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [updateForm, setUpdateForm] = useState(emptyFormState)
  const [isSaving, setIsSaving] = useState(false)
  const { showToast } = useToast()

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      !products.some(product => (product.category || 'General') === activeCategory)
    ) {
      setActiveCategory('all')
    }
  }, [activeCategory, products])

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products?limit=48`, getAuthConfig())
      setProducts(response.data.products || [])
    } catch (error) {
      console.error('Error fetching products:', error)
      showToast({
        title: 'Unable to load products',
        message: getApiErrorMessage(error, 'Please try refreshing the product list.'),
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setUpdateForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      category: product.category || '',
      stock: product.stock ?? '',
      image: product.image || ''
    })
  }

  const closeEditModal = () => {
    setEditingProduct(null)
    setUpdateForm(emptyFormState)
    setIsSaving(false)
  }

  const handleUpdateChange = (event) => {
    setUpdateForm(currentForm => ({
      ...currentForm,
      [event.target.name]: event.target.value
    }))
  }

  const handleUpdateProduct = async (event) => {
    event.preventDefault()

    if (!editingProduct) {
      return
    }

    try {
      setIsSaving(true)

      const payload = {
        ...updateForm,
        price: Number(updateForm.price),
        stock: Number(updateForm.stock)
      }

      const response = await axios.put(
        `${API_BASE_URL}/products/${editingProduct._id}`,
        payload,
        getAuthConfig()
      )

      const updatedProduct = response.data

      setProducts(currentProducts =>
        currentProducts.map(product =>
          product._id === editingProduct._id ? updatedProduct : product
        )
      )

      showToast({
        title: 'Product updated successfully',
        message: `${updatedProduct.name || 'Selected product'} has been updated.`,
        type: 'success'
      })

      closeEditModal()
    } catch (error) {
      showToast({
        title: 'Unable to update product',
        message: getApiErrorMessage(error, 'Please try updating the product again.'),
        type: 'error'
      })
      setIsSaving(false)
    }
  }

  const deleteProduct = async (id, name) => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return
    }

    try {
      await axios.delete(`${API_BASE_URL}/products/${id}`, getAuthConfig())

      setProducts(currentProducts => currentProducts.filter(product => product._id !== id))

      if (editingProduct?._id === id) {
        closeEditModal()
      }

      showToast({
        title: 'Product deleted successfully',
        message: `${name || 'Selected product'} has been removed from the catalog.`,
        type: 'success'
      })
    } catch (error) {
      showToast({
        title: 'Unable to delete product',
        message: getApiErrorMessage(error, 'Please try deleting the product again.'),
        type: 'error'
      })
    }
  }

  const categoryStats = Object.values(
    products.reduce((categoryMap, product) => {
      const categoryName = product.category || 'General'

      if (!categoryMap[categoryName]) {
        categoryMap[categoryName] = {
          name: categoryName,
          count: 0,
          lowStockCount: 0,
          sampleImage: product.image || ''
        }
      }

      categoryMap[categoryName].count += 1

      if (Number(product.stock || 0) <= 5) {
        categoryMap[categoryName].lowStockCount += 1
      }

      if (!categoryMap[categoryName].sampleImage && product.image) {
        categoryMap[categoryName].sampleImage = product.image
      }

      return categoryMap
    }, {})
  ).sort((left, right) => {
    if (right.count !== left.count) {
      return right.count - left.count
    }

    return left.name.localeCompare(right.name)
  })

  const featuredCategories = categoryStats.slice(0, 3)
  const visibleCategories = showAllCategories ? categoryStats : featuredCategories
  const filteredProducts = products.filter(product => {
    const searchableText = `${product.name || ''} ${product.category || ''} ${
      product.description || ''
    }`.toLowerCase()
    const matchesSearch = searchableText.includes(searchTerm.toLowerCase())
    const matchesCategory =
      activeCategory === 'all' || (product.category || 'General') === activeCategory

    return matchesSearch && matchesCategory
  })

  const lowStockCount = products.filter(product => Number(product.stock || 0) <= 5).length
  const categoryCount = categoryStats.length

  return (
    <>
      <section className="page-shell products-page">
        <section className="panel products-hero">
          <div className="products-hero-copy">
            <p className="page-eyebrow">Catalog direction</p>
            <h1 className="products-hero-title">A cleaner inventory view that feels curated.</h1>
            <p className="products-hero-text">
              Start from the top categories, jump into a filtered collection, and manage updates
              without that heavy spreadsheet-like look.
            </p>

            <div className="products-hero-actions">
              <label className="search-field products-search-field">
                <FaSearch />
                <input
                  type="search"
                  placeholder="Search products, categories, or descriptions..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </label>

              <Link to="/products/add" className="btn btn-primary">
                <FaPlus />
                <span>Add Product</span>
              </Link>
            </div>
          </div>

          <div className="products-hero-stats">
            <article className="products-stat-card">
              <div className="mini-metric-icon soft-blue">
                <FaBoxOpen />
              </div>
              <div>
                <p className="mini-metric-label">Products</p>
                <h2>{products.length}</h2>
              </div>
            </article>

            <article className="products-stat-card">
              <div className="mini-metric-icon soft-amber">
                <FaTags />
              </div>
              <div>
                <p className="mini-metric-label">Categories</p>
                <h2>{categoryCount}</h2>
              </div>
            </article>

            <article className="products-stat-card">
              <div className="mini-metric-icon soft-rose">
                <FaExclamationTriangle />
              </div>
              <div>
                <p className="mini-metric-label">Low Stock</p>
                <h2>{lowStockCount}</h2>
              </div>
            </article>
          </div>
        </section>

        <section className="panel products-category-panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Featured entry points</p>
              <h2>Top categories</h2>
            </div>

            {categoryStats.length > 3 ? (
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                onClick={() => setShowAllCategories(currentValue => !currentValue)}
              >
                <FaLayerGroup />
                <span>{showAllCategories ? 'Show Top 3' : 'Show All Categories'}</span>
              </button>
            ) : null}
          </div>

          <div className="products-category-grid">
            {visibleCategories.map(category => (
              <button
                key={category.name}
                type="button"
                className={`products-category-card${
                  activeCategory === category.name ? ' active' : ''
                }`}
                onClick={() => setActiveCategory(category.name)}
              >
                <div className="products-category-overlay" />

                {category.sampleImage ? (
                  <img
                    className="products-category-image"
                    src={category.sampleImage}
                    alt={category.name}
                  />
                ) : (
                  <div className="products-category-fallback">
                    <FaTags />
                  </div>
                )}

                <div className="products-category-content">
                  <span className="products-category-pill">{category.count} items</span>
                  <h3>{category.name}</h3>
                  <p>
                    {category.lowStockCount
                      ? `${category.lowStockCount} low stock alerts in this category`
                      : 'Healthy stock movement across this category'}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="products-filter-row">
            <button
              type="button"
              className={`products-filter-pill${activeCategory === 'all' ? ' active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              All Products
            </button>
            <span className="products-filter-note">
              {activeCategory === 'all'
                ? 'Showing the complete catalog'
                : `Showing products from ${activeCategory}`}
            </span>
          </div>
        </section>

        <section className="panel products-catalog-panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Inventory board</p>
              <h2>Product lineup</h2>
            </div>
            <p className="panel-meta">
              {loading
                ? 'Loading inventory...'
                : `${filteredProducts.length} products ready to manage`}
            </p>
          </div>

          {filteredProducts.length ? (
            <div className="products-list">
              {filteredProducts.map(product => (
                <article key={product._id} className="product-row-card">
                  <div className="product-row-main">
                    {product.image ? (
                      <img className="product-row-thumb" src={product.image} alt={product.name} />
                    ) : (
                      <div className="product-row-thumb product-row-thumb-fallback">
                        {getInitials(product.name)}
                      </div>
                    )}

                    <div className="product-row-copy">
                      <div className="product-row-topline">
                        <span className="product-chip product-chip-category">
                          {product.category || 'General'}
                        </span>
                        <span className="product-row-date">{formatDate(product.createdAt)}</span>
                      </div>
                      <h3>{product.name}</h3>
                      <p className="product-row-description">
                        {product.description || 'Product description not available'}
                      </p>
                    </div>
                  </div>

                  <div className="product-row-stats">
                    <div className="product-stat-box">
                      <p className="product-stat-label">Price</p>
                      <p className="product-stat-value">{formatCurrency(product.price)}</p>
                    </div>

                    <div className="product-stat-box">
                      <p className="product-stat-label">Stock</p>
                      <div className="product-stock-meta">
                        <span
                          className={`product-chip ${
                            Number(product.stock || 0) <= 5
                              ? 'product-chip-danger'
                              : 'product-chip-success'
                          }`}
                        >
                          {product.stock} in stock
                        </span>
                        <div className="product-stock-track">
                          <span
                            className={`product-stock-fill ${
                              Number(product.stock || 0) <= 5 ? 'danger' : ''
                            }`}
                            style={{ width: getStockMeterWidth(product.stock) }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="product-row-actions">
                    <button
                      type="button"
                      className="btn btn-soft"
                      onClick={() => openEditModal(product)}
                    >
                      <FaEdit />
                      <span>Update</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft-danger"
                      onClick={() => deleteProduct(product._id, product.name)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state product-empty-state">
              <p>
                {loading
                  ? 'Fetching products from the backend...'
                  : 'No products matched your current category or search.'}
              </p>
            </div>
          )}
        </section>
      </section>

      {editingProduct ? (
        <div className="modal-backdrop" onClick={closeEditModal}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="panel-heading">
              <div>
                <p className="panel-kicker">Admin update</p>
                <h2>Update product details</h2>
              </div>
              <button type="button" className="modal-close" onClick={closeEditModal}>
                <FaTimes />
              </button>
            </div>

            <form className="form-grid modal-form-grid" onSubmit={handleUpdateProduct}>
              <div className="form-group">
                <label htmlFor="update-name">Product Name</label>
                <input
                  id="update-name"
                  type="text"
                  name="name"
                  value={updateForm.name}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="update-category">Category</label>
                <input
                  id="update-category"
                  type="text"
                  name="category"
                  value={updateForm.category}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="update-price">Price</label>
                <input
                  id="update-price"
                  type="number"
                  name="price"
                  value={updateForm.price}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="update-stock">Stock</label>
                <input
                  id="update-stock"
                  type="number"
                  name="stock"
                  value={updateForm.stock}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="update-image">Image URL</label>
                <input
                  id="update-image"
                  type="url"
                  name="image"
                  value={updateForm.image}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="update-description">Description</label>
                <textarea
                  id="update-description"
                  name="description"
                  rows="5"
                  value={updateForm.description}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-actions form-group-full">
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? 'Updating...' : 'Update Product'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={closeEditModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  )
}

export default Products
