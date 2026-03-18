import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Download, ShoppingCart, Heart, ArrowLeft, Star, User,
  Tag, Calendar, Eye, Share2, RefreshCw, Send, ExternalLink
} from 'lucide-react'
import { getAsset, createReview, checkOwnership, purchaseAsset, addToCart, toggleWishlist } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import StarRating from '@/components/ui/StarRating'
import { SkeletonText } from '@/components/ui/Skeleton'
import toast from 'react-hot-toast'

const CATEGORY_COLORS = {
  photos: '#00f5ff',
  'game-assets': '#b44fff',
  templates: '#ff2d8a',
  files: '#ffd700',
}

export default function AssetPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [asset, setAsset] = useState(null)
  const [loading, setLoading] = useState(true)
  const [owned, setOwned] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [wishlist, setWishlist] = useState(false)
  const [buying, setBuying] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAsset(id)
        setAsset(data)
        if (user) {
          const owns = await checkOwnership(user.id, id)
          setOwned(owns || data.price === 0)
        }
      } catch (e) {
        toast.error('Asset not found')
        navigate('/marketplace')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, user])

  const avgRating = () => {
    if (!asset?.reviews?.length) return 0
    return (asset.reviews.reduce((s, r) => s + r.rating, 0) / asset.reviews.length).toFixed(1)
  }

  const handleBuy = async () => {
    if (!user) { toast.error('Sign in to purchase'); navigate('/auth'); return }
    if (asset.price === 0) {
      setBuying(true)
      try {
        await purchaseAsset(user.id, asset.id)
        setOwned(true)
        toast.success('Asset acquired! Download now.')
      } catch (e) {
        toast.error('Purchase failed')
      } finally {
        setBuying(false)
      }
      return
    }
    setBuying(true)
    try {
      await addToCart(user.id, asset.id)
      toast.success('Added to cart!')
      navigate('/cart')
    } catch (e) {
      toast.error('Failed to add to cart')
    } finally {
      setBuying(false)
    }
  }

  const handleDownload = () => {
    if (!asset.file_url) { toast.error('No file available'); return }
    const a = document.createElement('a')
    a.href = asset.file_url
    a.download = asset.title
    a.click()
    toast.success('Download started!')
  }

  const handleWishlist = async () => {
    if (!user) { toast.error('Sign in first'); return }
    const added = await toggleWishlist(user.id, asset.id)
    setWishlist(added)
    toast.success(added ? '❤️ Added to wishlist' : 'Removed from wishlist')
  }

  const handleCart = async () => {
    if (!user) { toast.error('Sign in first'); return }
    await addToCart(user.id, asset.id)
    toast.success('Added to cart!')
  }

  const handleReview = async () => {
    if (!user) { toast.error('Sign in to review'); return }
    if (!owned) { toast.error('Purchase this asset to leave a review'); return }
    try {
      await createReview({ user_id: user.id, asset_id: asset.id, rating: reviewRating, comment: reviewText })
      toast.success('Review submitted!')
      setReviewText('')
      setReviewing(false)
      const updated = await getAsset(id)
      setAsset(updated)
    } catch (e) {
      toast.error('Failed to submit review')
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied!')
  }

  const catColor = CATEGORY_COLORS[asset?.category] || '#b44fff'

  if (loading) return (
    <div className="pt-28 px-4 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="aspect-video rounded bg-cyber-panel animate-pulse" />
        <div className="space-y-4"><SkeletonText lines={6} /></div>
      </div>
    </div>
  )

  if (!asset) return null

  return (
    <div className="pt-24 pb-20 px-4 max-w-6xl mx-auto">
      {/* Back */}
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 font-mono text-xs text-gray-500 hover:text-cyber-cyan mb-8 transition-colors">
        <ArrowLeft size={12} /> Back to Marketplace
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Left: Preview */}
        <div className="lg:col-span-3 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded overflow-hidden glass-card aspect-video"
          >
            {asset.thumbnail_url ? (
              <img src={asset.thumbnail_url} alt={asset.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-cyber-panel">
                <span className="text-6xl opacity-10">⬡</span>
              </div>
            )}
            {/* Category overlay */}
            <div className="absolute top-3 left-3">
              <span className="px-3 py-1 rounded-sm font-mono text-[10px] tracking-widest"
                style={{ color: catColor, background: `${catColor}18`, border: `1px solid ${catColor}30` }}>
                {asset.category?.toUpperCase()}
              </span>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-cyber-border pb-0">
            {['overview', 'reviews'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 font-mono text-xs tracking-widest uppercase transition-all border-b-2 -mb-px
                  ${activeTab === tab ? 'border-cyber-purple text-cyber-purple' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>
                {tab}
                {tab === 'reviews' && asset.reviews?.length > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-cyber-purple/20 rounded text-[9px]">{asset.reviews.length}</span>
                )}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded p-5 space-y-4">
              <div>
                <h3 className="font-mono text-xs text-cyber-cyan tracking-widest uppercase mb-2">Description</h3>
                <p className="font-body text-gray-300 leading-relaxed text-sm">{asset.description || 'No description provided.'}</p>
              </div>
              {asset.tags?.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs text-cyber-cyan tracking-widest uppercase mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {asset.tags.map(tag => (
                      <span key={tag} className="flex items-center gap-1 px-2 py-0.5 bg-cyber-purple/10 border border-cyber-purple/20 rounded text-xs text-cyber-purple font-mono">
                        <Tag size={9} /> {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-mono">
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  {new Date(asset.created_at).toLocaleDateString()}
                </span>
              </div>
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {/* Write review */}
              {user && owned && (
                <div className="glass rounded p-4">
                  {!reviewing ? (
                    <button onClick={() => setReviewing(true)}
                      className="btn-neon btn-purple text-xs w-full justify-center">
                      Write a Review
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-gray-400">Rating:</span>
                        <StarRating rating={reviewRating} onRate={setReviewRating} size={18} />
                      </div>
                      <textarea
                        value={reviewText}
                        onChange={e => setReviewText(e.target.value)}
                        placeholder="Share your experience with this asset..."
                        rows={3}
                        className="input-neon resize-none text-sm"
                      />
                      <div className="flex gap-2">
                        <button onClick={handleReview} className="btn-neon btn-solid-purple text-xs flex-1 justify-center">
                          <Send size={12} /> Submit
                        </button>
                        <button onClick={() => setReviewing(false)} className="btn-neon btn-purple text-xs px-3">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {asset.reviews?.length === 0 ? (
                <div className="text-center py-10">
                  <p className="font-mono text-xs text-gray-600">NO REVIEWS YET — BE THE FIRST</p>
                </div>
              ) : (
                asset.reviews.map(review => (
                  <div key={review.id} className="glass rounded p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {review.profiles?.avatar_url ? (
                          <img src={review.profiles.avatar_url} alt="" className="w-7 h-7 rounded-full" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-cyber-purple/20 flex items-center justify-center">
                            <User size={12} className="text-cyber-purple" />
                          </div>
                        )}
                        <span className="font-mono text-xs text-cyber-cyan">@{review.profiles?.username}</span>
                      </div>
                      <StarRating rating={review.rating} readonly size={12} />
                    </div>
                    {review.comment && <p className="text-sm text-gray-300 font-body">{review.comment}</p>}
                    <p className="font-mono text-[10px] text-gray-600 mt-2">{new Date(review.created_at).toLocaleDateString()}</p>
                  </div>
                ))
              )}
            </motion.div>
          )}
        </div>

        {/* Right: Purchase Panel */}
        <div className="lg:col-span-2 space-y-4">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded p-6 sticky top-24"
          >
            {/* Title */}
            <h1 className="font-display text-xl font-bold text-white mb-2">{asset.title}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <StarRating rating={Math.round(avgRating())} readonly size={14} />
              <span className="font-mono text-xs text-yellow-400">{avgRating()}</span>
              <span className="font-mono text-xs text-gray-600">({asset.reviews?.length || 0})</span>
            </div>

            {/* Price */}
            <div className="mb-6">
              {asset.price === 0 ? (
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-cyber-cyan glow-cyan">FREE</span>
                </div>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold gradient-text">${asset.price}</span>
                  <span className="font-mono text-xs text-gray-500">USD</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {owned ? (
                <button onClick={handleDownload}
                  className="btn-neon btn-solid-purple w-full justify-center py-3 text-sm">
                  <Download size={16} /> Download Asset
                </button>
              ) : (
                <button onClick={handleBuy} disabled={buying}
                  className="btn-neon btn-solid-purple w-full justify-center py-3 text-sm relative overflow-hidden"
                  style={{ boxShadow: `0 0 30px ${catColor}44, 0 0 60px ${catColor}22` }}>
                  {buying ? (
                    <div className="w-4 h-4 border border-t-white border-r-white/50 border-b-white/20 border-l-transparent rounded-full animate-spin" />
                  ) : asset.price === 0 ? (
                    <><Download size={16} /> Get Free</>
                  ) : (
                    <><ShoppingCart size={16} /> Buy Now</>
                  )}
                </button>
              )}
              {!owned && asset.price > 0 && (
                <button onClick={handleCart}
                  className="btn-neon btn-cyan w-full justify-center py-2.5 text-sm">
                  <ShoppingCart size={14} /> Add to Cart
                </button>
              )}
              <div className="flex gap-2">
                <button onClick={handleWishlist}
                  className={`btn-neon flex-1 justify-center py-2 text-xs ${wishlist ? 'btn-pink' : 'btn-purple'}`}>
                  <Heart size={12} fill={wishlist ? '#ff2d8a' : 'none'} /> Wishlist
                </button>
                <button onClick={handleShare}
                  className="btn-neon btn-purple py-2 px-3 text-xs">
                  <Share2 size={12} />
                </button>
              </div>
            </div>

            {/* Seller Info */}
            <div className="mt-6 pt-4 border-t border-cyber-border">
              <p className="font-mono text-[10px] text-gray-600 tracking-widest uppercase mb-3">Seller</p>
              <Link to={`/profile/${asset.profiles?.username}`}
                className="flex items-center gap-3 group hover:opacity-80 transition-opacity">
                {asset.profiles?.avatar_url ? (
                  <img src={asset.profiles.avatar_url} alt="" className="w-9 h-9 rounded-full border border-cyber-purple/30" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center">
                    <User size={16} className="text-cyber-purple" />
                  </div>
                )}
                <div>
                  <p className="font-mono text-sm text-cyber-cyan group-hover:glow-cyan transition-all">
                    @{asset.profiles?.username}
                  </p>
                  {asset.profiles?.bio && (
                    <p className="font-body text-xs text-gray-500 truncate max-w-[160px]">{asset.profiles.bio}</p>
                  )}
                </div>
                <ExternalLink size={12} className="text-gray-600 ml-auto" />
              </Link>
            </div>

            {/* Propose Trade */}
            {user && user.id !== asset.user_id && (
              <div className="mt-4 pt-4 border-t border-cyber-border">
                <Link to={`/dashboard?trade=${asset.id}`}
                  className="btn-neon btn-purple w-full justify-center py-2 text-xs">
                  <RefreshCw size={12} /> Propose Trade
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
