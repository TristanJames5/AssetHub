import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingCart, Trash2, ArrowRight, Tag, Zap } from 'lucide-react'
import { getCart, removeFromCart, purchaseAsset } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import toast from 'react-hot-toast'

export default function CartPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!user) return
    getCart(user.id).then(setCart).finally(() => setLoading(false))
  }, [user])

  const handleRemove = async (assetId) => {
    await removeFromCart(user.id, assetId)
    setCart(prev => prev.filter(i => i.asset_id !== assetId))
    toast.success('Removed from cart')
  }

  const total = cart.reduce((s, item) => s + (item.assets?.price || 0), 0)
  const freeItems = cart.filter(i => i.assets?.price === 0)
  const paidItems = cart.filter(i => i.assets?.price > 0)

  const handleCheckout = async () => {
    if (paidItems.length > 0) {
      toast('💳 Stripe integration required for paid items. Free items will be added.', { icon: 'ℹ️' })
    }
    setProcessing(true)
    try {
      // Process free items
      await Promise.all(freeItems.map(item => purchaseAsset(user.id, item.asset_id)))
      // Clear free items from cart
      await Promise.all(freeItems.map(item => removeFromCart(user.id, item.asset_id)))
      toast.success('Free assets added to your library!')
      navigate('/dashboard?tab=purchases')
    } catch (e) {
      toast.error('Checkout failed')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="pt-24 pb-20 px-4 max-w-5xl mx-auto">
      <div className="mb-8">
        <p className="font-mono text-xs text-cyber-cyan tracking-widest mb-2">[ ORDER QUEUE ]</p>
        <h1 className="font-display text-4xl font-black text-white flex items-center gap-3">
          <ShoppingCart size={32} className="text-cyber-purple" /> CART
        </h1>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card rounded p-4 h-20 animate-pulse" />
          ))}
        </div>
      ) : cart.length === 0 ? (
        <div className="text-center py-24">
          <ShoppingCart size={48} className="text-gray-700 mx-auto mb-4" />
          <p className="font-mono text-gray-500 mb-4">Your cart is empty</p>
          <Link to="/marketplace" className="btn-neon btn-cyan inline-flex">Browse Assets</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            {cart.map(item => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="glass-card rounded p-4 flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded overflow-hidden bg-cyber-panel shrink-0">
                  {item.assets?.thumbnail_url
                    ? <img src={item.assets.thumbnail_url} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xl opacity-10">⬡</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/asset/${item.asset_id}`}
                    className="font-body font-semibold text-white hover:text-cyber-purple transition-colors truncate block">
                    {item.assets?.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-xs text-gray-500">@{item.assets?.profiles?.username}</span>
                    {item.assets?.category && (
                      <span className="font-mono text-[10px] text-cyber-cyan border border-cyber-cyan/20 px-1.5 py-0.5 rounded">
                        {item.assets.category}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display font-bold text-lg"
                    style={{ color: item.assets?.price === 0 ? '#00f5ff' : '#ffd700' }}>
                    {item.assets?.price === 0 ? 'FREE' : `$${item.assets?.price}`}
                  </span>
                  <button onClick={() => handleRemove(item.asset_id)}
                    className="text-gray-600 hover:text-cyber-pink transition-colors p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="glass rounded p-6 sticky top-24">
              <h3 className="font-mono text-xs text-cyber-cyan tracking-widest uppercase mb-5">Order Summary</h3>
              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="font-body text-gray-400">Items ({cart.length})</span>
                  <span className="font-mono text-white">${total.toFixed(2)}</span>
                </div>
                {freeItems.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="font-body text-gray-400 flex items-center gap-1">
                      <Tag size={12} /> Free assets
                    </span>
                    <span className="font-mono text-cyber-cyan">{freeItems.length}</span>
                  </div>
                )}
                <div className="border-t border-cyber-border pt-3 flex justify-between">
                  <span className="font-mono text-sm text-white">Total</span>
                  <span className="font-display font-bold text-xl gradient-text">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={processing}
                className="btn-neon btn-solid-purple w-full justify-center py-3 text-sm"
              >
                {processing ? (
                  <div className="w-4 h-4 border border-t-white border-r-white/40 border-b-transparent border-l-transparent rounded-full animate-spin" />
                ) : total === 0 ? (
                  <><Download size={14} /> Get Free Assets</>
                ) : (
                  <><Zap size={14} /> Checkout ${total.toFixed(2)}</>
                )}
              </button>

              {paidItems.length > 0 && (
                <p className="font-mono text-[10px] text-gray-600 text-center mt-3">
                  Stripe payment integration required for paid items
                </p>
              )}

              <Link to="/marketplace" className="btn-neon btn-cyan w-full justify-center py-2.5 text-xs mt-3 flex items-center gap-2">
                Continue Shopping <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
