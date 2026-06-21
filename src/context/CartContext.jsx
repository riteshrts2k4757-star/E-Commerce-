import { createContext, useContext, useEffect, useReducer, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext({})

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_ITEMS':
      return { ...state, items: action.payload, loading: false }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'CLEAR':
      return { ...state, items: [] }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [state, dispatch] = useReducer(cartReducer, { items: [], loading: false })

  const fetchCart = useCallback(async () => {
    if (!user) { dispatch({ type: 'SET_ITEMS', payload: [] }); return }
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select('*, product:products(*)')
        .eq('user_id', user.id)
      if (error) throw error
      dispatch({ type: 'SET_ITEMS', payload: data || [] })
    } catch (err) {
      console.error('Cart fetch error:', err)
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }, [user])

  useEffect(() => { fetchCart() }, [fetchCart])

  async function addToCart(product, quantity = 1) {
    if (!user) { toast.error('Please sign in to add items to cart'); return }

    // Check existing item
    const existing = state.items.find(i => i.product_id === product.id)
    if (existing) {
      await updateQuantity(existing.id, existing.quantity + quantity)
      return
    }

    const { error } = await supabase.from('cart_items').insert({
      user_id: user.id,
      product_id: product.id,
      quantity
    })
    if (error) { toast.error('Failed to add to cart'); return }
    toast.success(`${product.name} added to cart!`)
    await fetchCart()
  }

  async function updateQuantity(itemId, quantity) {
    if (quantity < 1) { await removeFromCart(itemId); return }
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', itemId)
    if (error) { toast.error('Failed to update cart'); return }
    await fetchCart()
  }

  async function removeFromCart(itemId) {
    const { error } = await supabase.from('cart_items').delete().eq('id', itemId)
    if (error) { toast.error('Failed to remove item'); return }
    toast.success('Item removed from cart')
    await fetchCart()
  }

  async function clearCart() {
    if (!user) return
    await supabase.from('cart_items').delete().eq('user_id', user.id)
    dispatch({ type: 'CLEAR' })
  }

  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal = state.items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0)

  return (
    <CartContext.Provider value={{
      items: state.items,
      loading: state.loading,
      itemCount,
      subtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      fetchCart
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
