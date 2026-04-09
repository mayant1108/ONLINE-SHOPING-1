import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)
const CART_STORAGE_KEY = 'shopkart-cart'

const getProductId = (product) => product?._id ?? product?.id

const normalizeCartItem = (item) => ({
  ...item,
  _id: getProductId(item),
  quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
  price: Number(item.price) || 0
})

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setCartItems(parsed.map(normalizeCartItem).filter((item) => item._id))
        }
      }
    } catch (error) {
      console.error('Unable to restore cart:', error)
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    if (!ready) {
      return
    }

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
  }, [cartItems, ready])

  const addToCart = (product, quantity = 1) => {
    const productId = getProductId(product)
    const nextQuantity = Math.max(1, Number(quantity) || 1)

    if (!product || !productId) {
      return
    }

    setCartItems((previousItems) => {
      const existingItem = previousItems.find((item) => item._id === productId)

      if (existingItem) {
        return previousItems.map((item) =>
          item._id === productId
            ? { ...item, quantity: item.quantity + nextQuantity }
            : item
        )
      }

      return [...previousItems, normalizeCartItem({ ...product, _id: productId, quantity: nextQuantity })]
    })
  }

  const removeFromCart = (productId) => {
    setCartItems((previousItems) => previousItems.filter((item) => item._id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item._id === productId ? { ...item, quantity: Number(quantity) } : item
      )
    )
  }

  const clearCart = () => setCartItems([])

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        total,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
