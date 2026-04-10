import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { FaBoxOpen, FaImage, FaTag } from 'react-icons/fa'
import { useToast } from '../context/ToastContext'
import {
  API_BASE_URL,
  formatCurrency,
  getApiErrorMessage,
  getAuthConfig,
  getInitials
} from '../lib/adminApi'

function AddProduct() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: ''
  })
  const navigate = useNavigate()
  const { showToast } = useToast()

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      await axios.post(`${API_BASE_URL}/products`, formData, getAuthConfig())
      showToast({
        title: 'Product added successfully',
        message: `${formData.name || 'Your product'} is now live in the catalog.`,
        type: 'success'
      })
      navigate('/products')
    } catch (error) {
      showToast({
        title: 'Unable to add product',
        message: getApiErrorMessage(error, 'Please try again after checking the product details.'),
        type: 'error'
      })
    }
  }

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Catalog editor</p>
          <h1 className="page-title">Add a new product</h1>
          <p className="page-copy">
            Create a product card that feels consistent with the refreshed admin experience before
            it goes live in the storefront.
          </p>
        </div>
      </div>

      <div className="form-layout">
        <form className="panel product-form-panel" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Product details</p>
              <h2>Listing information</h2>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name">Product Name</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Premium Cotton Shirt"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <input
                id="category"
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Fashion"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="price">Price</label>
              <input
                id="price"
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="1499"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stock">Stock</label>
              <input
                id="stock"
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="25"
                required
              />
            </div>

            <div className="form-group form-group-full">
              <label htmlFor="image">Image URL</label>
              <input
                id="image"
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/product-image.jpg"
                required
              />
            </div>

            <div className="form-group form-group-full">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows="6"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write a concise, shopper-friendly description..."
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Publish Product
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
              Cancel
            </button>
          </div>
        </form>

        <aside className="panel preview-panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Live preview</p>
              <h2>How the card will feel</h2>
            </div>
          </div>

          <div className="product-preview-card">
            {formData.image ? (
              <img className="product-preview-image" src={formData.image} alt={formData.name || 'Preview'} />
            ) : (
              <div className="product-preview-placeholder">
                <FaImage />
              </div>
            )}

            <div className="product-preview-body">
              <div className="product-preview-badge">
                <FaTag />
                <span>{formData.category || 'Category'}</span>
              </div>
              <h3>{formData.name || 'Product name preview'}</h3>
              <p>
                {formData.description || 'Your product description will appear here once you start typing.'}
              </p>
              <div className="product-preview-footer">
                <span className="product-preview-price">
                  {formatCurrency(formData.price || 0)}
                </span>
                <span className="badge badge-green">{formData.stock || 0} in stock</span>
              </div>
            </div>
          </div>

          <div className="preview-notes">
            <article className="preview-note">
              <div className="mini-metric-icon soft-blue">
                <FaBoxOpen />
              </div>
              <div>
                <p className="preview-note-title">Strong naming</p>
                <p className="preview-note-copy">Clear product names make inventory scanning much faster.</p>
              </div>
            </article>

            <article className="preview-note">
              <div className="mini-metric-icon soft-amber">{getInitials(formData.name || 'PR')}</div>
              <div>
                <p className="preview-note-title">Concise descriptions</p>
                <p className="preview-note-copy">
                  Keep it short and useful so the admin panel stays easy to scan.
                </p>
              </div>
            </article>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default AddProduct
