import { useNavigate } from 'react-router-dom'
import { FaStar } from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/formatters'

function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addToCart } = useCart()

  if (!product) {
    return null
  }

  const productId = product._id ?? product.id
  const productName = product.name || 'Product'
  const productImage = product.image || 'https://via.placeholder.com/400'
  const reviewCount = product.reviewCount ?? (Array.isArray(product.reviews) ? product.reviews.length : 0)
  const rating = Number(product.rating || 0).toFixed(1)
  const inStock = Number(product.stock || 0) > 0

  return (
    <article
      className="product-card"
      onClick={() => {
        if (productId) {
          navigate(`/product/${productId}`)
        }
      }}
    >
      <div className="product-media">
        <img src={productImage} alt={productName} />
        <span className="product-badge">{product.category || 'Featured'}</span>
        {Number(product.discount || 0) > 0 && (
          <span className="product-discount">{product.discount}% OFF</span>
        )}
      </div>

      <div className="product-info">
        <div className="product-title-row">
          <h3 className="product-title">{productName}</h3>
        </div>

        <p className="product-subtitle">
          {product.description?.slice(0, 84) || 'Handpicked product ready for your cart.'}
        </p>

        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          <span className="product-rating">
            <FaStar />
            {rating}
            <span className="muted-text">({reviewCount})</span>
          </span>
        </div>

        <div className="product-price-row">
          <span className="muted-text">{inStock ? `${product.stock} in stock` : 'Sold out'}</span>
          <button
            type="button"
            className="add-to-cart-btn"
            disabled={!inStock}
            onClick={(event) => {
              event.stopPropagation()
              addToCart(product)
            }}
          >
            {inStock ? 'Add to Cart' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
