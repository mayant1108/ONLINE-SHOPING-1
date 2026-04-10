import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FaStar } from 'react-icons/fa'
import ProductCard from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import api from '../context/lib/api'
import { getApiErrorMessage } from '../context/lib/apiError'
import { formatPrice } from '../utils/formatters'

function ProductDetail() {
  const { id } = useParams()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get(`/products/${id}`)
      const nextProduct = response.data
      setProduct(nextProduct)

      if (nextProduct?.category) {
        const relatedResponse = await api.get(
          `/products?category=${encodeURIComponent(nextProduct.category)}&limit=4&excludeId=${id}`
        )
        setRelatedProducts(
          Array.isArray(relatedResponse.data?.products) ? relatedResponse.data.products : []
        )
      } else {
        setRelatedProducts([])
      }
    } catch (fetchError) {
      setError(getApiErrorMessage(fetchError, 'Unable to load this product.'))
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="section-status">Loading product details...</div>
  }

  if (error || !product) {
    return (
      <div className="empty-state">
        <h2>Product not available</h2>
        <p>{error || 'This product could not be found.'}</p>
        <Link to="/products" className="btn-primary">
          Back to Products
        </Link>
      </div>
    )
  }

  const reviewCount = product.reviewCount ?? (Array.isArray(product.reviews) ? product.reviews.length : 0)
  const originalPrice = Number(product.discount || 0) > 0
    ? Math.round(product.price / (1 - product.discount / 100))
    : null
  const inStock = Number(product.stock || 0) > 0

  return (
    <div className="page-stack">
      <Link to="/products" className="btn-inline">
        Back to catalog
      </Link>

      <section className="product-detail-layout">
        <div className="product-gallery">
          <img src={product.image} alt={product.name} />
        </div>

        <article className="detail-panel">
          <span className="category-pill">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="detail-description">{product.description}</p>

          <div className="detail-price">
            <strong>{formatPrice(product.price)}</strong>
            {originalPrice && <span className="strikethrough">{formatPrice(originalPrice)}</span>}
          </div>

          <div className="detail-meta">
            <span className="category-pill">
              <FaStar />
              {Number(product.rating || 0).toFixed(1)} rating
            </span>
            <span className="category-pill">{reviewCount} reviews</span>
            <span className="category-pill">{inStock ? `${product.stock} in stock` : 'Currently unavailable'}</span>
          </div>

          <div className="quantity-control">
            <button
              type="button"
              className="quantity-button"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            >
              -
            </button>
            <strong>{quantity}</strong>
            <button
              type="button"
              className="quantity-button"
              onClick={() => setQuantity((current) => current + 1)}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="btn-primary"
            disabled={!inStock}
            onClick={() => addToCart(product, quantity)}
          >
            {inStock ? `Add ${quantity} to Cart` : 'Out of Stock'}
          </button>

          <div className="detail-card">
            <h3>Why shoppers pick it</h3>
            <p className="muted-text">
              Clean product details, stock visibility, and one-click cart actions help keep the purchase flow simple.
            </p>
          </div>
        </article>
      </section>

      {relatedProducts.length > 0 && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <h2>Related Products</h2>
              <p className="section-description">More items from the same category.</p>
            </div>
          </div>

          <div className="products-grid">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard
                key={relatedProduct._id ?? relatedProduct.id ?? relatedProduct.name}
                product={relatedProduct}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductDetail
