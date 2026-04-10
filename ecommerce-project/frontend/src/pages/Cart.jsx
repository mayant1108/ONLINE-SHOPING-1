import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../context/lib/api'
import { getApiErrorMessage } from '../context/lib/apiError'
import { formatPrice } from '../utils/formatters'

const emptyShipping = {
  street: '',
  city: '',
  state: '',
  zip: '',
  country: ''
}

function Cart() {
  const { cartItems, removeFromCart, updateQuantity, total, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [shipping, setShipping] = useState(emptyShipping)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    setShipping({
      ...emptyShipping,
      ...(user?.address || {})
    })
  }, [user])

  const handleShippingChange = (event) => {
    const { name, value } = event.target
    setShipping((current) => ({
      ...current,
      [name]: value
    }))
  }

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    if (!shipping.street || !shipping.city || !shipping.country) {
      setMessage({ type: 'error', text: 'Please fill in your shipping address before checkout.' })
      return
    }

    try {
      setSubmitting(true)
      setMessage({ type: '', text: '' })

      await api.post(
        '/orders',
        {
          items: cartItems.map((item) => ({
            product: item._id ?? item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.price
          })),
          shippingAddress: shipping,
          totalAmount: total
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      )

      clearCart()
      setMessage({ type: 'success', text: 'Order placed successfully.' })
      navigate('/orders')
    } catch (error) {
      setMessage({
        type: 'error',
        text: getApiErrorMessage(error, 'Unable to place your order right now.')
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Add a few products and come back here to review your order.</p>
        <Link to="/products" className="btn-primary">
          Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h1>Your Cart</h1>
          <p>Review your items, update quantities, and confirm shipping details.</p>
        </div>
      </section>

      <section className="cart-layout">
        <div className="cart-list-card">
          <h2>Items in cart</h2>

          <div className="cart-items">
            {cartItems.map((item) => (
              <article key={item._id ?? item.id} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-image" />
                <div className="page-stack">
                  <div className="cart-item-header">
                    <div>
                      <h3>{item.name}</h3>
                      <p className="cart-item-meta">{item.category || 'General'} item</p>
                    </div>
                    <strong>{formatPrice(item.price)}</strong>
                  </div>

                  <div className="cart-item-controls">
                    <div className="quantity-control">
                      <button
                        type="button"
                        className="quantity-button"
                        onClick={() => updateQuantity(item._id ?? item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <strong>{item.quantity}</strong>
                      <button
                        type="button"
                        className="quantity-button"
                        onClick={() => updateQuantity(item._id ?? item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn-inline"
                      onClick={() => removeFromCart(item._id ?? item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="summary-card">
          <h3>Checkout Summary</h3>

          <div className="summary-line">
            <span>Items total</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <div className="summary-line">
            <span>Delivery</span>
            <strong>Free</strong>
          </div>

          <div className="summary-line total">
            <span>Grand total</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          {!user && (
            <div className="checkout-note">
              Please log in before checkout. You can still review and edit your cart now.
            </div>
          )}

          <div className="shipping-grid">
            <div className="form-group">
              <label htmlFor="street">Street</label>
              <input id="street" name="street" value={shipping.street} onChange={handleShippingChange} />
            </div>

            <div className="form-group">
              <label htmlFor="city">City</label>
              <input id="city" name="city" value={shipping.city} onChange={handleShippingChange} />
            </div>

            <div className="form-group">
              <label htmlFor="state">State</label>
              <input id="state" name="state" value={shipping.state} onChange={handleShippingChange} />
            </div>

            <div className="form-group">
              <label htmlFor="zip">ZIP Code</label>
              <input id="zip" name="zip" value={shipping.zip} onChange={handleShippingChange} />
            </div>

            <div className="form-group">
              <label htmlFor="country">Country</label>
              <input id="country" name="country" value={shipping.country} onChange={handleShippingChange} />
            </div>
          </div>

          {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

          <button type="button" className="btn-primary" onClick={handleCheckout} disabled={submitting}>
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </aside>
      </section>
    </div>
  )
}

export default Cart
