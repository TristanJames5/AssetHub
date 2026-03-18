import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Heart, ShoppingCart, Download, Eye } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { toggleWishlist, addToCart } from '@/lib/supabase'
import toast from 'react-hot-toast'

const CATEGORY_COLORS = {
  photos: { color: '#00f5ff', bg: 'rgba(0,245,255,0.08)', label: 'PHO' },
  'game-assets': { color: '#b44fff', bg: 'rgba(180,79,255,0.08)', label: 'GAME' },
  templates: { color: '#ff2d8a', bg: 'rgba(255,45,138,0.08)', label: 'TPL' },
  files: { color: '#ffd700', bg: 'rgba(255,215,0,0.08)', label: 'FILE' },
}

const avgRating = (reviews) => {
  if (!reviews?.length) return 0
  return (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
}

export default function AssetCard({ asset, index = 0 }) {
  const { user } = useAuth()
  const cat = CATEGORY_COLORS[asset.category] || CATEGORY_COLORS.files
  const rating = avgRating(asset.reviews)

  const handleWishlist = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Sign in to wishlist'); return }
    const added = await toggleWishlist(user.id, asset.id)
    toast.success(added ? '❤️ Added to wishlist' : 'Removed from wishlist')
  }

  const handleCart = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Sign in to add to cart'); return }
    await addToCart(user.id, asset.id)
    toast.success('Added to cart!')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/asset/${asset.id}`} className="block group">
        <div className="glass-card rounded overflow-hidden h-full relative">
          {/* Thumbnail */}
          <div className="relative overflow-hidden aspect-video bg-cyber-panel">
            {asset.thumbnail_url ? (
              <img
                src={asset.thumbnail_url}
                alt={asset.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-4xl opacity-20">⬡</div>
              </div>
            )}
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-cyber-bg/80 opacity-0 group-hover:opacity-100 transition-opacity
              flex items-center justify-center gap-2">
              <button onClick={handleCart}
                className="btn-neon btn-cyan p-2 rounded text-xs"
                title="Add to cart">
                <ShoppingCart size={14} />
              </button>
              <button onClick={handleWishlist}
                className="btn-neon btn-pink p-2 rounded text-xs"
                title="Wishlist">
                <Heart size={14} />
              </button>
              <span className="btn-neon btn-purple p-2 rounded text-xs" title="Preview">
                <Eye size={14} />
              </span>
            </div>
            {/* Category badge */}
            <div className="absolute top-2 left-2">
              <span className="category-badge text-[10px]"
                style={{ color: cat.color, background: cat.bg, border: `1px solid ${cat.color}33` }}>
                {cat.label}
              </span>
            </div>
            {/* Price */}
            <div className="absolute top-2 right-2">
              {asset.price === 0 ? (
                <span className="category-badge text-[10px]"
                  style={{ color: '#00f5ff', background: 'rgba(0,245,255,0.08)', border: '1px solid rgba(0,245,255,0.2)' }}>
                  FREE
                </span>
              ) : (
                <span className="category-badge text-[10px]"
                  style={{ color: '#ffd700', background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)' }}>
                  ${asset.price}
                </span>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="p-3">
            <h3 className="font-body font-semibold text-white text-sm truncate group-hover:text-cyber-purple transition-colors">
              {asset.title}
            </h3>
            <div className="flex items-center justify-between mt-2">
              <span className="font-mono text-[10px] text-gray-500">
                @{asset.profiles?.username || 'unknown'}
              </span>
              {rating > 0 && (
                <div className="flex items-center gap-1">
                  <Star size={10} className="star-filled fill-yellow-400 text-yellow-400" />
                  <span className="font-mono text-[10px] text-yellow-400">{rating}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
