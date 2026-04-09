import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import heroImage from '../assets/hero.png'
import ProductCard from '../components/ProductCard'
import api from '../lib/api'
import { getApiErrorMessage } from '../lib/apiError'

function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [stats, setStats] = useState({ totalProducts: 0, totalCategories: 0, topCategoryCount: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchHomeData()
  }, [])

  const fetchHomeData = async () => {
    try {
      setLoading(true)
      setError('')

      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get('/products?limit=8'),
        api.get('/categories?includeCounts=true')
      ])

      const nextProducts = Array.isArray(productsResponse.data?.products)
        ? productsResponse.data.products
        : []
      const nextCategories = Array.isArray(categoriesResponse.data)
        ? categoriesResponse.data
        : []

      setProducts(nextProducts.filter(Boolean))
      setCategories(nextCategories)
      setStats({
        totalProducts: Number(productsResponse.data?.totalCount || nextProducts.length),
        totalCategories: nextCategories.length,
        topCategoryCount: nextCategories[0]?.count || 0
      })
    } catch (fetchError) {
      setError(getApiErrorMessage(fetchError, 'Unable to load storefront data right now.'))
    } finally {
      setLoading(false)
    }
  }

  const categoryNames = categories.map((category) => category.name).filter(Boolean).slice(0, 5)
  const metrics = [
    { value: `${stats.totalProducts}+`, label: 'products available' },
    { value: `${stats.totalCategories}+`, label: 'live categories' },
    { value: `${stats.topCategoryCount}+`, label: 'items in top category' }
  ]

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Fresh arrivals every week</span>
            <h1>Everyday shopping, designed to feel effortless.</h1>
            <p>
              Build your cart with reliable essentials, browse curated categories, and move from discovery to checkout without friction.
            </p>

            <div className="hero-actions">
              <Link to="/products" className="btn-primary">
                Explore Products
              </Link>
              <Link to="/signup" className="btn-secondary">
                Create Account
              </Link>
            </div>

            <div className="category-pills">
              {categoryNames.map((category) => (
                <span key={category} className="category-pill">
                  {category}
                </span>
              ))}
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-card">
              <img src={heroImage} alt="ShopKart featured shopping illustration" />
            </div>
            <div className="hero-note">
              <strong>Why this build works now</strong>
              <p className="muted-text">
                Products, signup/login, profile, cart persistence, and order placement are now wired into one coherent storefront flow.
              </p>
            </div>
          </div>
        </div>

        <div className="metric-grid">
          {metrics.map((metric) => (
            <div key={metric.label} className="metric-card">
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-header">
          <div>
            <h2>Featured Products</h2>
            <p className="section-description">Best picks from the current catalog.</p>
          </div>
          <Link to="/products" className="btn-secondary">
            View Full Catalog
          </Link>
        </div>

        {loading && <div className="section-status">Loading products...</div>}
        {!loading && error && <div className="section-status">{error}</div>}
        {!loading && !error && products.length === 0 && (
          <div className="section-status">No products are available right now.</div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product._id ?? product.id ?? product.name} product={product} />
            ))}
          </div>
        )}
      </section>

      {!loading && !error && categories.length > 0 && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <h2>Shop by Category</h2>
              <p className="section-description">Live category data pulled directly from the backend catalog.</p>
            </div>
          </div>

          <div className="category-summary-grid">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="category-summary-card"
              >
                {category.sampleImage && <img src={category.sampleImage} alt={category.name} />}
                <div className="category-summary-copy">
                  <strong>{category.name}</strong>
                  <span>{category.count} product(s)</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="feature-grid">
        <article className="feature-card">
          <h3>Fast Discovery</h3>
          <p className="muted-text">
            Browse categories, search quickly, and land on clear product details without losing context.
          </p>
        </article>

        <article className="feature-card">
          <h3>Persistent Cart</h3>
          <p className="muted-text">
            Cart items stay available between refreshes so shoppers can return and continue where they left off.
          </p>
        </article>

        <article className="feature-card">
          <h3>Profile + Orders</h3>
          <p className="muted-text">
            Registered users can save addresses, place orders, and review their order history from the same account area.
          </p>
        </article>
      </section>
    </div>
  )
}

export default Home
