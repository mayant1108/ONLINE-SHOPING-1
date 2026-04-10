import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiHeadphones, FiRefreshCcw, FiShield, FiTruck } from 'react-icons/fi'
import api from '../context/lib/api'
import { getApiErrorMessage } from '../context/lib/apiError'
import { formatPrice } from '../utils/formatters'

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
  const heroProduct = products[0]
  const heroImage =
    heroProduct?.image ||
    categories[0]?.sampleImage ||
    'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80'
  const showcaseProducts = products.slice(0, 3)
  const collageProducts = products.slice(3, 6).length > 0 ? products.slice(3, 6) : products.slice(0, 3)
  const compactProducts = products.slice(0, 3)
  const leadCategory = categories[0]
  const collageImages = [
    categories[1]?.sampleImage || collageProducts[0]?.image || heroImage,
    collageProducts[1]?.image || categories[2]?.sampleImage || heroImage,
    collageProducts[2]?.image || categories[3]?.sampleImage || heroImage
  ]
  const metrics = [
    { value: `${stats.totalProducts}+`, label: 'curated products' },
    { value: `${stats.totalCategories}+`, label: 'shop categories' },
    { value: `${stats.topCategoryCount}+`, label: 'top category items' }
  ]
  const benefits = [
    {
      icon: <FiTruck />,
      title: 'Fast Delivery',
      description: 'Quick dispatch across everyday essentials, trending picks, and seasonal drops.'
    },
    {
      icon: <FiShield />,
      title: 'Trusted Quality',
      description: 'Clear pricing, dependable inventory, and product pages that stay easy to compare.'
    },
    {
      icon: <FiHeadphones />,
      title: 'Helpful Support',
      description: 'From signup to order tracking, the shopping flow stays simple and easy to follow.'
    },
    {
      icon: <FiRefreshCcw />,
      title: 'Easy Returns',
      description: 'Flexible reorder and account tools help shoppers come back without starting over.'
    }
  ]

  const getProductPath = (product) => {
    const productId = product?._id ?? product?.id
    return productId ? `/product/${productId}` : '/products'
  }

  return (
    <div className="page-stack home-editorial">
      <section className="editorial-hero">
        <div className="editorial-hero-copy">
          <span className="editorial-tag">Curated arrivals for modern living</span>
          <h1>Modern shopping, styled with a calmer editorial feel.</h1>
          <p>
            Build your cart from sharper product picks, cleaner category browsing, and a homepage designed to feel more premium on every screen.
          </p>

          <div className="editorial-actions">
            <Link to="/products" className="editorial-btn primary">
              Shop Now
            </Link>
            <Link to="/products" className="editorial-btn secondary">
              Explore
            </Link>
          </div>

          <div className="editorial-category-row">
            {categoryNames.map((category) => (
              <span key={category} className="editorial-chip">
                {category}
              </span>
            ))}
          </div>

          <div className="editorial-stat-row">
            {metrics.map((metric) => (
              <div key={metric.label} className="editorial-stat-card">
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="editorial-hero-visual">
          <div className="editorial-dot-cluster hero" />
          <div className="editorial-main-image">
            <img src={heroImage} alt={heroProduct?.name || 'Featured ShopKart collection'} />
          </div>

          {heroProduct && (
            <div className="editorial-floating-card top">
              <span>{heroProduct.category || 'Featured'}</span>
              <strong>{heroProduct.name}</strong>
              <p>{formatPrice(heroProduct.price)}</p>
            </div>
          )}

          {leadCategory && (
            <Link
              to={`/products?category=${encodeURIComponent(leadCategory.name)}`}
              className="editorial-floating-card bottom"
            >
              <span>Top category</span>
              <strong>{leadCategory.name}</strong>
              <p>{leadCategory.count} live products</p>
            </Link>
          )}
        </div>
      </section>

      {!loading && !error && showcaseProducts.length > 0 && (
        <section className="editorial-showcase">
          <div className="editorial-section-copy">
            <span className="section-kicker">Crafted with excellent picks</span>
            <h2>Fresh selections arranged in a cleaner storefront rhythm.</h2>
            <p>
              The homepage now highlights real catalog items in an editorial layout instead of a generic product wall.
            </p>

            <Link to="/products" className="dark-pill">
              Explore
            </Link>
          </div>

          <div className="editorial-product-strip">
            {showcaseProducts.map((product, index) => (
              <Link
                key={product._id ?? product.id ?? product.name}
                to={getProductPath(product)}
                className={`editorial-product-card${index === 0 ? ' featured' : ''}`}
              >
                <div className="editorial-product-image">
                  <img src={product.image} alt={product.name} />
                </div>

                <div className="editorial-product-meta">
                  <span>{product.category || 'Featured'}</span>
                  <strong>{product.name}</strong>
                  <small>{formatPrice(product.price)}</small>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="editorial-benefits">
        <div className="editorial-benefits-copy">
          <span className="section-kicker">Why Choose Us</span>
          <h2>Designed to make browsing faster and checkout more comfortable.</h2>
          <p>
            The new layout keeps the page lighter, more visual, and easier to scan while still pushing shoppers toward products and categories.
          </p>

          <div className="editorial-benefit-grid">
            {benefits.map((benefit) => (
              <article key={benefit.title} className="editorial-benefit-item">
                <div className="editorial-benefit-icon">{benefit.icon}</div>
                <div className="editorial-benefit-copy">
                  <strong>{benefit.title}</strong>
                  <p>{benefit.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="editorial-side-image-wrap">
          <div className="editorial-dot-cluster side" />
          <div className="editorial-side-image">
            <img src={leadCategory?.sampleImage || heroImage} alt={leadCategory?.name || 'ShopKart showcase'} />
          </div>
        </div>
      </section>

      {!loading && !error && (categories.length > 0 || collageProducts.length > 0) && (
        <section className="editorial-story">
          <div className="editorial-collage">
            <div className="editorial-dot-cluster story" />
            <div className="editorial-collage-card tall">
              <img src={collageImages[0]} alt="Featured collection one" />
            </div>
            <div className="editorial-collage-card">
              <img src={collageImages[1]} alt="Featured collection two" />
            </div>
            <div className="editorial-collage-card">
              <img src={collageImages[2]} alt="Featured collection three" />
            </div>
          </div>

          <div className="editorial-story-copy">
            <span className="section-kicker">We Help You Shop Better</span>
            <h2>Modern collections, sharper categories, and cleaner product discovery.</h2>
            <p>
              This version keeps the homepage focused on visual storytelling while still pushing directly into live categories and product pages.
            </p>

            <div className="editorial-bullet-list">
              {categories.slice(0, 4).map((category) => (
                <span key={category.name}>
                  {category.name} with {category.count} live items
                </span>
              ))}
            </div>

            <Link to="/products" className="dark-pill">
              Browse Products
            </Link>
          </div>
        </section>
      )}

      {loading && <div className="section-status editorial-status">Loading storefront sections...</div>}
      {!loading && error && <div className="section-status editorial-status">{error}</div>}

      {!loading && !error && compactProducts.length > 0 && (
        <section className="editorial-bottom-row">
          {compactProducts.map((product) => (
            <Link
              key={product._id ?? product.id ?? product.name}
              to={getProductPath(product)}
              className="editorial-mini-product"
            >
              <div className="editorial-mini-thumb">
                <img src={product.image} alt={product.name} />
              </div>
              <div className="editorial-mini-copy">
                <strong>{product.name}</strong>
                <p>{product.description?.slice(0, 68) || 'A standout pick from the catalog.'}</p>
                <span>
                  {formatPrice(product.price)} <FiArrowRight />
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </div>
  )
}

export default Home
